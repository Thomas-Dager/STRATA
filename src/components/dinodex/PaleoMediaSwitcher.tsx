"use client";

import React, { useEffect, useState } from "react";
import {
  Camera,
  ExternalLink,
  ImageIcon,
  Loader2,
  RefreshCw,
  WifiOff,
} from "lucide-react";
import { PaleoArtwork } from "@/components/dinodex/PaleoArtwork";
import type { FossilMediaDTO, MasteryLevel, SilhouetteType } from "@/types/museum";

interface PaleoMediaSwitcherProps {
  slug: string;
  name: string;
  clade: string;
  epochLabel: string;
  periodName: string;
  periodColor: string;
  paleoartPath: string;
  silhouetteType: SilhouetteType;
  masteryLevel: MasteryLevel;
  lengthMeters: number;
}

export function PaleoMediaSwitcher({
  slug,
  name,
  clade,
  epochLabel,
  periodName,
  periodColor,
  paleoartPath,
  silhouetteType,
  masteryLevel,
  lengthMeters,
}: PaleoMediaSwitcherProps) {
  const [tab, setTab] = useState<"paleoart" | "fossil">("paleoart");
  const [fossil, setFossil] = useState<FossilMediaDTO | null>(null);
  const [loadingFossil, setLoadingFossil] = useState(false);

  async function loadFossil(forceRefresh = false) {
    setLoadingFossil(true);
    try {
      const res = await fetch(
        `/api/media/fossil?slug=${encodeURIComponent(slug)}${
          forceRefresh ? "&refresh=true" : ""
        }`
      );
      const data = (await res.json()) as FossilMediaDTO;
      setFossil(data);
    } catch {
      setFossil({
        found: false,
        cached: false,
        reason: "Sin conexión para consultar Wikimedia Commons.",
      });
    } finally {
      setLoadingFossil(false);
    }
  }

  useEffect(() => {
    if (tab === "fossil" && !fossil && !loadingFossil) {
      loadFossil(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, slug]);

  return (
    <div className="museum-card overflow-hidden">
      <div className="px-4 py-3 border-b border-[#252D3A] bg-[#13171E] flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl bg-[#0B0D10] p-1 border border-[#252D3A]">
          <button
            type="button"
            onClick={() => setTab("paleoart")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              tab === "paleoart"
                ? "bg-[#1A2029] text-[#F3EFE6] border border-[#D99B38]/40"
                : "text-[#9AA4B2] hover:text-[#F3EFE6]"
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5 text-[#D99B38]" />
            Reconstrucción en Vida
          </button>
          <button
            type="button"
            onClick={() => setTab("fossil")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              tab === "fossil"
                ? "bg-[#1A2029] text-[#F3EFE6] border border-[#2FA889]/40"
                : "text-[#9AA4B2] hover:text-[#F3EFE6]"
            }`}
          >
            <Camera className="w-3.5 h-3.5 text-[#2FA889]" />
            Evidencia Fósil Real
          </button>
        </div>

        <span className="text-[11px] font-mono text-[#9AA4B2]">
          {tab === "paleoart"
            ? "Paleoarte Científico"
            : fossil?.cached
            ? "Wikimedia · Caché SQLite"
            : "Wikimedia Commons"}
        </span>
      </div>

      {tab === "paleoart" ? (
        <div className="h-72 sm:h-96">
          <PaleoArtwork
            name={name}
            clade={clade}
            epochLabel={epochLabel}
            periodName={periodName}
            periodColor={periodColor}
            paleoartPath={paleoartPath}
            silhouetteType={silhouetteType}
            masteryLevel={masteryLevel === 0 ? 1 : masteryLevel}
            lengthMeters={lengthMeters}
            className="w-full h-full"
          />
        </div>
      ) : (
        <div className="min-h-72 sm:min-h-96 bg-[#0B0D10] flex flex-col justify-between">
          {loadingFossil ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-[#9AA4B2] gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-[#2FA889]" />
              <p className="text-sm">
                Buscando fósiles reales en Wikimedia Commons...
              </p>
            </div>
          ) : fossil?.found && fossil.thumbUrl ? (
            <>
              <div className="relative h-64 sm:h-80 bg-[#07090C] flex items-center justify-center overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={fossil.thumbUrl}
                  alt={`Evidencia fósil de ${name}: ${fossil.title ?? ""}`}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <div className="px-4 py-3 border-t border-[#252D3A] bg-[#13171E] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="space-y-0.5 min-w-0">
                  <p className="text-[#F3EFE6] font-medium truncate">
                    Fósil real · {fossil.title}
                  </p>
                  <p className="text-[#9AA4B2] truncate">
                    Autor: {fossil.author} · Licencia: {fossil.license}
                  </p>
                </div>
                {fossil.sourceUrl && (
                  <a
                    href={fossil.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#2FA889] hover:underline shrink-0 font-mono"
                  >
                    Wikimedia Commons
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-3">
              <WifiOff className="w-7 h-7 text-[#9AA4B2]" />
              <div className="space-y-1 max-w-md">
                <p className="text-sm font-medium text-[#F3EFE6]">
                  Evidencia fósil no disponible en este momento
                </p>
                <p className="text-xs text-[#9AA4B2]">
                  {fossil?.reason ??
                    "No se pudo conectar con Wikimedia Commons. El resto del museo funciona sin conexión."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => loadFossil(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1A2029] hover:bg-[#242c38] border border-[#252D3A] text-xs font-medium text-[#F3EFE6] transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#2FA889]" />
                Reintentar
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
