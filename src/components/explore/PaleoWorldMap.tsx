"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { geoGraticule10, geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import worldAtlas from "world-atlas/countries-110m.json";
import { Compass, Globe, MapPin, ArrowRight, X, ExternalLink } from "lucide-react";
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

const PALEO_MAPS_META: Record<
  string,
  {
    src: string;
    title: string;
    ageLabel: string;
    description: string;
    attribution: string;
    sourceUrl: string;
  }
> = {
  triasico: {
    src: "/images/maps/triasico.png",
    title: "Pangea — Triásico Superior (~220 Ma, Noriense)",
    ageLabel: "220 Ma",
    description:
      "Todos los continentes unidos en Pangea alrededor del mar ecuatorial de Tetis. Corredores terrestres continuos permitieron la dispersión temprana desde Gondwana (Ischigualasto) hacia Laurasia.",
    attribution: "Paleomapa Mollweide · Wikimedia Commons (CC BY-SA)",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Mollweide_Paleographic_Map_of_Earth,_220_Ma_(Norian_Age).png",
  },
  jurasico: {
    src: "/images/maps/jurasico.png",
    title: "Laurasia y Gondwana — Jurásico Medio (~170 Ma, Bajociense)",
    ageLabel: "170 Ma",
    description:
      "Inicio de la fractura de Pangea: el océano Atlántico central comienza a abrirse entre Norteamérica y África mientras mares someros cubren Europa (archipiélago de Solnhofen).",
    attribution: "Paleomapa Mollweide · Wikimedia Commons (CC BY-SA)",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Mollweide_Paleographic_Map_of_Earth,_170_Ma_(Bajocian_Age).png",
  },
  cretacico: {
    src: "/images/maps/cretacico.png",
    title: "Continentes Fragmentados — Cretácico (~105 Ma, Albiense)",
    ageLabel: "105 Ma",
    description:
      "Aislamiento continental y nivel del mar elevado: Sudamérica y África se separan, impulsando faunas endémicas como titanosaurios patagónicos, espinosáuridos africanos y ceratópsidos en Laramidia.",
    attribution: "Paleomapa Mollweide · Wikimedia Commons (CC BY-SA)",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Mollweide_Paleographic_Map_of_Earth,_105_Ma_(Albian_Age).png",
  },
};

