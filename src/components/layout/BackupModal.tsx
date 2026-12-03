"use client";

import React, { useRef, useState } from "react";
import {
  Download,
  Upload,
  RotateCcw,
  X,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { AUTOSAVE_KEY, useMuseumUI } from "@/components/layout/MuseumUIContext";

export function BackupModal() {
  const { profile, backupOpen, closeBackupModal, refreshProfile } = useMuseumUI();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [displayName, setDisplayName] = useState(profile?.displayName ?? "Curador");
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );
  const [confirmReset, setConfirmReset] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!backupOpen) return null;

  async function handleSaveName(e: React.FormEvent) {
    e.preventDefault();
    if (!displayName.trim()) return;
    setBusy(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: displayName.trim() }),
      });
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        throw new Error(d.error || "No se pudo guardar el nombre");
      }
      await refreshProfile({ forceOverwriteAutosave: true });
      router.refresh();
      setStatusMsg({ type: "ok", text: "Nombre del curador actualizado." });
    } catch (err) {
      setStatusMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Error al actualizar.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setStatusMsg(null);
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const res = await fetch("/api/profile/backup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        throw new Error(err.error || "Archivo de respaldo inválido");
      }
      await refreshProfile({ forceOverwriteAutosave: true });
      router.refresh();
      setStatusMsg({
        type: "ok",
        text: "Progreso restaurado correctamente desde el archivo JSON.",
      });
    } catch (err) {
      setStatusMsg({
        type: "err",
        text:
          err instanceof Error
            ? err.message
            : "No se pudo leer o validar el archivo JSON.",
      });
    } finally {
      setBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleResetMuseum() {
    setBusy(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/profile/backup", { method: "DELETE" });
      if (!res.ok) throw new Error("Error reiniciando progreso");
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(AUTOSAVE_KEY);
      }
      await refreshProfile({ forceOverwriteAutosave: true });
      router.refresh();
      setConfirmReset(false);
      setStatusMsg({
        type: "ok",
        text: "Progreso del museo reiniciado a estado inicial.",
      });
    } catch {
      setStatusMsg({
        type: "err",
        text: "No se pudo reiniciar el progreso.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Perfil local y respaldo del museo"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeBackupModal();
      }}
    >
      <div className="w-full max-w-lg museum-card-elevated p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-[#252D3A] pb-3">
          <div>
            <h2 className="font-serif-editorial text-2xl font-semibold text-[#F3EFE6]">
              Archivo del Curador
            </h2>
            <p className="text-xs text-[#9AA4B2]">
              Persistencia local en SQLite con respaldo portátil JSON
            </p>
          </div>
          <button
            type="button"
            onClick={closeBackupModal}
            aria-label="Cerrar modal"
            className="p-2 rounded-lg text-[#9AA4B2] hover:text-[#F3EFE6] hover:bg-[#13171E]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Display Name */}
        <form onSubmit={handleSaveName} className="space-y-2">
          <label
            htmlFor="curator-name"
            className="block text-xs font-mono uppercase tracking-wider text-[#9AA4B2]"
          >
            Nombre del Curador
          </label>
          <div className="flex gap-2">
            <input
              id="curator-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={40}
              className="flex-1 rounded-xl bg-[#0B0D10] border border-[#252D3A] focus:border-[#D99B38] focus:outline-none px-3.5 py-2 text-sm text-[#F3EFE6]"
            />
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-xl bg-[#252D3A] hover:bg-[#313b4c] text-sm font-medium text-[#F3EFE6] inline-flex items-center gap-1.5 transition-colors"
            >
              <UserCheck className="w-4 h-4 text-[#2FA889]" />
              Guardar
            </button>
          </div>
        </form>

        {/* Export / Import */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <a
            href="/api/profile/backup"
            download
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#D99B38]/15 hover:bg-[#D99B38]/25 border border-[#D99B38]/40 text-sm font-medium text-[#F3EFE6] transition-colors"
          >
            <Download className="w-4 h-4 text-[#D99B38]" />
            Exportar Progreso (.json)
          </a>

          <button
            type="button"
            disabled={busy}
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#2FA889]/15 hover:bg-[#2FA889]/25 border border-[#2FA889]/40 text-sm font-medium text-[#F3EFE6] transition-colors"
          >
            <Upload className="w-4 h-4 text-[#2FA889]" />
            Importar Respaldo (.json)
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>

        {/* Reset */}
        <div className="pt-2 border-t border-[#252D3A]">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="text-xs text-[#9AA4B2] hover:text-[#C85A3B] inline-flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar progreso del museo
            </button>
          ) : (
            <div className="p-3 rounded-xl bg-[#C85A3B]/15 border border-[#C85A3B]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-[#F3EFE6]">
                <AlertTriangle className="w-4 h-4 text-[#C85A3B] shrink-0" />
                <span>¿Borrar XP, racha y excavaciones?</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 rounded-lg bg-[#13171E] text-xs text-[#9AA4B2]"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleResetMuseum}
                  className="px-3 py-1.5 rounded-lg bg-[#C85A3B] text-xs font-semibold text-white"
                >
                  Sí, reiniciar
                </button>
              </div>
            </div>
          )}
        </div>

        {statusMsg && (
          <div
            className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
              statusMsg.type === "ok"
                ? "bg-[#2FA889]/15 border-[#2FA889]/40 text-[#F3EFE6]"
                : "bg-[#C85A3B]/15 border-[#C85A3B]/40 text-[#F3EFE6]"
            }`}
          >
            {statusMsg.type === "ok" ? (
              <CheckCircle2 className="w-4 h-4 text-[#2FA889] shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-[#C85A3B] shrink-0" />
            )}
            <span>{statusMsg.text}</span>
          </div>
        )}
      </div>
    </div>
  );
}
