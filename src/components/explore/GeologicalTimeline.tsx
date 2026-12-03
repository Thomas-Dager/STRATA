"use client";

import React from "react";
import { Bot, Wind, Thermometer, Compass, Flame, Sparkles } from "lucide-react";
import { useMuseumUI } from "@/components/layout/MuseumUIContext";
import { formatMya } from "@/lib/utils";
import type { GeologicalEventDTO, PeriodDTO } from "@/types/museum";

export interface PeriodWithEvents extends PeriodDTO {
  events: GeologicalEventDTO[];
}

interface GeologicalTimelineProps {
  periods: PeriodWithEvents[];
  activePeriodSlug: string;
  onSelectPeriod: (slug: string) => void;
  onSelectEvent: (event: GeologicalEventDTO) => void;
}

export function GeologicalTimeline({
  periods,
  activePeriodSlug,
  onSelectPeriod,
  onSelectEvent,
}: GeologicalTimelineProps) {
  const { openPaleontologist } = useMuseumUI();

  const activePeriod =
    periods.find((p) => p.slug === activePeriodSlug) ?? periods[0];

  if (!activePeriod) return null;

  return (
    <section className="museum-card p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#D99B38]">
            Estratigrafía del Mesozoico
          </p>
          <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#F3EFE6]">
            Línea de Tiempo Geológica (251.9 → 66.0 Ma)
          </h2>
        </div>

        <button
          type="button"
          onClick={() =>
            openPaleontologist({
              contextType: "period",
              contextSlug: activePeriod.slug,
              contextLabel: `Periodo ${activePeriod.name}`,
            })
          }
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1A2029] hover:bg-[#232b37] border border-[#D99B38]/40 text-xs font-medium text-[#F3EFE6] self-start md:self-auto transition-colors"
        >
          <Bot className="w-3.5 h-3.5 text-[#D99B38]" />
          Preguntar sobre el {activePeriod.name}
        </button>
      </div>

      {/* Period Strata Selector */}
      <div
        className="grid grid-cols-1 md:grid-cols-3 gap-3"
        role="tablist"
        aria-label="Periodos geológicos del Mesozoico"
      >
        {periods.map((period) => {
          const isActive = period.slug === activePeriod.slug;
          return (
            <button
              key={period.slug}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectPeriod(period.slug)}
              className={`text-left p-4 rounded-xl border transition-all ${
                isActive
                  ? "bg-[#1A2029] shadow-lg"
                  : "bg-[#0E1218] border-[#252D3A] hover:border-[#374254]"
              }`}
              style={{
                borderColor: isActive ? period.colorHex : undefined,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="font-serif-editorial text-xl font-semibold"
                  style={{ color: period.colorHex }}
                >
                  {period.name}
                </span>
                <span className="text-[11px] font-mono text-[#9AA4B2]">
                  {formatMya(period.startMya)} – {formatMya(period.endMya)}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-[#13171E] overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: isActive ? "100%" : "40%",
                    backgroundColor: period.colorHex,
                    opacity: isActive ? 1 : 0.45,
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Period Environment & Atmosphere */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 rounded-2xl bg-[#0E1218] border border-[#252D3A]">
        <div className="lg:col-span-7 space-y-2">
          <h3 className="font-serif-editorial text-xl font-semibold text-[#F3EFE6]">
            Panorama del {activePeriod.name}
          </h3>
          <p className="text-sm text-[#9AA4B2] leading-relaxed">
            {activePeriod.summary}
          </p>
          <p className="text-xs text-[#F3EFE6]/85 flex items-start gap-2 pt-1">
            <Compass className="w-4 h-4 text-[#D99B38] shrink-0 mt-0.5" />
            <span>{activePeriod.geographySummary}</span>
          </p>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-3">
          <div className="p-3 rounded-xl bg-[#13171E] border border-[#252D3A]">
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#9AA4B2]">
              <Wind className="w-3.5 h-3.5 text-[#2FA889]" />
              Oxígeno (O₂)
            </div>
            <p className="text-xl font-mono font-semibold text-[#F3EFE6] mt-1">
              ~{activePeriod.oxygenPercent}%
            </p>
            <p className="text-[10px] text-[#9AA4B2]">Hoy: ~21%</p>
          </div>

          <div className="p-3 rounded-xl bg-[#13171E] border border-[#252D3A]">
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#9AA4B2]">
              <Thermometer className="w-3.5 h-3.5 text-[#C85A3B]" />
              CO₂ Atmosférico
            </div>
            <p className="text-xl font-mono font-semibold text-[#F3EFE6] mt-1">
              ~{activePeriod.co2Ppm} ppm
            </p>
            <p className="text-[10px] text-[#9AA4B2]">Preindustrial: 280 ppm</p>
          </div>

          <div className="col-span-2 p-3 rounded-xl bg-[#13171E] border border-[#252D3A]">
            <p className="text-[10px] font-mono uppercase text-[#9AA4B2] mb-1">
              Régimen Climático
            </p>
            <p className="text-xs text-[#F3EFE6]/90 leading-relaxed">
              {activePeriod.climateSummary}
            </p>
          </div>
        </div>
      </div>

      {/* Events Nodes for Selected Period */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-mono uppercase tracking-wider text-[#9AA4B2]">
            Hitos Geológicos y Evolutivos del {activePeriod.name} (haz clic para explorar)
          </h4>
          <span className="text-xs font-mono text-[#9AA4B2]">
            {activePeriod.events.length} eventos
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {activePeriod.events.map((ev) => {
            const isExtinction = ev.category === "extinction";
            return (
              <button
                key={ev.slug}
                type="button"
                onClick={() => onSelectEvent(ev)}
                className="text-left p-4 rounded-xl bg-[#13171E] hover:bg-[#1A2029] border border-[#252D3A] hover:border-[#D99B38]/55 transition-all space-y-2 group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-[#D99B38]">
                    {formatMya(ev.mya)}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full ${
                      isExtinction
                        ? "bg-[#C85A3B]/15 text-[#E58A70]"
                        : "bg-[#2FA889]/15 text-[#2FA889]"
                    }`}
                  >
                    {isExtinction ? (
                      <Flame className="w-3 h-3" />
                    ) : (
                      <Sparkles className="w-3 h-3" />
                    )}
                    {ev.category}
                  </span>
                </div>
                <h5 className="font-serif-editorial text-lg font-semibold text-[#F3EFE6] group-hover:text-[#D99B38] transition-colors leading-snug">
                  {ev.title}
                </h5>
                <p className="text-xs text-[#9AA4B2] line-clamp-2">{ev.summary}</p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
