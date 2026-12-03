"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Bot,
  Compass,
  Flame,
  HardDriveDownload,
  Map,
  Sparkles,
  Bone,
} from "lucide-react";
import { useMuseumUI } from "@/components/layout/MuseumUIContext";
import { PaleoArtwork } from "@/components/dinodex/PaleoArtwork";
import type { DinosaurSummaryDTO, ProfilePayload } from "@/types/museum";

export function MuseumHallClient({
  initialProfile,
  recentDiscoveries,
}: {
  initialProfile: ProfilePayload;
  recentDiscoveries: DinosaurSummaryDTO[];
}) {
  const { profile: liveProfile, openPaleontologist, openBackupModal } =
    useMuseumUI();
  const profile = liveProfile ?? initialProfile;

  return (
    <div className="space-y-8">
      {/* Editorial Hero / Curator Header */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="museum-card p-6 sm:p-8 relative overflow-hidden"
      >
        <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#D99B38]/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-[#D99B38]">
              <span>Sala Principal del Museo</span>
              <span>·</span>
              <span>{profile.rankTitle}</span>
            </div>
            <h1 className="font-serif-editorial text-3xl sm:text-5xl font-semibold text-[#F3EFE6] leading-tight">
              Bienvenido al archivo,{" "}
              <span className="italic text-[#D99B38]">{profile.displayName}</span>
            </h1>
            <p className="text-sm sm:text-base text-[#9AA4B2] leading-relaxed">
              Explora 200 millones de años de evolución mesozoica con rigor científico actual:
              desmonta mitos populares, excava fósiles reales y reconstruye el DinoDex.
            </p>
          </div>

          {/* Curator Metrics Panel */}
          <div className="w-full lg:w-96 p-4 sm:p-5 rounded-2xl bg-[#0E1218] border border-[#252D3A] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-[#2FA889]" />
                <span className="text-xs font-mono uppercase tracking-wider text-[#9AA4B2]">
                  Progreso de Rango
                </span>
              </div>
              <button
                type="button"
                onClick={openBackupModal}
                className="text-[11px] font-mono text-[#9AA4B2] hover:text-[#D99B38] inline-flex items-center gap-1 transition-colors"
              >
                <HardDriveDownload className="w-3.5 h-3.5" />
                Respaldo JSON
              </button>
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-xl font-semibold text-[#F3EFE6]">
                {profile.xp} <span className="text-xs font-mono text-[#D99B38]">XP</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#13171E] border border-[#252D3A] text-xs font-mono text-[#D99B38]">
                <Flame className="w-3.5 h-3.5" />
                Racha: {profile.currentStreak}d (máx {profile.longestStreak}d)
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="h-2 w-full rounded-full bg-[#13171E] overflow-hidden border border-[#252D3A]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#D99B38] to-[#2FA889] transition-all duration-500"
                  style={{ width: `${profile.rankProgress.progressPercent}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] font-mono text-[#9AA4B2]">
                <span>{profile.rankProgress.rankTitle}</span>
                {profile.rankProgress.nextRankTitle ? (
                  <span>
                    -{profile.rankProgress.xpToNext} XP → {profile.rankProgress.nextRankTitle}
                  </span>
                ) : (
                  <span className="text-[#2FA889]">Rango máximo alcanzado</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Primary Action Grid: Next Expedition + Daily Fact */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Next Lesson */}
        <div className="lg:col-span-7 museum-card p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#2FA889]">
                <Compass className="w-4 h-4" />
                Continúa tu Expedición
              </span>
              <span className="text-xs font-mono text-[#9AA4B2]">
                {profile.stats.completedLessons}/{profile.stats.totalLessons} lecciones
              </span>
            </div>

            {profile.nextLesson ? (
              <>
                <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#F3EFE6]">
                  {profile.nextLesson.lessonTitle}
                </h2>
                <p className="text-sm text-[#9AA4B2]">
                  Ruta activa:{" "}
                  <span className="text-[#F3EFE6] font-medium">
                    {profile.nextLesson.pathTitle}
                  </span>{" "}
                  · Recompensa hasta{" "}
                  <span className="font-mono text-[#D99B38]">
                    +{profile.nextLesson.xpReward} XP
                  </span>
                </p>
              </>
            ) : (
              <>
                <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#F3EFE6]">
                  ¡Has completado todas las rutas de expedición!
                </h2>
                <p className="text-sm text-[#9AA4B2]">
                  Puedes repetir quizzes para perfeccionar tu puntuación o completar las
                  reconstrucciones del DinoDex al nivel 3.
                </p>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {profile.nextLesson ? (
              <Link
                href={`/paths/${profile.nextLesson.pathSlug}/${profile.nextLesson.lessonSlug}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D99B38] hover:bg-[#e5a843] text-[#0B0D10] font-semibold text-sm transition-colors"
              >
                Iniciar lección
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <Link
                href="/paths"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2FA889] hover:bg-[#36bd9a] text-[#0B0D10] font-semibold text-sm transition-colors"
              >
                Revisar rutas
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}

            <Link
              href="/explore"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1A2029] hover:bg-[#222a36] border border-[#252D3A] text-sm font-medium text-[#F3EFE6] transition-colors"
            >
              <Map className="w-4 h-4 text-[#4F86C6]" />
              Mapa & Línea de Tiempo
            </Link>
          </div>
        </div>

        {/* Daily Fact */}
        <div className="lg:col-span-5 museum-card p-6 flex flex-col justify-between gap-4 border-t-2 border-t-[#D99B38]/60">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#D99B38]">
                <Sparkles className="w-4 h-4" />
                Hallazgo del Día
              </span>
              <span
                className="text-[11px] font-mono px-2 py-0.5 rounded-full border"
                style={{
                  borderColor: `${profile.dailyFact.periodColor}66`,
                  color: profile.dailyFact.periodColor,
                }}
              >
                {profile.dailyFact.periodName}
              </span>
            </div>

            <h3 className="font-serif-editorial italic text-xl font-semibold text-[#F3EFE6]">
              {profile.dailyFact.dinosaurName}
            </h3>
            <p className="text-sm text-[#9AA4B2] leading-relaxed">
              {profile.dailyFact.fact}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#252D3A]">
            <Link
              href={`/dinodex/${profile.dailyFact.dinosaurSlug}`}
              className="text-xs font-medium text-[#D99B38] hover:underline inline-flex items-center gap-1"
            >
              Abrir ficha del espécimen
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={() =>
                openPaleontologist({
                  contextType: "dinosaur",
                  contextSlug: profile.dailyFact.dinosaurSlug,
                  contextLabel: profile.dailyFact.dinosaurName,
                })
              }
              className="text-xs font-mono text-[#9AA4B2] hover:text-[#F3EFE6] inline-flex items-center gap-1"
            >
              <Bot className="w-3.5 h-3.5 text-[#D99B38]" />
              Preguntar IA
            </button>
          </div>
        </div>
      </div>

      {/* DinoDex Museum Progress */}
      <section className="museum-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif-editorial text-2xl font-semibold text-[#F3EFE6] flex items-center gap-2">
              <Bone className="w-5 h-5 text-[#D99B38]" />
              Archivo del Museo DinoDex
            </h2>
            <p className="text-xs text-[#9AA4B2]">
              {profile.stats.discoveredSpecies} de {profile.stats.totalSpecies} especies
              excavadas · {profile.stats.reconstructedSpecies} reconstrucciones científicas
              completas ({profile.stats.masteryPercent}% dominio global)
            </p>
          </div>
          <Link
            href="/dinodex"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#D99B38] hover:underline"
          >
            Explorar galería completa
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {profile.stats.byPeriod.map((period) => {
            const pct =
              period.total === 0
                ? 0
                : Math.round((period.discovered / period.total) * 100);
            return (
              <Link
                key={period.slug}
                href={`/dinodex?period=${period.slug}`}
                className="p-4 rounded-xl bg-[#0E1218] border border-[#252D3A] hover:border-[#3A4659] transition-colors space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span
                    className="font-serif-editorial text-lg font-semibold"
                    style={{ color: period.colorHex }}
                  >
                    {period.name}
                  </span>
                  <span className="text-xs font-mono text-[#9AA4B2]">
                    {period.discovered}/{period.total} excavados
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#13171E] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: period.colorHex }}
                  />
                </div>
                <p className="text-[11px] font-mono text-[#9AA4B2]">
                  {period.reconstructed} reconstrucciones completas
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Scientific Discoveries Showcase */}
      {recentDiscoveries.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif-editorial text-2xl font-semibold text-[#F3EFE6]">
                Vitrina de Ciencia Reciente
              </h2>
              <p className="text-xs text-[#9AA4B2]">
                Hallazgos y revisiones modernas (2017–2024) que reescribieron la paleontología
              </p>
            </div>
            <Link
              href="/dinodex?recent=true"
              className="text-xs font-mono text-[#2FA889] hover:underline"
            >
              Ver destacados →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentDiscoveries.map((dino) => (
              <Link
                key={dino.slug}
                href={`/dinodex/${dino.slug}`}
                className="group museum-card overflow-hidden hover:border-[#D99B38]/50 transition-all flex flex-col"
              >
                <div className="h-36">
                  <PaleoArtwork
                    name={dino.name}
                    clade={dino.clade}
                    epochLabel={dino.epochLabel}
                    periodName={dino.periodName}
                    periodColor={dino.periodColor}
                    paleoartPath={dino.paleoartPath}
                    silhouetteType={dino.silhouetteType}
                    masteryLevel={dino.masteryLevel === 0 ? 1 : dino.masteryLevel}
                    compact
                    className="w-full h-full"
                  />
                </div>
                <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-[#2FA889]">
                      <span>CIENCIA ACTUAL</span>
                      <span>{dino.discoveryYear}</span>
                    </div>
                    <h3 className="font-serif-editorial italic text-lg font-semibold text-[#F3EFE6] group-hover:text-[#D99B38] transition-colors">
                      {dino.name}
                    </h3>
                  </div>
                  <p className="text-xs text-[#9AA4B2] line-clamp-2">{dino.summary}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
