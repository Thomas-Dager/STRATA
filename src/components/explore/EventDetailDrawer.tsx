"use client";

import React from "react";
import { Bot, X, Flame, Sparkles, CloudSun, Globe2 } from "lucide-react";
import { useMuseumUI } from "@/components/layout/MuseumUIContext";
import { formatMya } from "@/lib/utils";
import type { GeologicalEventDTO } from "@/types/museum";

const CATEGORY_META: Record<
  string,
  { label: string; color: string; icon: React.ComponentType<{ className?: string }> }
> = {
  extinction: { label: "Extinción Masiva", color: "#C85A3B", icon: Flame },
  evolution: { label: "Hito Evolutivo", color: "#2FA889", icon: Sparkles },
  climate: { label: "Cambio Climático", color: "#4F86C6", icon: CloudSun },
  geology: { label: "Tectónica / Geología", color: "#D99B38", icon: Globe2 },
};

export function EventDetailDrawer({
  event,
  onClose,
}: {
  event: GeologicalEventDTO | null;
  onClose: () => void;
}) {
  const { openPaleontologist } = useMuseumUI();

  if (!event) return null;

  const meta = CATEGORY_META[event.category] ?? CATEGORY_META.evolution;
  const Icon = meta.icon;

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Detalle del evento: ${event.title}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="w-full max-w-md h-full bg-[#0E1218] border-l border-[#252D3A] p-6 overflow-y-auto flex flex-col justify-between gap-6 shadow-2xl">
        <div className="space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1 text-[11px] font-mono px-2.5 py-0.5 rounded-full border"
                  style={{ borderColor: `${meta.color}66`, color: meta.color }}
                >
                  <Icon className="w-3 h-3" />
                  {meta.label}
                </span>
                <span className="text-xs font-mono text-[#D99B38]">
                  {formatMya(event.mya)}
                </span>
              </div>
              <h3 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#F3EFE6] leading-tight">
                {event.title}
              </h3>
              {event.periodName && (
                <p className="text-xs font-mono text-[#9AA4B2]">
                  Periodo {event.periodName} · Impacto {event.impactLevel}/5
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar detalle del evento"
              className="p-2 rounded-lg text-[#9AA4B2] hover:text-[#F3EFE6] hover:bg-[#1A2029]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4 rounded-xl bg-[#13171E] border border-[#252D3A]">
            <p className="text-sm text-[#F3EFE6] leading-relaxed">{event.summary}</p>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-mono uppercase tracking-wider text-[#D99B38]">
              Mecanismo Científico
            </h4>
            <p className="text-sm text-[#9AA4B2] leading-relaxed">
              {event.scientificDetail}
            </p>
          </div>

          <div className="space-y-2 p-4 rounded-xl bg-[#2FA889]/10 border border-[#2FA889]/30">
            <h4 className="text-xs font-mono uppercase tracking-wider text-[#2FA889]">
              Evidencia Geológica Moderna
            </h4>
            <p className="text-sm text-[#F3EFE6]/90 leading-relaxed">
              {event.modernEvidence}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onClose();
            openPaleontologist({
              contextType: "event",
              contextSlug: event.slug,
              contextLabel: `${event.title} (${formatMya(event.mya)})`,
            });
          }}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#D99B38] hover:bg-[#e5a843] text-[#0B0D10] text-sm font-semibold transition-colors"
        >
          <Bot className="w-4 h-4" />
          Consultar al Paleontólogo IA sobre este evento
        </button>
      </aside>
    </div>
  );
}
