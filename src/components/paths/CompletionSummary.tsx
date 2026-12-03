"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Award,
  CheckCircle2,
  Flame,
  Sparkles,
  XCircle,
  ArrowRight,
  Bone,
} from "lucide-react";
import { MasteryBadge } from "@/components/dinodex/MasteryBadge";
import type { MasteryLevel, QuestionFeedback, QuizQuestion } from "@/types/museum";

export interface CompletionResultDTO {
  score: number;
  correctCount: number;
  totalQuestions: number;
  xpEarned: number;
  totalXp: number;
  rankTitle: string;
  rankUp: boolean;
  currentStreak: number;
  unlockedSpecies: {
    slug: string;
    name: string;
    periodName: string;
    periodColor: string;
    previousMastery: number;
    newMastery: number;
  }[];
  feedbackPerQuestion: QuestionFeedback[];
}

export function CompletionSummary({
  result,
  questions,
  pathSlug,
  onRetry,
}: {
  result: CompletionResultDTO;
  questions: QuizQuestion[];
  pathSlug: string;
  onRetry: () => void;
}) {
  const [showAllSpecies, setShowAllSpecies] = useState(false);
  const visibleSpecies = showAllSpecies
    ? result.unlockedSpecies
    : result.unlockedSpecies.slice(0, 8);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Sober Museum Celebration Banner */}
      <div className="museum-card-elevated p-6 sm:p-8 border-t-2 border-t-[#2FA889] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#2FA889]">
              <Sparkles className="w-4 h-4" />
              Registro de Expedición Completado
            </span>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#F3EFE6]">
              Puntuación: {result.score}% ({result.correctCount}/
              {result.totalQuestions})
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="px-4 py-2 rounded-xl bg-[#D99B38]/15 border border-[#D99B38]/40 text-sm font-mono font-semibold text-[#D99B38]">
              +{result.xpEarned} XP
            </div>
            <div className="px-4 py-2 rounded-xl bg-[#13171E] border border-[#252D3A] text-sm font-mono text-[#F3EFE6] inline-flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-[#D99B38]" />
              {result.currentStreak}d
            </div>
          </div>
        </div>

        {result.rankUp && (
          <div className="p-3.5 rounded-xl bg-[#2FA889]/15 border border-[#2FA889]/40 flex items-center gap-2.5 text-sm text-[#F3EFE6]">
            <Award className="w-5 h-5 text-[#2FA889] shrink-0" />
            <span>
              ¡Ascenso de rango! Ahora eres{" "}
              <strong className="text-[#2FA889]">{result.rankTitle}</strong>.
            </span>
          </div>
        )}

        {/* Unlocked / Upgraded DinoDex Species */}
        {result.unlockedSpecies.length > 0 && (
          <div className="space-y-3 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-mono uppercase tracking-wider text-[#9AA4B2] flex items-center gap-1.5">
                <Bone className="w-4 h-4 text-[#D99B38]" />
                {result.unlockedSpecies.length} especímenes impactados en tu Museo DinoDex
              </h3>
              {result.unlockedSpecies.length > 8 && (
                <button
                  type="button"
                  onClick={() => setShowAllSpecies((v) => !v)}
                  className="text-xs font-mono text-[#D99B38] hover:underline"
                >
                  {showAllSpecies
                    ? "Mostrar resumen (8)"
                    : `Ver los ${result.unlockedSpecies.length} especímenes`}
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-96 overflow-y-auto pr-1">
              {visibleSpecies.map((sp) => (
                <Link
                  key={sp.slug}
                  href={`/dinodex/${sp.slug}`}
                  className="p-4 rounded-xl bg-[#0E1218] border border-[#252D3A] hover:border-[#D99B38]/55 transition-colors flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-serif-editorial italic text-lg font-semibold text-[#F3EFE6]">
                      {sp.name}
                    </p>
                    <p className="text-xs font-mono text-[#9AA4B2]">
                      {sp.newMastery > sp.previousMastery
                        ? `Ascendido: Nivel ${sp.previousMastery} → Nivel ${sp.newMastery}`
                        : `Dominio mantenido: Nivel ${sp.newMastery}`}
                    </p>
                  </div>
                  <MasteryBadge level={sp.newMastery as MasteryLevel} compact />
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Feedback per Question */}
      <div className="space-y-3">
        <h3 className="text-xs font-mono uppercase tracking-wider text-[#9AA4B2]">
          Revisión científica de respuestas
        </h3>
        {result.feedbackPerQuestion.map((fb, idx) => {
          const q = questions.find((item) => item.id === fb.questionId);
          return (
            <div
              key={fb.questionId}
              className={`p-4 rounded-xl border space-y-1.5 ${
                fb.correct
                  ? "bg-[#2FA889]/10 border-[#2FA889]/35"
                  : "bg-[#C85A3B]/10 border-[#C85A3B]/35"
              }`}
            >
              <div className="flex items-start gap-2.5">
                {fb.correct ? (
                  <CheckCircle2 className="w-4 h-4 text-[#2FA889] shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-[#E58A70] shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <p className="text-sm font-medium text-[#F3EFE6]">
                    {idx + 1}. {q?.prompt}
                  </p>
                  {!fb.correct && (
                    <p className="text-xs font-mono text-[#E58A70]">
                      Respuesta correcta: {fb.expectedDisplay}
                    </p>
                  )}
                  <p className="text-xs text-[#9AA4B2] leading-relaxed">
                    {fb.explanation}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onRetry}
          className="px-4 py-2.5 rounded-xl bg-[#13171E] hover:bg-[#1A2029] border border-[#252D3A] text-sm font-medium text-[#F3EFE6] transition-colors"
        >
          Reintentar quiz
        </button>

        <div className="flex items-center gap-3">
          <Link
            href="/dinodex"
            className="px-4 py-2.5 rounded-xl bg-[#1A2029] hover:bg-[#232b38] border border-[#252D3A] text-sm font-medium text-[#F3EFE6] transition-colors"
          >
            Ir al DinoDex
          </Link>
          <Link
            href={`/paths/${pathSlug}`}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#D99B38] hover:bg-[#e5a843] text-[#0B0D10] font-semibold text-sm transition-colors"
          >
            Continuar ruta
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
