"use client";

import React, { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, CheckCircle2, Loader2, Send } from "lucide-react";
import type { QuizQuestion, QuizSubmissionAnswer } from "@/types/museum";

interface QuizEngineProps {
  questions: QuizQuestion[];
  submitting: boolean;
  onSubmit: (answers: QuizSubmissionAnswer[]) => Promise<void>;
}

export function QuizEngine({
  questions,
  submitting,
  onSubmit,
}: QuizEngineProps) {
  const initialSelections = useMemo(() => {
    const map: Record<string, number> = {};
    return map;
  }, []);

  const initialOrders = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const q of questions) {
      if (q.type === "chronology") {
        // Deterministically reverse/shuffle initial order so user actively orders it
        const reversed = [...q.options].reverse();
        map[q.id] = reversed;
      }
    }
    return map;
  }, [questions]);

  const [selectedIndices, setSelectedIndices] =
    useState<Record<string, number>>(initialSelections);
  const [orderedMaps, setOrderedMaps] =
    useState<Record<string, string[]>>(initialOrders);

  const allAnswered = questions.every((q) => {
    if (q.type === "chronology") {
      return (orderedMaps[q.id]?.length ?? 0) === q.options.length;
    }
    return selectedIndices[q.id] !== undefined;
  });

  function moveChronologyItem(questionId: string, index: number, dir: -1 | 1) {
    setOrderedMaps((prev) => {
      const list = [...(prev[questionId] ?? [])];
      const target = index + dir;
      if (target < 0 || target >= list.length) return prev;
      const temp = list[index];
      list[index] = list[target];
      list[target] = temp;
      return { ...prev, [questionId]: list };
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!allAnswered || submitting) return;

    const payload: QuizSubmissionAnswer[] = questions.map((q) => {
      if (q.type === "chronology") {
        return {
          questionId: q.id,
          orderedItems: orderedMaps[q.id] ?? q.options,
        };
      }
      return {
        questionId: q.id,
        selectedIndex: selectedIndices[q.id],
      };
    });

    await onSubmit(payload);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {questions.map((q, qIdx) => (
        <div
          key={q.id}
          className="museum-card p-5 space-y-4 border-l-2 border-l-[#D99B38]"
        >
          <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#9AA4B2]">
            <span>
              PREGUNTA 0{qIdx + 1} / 0{questions.length}
            </span>
            <span className="uppercase text-[#D99B38]">
              {q.type === "chronology"
                ? "Orden Cronológico"
                : q.type === "myth_or_science"
                ? "Mito o Ciencia"
                : "Opción Múltiple"}
            </span>
          </div>

          <h3 className="text-base sm:text-lg font-medium text-[#F3EFE6]">
            {q.prompt}
          </h3>

          {q.type === "chronology" ? (
            <div className="space-y-2">
              {(orderedMaps[q.id] ?? q.options).map((item, idx, arr) => (
                <div
                  key={item}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#0E1218] border border-[#252D3A]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-[#1A2029] text-xs font-mono text-[#D99B38] flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="text-sm text-[#F3EFE6]">{item}</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveChronologyItem(q.id, idx, -1)}
                      aria-label={`Subir "${item}"`}
                      className="p-1.5 rounded-lg bg-[#13171E] border border-[#252D3A] text-[#9AA4B2] hover:text-[#F3EFE6] disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === arr.length - 1}
                      onClick={() => moveChronologyItem(q.id, idx, 1)}
                      aria-label={`Bajar "${item}"`}
                      className="p-1.5 rounded-lg bg-[#13171E] border border-[#252D3A] text-[#9AA4B2] hover:text-[#F3EFE6] disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {q.options.map((opt, optIdx) => {
                const chosen = selectedIndices[q.id] === optIdx;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() =>
                      setSelectedIndices((prev) => ({ ...prev, [q.id]: optIdx }))
                    }
                    className={`w-full text-left p-3.5 rounded-xl border text-sm transition-all flex items-center justify-between gap-3 ${
                      chosen
                        ? "bg-[#D99B38]/15 border-[#D99B38] text-[#F3EFE6]"
                        : "bg-[#0E1218] border-[#252D3A] hover:border-[#3A4659] text-[#9AA4B2] hover:text-[#F3EFE6]"
                    }`}
                  >
                    <span>{opt}</span>
                    {chosen && (
                      <CheckCircle2 className="w-4 h-4 text-[#D99B38] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ))}

      <div className="flex items-center justify-end">
        <button
          type="submit"
          disabled={!allAnswered || submitting}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#D99B38] hover:bg-[#e5a843] text-[#0B0D10] font-semibold text-sm transition-colors disabled:opacity-40"
        >
          {submitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Evaluando expedición...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              Enviar respuestas y registrar hallazgos
            </>
          )}
        </button>
      </div>
    </form>
  );
}
