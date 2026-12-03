"use client";

import React, { useState } from "react";
import { Ruler } from "lucide-react";
import creditsData from "@/data/paleoart-credits.json";
import { formatDimensions, formatWeight } from "@/lib/utils";
import type { SilhouetteType } from "@/types/museum";

interface ScaleComparatorSVGProps {
  slug?: string;
  name: string;
  lengthMeters: number;
  heightMeters: number;
  weightKg: number;
  silhouetteType?: SilhouetteType;
  periodColor: string;
}

type ReferenceOption = "human" | "elephant" | "bus";

const REFERENCES: Record<
  ReferenceOption,
  { label: string; lengthM: number; heightM: number }
> = {
  human: { label: "Humano (1.75 m)", lengthM: 0.65, heightM: 1.75 },
  elephant: { label: "Elefante africano (3.2 m)", lengthM: 6.5, heightM: 3.2 },
  bus: { label: "Autobús urbano (12 m)", lengthM: 12.0, heightM: 3.1 },
};

type CreditsSpeciesMap = Record<
  string,
  {
    paleoartPath: string;
    silhouettePath: string | null;
  }
>;

const SPECIES_CREDITS = creditsData.species as CreditsSpeciesMap;

const CLADE_PHYLOPIC_FALLBACK: Record<SilhouetteType, string> = {
  theropod: "/images/silhouettes/tyrannosaurus-rex.svg",
  sauropod: "/images/silhouettes/diplodocus.svg",
  ceratopsian: "/images/silhouettes/triceratops.svg",
  stegosaur: "/images/silhouettes/stegosaurus.svg",
  ankylosaur: "/images/silhouettes/ankylosaurus.svg",
  ornithopod: "/images/silhouettes/parasaurolophus.svg",
  raptor: "/images/silhouettes/velociraptor.svg",
  spinosaur: "/images/silhouettes/spinosaurus.svg",
};

function findSilhouettePath(
  slug: string | undefined,
  name: string,
  silhouetteType?: SilhouetteType
): string {
  if (slug && SPECIES_CREDITS[slug]?.silhouettePath) {
    return SPECIES_CREDITS[slug].silhouettePath!;
  }
  const firstWord = name.split(" ")[0].toLowerCase();
  const matched = Object.entries(SPECIES_CREDITS).find(([k]) =>
    k.startsWith(firstWord)
  );
  if (matched?.[1]?.silhouettePath) {
    return matched[1].silhouettePath;
  }
  if (silhouetteType && CLADE_PHYLOPIC_FALLBACK[silhouetteType]) {
    return CLADE_PHYLOPIC_FALLBACK[silhouetteType];
  }
  return "/images/silhouettes/tyrannosaurus-rex.svg";
}

