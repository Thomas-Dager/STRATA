"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { geoGraticule10, geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import worldAtlas from "world-atlas/countries-110m.json";
import {
  Compass,
  Globe,
  MapPin,
  ArrowRight,
  X,
  ExternalLink,
  Search,
} from "lucide-react";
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

interface SiteCluster {
  id: string;
  x: number;
  y: number;
  regionLabel: string;
  periodColor: string;
  sites: FossilSiteDTO[];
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
  const [selectedClusterId, setSelectedClusterId] = useState<string | null>(null);
  const [clusterSearch, setClusterSearch] = useState("");
  const [hoveredClusterId, setHoveredClusterId] = useState<string | null>(null);

  const visibleSites = useMemo(() => {
    if (!filterByActivePeriod) return fossilSites;
    return fossilSites.filter((s) => s.periodSlug === activePeriodSlug);
  }, [fossilSites, filterByActivePeriod, activePeriodSlug]);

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

  // Group sites into regional clusters so 1,100+ species stay readable on the map
  const clusters = useMemo<SiteCluster[]>(() => {
    const map = new Map<
      string,
      { sumX: number; sumY: number; sites: FossilSiteDTO[] }
    >();

    for (const site of visibleSites) {
      const projected = cartography.projection([site.longitude, site.latitude]);
      if (!projected) continue;
      const [bx, by] = projected;
      const key = `${Math.round(bx / 22)}:${Math.round(by / 22)}`;
      const entry = map.get(key) ?? { sumX: 0, sumY: 0, sites: [] };
      entry.sumX += bx;
      entry.sumY += by;
      entry.sites.push(site);
      map.set(key, entry);
    }

    return Array.from(map.entries()).map(([id, data]) => {
      const sortedSites = [...data.sites].sort((a, b) => {
        if (b.masteryLevel !== a.masteryLevel) return b.masteryLevel - a.masteryLevel;
        return a.name.localeCompare(b.name);
      });
      return {
        id,
        x: data.sumX / data.sites.length,
        y: data.sumY / data.sites.length,
        regionLabel: sortedSites[0]?.regionName ?? "Yacimiento",
        periodColor: sortedSites[0]?.periodColor ?? "#D99B38",
        sites: sortedSites,
      };
    });
  }, [visibleSites, cartography]);

  const selectedCluster = useMemo(
    () => clusters.find((c) => c.id === selectedClusterId) ?? null,
    [clusters, selectedClusterId]
  );

  const filteredClusterSites = useMemo(() => {
    if (!selectedCluster) return [];
    const q = clusterSearch.trim().toLowerCase();
    if (!q) return selectedCluster.sites;
    return selectedCluster.sites.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.clade.toLowerCase().includes(q) ||
        s.regionName.toLowerCase().includes(q)
    );
  }, [selectedCluster, clusterSearch]);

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
                setSelectedClusterId(null);
                setClusterSearch("");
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

              {/* Clustered Fossil Region Markers */}
              {clusters.map((cluster) => {
                const isSelected = selectedClusterId === cluster.id;
                const isHovered = hoveredClusterId === cluster.id;
                const count = cluster.sites.length;
                const r = count > 80 ? 13 : count > 15 ? 10.5 : count > 1 ? 8.5 : 5.5;

                return (
                  <g
                    key={cluster.id}
                    transform={`translate(${cluster.x}, ${cluster.y})`}
                    className="cursor-pointer"
                    onClick={() => {
                      setSelectedClusterId(cluster.id);
                      setClusterSearch("");
                    }}
                    onMouseEnter={() => setHoveredClusterId(cluster.id)}
                    onMouseLeave={() => setHoveredClusterId(null)}
                    role="button"
                    tabIndex={0}
                    aria-label={`${cluster.regionLabel}: ${count} especies`}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedClusterId(cluster.id);
                        setClusterSearch("");
                      }
                    }}
                  >
                    <circle
                      r={r + (isSelected || isHovered ? 6 : 4)}
                      fill={cluster.periodColor}
                      opacity={isSelected ? 0.38 : isHovered ? 0.28 : 0.16}
                    />
                    <circle
                      r={r}
                      fill={cluster.periodColor}
                      stroke="#070A0F"
                      strokeWidth="1.5"
                    />
                    {count > 1 && (
                      <text
                        y="3.5"
                        textAnchor="middle"
                        fill="#070A0F"
                        fontSize={count > 99 ? "8" : "9"}
                        fontWeight="700"
                        fontFamily="var(--font-mono)"
                      >
                        {count}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Cluster Species Drawer/Popover */}
            {selectedCluster && (
              <div className="sm:absolute sm:bottom-4 sm:right-4 sm:w-96 m-3 sm:m-0 p-4 rounded-xl bg-[#13171E]/95 border border-[#D99B38]/45 backdrop-blur-md shadow-2xl space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#D99B38]">
                      {selectedCluster.sites.length} especies registradas
                    </span>
                    <h3 className="font-serif-editorial text-xl font-semibold text-[#F3EFE6]">
                      {selectedCluster.regionLabel}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedClusterId(null)}
                    aria-label="Cerrar tarjeta de yacimiento"
                    className="p-1 rounded text-[#9AA4B2] hover:text-[#F3EFE6]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {selectedCluster.sites.length > 6 && (
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#9AA4B2] absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={clusterSearch}
                      onChange={(e) => setClusterSearch(e.target.value)}
                      placeholder="Filtrar especie en esta región..."
                      className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#0B0D10] border border-[#252D3A] text-xs text-[#F3EFE6] focus:border-[#D99B38] focus:outline-none"
                    />
                  </div>
                )}

                <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
                  {filteredClusterSites.slice(0, 40).map((site) => (
                    <Link
                      key={site.slug}
                      href={`/dinodex/${site.slug}`}
                      className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#0B0D10]/85 hover:bg-[#1A2029] border border-[#252D3A] transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="font-serif-editorial italic text-sm font-semibold text-[#F3EFE6] truncate">
                          {site.name}
                        </p>
                        <p className="text-[10px] font-mono text-[#9AA4B2] truncate">
                          {site.periodName} · {site.clade} ·{" "}
                          {MASTERY_LABELS[site.masteryLevel]}
                        </p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-[#D99B38] shrink-0" />
                    </Link>
                  ))}
                  {filteredClusterSites.length > 40 && (
                    <p className="text-[10px] font-mono text-center text-[#9AA4B2] pt-1">
                      Mostrando 40 de {filteredClusterSites.length} (usa el buscador)
                    </p>
                  )}
                </div>
              </div>
            )}
          </>
        ) : (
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

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#9AA4B2]">
        <span>
          {mode === "sites"
            ? `${visibleSites.length} especies agrupadas en ${clusters.length} zonas fósiles`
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
