"use client";

import React, { useState } from "react";
import { Ruler } from "lucide-react";
import { CladeSilhouetteSVG } from "@/components/dinodex/CladeSilhouetteSVG";
import { formatDimensions, formatWeight } from "@/lib/utils";
import type { SilhouetteType } from "@/types/museum";

interface ScaleComparatorSVGProps {
  name: string;
  lengthMeters: number;
  heightMeters: number;
  weightKg: number;
  silhouetteType: SilhouetteType;
  periodColor: string;
}

type ReferenceOption = "human" | "elephant" | "bus";

const REFERENCES: Record<
  ReferenceOption,
  { label: string; lengthM: number; heightM: number }
> = {
  human: { label: "Humano (1.75 m)", lengthM: 0.55, heightM: 1.75 },
  elephant: { label: "Elefante africano (3.2 m)", lengthM: 6.5, heightM: 3.2 },
  bus: { label: "Autobús urbano (12 m)", lengthM: 12.0, heightM: 3.1 },
};

export function ScaleComparatorSVG({
  name,
  lengthMeters,
  heightMeters,
  weightKg,
  silhouetteType,
  periodColor,
}: ScaleComparatorSVGProps) {
  const [reference, setReference] = useState<ReferenceOption>("human");
  const refSpec = REFERENCES[reference];

  // Viewport world dimensions in meters
  const maxL = Math.max(lengthMeters + refSpec.lengthM + 1.8, 4.5);
  const maxH = Math.max(heightMeters, refSpec.heightM, 2.2) * 1.25;

  const svgWidth = 760;
  const svgHeight = 270;
  const groundY = 230;
  const usableHeight = 195;
  const usableWidth = 680;

  // Uniform meter-to-pixel scale so both height and length keep true proportions
  const pxPerMeter = Math.min(usableWidth / maxL, usableHeight / maxH);

  const dinoPxWidth = Math.max(26, lengthMeters * pxPerMeter);
  const dinoPxHeight = Math.max(20, heightMeters * pxPerMeter);

  const refPxHeight = Math.max(20, refSpec.heightM * pxPerMeter);
  const refPxWidth = Math.max(12, refSpec.lengthM * pxPerMeter);

  const gapPx = 28;
  const totalContentWidth = refPxWidth + gapPx + dinoPxWidth;
  const startX = Math.max(36, (svgWidth - totalContentWidth) / 2);

  const refX = startX;
  const dinoX = startX + refPxWidth + gapPx;

  // Grid step in meters (1m for small/medium, 2m or 5m for giants)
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
            Comparador de Escala Real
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
          className="w-full h-auto max-h-64"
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

          {/* Reference silhouette */}
          {reference === "human" && (
            <g
              transform={`translate(${refX}, ${groundY - refPxHeight})`}
              aria-label="Silueta humana de 1.75 m"
            >
              <svg
                width={Math.max(refPxWidth, refPxHeight * 0.42)}
                height={refPxHeight}
                viewBox="0 0 40 100"
                preserveAspectRatio="xMidYMax meet"
              >
                <circle cx="20" cy="11" r="8" fill="#9AA4B2" opacity="0.85" />
                <path
                  d="M10 24 C10 20, 30 20, 30 24 L33 52 L27 53 L26 32 L24 98 L19 98 L20 60 L16 98 L11 98 L14 32 L13 53 L7 52 Z"
                  fill="#9AA4B2"
                  opacity="0.85"
                />
              </svg>
            </g>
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
                  opacity="0.7"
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

          {/* Dinosaur silhouette scaled precisely */}
          <g transform={`translate(${dinoX}, ${groundY - dinoPxHeight})`}>
            <svg
              width={dinoPxWidth}
              height={dinoPxHeight}
              viewBox="15 20 265 148"
              preserveAspectRatio="none"
            >
              <CladeSilhouetteSVG
                type={silhouetteType}
                accentColor={periodColor}
                className="w-full h-full"
              />
            </svg>
          </g>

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