export function ScaleComparatorSVG({
  slug,
  name,
  lengthMeters,
  heightMeters,
  weightKg,
  silhouetteType,
  periodColor,
}: ScaleComparatorSVGProps) {
  const [reference, setReference] = useState<ReferenceOption>("human");
  const refSpec = REFERENCES[reference];
  const dinoSvgUrl = findSilhouettePath(slug, name, silhouetteType);

  // World units in meters
  const maxL = Math.max(lengthMeters + refSpec.lengthM + 2.2, 5.2);
  const maxH = Math.max(heightMeters, refSpec.heightM, 2.2) * 1.25;

  const svgWidth = 760;
  const svgHeight = 275;
  const groundY = 232;
  const usableHeight = 195;
  const usableWidth = 680;

  const pxPerMeter = Math.min(usableWidth / maxL, usableHeight / maxH);

  const dinoPxWidth = Math.max(28, lengthMeters * pxPerMeter);
  const dinoPxHeight = Math.max(22, heightMeters * pxPerMeter);

  const refPxHeight = Math.max(22, refSpec.heightM * pxPerMeter);
  const refPxWidth = Math.max(16, refSpec.lengthM * pxPerMeter);

  const gapPx = 30;
  const totalContentWidth = refPxWidth + gapPx + dinoPxWidth;
  const startX = Math.max(36, (svgWidth - totalContentWidth) / 2);

  const refX = startX;
  const dinoX = startX + refPxWidth + gapPx;

  const gridStepM = maxL > 25 ? 5 : maxL > 10 ? 2 : 1;
  const gridLines: number[] = [];
  for (let m = 0; m <= Math.ceil(maxH); m += gridStepM) {
    gridLines.push(m);
  }

  return (
    <div className="museum-card p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-serif-editorial text-xl font-semibold text-[#F3EFE6] flex items-center gap-2">
            <Ruler className="w-4 h-4 text-[#D99B38]" />
            Comparador de Escala Real (Siluetas PhyloPic)
          </h3>
          <p className="text-xs font-mono text-[#9AA4B2]">
            {formatDimensions(lengthMeters, heightMeters)} · Masa estimada:{" "}
            {formatWeight(weightKg)}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Referencia de escala">
          {(Object.keys(REFERENCES) as ReferenceOption[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setReference(key)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border transition-colors ${
                reference === key
                  ? "bg-[#D99B38]/20 border-[#D99B38]/60 text-[#D99B38]"
                  : "bg-[#0E1218] border-[#252D3A] text-[#9AA4B2] hover:text-[#F3EFE6]"
              }`}
            >
              {REFERENCES[key].label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-[#0B0D10] border border-[#252D3A] p-3 overflow-hidden">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-auto max-h-68"
          role="img"
          aria-label={`Comparación de tamaño entre ${name} (${lengthMeters}m largo, ${heightMeters}m alto) y ${refSpec.label}`}
        >
          {/* Horizontal meter grid */}
          {gridLines.map((m) => {
            const y = groundY - m * pxPerMeter;
            if (y < 14) return null;
            return (
              <g key={m}>
                <line
                  x1={32}
                  y1={y}
                  x2={svgWidth - 20}
                  y2={y}
                  stroke="#1E2530"
                  strokeDasharray={m === 0 ? undefined : "4 4"}
                  strokeWidth={m === 0 ? 1.5 : 1}
                />
                <text
                  x={10}
                  y={y + 4}
                  fill="#9AA4B2"
                  fontSize="10"
                  fontFamily="var(--font-mono)"
                >
                  {m}m
                </text>
              </g>
            );
          })}

          {/* Ground baseline */}
          <line
            x1={32}
            y1={groundY}
            x2={svgWidth - 20}
            y2={groundY}
            stroke="#364154"
            strokeWidth="1.5"
          />

          {/* Reference Silhouette */}
          {reference === "human" && (
            <image
              href="/images/silhouettes/human.svg"
              x={refX}
              y={groundY - refPxHeight}
              width={refPxWidth}
              height={refPxHeight}
              preserveAspectRatio="xMidYMax meet"
              style={{ filter: "invert(0.75) sepia(0.1)" }}
            />
          )}

          {reference === "elephant" && (
            <g transform={`translate(${refX}, ${groundY - refPxHeight})`}>
              <svg
                width={refPxWidth}
                height={refPxHeight}
                viewBox="0 0 180 100"
                preserveAspectRatio="xMidYMax meet"
              >
                <path
                  d="M28 52 C28 30, 56 20, 96 22 C118 22, 134 26, 146 34 C156 38, 162 48, 160 60 C158 72, 168 78, 164 84 C158 84, 152 72, 148 58 L138 58 L136 98 L120 98 L118 68 L98 68 L96 98 L80 98 L78 68 L58 68 L54 98 L38 98 L36 62 L24 72 L22 58 Z"
                  fill="#9AA4B2"
                  opacity="0.72"
                />
              </svg>
            </g>
          )}

          {reference === "bus" && (
            <g transform={`translate(${refX}, ${groundY - refPxHeight})`}>
              <svg
                width={refPxWidth}
                height={refPxHeight}
                viewBox="0 0 240 65"
                preserveAspectRatio="none"
              >
                <rect
                  x="2"
                  y="4"
                  width="236"
                  height="48"
                  rx="7"
                  fill="#9AA4B2"
                  opacity="0.28"
                  stroke="#9AA4B2"
                  strokeWidth="2"
                />
                <circle cx="52" cy="54" r="9" fill="#9AA4B2" opacity="0.8" />
                <circle cx="192" cy="54" r="9" fill="#9AA4B2" opacity="0.8" />
              </svg>
            </g>
          )}

          {/* Real PhyloPic Dinosaur Silhouette */}
          <image
            href={dinoSvgUrl}
            x={dinoX}
            y={groundY - dinoPxHeight}
            width={dinoPxWidth}
            height={dinoPxHeight}
            preserveAspectRatio="xMidYMax meet"
            style={{
              filter:
                "invert(0.82) sepia(0.45) saturate(1.4) hue-rotate(355deg)",
            }}
          />

          {/* Labels under ground */}
          <text
            x={refX + refPxWidth / 2}
            y={groundY + 20}
            textAnchor="middle"
            fill="#9AA4B2"
            fontSize="11"
            fontFamily="var(--font-mono)"
          >
            {refSpec.heightM}m alto
          </text>

          <text
            x={dinoX + dinoPxWidth / 2}
            y={groundY + 20}
            textAnchor="middle"
            fill={periodColor}
            fontSize="11"
            fontFamily="var(--font-mono)"
          >
            {name.split(" ")[0]} ({lengthMeters}m × {heightMeters}m)
          </text>
        </svg>
      </div>
    </div>
  );
}
