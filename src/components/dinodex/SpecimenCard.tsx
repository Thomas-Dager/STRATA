"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, Pickaxe, Sparkles } from "lucide-react";
import { PaleoArtwork } from "@/components/dinodex/PaleoArtwork";
import { MasteryBadge } from "@/components/dinodex/MasteryBadge";
import { formatWeight } from "@/lib/utils";
import type { DinosaurSummaryDTO } from "@/types/museum";

interface SpecimenCardProps {
  dino: DinosaurSummaryDTO;
  onExcavated: (slug: string) => void;
  onToggleFavorite: (slug: string) => void;
}

export function SpecimenCard({
  dino,
  onExcavated,
  onToggleFavorite,
}: SpecimenCardProps) {
  const [excavating, setExcavating] = useState(false);

  async function handleQuickExcavate(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (excavating) return;
    setExcavating(true);
    try {
      await onExcavated(dino.slug);
    } finally {
      setExcavating(false);
    }
  }

  function handleFavClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    onToggleFavorite(dino.slug);
  }

  return (
    <Link
      href={`/dinodex/${dino.slug}`}
      className="group museum-card overflow-hidden hover:border-[#D99B38]/55 transition-all flex flex-col"
    >
      <div className="relative h-44">
        <PaleoArtwork
          name={dino.name}
          clade={dino.clade}
          epochLabel={dino.epochLabel}
          periodName={dino.periodName}
          periodColor={dino.periodColor}
          paleoartPath={dino.paleoartPath}
          silhouetteType={dino.silhouetteType}
          masteryLevel={dino.masteryLevel}
          lengthMeters={dino.lengthMeters}
          compact
          className="w-full h-full"
        />

        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 z-20">
          <span
            className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#0B0D10]/85 border backdrop-blur-xs"
            style={{
              borderColor: `${dino.periodColor}66`,
              color: dino.periodColor,
            }}
          >
            {dino.periodName}
          </span>

          <div className="flex items-center gap-1.5">
            {dino.isRecentDiscovery && (
              <span
                title="Hallazgo o revisión científica reciente"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0B0D10]/85 border border-[#2FA889]/50 text-[10px] font-mono text-[#2FA889]"
              >
                <Sparkles className="w-2.5 h-2.5" />
                Reciente
              </span>
            )}
            <button
              type="button"
              onClick={handleFavClick}
              aria-label={
                dino.isFavorite ? "Quitar de favoritos" : "Marcar como favorito"
              }
              className="p-1.5 rounded-full bg-[#0B0D10]/85 border border-[#252D3A] hover:border-[#D99B38]/60 text-[#9AA4B2] transition-colors"
            >
              <Heart
                className={`w-3.5 h-3.5 ${
                  dino.isFavorite
                    ? "fill-[#C85A3B] text-[#C85A3B]"
                    : "text-[#9AA4B2]"
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1">
          <h3 className="font-serif-editorial italic text-xl font-semibold text-[#F3EFE6] group-hover:text-[#D99B38] transition-colors leading-tight">
            {dino.name}
          </h3>
          <p className="text-xs text-[#9AA4B2]">
            {dino.clade} · {dino.diet}
          </p>
        </div>

        {dino.masteryLevel === 0 ? (
          <div className="pt-2 border-t border-[#252D3A] flex items-center justify-between gap-2">
            <span className="text-[11px] font-mono text-[#9AA4B2] truncate">
              {dino.formation}
            </span>
            <button
              type="button"
              onClick={handleQuickExcavate}
              disabled={excavating}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#D99B38]/15 hover:bg-[#D99B38]/30 border border-[#D99B38]/40 text-[11px] font-semibold text-[#D99B38] shrink-0 transition-colors"
            >
              <Pickaxe className="w-3 h-3" />
              {excavating ? "Excavando..." : "Excavar"}
            </button>
          </div>
        ) : (
          <div className="pt-2 border-t border-[#252D3A] flex items-center justify-between gap-2">
            <MasteryBadge level={dino.masteryLevel} />
            <span className="text-[11px] font-mono text-[#9AA4B2]">
              {dino.lengthMeters}m · {formatWeight(dino.weightKg)}
            </span>
          </div>
        )}
      </div>
    </Link>
  );
}