export function PaleoWorldMap({
  activePeriodSlug,
  fossilSites,
}: PaleoWorldMapProps) {
  const [mode, setMode] = useState<"sites" | "drift">("sites");
  const [filterByActivePeriod, setFilterByActivePeriod] = useState(true);
  const [selectedSite, setSelectedSite] = useState<FossilSiteDTO | null>(null);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  const visibleSites = useMemo(() => {
    if (!filterByActivePeriod) return fossilSites;
    return fossilSites.filter((s) => s.periodSlug === activePeriodSlug);
  }, [fossilSites, filterByActivePeriod, activePeriodSlug]);

  // Real Natural Earth vector cartography via d3-geo + world-atlas
  const cartography = useMemo(() => {
    const topology = worldAtlas as unknown as Topology<{
      countries: GeometryCollection;
      land: GeometryCollection;
    }>;

    const projection = geoNaturalEarth1().fitExtent(
      [
        [14, 14],
        [986, 486],
      ],
      { type: "Sphere" }
    );

    const pathGen = geoPath(projection);
    const countries = feature(topology, topology.objects.countries);
    const graticulePath = pathGen(geoGraticule10()) ?? "";
    const spherePath = pathGen({ type: "Sphere" }) ?? "";

    const countryPaths = countries.features.map((feat, idx) => ({
      id: String(feat.id ?? idx),
      d: pathGen(feat) ?? "",
    }));

    return { projection, graticulePath, spherePath, countryPaths };
  }, []);

  const plottedSites = useMemo(() => {
    const seen = new Map<string, number>();
    return visibleSites
      .map((site) => {
        const projected = cartography.projection([site.longitude, site.latitude]);
        if (!projected) return null;
        const [bx, by] = projected;
        const bucket = `${Math.round(bx / 12)}:${Math.round(by / 12)}`;
        const count = seen.get(bucket) ?? 0;
        seen.set(bucket, count + 1);
        const angle = count * 1.45;
        const radius = count === 0 ? 0 : 11;
        return {
          site,
          x: bx + Math.cos(angle) * radius,
          y: by + Math.sin(angle) * radius,
        };
      })
      .filter(
        (item): item is { site: FossilSiteDTO; x: number; y: number } =>
          item !== null
      );
  }, [visibleSites, cartography]);

  const activePaleoMap =
    PALEO_MAPS_META[activePeriodSlug] ?? PALEO_MAPS_META.triasico;

  return (
    <section className="museum-card p-6 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#2FA889]">
            Cartografía Paleontológica
          </p>
          <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#F3EFE6]">
            {mode === "sites"
              ? "Yacimientos Fósiles Mundiales (Natural Earth)"
              : activePaleoMap.title}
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

      <div className="relative rounded-2xl bg-[#07090D] border border-[#252D3A] overflow-hidden">
        {mode === "sites" ? (
          <>
            <svg
              viewBox="0 0 1000 500"
              className="w-full h-auto block"
              role="img"
              aria-label="Mapa cartográfico mundial de yacimientos fósiles"
            >
              <defs>
                <radialGradient id="oceanSphere" cx="50%" cy="45%" r="60%">
                  <stop offset="0%" stopColor="#0E1520" />
                  <stop offset="100%" stopColor="#070A0F" />
                </radialGradient>
              </defs>

              <rect width="1000" height="500" fill="#06080C" />

              {/* Earth Sphere & Graticule */}
              <path
                d={cartography.spherePath}
                fill="url(#oceanSphere)"
                stroke="#252D3A"
                strokeWidth="1.2"
              />
              <path
                d={cartography.graticulePath}
                fill="none"
                stroke="#18202B"
                strokeWidth="0.6"
                strokeDasharray="2 3"
              />

              {/* Real Natural Earth Countries */}
              <g>
                {cartography.countryPaths.map((c) => (
                  <path
                    key={c.id}
                    d={c.d}
                    fill="#19212C"
                    stroke="#2E3B4E"
                    strokeWidth="0.65"
                  />
                ))}
              </g>

              {/* Fossil Site Pins */}
              {plottedSites.map(({ site, x, y }) => {
                const isSelected = selectedSite?.slug === site.slug;
                const isHovered = hoveredSlug === site.slug;
                return (
                  <g
                    key={site.slug}
                    transform={`translate(${x}, ${y})`}
                    className="cursor-pointer"
                    onClick={() => setSelectedSite(site)}
                    onMouseEnter={() => setHoveredSlug(site.slug)}
                    onMouseLeave={() => setHoveredSlug(null)}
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
                      r={isSelected || isHovered ? 13 : 9}
                      fill={site.periodColor}
                      opacity={isSelected ? 0.38 : isHovered ? 0.28 : 0.16}
                    />
                    <circle
                      r={isSelected || isHovered ? 5.5 : 4}
                      fill={site.periodColor}
                      stroke="#070A0F"
                      strokeWidth="1.4"
                    />
                    {isHovered && !isSelected && (
                      <g transform="translate(0, -14)">
                        <rect
                          x="-66"
                          y="-20"
                          width="132"
                          height="18"
                          rx="5"
                          fill="#0B0D10"
                          fillOpacity="0.92"
                          stroke="#252D3A"
                        />
                        <text
                          x="0"
                          y="-8"
                          textAnchor="middle"
                          fill="#F3EFE6"
                          fontSize="9.5"
                          fontFamily="var(--font-sans)"
                        >
                          {site.name.split(" ")[0]}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Selected Fossil Site Popover */}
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
          /* Real Scientific Mollweide Paleogeographic Map */
          <div className="p-4 sm:p-6 space-y-4">
            <div className="relative rounded-xl overflow-hidden bg-[#05070A] border border-[#252D3A]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activePaleoMap.src}
                alt={activePaleoMap.title}
                className="w-full max-h-[420px] object-contain mx-auto block"
              />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#0B0D10]/85 border border-[#D99B38]/45 text-[11px] font-mono text-[#D99B38] backdrop-blur-xs">
                {activePaleoMap.ageLabel}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#9AA4B2] bg-[#13171E] p-4 rounded-xl border border-[#252D3A]">
              <div className="flex items-start gap-2.5">
                <Compass className="w-4 h-4 text-[#D99B38] shrink-0 mt-0.5" />
                <p className="leading-relaxed">{activePaleoMap.description}</p>
              </div>
              <a
                href={activePaleoMap.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-mono text-[#2FA889] hover:underline shrink-0"
              >
                {activePaleoMap.attribution}
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Footer legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#9AA4B2]">
        <span>
          {mode === "sites"
            ? `${visibleSites.length} yacimientos posicionados por coordenadas reales`
            : `Reconstrucción paleogeográfica · ${activePeriodSlug.toUpperCase()}`}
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
