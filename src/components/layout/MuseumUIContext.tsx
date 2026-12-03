"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { PaleontologistContext, ProfilePayload } from "@/types/museum";

interface MuseumUIContextValue {
  profile: ProfilePayload | null;
  refreshProfile: () => Promise<void>;
  aiOpen: boolean;
  aiContext: PaleontologistContext;
  openPaleontologist: (ctx?: PaleontologistContext) => void;
  closePaleontologist: () => void;
  backupOpen: boolean;
  openBackupModal: () => void;
  closeBackupModal: () => void;
}

const MuseumUIContext = createContext<MuseumUIContextValue | null>(null);

export function MuseumUIProvider({
  initialProfile,
  children,
}: {
  initialProfile: ProfilePayload;
  children: React.ReactNode;
}) {
  const [profile, setProfile] = useState<ProfilePayload | null>(initialProfile);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiContext, setAiContext] = useState<PaleontologistContext>({
    contextType: "general",
    contextSlug: null,
    contextLabel: "Museo STRATA",
  });
  const [backupOpen, setBackupOpen] = useState(false);

  const refreshProfile = useCallback(async () => {
    try {
      const res = await fetch("/api/profile", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as ProfilePayload;
        setProfile(data);
      }
    } catch {
      // Keep current profile snapshot if offline
    }
  }, []);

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
