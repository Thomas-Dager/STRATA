"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Compass,
  Microscope,
  Sparkles,
  Layers,
} from "lucide-react";
import { MythVsScienceCard } from "@/components/paths/MythVsScienceCard";
import { QuizEngine } from "@/components/paths/QuizEngine";
import {
  CompletionSummary,
  type CompletionResultDTO,
} from "@/components/paths/CompletionSummary";
import { useMuseumUI } from "@/components/layout/MuseumUIContext";
import type {
  LessonDTO,
  LessonEditorialSection,
  QuizSubmissionAnswer,
} from "@/types/museum";

function SceneCard({ section }: { section: LessonEditorialSection }) {
  if (section.type === "myth_vs_science") {
    return (
      <div className="space-y-3">
        {section.sceneTag && (
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#C85A3B]">
            {section.sceneTag}
          </p>
        )}
        <MythVsScienceCard
          title={section.title}
          body={section.body}
          mythText={section.mythText ?? ""}
          scienceText={section.scienceText ?? ""}
        />
      </div>
    );
  }

  if (section.type === "key_fact") {
    return (
      <div className="p-6 rounded-2xl bg-gradient-to-br from-[#D99B38]/12 to-[#13171E] border border-[#D99B38]/40 space-y-3">
        {section.sceneTag && (
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#D99B38]">
            {section.sceneTag}
          </p>
        )}
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#D99B38]">
          <Sparkles className="w-4 h-4" />
          <span>{section.title}</span>
        </div>
        <p className="text-sm sm:text-base text-[#F3EFE6] leading-relaxed whitespace-pre-line">
          {section.body}
        </p>
        {section.fossilEvidence && (
          <div className="pt-2 border-t border-[#D99B38]/25 flex items-start gap-2 text-xs text-[#9AA4B2]">
            <Microscope className="w-4 h-4 text-[#2FA889] shrink-0 mt-0.5" />
            <span>
              <strong className="text-[#2FA889]">Evidencia directa:</strong>{" "}
              {section.fossilEvidence}
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <article className="museum-card p-6 sm:p-8 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-[#2FA889]">
          <BookOpen className="w-4 h-4" />
          <span>{section.sceneTag || section.title}</span>
        </div>
      </div>

      <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#F3EFE6] leading-snug">
        {section.title}
      </h2>

      {section.eraContext && (
        <div className="p-3 rounded-xl bg-[#0E1218] border border-[#252D3A] flex items-start gap-2.5 text-xs text-[#9AA4B2]">
          <Compass className="w-4 h-4 text-[#D99B38] shrink-0 mt-0.5" />
          <span>{section.eraContext}</span>
        </div>
      )}

      <div className="text-sm sm:text-base text-[#F3EFE6]/92 leading-[1.8] space-y-3 whitespace-pre-line">
        {section.body}
      </div>

      {section.highlight && (
        <blockquote className="text-xs sm:text-sm text-[#D99B38] border-l-2 border-[#D99B38] pl-4 py-1 bg-[#D99B38]/5 rounded-r-lg">
          {section.highlight}
        </blockquote>
      )}

      {section.fossilEvidence && (
        <div className="p-3.5 rounded-xl bg-[#2FA889]/10 border border-[#2FA889]/30 flex items-start gap-2.5 text-xs text-[#F3EFE6]/90">
          <Microscope className="w-4 h-4 text-[#2FA889] shrink-0 mt-0.5" />
          <span>
            <strong className="text-[#2FA889] font-mono uppercase text-[11px] mr-1.5">
              Cómo lo sabemos:
            </strong>
            {section.fossilEvidence}
          </span>
        </div>
      )}
    </article>
  );
}

export function LessonReaderClient({ lesson }: { lesson: LessonDTO }) {
  const router = useRouter();
  const { openPaleontologist, refreshProfile } = useMuseumUI();

  const [step, setStep] = useState<"reading" | "quiz" | "summary">("reading");
  const [sceneIndex, setSceneIndex] = useState(0);
  const [viewAllScenes, setViewAllScenes] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<CompletionResultDTO | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const totalScenes = lesson.sections.length;
  const activeSection = lesson.sections[sceneIndex] ?? lesson.sections[0];

  async function handleQuizSubmit(answers: QuizSubmissionAnswer[]) {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/lessons/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: lesson.id,
          answers,
        }),
      });
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        throw new Error(d.error ?? "No se pudo evaluar el quiz");
      }
      const data = (await res.json()) as CompletionResultDTO;
      setResult(data);
      setStep("summary");
      await refreshProfile();
      router.refresh();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Error enviando respuestas."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Navigation & Lesson Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/paths/${lesson.pathSlug}`}
          className="inline-flex items-center gap-1.5 text-xs font-mono text-[#9AA4B2] hover:text-[#F3EFE6] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a {lesson.pathTitle}
        </Link>

        <button
          type="button"
          onClick={() =>
            openPaleontologist({
              contextType: "lesson",
              contextSlug: lesson.slug,
              contextLabel: lesson.title,
            })
          }
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#13171E] hover:bg-[#1A2029] border border-[#D99B38]/40 text-xs font-medium text-[#F3EFE6] transition-colors"
        >
          <Bot className="w-3.5 h-3.5 text-[#D99B38]" />
          Profundizar con Paleontólogo IA
        </button>
      </div>

      <header className="museum-card p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-mono uppercase tracking-wider text-[#D99B38]">
            Capítulo 0{lesson.order} · +{lesson.xpReward} XP
          </span>
          {lesson.completed && (
            <span className="inline-flex items-center gap-1 text-xs font-mono text-[#2FA889]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Completado (Mejor marca: {lesson.bestScore}%)
            </span>
          )}
        </div>

        <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#F3EFE6]">
          {lesson.title}
        </h1>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-mono text-[#9AA4B2]">
            Especímenes de este capítulo ({lesson.linkedDinosaurs.length}):
          </span>
          {lesson.linkedDinosaurs.slice(0, 6).map((d) => (
            <Link
              key={d.slug}
              href={`/dinodex/${d.slug}`}
              className="text-xs font-serif-editorial italic px-2.5 py-0.5 rounded-full bg-[#0E1218] border border-[#252D3A] hover:border-[#D99B38]/50 text-[#F3EFE6]"
            >
              {d.name}
            </Link>
          ))}
          {lesson.linkedDinosaurs.length > 6 && (
            <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-[#0E1218] border border-[#D99B38]/35 text-[#D99B38]">
              +{lesson.linkedDinosaurs.length - 6} especies del clado
            </span>
          )}
        </div>
      </header>

      {/* Stage Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-mono">
          <button
            type="button"
            onClick={() => setStep("reading")}
            className={`px-3 py-1.5 rounded-lg border transition-colors ${
              step === "reading"
                ? "bg-[#D99B38]/20 border-[#D99B38] text-[#D99B38]"
                : "bg-[#13171E] border-[#252D3A] text-[#9AA4B2]"
            }`}
          >
            1. Crónica de Campo ({totalScenes} escenas)
          </button>
          <span className="text-[#252D3A]">→</span>
          <button
            type="button"
            onClick={() => setStep("quiz")}
            className={`px-3 py-1.5 rounded-lg border transition-colors ${
              step === "quiz" || step === "summary"
                ? "bg-[#2FA889]/20 border-[#2FA889] text-[#2FA889]"
                : "bg-[#13171E] border-[#252D3A] text-[#9AA4B2]"
            }`}
          >
            2. Evaluación ({lesson.questions.length} preguntas)
          </button>
        </div>

        {step === "reading" && (
          <button
            type="button"
            onClick={() => setViewAllScenes((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#13171E] border border-[#252D3A] hover:border-[#D99B38]/40 text-xs font-mono text-[#9AA4B2] hover:text-[#F3EFE6] transition-colors"
          >
            <Layers className="w-3.5 h-3.5 text-[#D99B38]" />
            {viewAllScenes ? "Modo escena por escena" : "Ver crónica completa"}
          </button>
        )}
      </div>

      {/* Content Stages */}
      {step === "reading" && (
        <div className="space-y-5">
          {viewAllScenes ? (
            lesson.sections.map((section) => (
              <SceneCard key={section.id} section={section} />
            ))
          ) : (
            <>
              {/* Scene Progress Dots */}
              <div className="flex items-center justify-between gap-3 px-1">
                <span className="text-xs font-mono text-[#9AA4B2]">
                  Escena {sceneIndex + 1} de {totalScenes}
                </span>
                <div className="flex items-center gap-1.5">
                  {lesson.sections.map((sec, idx) => (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => setSceneIndex(idx)}
                      aria-label={`Ir a escena ${idx + 1}: ${sec.title}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === sceneIndex
                          ? "w-7 bg-[#D99B38]"
                          : idx < sceneIndex
                          ? "w-2.5 bg-[#2FA889]"
                          : "w-2.5 bg-[#252D3A]"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <AnimatePresence mode="wait">
                {activeSection && (
                  <motion.div
                    key={activeSection.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                  >
                    <SceneCard section={activeSection} />
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  disabled={sceneIndex === 0}
                  onClick={() => setSceneIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#13171E] hover:bg-[#1A2029] border border-[#252D3A] text-sm font-medium text-[#F3EFE6] disabled:opacity-35 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Escena anterior
                </button>

                {sceneIndex < totalScenes - 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setSceneIndex((i) => Math.min(totalScenes - 1, i + 1))
                    }
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D99B38] hover:bg-[#e5a843] text-[#0B0D10] font-semibold text-sm transition-colors"
                  >
                    Siguiente escena
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setStep("quiz")}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#2FA889] hover:bg-[#36bd9a] text-[#0B0D10] font-semibold text-sm transition-colors"
                  >
                    Ir al Quiz de Expedición
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </>
          )}

          {viewAllScenes && (
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setStep("quiz")}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#2FA889] hover:bg-[#36bd9a] text-[#0B0D10] font-semibold text-sm transition-colors"
              >
                Ir al Quiz de Expedición
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {step === "quiz" && (
        <div className="space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-[#C85A3B]/15 border border-[#C85A3B]/40 text-xs text-[#F3EFE6]">
              {errorMsg}
            </div>
          )}
          <QuizEngine
            questions={lesson.questions}
            submitting={submitting}
            onSubmit={handleQuizSubmit}
          />
        </div>
      )}

      {step === "summary" && result && (
        <CompletionSummary
          result={result}
          questions={lesson.questions}
          pathSlug={lesson.pathSlug}
          onRetry={() => {
            setResult(null);
            setStep("quiz");
          }}
        />
      )}
    </div>
  );
}
