"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Compass, Globe, MapPin, ArrowRight, X } from "lucide-react";
import { MASTERY_LABELS } from "@/lib/gamification";
import type { MasteryLevel, SilhouetteType } from "@/types/museum";

export interface FossilSiteDTO {
  slug: string;
  name: string;
  periodSlug: string;
  periodName: string;
  periodColor: string;
  regionName: string;
  formation: string;
  epochLabel: string;
  latitude: number;
  longitude: number;
  diet: string;
  clade: string;
  silhouetteType: SilhouetteType;
  masteryLevel: MasteryLevel;
}

interface PaleoWorldMapProps {
  activePeriodSlug: string;
  fossilSites: FossilSiteDTO[];
}

// Equirectangular projection into SVG viewBox 1000x500
function projectLonLat(lon: number, lat: number): { x: number; y: number } {
  const x = ((lon + 180) / 360) * 1000;
  const y = ((90 - lat) / 180) * 500;
  return { x, y };
}

export function PaleoWorldMap({
  activePeriodSlug,
  fossilSites,
}: PaleoWorldMapProps) {
  const [mode, setMode] = useState<"sites" | "drift">("sites");
  const [filterByActivePeriod, setFilterByActivePeriod] = useState(true);
  const [selectedSite, setSelectedSite] = useState<FossilSiteDTO | null>(null);

  const visibleSites = useMemo(() => {
    if (!filterByActivePeriod) return fossilSites;
    return fossilSites.filter((s) => s.periodSlug === activePeriodSlug);
  }, [fossilSites, filterByActivePeriod, activePeriodSlug]);

  // Group nearby coordinates slightly if overlapping visually
  const plottedSites = useMemo(() => {
    const seen = new Map<string, number>();
    return visibleSites.map((site) => {
      const base = projectLonLat(site.longitude, site.latitude);
      const key = `${Math.round(base.x / 10)}:${Math.round(base.y / 10)}`;
      const count = seen.get(key) ?? 0;
      seen.set(key, count + 1);
      const offsetAngle = count * 1.4;
      const radius = count === 0 ? 0 : 12;
      return {
        site,
        x: base.x + Math.cos(offsetAngle) * radius,
        y: base.y + Math.sin(offsetAngle) * radius,
      };
    });
  }, [visibleSites]);

  return (
    <section className="museum-card p-6 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#2FA889]">
            Cartografía Paleontológica
          </p>
          <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#F3EFE6]">
            {mode === "sites"
              ? "Yacimientos Fósiles Mundiales"
              : "Deriva Continental del Mesozoico"}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-[#0B0D10] p-1 border border-[#252D3A]">
            <button
              type="button"
              onClick={() => setMode("sites")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                mode === "sites"
                  ? "bg-[#1A2029] text-[#F3EFE6] border border-[#2FA889]/40"
                  : "text-[#9AA4B2] hover:text-[#F3EFE6]"
              }`}
            >
              <MapPin className="w-3.5 h-3.5 text-[#2FA889]" />
              Yacimientos Fósiles
            </button>
            <button
              type="button"
              onClick={() => setMode("drift")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                mode === "drift"
                  ? "bg-[#1A2029] text-[#F3EFE6] border border-[#D99B38]/40"
                  : "text-[#9AA4B2] hover:text-[#F3EFE6]"
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-[#D99B38]" />
              Deriva Continental
            </button>
          </div>

          {mode === "sites" && (
            <button
              type="button"
              onClick={() => {
                setFilterByActivePeriod((v) => !v);
                setSelectedSite(null);
              }}
              className={`px-3 py-2 rounded-xl border text-xs font-mono transition-colors ${
                filterByActivePeriod
                  ? "bg-[#D99B38]/15 border-[#D99B38]/40 text-[#D99B38]"
                  : "bg-[#0B0D10] border-[#252D3A] text-[#9AA4B2]"
              }`}
            >
              {filterByActivePeriod ? "Solo periodo activo" : "Todos los periodos"}
            </button>
          )}
        </div>
      </div>

      <div className="relative rounded-2xl bg-[#080A0E] border border-[#252D3A] overflow-hidden">
        {mode === "sites" ? (
          <>
            <svg
              viewBox="0 0 1000 500"
              className="w-full h-auto block"
              role="img"
              aria-label="Mapa mundial de yacimientos fósiles de dinosaurios"
            >
              {/* Ocean Grid */}
              <rect width="1000" height="500" fill="#080A0E" />
              {[100, 200, 250, 300, 400].map((y) => (
                <line
                  key={`lat-${y}`}
                  x1="0"
                  y1={y}
                  x2="1000"
                  y2={y}
                  stroke={y === 250 ? "#242D3B" : "#131820"}
                  strokeDasharray={y === 250 ? undefined : "4 4"}
                />
              ))}
              {[166, 333, 500, 666, 833].map((x) => (
                <line
                  key={`lon-${x}`}
                  x1={x}
                  y1="0"
                  x2={x}
                  y2="500"
                  stroke="#131820"
                  strokeDasharray="4 4"
                />
              ))}

              {/* Simplified stylized continents (equirectangular aligned) */}
              <g fill="#171D26" stroke="#2B3545" strokeWidth="1.2">
                {/* North America */}
                <path d="M85 88 L175 68 L272 78 L315 110 L292 152 L245 190 L226 226 L195 215 L165 184 L132 145 L92 115 Z" />
                {/* Greenland */}
                <path d="M335 44 L405 38 L422 72 L365 92 L338 75 Z" />
                {/* South America */}
                <path d="M250 248 L312 246 L362 288 L352 345 L312 418 L292 436 L278 400 L272 325 L245 282 Z" />
                {/* Europe */}
                <path d="M462 115 L525 84 L585 92 L582 132 L542 152 L485 150 L465 135 Z" />
                {/* Africa */}
                <path d="M462 168 L545 162 L595 198 L615 245 L580 330 L535 362 L505 315 L485 255 L446 222 Z" />
                {/* Madagascar */}
                <path d="M618 292 L634 288 L630 332 L614 328 Z" />
                {/* Asia */}
                <path d="M582 88 L725 65 L865 82 L918 118 L865 168 L835 215 L778 238 L722 252 L668 232 L615 195 L582 148 Z" />
                {/* Southeast Asia / Indonesia */}
                <path d="M785 245 L830 258 L845 278 L792 276 Z" />
                {/* Australia */}
                <path d="M802 315 L888 308 L922 355 L882 396 L818 388 L792 352 Z" />
                {/* Antarctica */}
                <path d="M180 462 L850 462 L880 492 L150 492 Z" />
              </g>

              {/* Fossil Site Pins */}
              {plottedSites.map(({ site, x, y }) => {
                const isSelected = selectedSite?.slug === site.slug;
                return (
                  <g
                    key={site.slug}
                    transform={`translate(${x}, ${y})`}
                    className="cursor-pointer"
                    onClick={() => setSelectedSite(site)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Ver yacimiento de ${site.name} en ${site.regionName}`}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedSite(site);
                      }
                    }}
                  >
                    <circle
                      r={isSelected ? 12 : 9}
                      fill={site.periodColor}
                      opacity={isSelected ? 0.35 : 0.18}
                    />
                    <circle
                      r={isSelected ? 6 : 4.5}
                      fill={site.periodColor}
                      stroke="#0B0D10"
                      strokeWidth="1.5"
                    />
                  </g>
                );
              })}
            </svg>

            {/* Popover Card for Selected Site */}
            {selectedSite && (
              <div className="sm:absolute sm:bottom-4 sm:right-4 sm:w-80 m-3 sm:m-0 p-4 rounded-xl bg-[#13171E]/95 border border-[#D99B38]/45 backdrop-blur-md shadow-2xl space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className="text-[10px] font-mono uppercase tracking-wider"
                      style={{ color: selectedSite.periodColor }}
                    >
                      {selectedSite.periodName} · {selectedSite.formation}
                    </span>
                    <h3 className="font-serif-editorial italic text-xl font-semibold text-[#F3EFE6]">
                      {selectedSite.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedSite(null)}
                    aria-label="Cerrar tarjeta de yacimiento"
                    className="p-1 rounded text-[#9AA4B2] hover:text-[#F3EFE6]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-xs text-[#9AA4B2]">
                  {selectedSite.regionName} · {selectedSite.clade} (
                  {MASTERY_LABELS[selectedSite.masteryLevel]})
                </p>

                <Link
                  href={`/dinodex/${selectedSite.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D99B38] hover:underline"
                >
                  Abrir ficha en DinoDex
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </>
        ) : (
          /* Stylized Paleogeography SVG */
          <div className="p-6 space-y-4">
            <svg
              viewBox="0 0 900 380"
              className="w-full h-auto max-h-80 block"
              role="img"
              aria-label={`Distribución continental durante el periodo ${activePeriodSlug}`}
            >
              <rect width="900" height="380" rx="16" fill="#0B0F17" />
              <ellipse
                cx="450"
                cy="190"
                rx="400"
                ry="165"
                fill="#101826"
                stroke="#252D3A"
              />
              <line
                x1="50"
                y1="190"
                x2="850"
                y2="190"
                stroke="#252D3A"
                strokeDasharray="6 6"
              />

              {activePeriodSlug === "triasico" && (
                <g>
                  {/* Pangea C-shape */}
                  <path
                    d="M320 55 C440 40, 560 72, 540 135 C515 165, 445 155, 435 190 C430 225, 535 235, 520 295 C495 345, 360 345, 305 280 C265 230, 275 110, 320 55 Z"
                    fill="#C85A3B"
                    fillOpacity="0.32"
                    stroke="#C85A3B"
                    strokeWidth="2"
                  />
                  <text
                    x="375"
                    y="192"
                    fill="#F3EFE6"
                    fontSize="20"
                    fontFamily="var(--font-serif)"
                    fontWeight="600"
                  >
                    PANGEA
                  </text>
                  <text
                    x="570"
                    y="195"
                    fill="#4F86C6"
                    fontSize="13"
                    fontFamily="var(--font-mono)"
                  >
                    Mar de Tetis
                  </text>
                  <text
                    x="110"
                    y="195"
                    fill="#4F86C6"
                    fontSize="13"
                    fontFamily="var(--font-mono)"
                  >
                    Panthalassa
                  </text>
                </g>
              )}

              {activePeriodSlug === "jurasico" && (
                <g>
                  {/* Laurasia North */}
                  <path
                    d="M200 72 C340 48, 560 58, 660 112 C630 156, 470 162, 340 155 C235 148, 185 118, 200 72 Z"
                    fill="#2FA889"
                    fillOpacity="0.3"
                    stroke="#2FA889"
                    strokeWidth="2"
                  />
                  {/* Gondwana South */}
                  <path
                    d="M270 215 C410 198, 575 215, 625 285 C580 335, 390 348, 285 310 C245 285, 240 238, 270 215 Z"
                    fill="#2FA889"
                    fillOpacity="0.24"
                    stroke="#2FA889"
                    strokeWidth="2"
                  />
                  <text
                    x="390"
                    y="114"
                    fill="#F3EFE6"
                    fontSize="18"
                    fontFamily="var(--font-serif)"
                  >
                    LAURASIA
                  </text>
                  <text
                    x="395"
                    y="278"
                    fill="#F3EFE6"
                    fontSize="18"
                    fontFamily="var(--font-serif)"
                  >
                    GONDWANA
                  </text>
                  <text
                    x="220"
                    y="186"
                    fill="#4F86C6"
                    fontSize="12"
                    fontFamily="var(--font-mono)"
                  >
                    Apertura Atlántico Central →
                  </text>
                </g>
              )}

              {activePeriodSlug === "cretacico" && (
                <g fill="#D99B38" fillOpacity="0.28" stroke="#D99B38" strokeWidth="1.8">
                  {/* Laramidia + Appalachia */}
                  <path d="M165 78 L235 65 L252 148 L195 165 Z" />
                  <path d="M272 74 L322 84 L315 152 L276 142 Z" />
                  {/* Eurasia */}
                  <path d="M430 68 L695 72 L735 145 L560 165 L435 142 Z" />
                  {/* South America */}
                  <path d="M255 215 L330 218 L345 312 L285 335 L252 275 Z" />
                  {/* Africa */}
                  <path d="M435 192 L548 195 L560 288 L475 312 L430 250 Z" />
                  {/* India / Australia */}
                  <path d="M625 268 L675 260 L668 308 L628 302 Z" />
                  <path d="M725 278 L805 275 L815 328 L735 330 Z" />
                  <text
                    x="150"
                    y="184"
                    fill="#4F86C6"
                    stroke="none"
                    fontSize="11"
                    fontFamily="var(--font-mono)"
                  >
                    Mares interiores altos · Continentes aislados
                  </text>
                </g>
              )}
            </svg>

            <div className="flex items-start gap-2.5 text-xs text-[#9AA4B2] bg-[#13171E] p-3.5 rounded-xl border border-[#252D3A]">
              <Compass className="w-4 h-4 text-[#D99B38] shrink-0 mt-0.5" />
              <p>
                {activePeriodSlug === "triasico" &&
                  "Triásico (~230 Ma): Un único supercontinente (Pangea) permitía a los primeros dinosaurios dispersarse por tierra desde Sudamérica hasta Europa y Norteamérica."}
                {activePeriodSlug === "jurasico" &&
                  "Jurásico (~155 Ma): La fragmentación en Laurasia y Gondwana dio lugar a mares someros y corredores compartidos donde prosperaron Allosaurus y Brachiosaurus."}
                {activePeriodSlug === "cretacico" &&
                  "Cretácico (~95–66 Ma): El aislamiento continental impulsó faunas endémicas únicas: titanosaurios gigantes en Sudamérica, espinosáuridos en África y tiranosáuridos en Asia/Norteamérica."}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Site count footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#9AA4B2]">
        <span>
          {mode === "sites"
            ? `${visibleSites.length} yacimientos mostrados (haz clic en cualquier marcador)`
            : `Vista paleogeográfica · ${activePeriodSlug.toUpperCase()}`}
        </span>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C85A3B]" /> Triásico
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#2FA889]" /> Jurásico
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D99B38]" /> Cretácico
          </span>
        </div>
      </div>
    </section>
  );
}
