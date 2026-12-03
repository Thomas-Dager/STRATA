"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Flame,
  Landmark,
  Map,
  Bot,
  Bone,
  HardDriveDownload,
  Award,
} from "lucide-react";
import { useMuseumUI } from "@/components/layout/MuseumUIContext";
import { PaleontologistDrawer } from "@/components/ai/PaleontologistDrawer";
import { BackupModal } from "@/components/layout/BackupModal";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Sala Principal", shortLabel: "Museo", icon: Landmark },
  { href: "/paths", label: "Rutas de Expedición", shortLabel: "Rutas", icon: Compass },
  { href: "/explore", label: "Exploración", shortLabel: "Explorar", icon: Map },
  { href: "/dinodex", label: "Museo DinoDex", shortLabel: "DinoDex", icon: Bone },
];

export function MuseumShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { profile, openPaleontologist, openBackupModal } = useMuseumUI();

  const isNavActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="min-h-dvh flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 lg:w-72 md:flex-col md:fixed md:inset-y-0 border-r border-[#252D3A] bg-[#0E1116]/95 backdrop-blur-md z-30">
        <div className="p-6 border-b border-[#252D3A]">
          <Link href="/" className="group block">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#D99B38] to-[#C85A3B] p-[1px]">
                <div className="w-full h-full rounded-[11px] bg-[#0B0D10] flex items-center justify-center">
                  <Bone className="w-4 h-4 text-[#D99B38]" />
                </div>
              </div>
              <div>
                <span className="font-serif-editorial text-2xl font-bold tracking-wider text-[#F3EFE6] block leading-none">
                  STRATA
                </span>
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#9AA4B2]">
                  Museo Paleontológico
                </span>
              </div>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1.5" aria-label="Navegación principal">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-all",
                  active
                    ? "bg-[#1A2029] text-[#F3EFE6] border border-[#D99B38]/40 shadow-sm"
                    : "text-[#9AA4B2] hover:text-[#F3EFE6] hover:bg-[#13171E] border border-transparent"
                )}
              >
                <Icon
                  className={cn(
                    "w-4 h-4 shrink-0",
                    active ? "text-[#D99B38]" : "text-[#9AA4B2]"
                  )}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Curator Status Card */}
        <div className="p-4 border-t border-[#252D3A] space-y-3">
          {profile && (
            <div className="p-3.5 rounded-xl bg-[#13171E] border border-[#252D3A] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#F3EFE6] truncate">
                  {profile.displayName}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-mono text-[#D99B38]">
                  <Flame className="w-3.5 h-3.5" />
                  {profile.currentStreak}d
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono text-[#9AA4B2]">
                <span className="truncate text-[#2FA889]">{profile.rankTitle}</span>
                <span>{profile.xp} XP</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#0B0D10] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#D99B38] to-[#2FA889] transition-all duration-500"
                  style={{ width: `${profile.rankProgress.progressPercent}%` }}
                />
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => openPaleontologist()}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#D99B38]/15 hover:bg-[#D99B38]/25 border border-[#D99B38]/40 text-sm font-medium text-[#F3EFE6] transition-colors"
          >
            <Bot className="w-4 h-4 text-[#D99B38]" />
            <span>Paleontólogo IA</span>
          </button>

          <button
            type="button"
            onClick={openBackupModal}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-[#13171E] hover:bg-[#1A2029] border border-[#252D3A] text-xs font-mono text-[#9AA4B2] hover:text-[#F3EFE6] transition-colors"
          >
            <HardDriveDownload className="w-3.5 h-3.5" />
            <span>Respaldo JSON / Perfil</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 lg:pl-72 flex flex-col min-h-dvh pb-20 md:pb-0">
        {/* Top Persistent Header */}
        <header className="sticky top-0 z-20 border-b border-[#252D3A] bg-[#0B0D10]/85 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 md:hidden">
              <Link href="/" className="flex items-center gap-2">
                <Bone className="w-4 h-4 text-[#D99B38]" />
                <span className="font-serif-editorial text-xl font-bold tracking-wider text-[#F3EFE6]">
                  STRATA
                </span>
              </Link>
            </div>

            <div className="hidden md:flex items-center gap-2 text-xs font-mono text-[#9AA4B2]">
              <span className="w-2 h-2 rounded-full bg-[#2FA889]" />
              <span>ARCHIVO MESOZOICO · 251.9 – 66.0 Ma</span>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {profile && (
                <button
                  type="button"
                  onClick={openBackupModal}
                  className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#13171E] border border-[#252D3A] hover:border-[#D99B38]/40 text-xs transition-colors"
                  title="Abrir archivo del curador y respaldos"
                >
                  <Award className="w-3.5 h-3.5 text-[#2FA889] hidden sm:inline" />
                  <span className="font-mono text-[#F3EFE6]">{profile.xp} XP</span>
                  <span className="text-[#252D3A]">|</span>
                  <span className="inline-flex items-center gap-1 font-mono text-[#D99B38]">
                    <Flame className="w-3.5 h-3.5" />
                    {profile.currentStreak}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => openPaleontologist()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D99B38] hover:bg-[#e5a843] text-[#0B0D10] text-xs font-semibold transition-colors"
              >
                <Bot className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Consultar IA</span>
                <span className="sm:hidden">IA</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[#252D3A] bg-[#0E1116]/95 backdrop-blur-md"
        aria-label="Navegación móvil"
      >
        <div className="grid grid-cols-4 h-16">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors",
                  active ? "text-[#D99B38]" : "text-[#9AA4B2]"
                )}
              >
                <Icon className="w-4 h-4" />
                <span>{item.shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <PaleontologistDrawer />
      <BackupModal />
    </div>
  );
}
