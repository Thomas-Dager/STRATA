"use client";

import React, { useState } from "react";
import { Lock } from "lucide-react";
import creditsData from "@/data/paleoart-credits.json";
import { cn } from "@/lib/utils";
import type { MasteryLevel, SilhouetteType } from "@/types/museum";

interface PaleoArtworkProps {
  name: string;
  clade: string;
  epochLabel: string;
  periodName: string;
  periodColor: string;
  paleoartPath: string;
  silhouetteType?: SilhouetteType;
  masteryLevel: MasteryLevel;
  lengthMeters?: number;
  className?: string;
  compact?: boolean;
}

type CreditsSpeciesMap = Record<
  string,
  {
    paleoartPath: string;
    author: string;
    license: string;
    year?: string;
    sourceUrl: string;
  }
>;

const SPECIES_CREDITS = creditsData.species as CreditsSpeciesMap;
const CREDITS_BY_PATH = new Map(
  Object.values(SPECIES_CREDITS).map((entry) => [entry.paleoartPath, entry])
);

const CLADE_SILHOUETTE_FALLBACK: Record<SilhouetteType, string> = {
  theropod: "/images/silhouettes/tyrannosaurus-rex.svg",
  sauropod: "/images/silhouettes/diplodocus.svg",
  ceratopsian: "/images/silhouettes/triceratops.svg",
  stegosaur: "/images/silhouettes/stegosaurus.svg",
  ankylosaur: "/images/silhouettes/ankylosaurus.svg",
  ornithopod: "/images/silhouettes/parasaurolophus.svg",
  raptor: "/images/silhouettes/velociraptor.svg",
  spinosaur: "/images/silhouettes/spinosaurus.svg",
};

function findCreditByPath(paleoartPath: string) {
  return CREDITS_BY_PATH.get(paleoartPath);
}

export function PaleoArtwork({
  name,
  clade,
  periodName,
  periodColor,
  paleoartPath,
  silhouetteType = "theropod",
  masteryLevel,
  lengthMeters,
  className,
  compact = false,
}: PaleoArtworkProps) {
  const [imgError, setImgError] = useState(false);
  const isLocked = masteryLevel === 0;
  const credit = findCreditByPath(paleoartPath);
  const isTransparentPng = paleoartPath.toLowerCase().includes(".png");
  const fallbackSvg = CLADE_SILHOUETTE_FALLBACK[silhouetteType];

  return (
    <div className={cn("relative overflow-hidden bg-[#0B0E14]", className)}>
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: isLocked
            ? `radial-gradient(circle at 50% 50%, ${periodColor}18, #07090D 75%)`
            : `radial-gradient(ellipse 85% 70% at 50% 45%, ${periodColor}28, #0A0D12 78%)`,
        }}
      />

      {!imgError ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={paleoartPath}
          alt={`Reconstrucción científica en vida de ${name}`}
          loading="lazy"
          onError={() => setImgError(true)}
          className={cn(
            "relative z-10 w-full h-full transition-transform duration-500",
            isTransparentPng ? "object-contain p-3 sm:p-4" : "object-cover",
            isLocked
              ? "brightness-[0.2] contrast-125 grayscale blur-[1.5px] scale-95"
              : "group-hover:scale-[1.03]"
          )}
        />
      ) : (
        <div className="relative z-10 w-full h-full flex items-center justify-center p-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={fallbackSvg}
            alt={`Silueta científica de ${name}`}
            className={cn(
              "max-h-[70%] max-w-[80%] object-contain",
              isLocked ? "opacity-25" : "opacity-80"
            )}
            style={{
              filter: "invert(0.82) sepia(0.45) saturate(1.4) hue-rotate(355deg)",
            }}
          />
        </div>
      )}

      <div
        className="absolute inset-x-0 bottom-0 h-20 pointer-events-none z-10"
        style={{
          background:
            "linear-gradient(to top, rgba(11, 13, 16, 0.92), rgba(11, 13, 16, 0.35), transparent)",
        }}
      />

      {isLocked && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-4 pointer-events-none">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#252D3A] bg-[#0E1218]/92 px-3 py-1.5 text-[11px] font-mono text-[#F3EFE6] shadow-lg backdrop-blur-xs">
            <Lock className="w-3 h-3 text-[#D99B38]" />
            <span>ESTRATO SIN EXCAVAR</span>
          </div>
        </div>
      )}

      {!compact && !isLocked && (
        <div className="absolute inset-x-0 bottom-0 z-20 px-4 py-3 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-mono uppercase tracking-widest text-[#D99B38]">
              Paleoarte Científico · {periodName} · {clade}
            </p>
            <p className="font-serif-editorial italic text-base sm:text-lg text-[#F3EFE6] leading-tight truncate">
              {name}
            </p>
          </div>

          <div className="text-right shrink-0 space-y-0.5">
            {lengthMeters !== undefined && (
              <p className="text-[11px] font-mono text-[#F3EFE6]/90">
                ~{lengthMeters} m
              </p>
            )}
            {credit && (
              <a
                href={credit.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="block text-[10px] font-mono text-[#9AA4B2] hover:text-[#2FA889] transition-colors truncate max-w-[220px]"
                title={`${credit.author} · ${credit.license}${credit.year ? ` (${credit.year})` : ""}`}
              >
                {credit.author} · {credit.license}
                {credit.year ? ` (${credit.year})` : ""}
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
