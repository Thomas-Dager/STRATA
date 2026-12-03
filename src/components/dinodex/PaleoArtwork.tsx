"use client";

import React, { useState } from "react";
import { Sparkles, Lock } from "lucide-react";
import { CladeSilhouetteSVG } from "@/components/dinodex/CladeSilhouetteSVG";
import { cn } from "@/lib/utils";
import type { MasteryLevel, SilhouetteType } from "@/types/museum";

interface PaleoArtworkProps {
  name: string;
  clade: string;
  epochLabel: string;
  periodName: string;
  periodColor: string;
  paleoartPath: string;
  silhouetteType: SilhouetteType;
  masteryLevel: MasteryLevel;
  lengthMeters?: number;
  className?: string;
  compact?: boolean;
}

export function PaleoArtwork({
  name,
  clade,
  epochLabel,
  periodName,
  periodColor,
  paleoartPath,
  silhouetteType,
  masteryLevel,
  lengthMeters,
  className,
  compact = false,
}: PaleoArtworkProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const isLocked = masteryLevel === 0;

  if (isLocked) {
    return (
      <div
        className={cn(
          "relative overflow-hidden bg-[#0D1015] strata-grid-bg flex flex-col items-center justify-center p-4 select-none",
          className
        )}
      >
        <div
          className="absolute inset-0 opacity-25 pointer-events-none"
          style={{
            background: `radial-gradient(circle at 50% 45%, ${periodColor}22, transparent 70%)`,
          }}
        />
        <CladeSilhouetteSVG
          type={silhouetteType}
          accentColor={periodColor}
          mystery
          className="w-4/5 max-h-[70%] opacity-55"
        />
        <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#252D3A] bg-[#13171E]/90 px-3 py-1 text-[11px] font-mono text-[#9AA4B2]">
          <Lock className="w-3 h-3 text-[#D99B38]" />
          <span>ESTRATO SIN EXCAVAR</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-[#0E1218] strata-grid-bg",
        className
      )}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse 85% 65% at 50% 45%, ${periodColor}26, transparent 72%)`,
        }}
      />

      {!imageFailed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={paleoartPath}
          alt={`Reconstrucción científica de ${name}`}
          onError={() => setImageFailed(true)}
          className="relative z-10 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="relative z-10 w-full h-full flex flex-col justify-between p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider text-[#9AA4B2]">
            <span
              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border bg-[#13171E]/85"
              style={{ borderColor: `${periodColor}55`, color: periodColor }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: periodColor }}
              />
              {periodName}
            </span>
            {lengthMeters !== undefined && (
              <span className="px-2 py-0.5 rounded bg-[#13171E]/80 border border-[#252D3A]">
                ~{lengthMeters} m
              </span>
            )}
          </div>

          <div className="flex-1 flex items-center justify-center py-2">
            <CladeSilhouetteSVG
              type={silhouetteType}
              accentColor={periodColor}
              className={cn(
                "w-full transition-transform duration-500 group-hover:scale-[1.04]",
                compact ? "max-h-32" : "max-h-56"
              )}
            />
          </div>

          {!compact && (
            <div className="flex items-end justify-between gap-3 border-t border-[#252D3A]/80 pt-2.5">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-widest text-[#9AA4B2]">
                  Lámina Científica · {clade}
                </p>
                <p className="font-serif-editorial italic text-base sm:text-lg text-[#F3EFE6] leading-tight">
                  {name}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[#D99B38]/90 shrink-0">
                <Sparkles className="w-3 h-3" />
                {epochLabel.split("(")[0].trim()}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
