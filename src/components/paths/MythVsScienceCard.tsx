"use client";

import React, { useState } from "react";
import { ShieldAlert, CheckCircle2, RefreshCw } from "lucide-react";

export function MythVsScienceCard({
  title,
  body,
  mythText,
  scienceText,
}: {
  title: string;
  body: string;
  mythText: string;
  scienceText: string;
}) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="p-5 rounded-2xl bg-[#0E1218] border border-[#252D3A] space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#D99B38]">
          <ShieldAlert className="w-4 h-4 text-[#C85A3B]" />
          {title}
        </span>

        <button
          type="button"
          onClick={() => setRevealed((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#1A2029] hover:bg-[#232b37] border border-[#252D3A] text-xs font-mono text-[#F3EFE6] transition-colors"
        >
          <RefreshCw className="w-3 h-3 text-[#2FA889]" />
          {revealed ? "Ver mito" : "Revelar ciencia actual"}
        </button>
      </div>

      <p className="text-xs text-[#9AA4B2]">{body}</p>

      {!revealed ? (
        <div className="p-4 rounded-xl bg-[#C85A3B]/10 border border-[#C85A3B]/40 space-y-1.5">
          <span className="text-[11px] font-mono uppercase text-[#E58A70]">
            Creencia / Mito Popular
          </span>
          <p className="text-sm sm:text-base text-[#F3EFE6] leading-relaxed">
            &ldquo;{mythText}&rdquo;
          </p>
        </div>
      ) : (
        <div className="p-4 rounded-xl bg-[#2FA889]/10 border border-[#2FA889]/40 space-y-1.5">
          <span className="text-[11px] font-mono uppercase text-[#2FA889] inline-flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Consenso Científico Actual
          </span>
          <p className="text-sm sm:text-base text-[#F3EFE6] leading-relaxed">
            {scienceText}
          </p>
        </div>
      )}
    </div>
  );
}
