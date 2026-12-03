import React from "react";
import { MASTERY_LABELS } from "@/lib/gamification";
import { cn } from "@/lib/utils";
import type { MasteryLevel } from "@/types/museum";

export function MasteryBadge({
  level,
  compact = false,
}: {
  level: MasteryLevel;
  compact?: boolean;
}) {
  const label = MASTERY_LABELS[level];

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-mono",
        level === 0 && "border-[#252D3A] bg-[#0B0D10] text-[#9AA4B2]",
        level === 1 && "border-[#C85A3B]/45 bg-[#C85A3B]/10 text-[#E58A70]",
        level === 2 && "border-[#D99B38]/45 bg-[#D99B38]/10 text-[#D99B38]",
        level === 3 && "border-[#2FA889]/55 bg-[#2FA889]/15 text-[#2FA889]"
      )}
      title={`Nivel de dominio ${level}/3: ${label}`}
    >
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3].map((step) => (
          <span
            key={step}
            className={cn(
              "w-1.5 h-2.5 rounded-[2px] transition-colors",
              level >= step
                ? level === 3
                  ? "bg-[#2FA889]"
                  : level === 2
                  ? "bg-[#D99B38]"
                  : "bg-[#C85A3B]"
                : "bg-[#252D3A]"
            )}
          />
        ))}
      </span>
      {!compact && <span>{label}</span>}
    </div>
  );
}
