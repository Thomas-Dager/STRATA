"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { MythVsScienceCard } from "@/components/paths/MythVsScienceCard";
import { QuizEngine } from "@/components/paths/QuizEngine";
import {
  CompletionSummary,
  type CompletionResultDTO,
} from "@/components/paths/CompletionSummary";
import { useMuseumUI } from "@/components/layout/MuseumUIContext";
import type { LessonDTO, QuizSubmissionAnswer } from "@/types/museum";

export function LessonReaderClient({ lesson }: { lesson: LessonDTO }) {
  const router = useRouter();
  const { openPaleontologist, refreshProfile } = useMuseumUI();

  const [step, setStep] = useState<"reading" | "quiz" | "summary">("reading");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<CompletionResultDTO | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
          Duda con Paleontólogo IA
        </button>
      </div>

      <header className="museum-card p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-mono uppercase tracking-wider text-[#D99B38]">
            Lección 0{lesson.order} · +{lesson.xpReward} XP
          </span>
          {lesson.completed && (
            <span className="inline-flex items-center gap-1 text-xs font-mono text-[#2FA889]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Completada (Mejor marca: {lesson.bestScore}%)
            </span>
          )}
        </div>

        <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#F3EFE6]">
          {lesson.title}
        </h1>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-mono text-[#9AA4B2]">
            Desbloquea / mejora:
          </span>
          {lesson.linkedDinosaurs.map((d) => (
            <Link
              key={d.slug}
              href={`/dinodex/${d.slug}`}
              className="text-xs font-serif-editorial italic px-2.5 py-0.5 rounded-full bg-[#0E1218] border border-[#252D3A] hover:border-[#D99B38]/50 text-[#F3EFE6]"
            >
              {d.name}
            </Link>
          ))}
        </div>
      </header>

      {/* Step Indicator */}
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
          1. Expedición Editorial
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
          2. Evaluación Científica ({lesson.questions.length} preguntas)
        </button>
      </div>

      {/* Content Stages */}
      {step === "reading" && (
        <div className="space-y-5">
          {lesson.sections.map((section) => {
            if (section.type === "myth_vs_science") {
              return (
                <MythVsScienceCard
                  key={section.id}
                  title={section.title}
                  body={section.body}
                  mythText={section.mythText ?? ""}
                  scienceText={section.scienceText ?? ""}
                />
              );
            }

            if (section.type === "key_fact") {
              return (
                <div
                  key={section.id}
                  className="p-5 rounded-2xl bg-[#D99B38]/10 border border-[#D99B38]/35 space-y-2"
                >
                  <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#D99B38]">
                    <Sparkles className="w-4 h-4" />
                    <span>{section.title}</span>
                  </div>
                  <p className="text-sm sm:text-base text-[#F3EFE6] leading-relaxed">
                    {section.body}
                  </p>
                </div>
              );
            }

            return (
              <article key={section.id} className="museum-card p-6 space-y-3">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#2FA889]">
                  <BookOpen className="w-4 h-4" />
                  <span>{section.title}</span>
                </div>
                <p className="text-sm sm:text-base text-[#F3EFE6]/90 leading-relaxed">
                  {section.body}
                </p>
                {section.highlight && (
                  <p className="text-xs sm:text-sm text-[#D99B38] border-l-2 border-[#D99B38] pl-3 py-0.5">
                    {section.highlight}
                  </p>
                )}
              </article>
            );
          })}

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
