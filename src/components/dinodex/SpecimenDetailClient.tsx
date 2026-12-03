"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bot,
  CheckCircle2,
  Compass,
  Heart,
  MapPin,
  Pickaxe,
  ShieldAlert,
  Sparkles,
  Trophy,
} from "lucide-react";
import { MasteryBadge } from "@/components/dinodex/MasteryBadge";
import { PaleoMediaSwitcher } from "@/components/dinodex/PaleoMediaSwitcher";
import { ScaleComparatorSVG } from "@/components/dinodex/ScaleComparatorSVG";
import { useMuseumUI } from "@/components/layout/MuseumUIContext";
import { MASTERY_LABELS } from "@/lib/gamification";
import type { DinosaurSummaryDTO, MasteryLevel } from "@/types/museum";

interface RelatedLessonItem {
  lessonId: string;
  lessonSlug: string;
  lessonTitle: string;
  pathSlug: string;
  pathTitle: string;
  accentColor: string;
  targetMastery: number;
  completed: boolean;
}

export function SpecimenDetailClient({
  initialDino,
  relatedLessons,
}: {
  initialDino: DinosaurSummaryDTO;
  relatedLessons: RelatedLessonItem[];
}) {
  const router = useRouter();
  const { openPaleontologist, refreshProfile } = useMuseumUI();

  const [dino, setDino] = useState<DinosaurSummaryDTO>(initialDino);
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [challengeFeedback, setChallengeFeedback] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Build deterministic 3 options for mastery challenge where originalIndex === 0 is always true
  const challengeOptions = useMemo(() => {
    const distractorsPeriod = ["Triásico", "Jurásico", "Cretácico"].filter(
      (p) => p !== dino.periodName
    );
    const items = [
      {
        label: `${dino.periodName} · ${dino.diet} (${dino.formation})`,
        originalIndex: 0,
      },
      {
        label: `${distractorsPeriod[0] ?? "Jurásico"} · ${dino.diet} (Formación Solnhofen)`,
        originalIndex: 1,
      },
      {
        label: `${distractorsPeriod[1] ?? "Triásico"} · Piscívoro exclusivo (Antártida)`,
        originalIndex: 2,
      },
    ];
    // Deterministic rotation based on slug length so truth isn't always first button
    const shift = dino.slug.length % 3;
    return items.slice(shift).concat(items.slice(0, shift));
  }, [dino.periodName, dino.diet, dino.formation, dino.slug]);

  async function handleToggleFavorite() {
    const res = await fetch(`/api/dinodex/${dino.slug}/favorite`, {
      method: "PATCH",
    });
    if (res.ok) {
      const data = (await res.json()) as { isFavorite: boolean };
      setDino((prev) => ({ ...prev, isFavorite: data.isFavorite }));
    }
  }

  async function handleFieldExcavate() {
    setBusy(true);
    setChallengeFeedback(null);
    try {
      const res = await fetch(`/api/dinodex/${dino.slug}/excavate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "field_excavate" }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          masteryLevel: MasteryLevel;
          xpEarned: number;
        };
        setDino((prev) => ({ ...prev, masteryLevel: data.masteryLevel }));
        await refreshProfile();
        router.refresh();
        if (data.xpEarned > 0) {
          setChallengeFeedback(
            `¡Espécimen excavado! +${data.xpEarned} XP ganados.`
          );
        }
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleChallengeAnswer(originalIndex: number) {
    setBusy(true);
    setChallengeFeedback(null);
    try {
      const res = await fetch(`/api/dinodex/${dino.slug}/excavate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "mastery_challenge",
          selectedAnswer: originalIndex,
        }),
      });
      const data = (await res.json()) as {
        correct?: boolean;
        masteryLevel?: MasteryLevel;
        xpEarned?: number;
        message?: string;
      };

      if (data.correct && data.masteryLevel !== undefined) {
        setDino((prev) => ({ ...prev, masteryLevel: data.masteryLevel! }));
        setChallengeOpen(false);
        setChallengeFeedback(
          `¡Dominio ascendido a "${MASTERY_LABELS[data.masteryLevel]}"! (+${data.xpEarned ?? 0} XP)`
        );
        await refreshProfile();
        router.refresh();
      } else {
        setChallengeFeedback(
          data.message ?? "Respuesta incorrecta. Revisa la ficha científica."
        );
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dinodex"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-[#9AA4B2] hover:text-[#F3EFE6] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al DinoDex
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleToggleFavorite}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#13171E] border border-[#252D3A] hover:border-[#C85A3B]/50 text-xs font-medium text-[#F3EFE6] transition-colors"
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                dino.isFavorite ? "fill-[#C85A3B] text-[#C85A3B]" : "text-[#9AA4B2]"
              }`}
            />
            {dino.isFavorite ? "Favorito" : "Guardar"}
          </button>

          <button
            type="button"
            onClick={() =>
              openPaleontologist({
                contextType: "dinosaur",
                contextSlug: dino.slug,
                contextLabel: dino.name,
              })
            }
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#D99B38] hover:bg-[#e5a843] text-[#0B0D10] text-xs font-semibold transition-colors"
          >
            <Bot className="w-3.5 h-3.5" />
            Preguntar al Paleontólogo IA
          </button>
        </div>
      </div>

      {/* Specimen Header */}
      <section className="museum-card p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="text-xs font-mono px-2.5 py-0.5 rounded-full border"
                style={{
                  borderColor: `${dino.periodColor}66`,
                  color: dino.periodColor,
                }}
              >
                {dino.epochLabel}
              </span>
              <span className="text-xs font-mono text-[#9AA4B2]">
                {dino.clade}
              </span>
              {dino.isRecentDiscovery && (
                <span className="inline-flex items-center gap-1 text-xs font-mono px-2.5 py-0.5 rounded-full bg-[#2FA889]/15 border border-[#2FA889]/40 text-[#2FA889]">
                  <Sparkles className="w-3 h-3" />
                  Ciencia Reciente
                </span>
              )}
            </div>

            <h1 className="font-serif-editorial italic text-4xl sm:text-5xl font-semibold text-[#F3EFE6] leading-tight">
              {dino.name}
            </h1>
            <p className="text-sm text-[#9AA4B2]">
              <span className="font-mono text-[#D99B38]">{dino.pronunciation}</span>{" "}
              · Significado: &ldquo;{dino.meaning}&rdquo;
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-2">
            <MasteryBadge level={dino.masteryLevel} />
            {dino.masteryLevel === 0 ? (
              <button
                type="button"
                disabled={busy}
                onClick={handleFieldExcavate}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D99B38]/20 hover:bg-[#D99B38]/30 border border-[#D99B38]/50 text-xs font-semibold text-[#D99B38] transition-colors"
              >
                <Pickaxe className="w-3.5 h-3.5" />
                Excavar en campo (+25 XP)
              </button>
            ) : dino.masteryLevel < 3 ? (
              <button
                type="button"
                onClick={() => setChallengeOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2FA889]/15 hover:bg-[#2FA889]/25 border border-[#2FA889]/40 text-xs font-semibold text-[#2FA889] transition-colors"
              >
                <Trophy className="w-3.5 h-3.5" />
                Superar Reto de Dominio (+25 XP)
              </button>
            ) : (
              <span className="text-xs font-mono text-[#2FA889]">
                ✓ Espécimen completamente reconstruido
              </span>
            )}
          </div>
        </div>

        {challengeOpen && (
          <div className="p-4 rounded-xl bg-[#0E1218] border border-[#2FA889]/40 space-y-3">
            <p className="text-sm font-medium text-[#F3EFE6]">
              Reto rápido de curador: ¿Cuál es la ficha estratigráfica y ecológica correcta de{" "}
              <span className="italic">{dino.name}</span>?
            </p>
            <div className="grid grid-cols-1 gap-2">
              {challengeOptions.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  disabled={busy}
                  onClick={() => handleChallengeAnswer(opt.originalIndex)}
                  className="text-left px-3.5 py-2.5 rounded-xl bg-[#13171E] hover:bg-[#1A2029] border border-[#252D3A] hover:border-[#2FA889]/50 text-xs sm:text-sm text-[#F3EFE6] transition-colors"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {challengeFeedback && (
          <div className="p-3 rounded-xl bg-[#1A2029] border border-[#D99B38]/40 text-xs font-medium text-[#F3EFE6]">
            {challengeFeedback}
          </div>
        )}

        <p className="text-sm sm:text-base text-[#F3EFE6]/90 leading-relaxed pt-1">
          {dino.summary}
        </p>

        {/* Key Quick Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="p-3 rounded-xl bg-[#0E1218] border border-[#252D3A]">
            <p className="text-[10px] font-mono uppercase text-[#9AA4B2]">Dieta</p>
            <p className="text-sm font-semibold text-[#F3EFE6]">{dino.diet}</p>
          </div>
          <div className="p-3 rounded-xl bg-[#0E1218] border border-[#252D3A]">
            <p className="text-[10px] font-mono uppercase text-[#9AA4B2]">Yacimiento</p>
            <p className="text-sm font-semibold text-[#F3EFE6] truncate">
              {dino.regionName}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#0E1218] border border-[#252D3A]">
            <p className="text-[10px] font-mono uppercase text-[#9AA4B2]">Formación</p>
            <p className="text-sm font-semibold text-[#F3EFE6] truncate">
              {dino.formation}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#0E1218] border border-[#252D3A]">
            <p className="text-[10px] font-mono uppercase text-[#9AA4B2]">
              Descubrimiento
            </p>
            <p className="text-sm font-semibold text-[#F3EFE6] font-mono">
              {dino.discoveryYear}
            </p>
          </div>
        </div>
      </section>

      {/* Visual Hybrid Media + Scale Comparator */}
      <div className="grid grid-cols-1 gap-6">
        <PaleoMediaSwitcher
          slug={dino.slug}
          name={dino.name}
          clade={dino.clade}
          epochLabel={dino.epochLabel}
          periodName={dino.periodName}
          periodColor={dino.periodColor}
          paleoartPath={dino.paleoartPath}
          silhouetteType={dino.silhouetteType}
          masteryLevel={dino.masteryLevel}
          lengthMeters={dino.lengthMeters}
        />

        <ScaleComparatorSVG
          slug={dino.slug}
          name={dino.name}
          lengthMeters={dino.lengthMeters}
          heightMeters={dino.heightMeters}
          weightKg={dino.weightKg}
          silhouetteType={dino.silhouetteType}
          periodColor={dino.periodColor}
        />
      </div>

      {/* Myth vs Modern Science */}
      <section className="museum-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-[#C85A3B]" />
          <h2 className="font-serif-editorial text-2xl font-semibold text-[#F3EFE6]">
            Mito vs. Ciencia Actual: {dino.mythTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#C85A3B]/10 border border-[#C85A3B]/35 space-y-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#E58A70]">
              Mito Popular
            </span>
            <p className="text-sm text-[#F3EFE6]/90 leading-relaxed">{dino.mythText}</p>
          </div>

          <div className="p-4 rounded-xl bg-[#2FA889]/10 border border-[#2FA889]/35 space-y-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#2FA889]">
              Evidencia Científica Moderna
            </span>
            <p className="text-sm text-[#F3EFE6]/90 leading-relaxed">
              {dino.scienceRealityText}
            </p>
          </div>
        </div>
      </section>

      {/* Paleobiology & Modern Science */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="museum-card p-6 space-y-2.5">
          <h2 className="font-serif-editorial text-2xl font-semibold text-[#F3EFE6]">
            Paleobiología y Anatomía
          </h2>
          <p className="text-sm text-[#9AA4B2] leading-relaxed">
            {dino.paleobiology}
          </p>
        </section>

        <section className="museum-card p-6 space-y-2.5">
          <h2 className="font-serif-editorial text-2xl font-semibold text-[#D99B38]">
            Investigación Contemporánea
          </h2>
          <p className="text-sm text-[#9AA4B2] leading-relaxed">
            {dino.modernScience}
          </p>
        </section>
      </div>

      {/* Curious Facts & Related Expedition Paths */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 museum-card p-6 space-y-3">
          <h2 className="font-serif-editorial text-2xl font-semibold text-[#F3EFE6]">
            Datos de Archivo Verificados
          </h2>
          <ul className="space-y-2.5">
            {dino.curiousFacts.map((fact, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 text-sm text-[#9AA4B2] leading-relaxed"
              >
                <span className="font-mono text-xs text-[#D99B38] mt-0.5">
                  0{idx + 1}.
                </span>
                <span>{fact}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="lg:col-span-5 museum-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-editorial text-2xl font-semibold text-[#F3EFE6] flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#2FA889]" />
              Rutas Vinculadas
            </h2>
            <Link
              href={`/explore?period=${dino.periodSlug}`}
              className="text-xs font-mono text-[#4F86C6] hover:underline inline-flex items-center gap-1"
            >
              <MapPin className="w-3 h-3" />
              Ver en mapa
            </Link>
          </div>

          <div className="space-y-2.5">
            {relatedLessons.map((lesson) => (
              <Link
                key={lesson.lessonId}
                href={`/paths/${lesson.pathSlug}/${lesson.lessonSlug}`}
                className="block p-3.5 rounded-xl bg-[#0E1218] border border-[#252D3A] hover:border-[#D99B38]/50 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-[#9AA4B2]">
                    {lesson.pathTitle}
                  </span>
                  {lesson.completed && (
                    <CheckCircle2 className="w-4 h-4 text-[#2FA889] shrink-0" />
                  )}
                </div>
                <p className="text-sm font-medium text-[#F3EFE6] mt-0.5">
                  {lesson.lessonTitle}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
