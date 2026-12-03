"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import type { BackupPayload } from "@/lib/validators";
import type { PaleontologistContext, ProfilePayload } from "@/types/museum";

export const AUTOSAVE_KEY = "strata_museum_autosave_v1";

export interface RefreshProfileOptions {
  forceOverwriteAutosave?: boolean;
}

interface MuseumUIContextValue {
  profile: ProfilePayload | null;
  refreshProfile: (options?: RefreshProfileOptions) => Promise<void>;
  aiOpen: boolean;
  aiContext: PaleontologistContext;
  openPaleontologist: (ctx?: PaleontologistContext) => void;
  closePaleontologist: () => void;
  backupOpen: boolean;
  openBackupModal: () => void;
  closeBackupModal: () => void;
}

const MuseumUIContext = createContext<MuseumUIContextValue | null>(null);

function computeBackupScore(backup: BackupPayload): {
  xp: number;
  discovered: number;
  masterySum: number;
  completedLessons: number;
} {
  return {
    xp: backup.profile.xp,
    discovered: backup.speciesProgress.filter((s) => s.masteryLevel > 0).length,
    masterySum: backup.speciesProgress.reduce((acc, s) => acc + s.masteryLevel, 0),
    completedLessons: backup.lessonProgress.filter((l) => l.completed).length,
  };
}

function hasAtLeastSameProgress(
  candidate: BackupPayload,
  stored: BackupPayload
): boolean {
  const c = computeBackupScore(candidate);
  const s = computeBackupScore(stored);
  if (c.xp !== s.xp) return c.xp >= s.xp;
  if (c.completedLessons !== s.completedLessons) {
    return c.completedLessons >= s.completedLessons;
  }
  if (c.masterySum !== s.masterySum) return c.masterySum >= s.masterySum;
  return c.discovered >= s.discovered;
}

function shouldRestoreSavedBackup(
  saved: BackupPayload,
  serverProfile: ProfilePayload
): boolean {
  const s = computeBackupScore(saved);
  if (s.xp > serverProfile.xp) return true;
  if (s.completedLessons > serverProfile.stats.completedLessons) return true;
  if (s.discovered > serverProfile.stats.discoveredSpecies) return true;
  if (
    serverProfile.xp === 0 &&
    saved.profile.displayName !== "Curador" &&
    serverProfile.displayName === "Curador"
  ) {
    return true;
  }
  return false;
}

function readStoredAutosave(): BackupPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUTOSAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BackupPayload;
    if (
      parsed &&
      parsed.version === 1 &&
      parsed.profile &&
      Array.isArray(parsed.speciesProgress) &&
      Array.isArray(parsed.lessonProgress)
    ) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function MuseumUIProvider({
  initialProfile,
  children,
}: {
  initialProfile: ProfilePayload;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfilePayload | null>(initialProfile);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiContext, setAiContext] = useState<PaleontologistContext>({
    contextType: "general",
    contextSlug: null,
    contextLabel: "Museo STRATA",
  });
  const [backupOpen, setBackupOpen] = useState(false);
  const didHydrateRef = useRef(false);

  const syncAutosaveSnapshot = useCallback(async (forceOverwrite = false) => {
    if (typeof window === "undefined") return;
    try {
      const res = await fetch("/api/profile/backup", { cache: "no-store" });
      if (!res.ok) return;
      const latestBackup = (await res.json()) as BackupPayload;
      const existing = readStoredAutosave();
      if (forceOverwrite || !existing || hasAtLeastSameProgress(latestBackup, existing)) {
        window.localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(latestBackup));
      }
    } catch {
      // Ignore autosave network/storage failures gracefully
    }
  }, []);

  const refreshProfile = useCallback(
    async (options?: RefreshProfileOptions) => {
      try {
        const res = await fetch("/api/profile", { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as ProfilePayload;
          setProfile(data);
        }
        await syncAutosaveSnapshot(Boolean(options?.forceOverwriteAutosave));
      } catch {
        // Keep current profile snapshot if offline
      }
    },
    [syncAutosaveSnapshot]
  );

  // Hydrate cold serverless instances from browser autosave when needed
  useEffect(() => {
    if (didHydrateRef.current) return;
    didHydrateRef.current = true;

    async function hydrateFromAutosave() {
      const saved = readStoredAutosave();
      if (!saved) {
        await syncAutosaveSnapshot(false);
        return;
      }

      if (shouldRestoreSavedBackup(saved, initialProfile)) {
        try {
          const restoreRes = await fetch("/api/profile/backup", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(saved),
          });
          if (restoreRes.ok) {
            const payload = (await restoreRes.json()) as {
              profile?: ProfilePayload;
            };
            if (payload.profile) {
              setProfile(payload.profile);
            }
            router.refresh();
            return;
          }
        } catch {
          // Ignore hydration error
        }
      }

      await syncAutosaveSnapshot(false);
    }

    void hydrateFromAutosave();
  }, [initialProfile, router, syncAutosaveSnapshot]);

  const openPaleontologist = useCallback((ctx?: PaleontologistContext) => {
    if (ctx) {
      setAiContext(ctx);
    } else {
      setAiContext({
        contextType: "general",
        contextSlug: null,
        contextLabel: "Museo STRATA",
      });
    }
    setAiOpen(true);
  }, []);

  const closePaleontologist = useCallback(() => setAiOpen(false), []);
  const openBackupModal = useCallback(() => setBackupOpen(true), []);
  const closeBackupModal = useCallback(() => setBackupOpen(false), []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAiOpen(false);
        setBackupOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <MuseumUIContext.Provider
      value={{
        profile,
        refreshProfile,
        aiOpen,
        aiContext,
        openPaleontologist,
        closePaleontologist,
        backupOpen,
        openBackupModal,
        closeBackupModal,
      }}
    >
      {children}
    </MuseumUIContext.Provider>
  );
}

export function useMuseumUI() {
  const ctx = useContext(MuseumUIContext);
  if (!ctx) {
    throw new Error("useMuseumUI must be used inside MuseumUIProvider");
  }
  return ctx;
}
