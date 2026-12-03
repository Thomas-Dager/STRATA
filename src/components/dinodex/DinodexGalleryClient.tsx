"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Filter, Sparkles, Heart, RotateCcw } from "lucide-react";
import { SpecimenCard } from "@/components/dinodex/SpecimenCard";
import { useMuseumUI } from "@/components/layout/MuseumUIContext";
import type { DinosaurSummaryDTO } from "@/types/museum";

export function DinodexGalleryClient({
  initialSpecies,
  initialPeriod = "all",
  initialRecent = false,
}: {
  initialSpecies: DinosaurSummaryDTO[];
  initialPeriod?: string;
  initialRecent?: boolean;
}) {
  const router = useRouter();
  const { refreshProfile } = useMuseumUI();

  const [species, setSpecies] = useState<DinosaurSummaryDTO[]>(initialSpecies);
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState(initialPeriod);
  const [clade, setClade] = useState("all");
  const [diet, setDiet] = useState("all");
  const [mastery, setMastery] = useState("all");
  const [onlyRecent, setOnlyRecent] = useState(initialRecent);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [visibleCount, setVisibleCount] = useState(24);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = species.filter((d) => {
      if (period !== "all" && d.periodSlug !== period) return false;
      if (clade !== "all" && !d.clade.toLowerCase().includes(clade.toLowerCase())) {
        return false;
      }
      if (diet !== "all" && !d.diet.toLowerCase().includes(diet.toLowerCase())) {
        return false;
      }
      if (mastery !== "all" && d.masteryLevel !== Number(mastery)) return false;
      if (onlyRecent && !d.isRecentDiscovery) return false;
      if (onlyFavorites && !d.isFavorite) return false;
      if (q) {
        const hay = `${d.name} ${d.meaning} ${d.clade} ${d.regionName} ${d.formation}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (b.masteryLevel !== a.masteryLevel) return b.masteryLevel - a.masteryLevel;
      return a.name.localeCompare(b.name);
    });
  }, [species, search, period, clade, diet, mastery, onlyRecent, onlyFavorites]);

  const discoveredCount = species.filter((s) => s.masteryLevel >= 1).length;

  async function handleExcavate(slug: string) {
    const res = await fetch(`/api/dinodex/${slug}/excavate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "field_excavate" }),
    });
    if (res.ok) {
      const data = (await res.json()) as { masteryLevel: 0 | 1 | 2 | 3 };
      setSpecies((prev) =>
        prev.map((item) =>
          item.slug === slug
            ? { ...item, masteryLevel: data.masteryLevel }
            : item
        )
      );
      await refreshProfile();
      router.refresh();
    }
  }

  async function handleToggleFavorite(slug: string) {
    const res = await fetch(`/api/dinodex/${slug}/favorite`, {
      method: "PATCH",
    });
    if (res.ok) {
      const data = (await res.json()) as { isFavorite: boolean };
      setSpecies((prev) =>
        prev.map((item) =>
          item.slug === slug ? { ...item, isFavorite: data.isFavorite } : item
        )
      );
    }
  }

  function clearFilters() {
    setSearch("");
    setPeriod("all");
    setClade("all");
    setDiet("all");
    setMastery("all");
    setOnlyRecent(false);
    setOnlyFavorites(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#D99B38]">
            Colección Paleontológica
          </p>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#F3EFE6]">
            Museo DinoDex
          </h1>
          <p className="text-sm text-[#9AA4B2]">
            {discoveredCount} de {species.length} especímenes excavados · Haz clic en
            cualquier vitrina para inspeccionar su anatomía, escala y fósil real.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-[#9AA4B2]">
          <span className="px-3 py-1.5 rounded-xl bg-[#13171E] border border-[#252D3A]">
            Mostrando {filtered.length} de {species.length}
          </span>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="museum-card p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-3 relative">
            <Search className="w-4 h-4 text-[#9AA4B2] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar especie, clado o país..."
              aria-label="Buscar especies en el DinoDex"
              className="w-full pl-10 pr-3.5 py-2 rounded-xl bg-[#0B0D10] border border-[#252D3A] focus:border-[#D99B38] focus:outline-none text-sm text-[#F3EFE6]"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              aria-label="Filtrar por periodo"
              className="w-full px-3 py-2 rounded-xl bg-[#0B0D10] border border-[#252D3A] text-sm text-[#F3EFE6] focus:border-[#D99B38] focus:outline-none"
            >
              <option value="all">Todos los periodos</option>
              <option value="triasico">Triásico</option>
              <option value="jurasico">Jurásico</option>
              <option value="cretacico">Cretácico</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={clade}
              onChange={(e) => setClade(e.target.value)}
              aria-label="Filtrar por clado"
              className="w-full px-3 py-2 rounded-xl bg-[#0B0D10] border border-[#252D3A] text-sm text-[#F3EFE6] focus:border-[#D99B38] focus:outline-none"
            >
              <option value="all">Todos los clados</option>
              <option value="Theropoda">Theropoda</option>
              <option value="Sauropod">Sauropoda</option>
              <option value="Ceratopsia">Ceratopsia</option>
              <option value="Ornithopoda">Ornithopoda</option>
              <option value="Thyreophora">Thyreophora</option>
              <option value="Paraves">Paraves / Raptores</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={diet}
              onChange={(e) => setDiet(e.target.value)}
              aria-label="Filtrar por dieta"
              className="w-full px-3 py-2 rounded-xl bg-[#0B0D10] border border-[#252D3A] text-sm text-[#F3EFE6] focus:border-[#D99B38] focus:outline-none"
            >
              <option value="all">Todas las dietas</option>
              <option value="Carnívoro">Carnívoro</option>
              <option value="Herbívoro">Herbívoro</option>
              <option value="Omnívoro">Omnívoro</option>
              <option value="Piscívoro">Piscívoro</option>
            </select>
          </div>

          <div className="md:col-span-1">
            <select
              value={mastery}
              onChange={(e) => setMastery(e.target.value)}
              aria-label="Filtrar por nivel de dominio"
              className="w-full px-2.5 py-2 rounded-xl bg-[#0B0D10] border border-[#252D3A] text-sm text-[#F3EFE6] focus:border-[#D99B38] focus:outline-none"
            >
              <option value="all">Nivel</option>
              <option value="0">0 · Sin excavar</option>
              <option value="1">1 · Fósil</option>
              <option value="2">2 · Esqueleto</option>
              <option value="3">3 · Completo</option>
            </select>
          </div>

          <div className="md:col-span-2 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyRecent((v) => !v)}
              className={`flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl border text-xs font-medium transition-colors ${
                onlyRecent
                  ? "bg-[#2FA889]/20 border-[#2FA889]/50 text-[#2FA889]"
                  : "bg-[#0B0D10] border-[#252D3A] text-[#9AA4B2] hover:text-[#F3EFE6]"
              }`}
              title="Solo hallazgos y revisiones recientes"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Reciente
            </button>

            <button
              type="button"
              onClick={() => setOnlyFavorites((v) => !v)}
              aria-label="Filtrar favoritos"
              className={`p-2 rounded-xl border transition-colors ${
                onlyFavorites
                  ? "bg-[#C85A3B]/20 border-[#C85A3B]/50 text-[#C85A3B]"
                  : "bg-[#0B0D10] border-[#252D3A] text-[#9AA4B2] hover:text-[#F3EFE6]"
              }`}
            >
              <Heart className={`w-4 h-4 ${onlyFavorites ? "fill-current" : ""}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="museum-card p-10 text-center space-y-3">
          <Filter className="w-7 h-7 text-[#9AA4B2] mx-auto" />
          <p className="text-base font-medium text-[#F3EFE6]">
            Ningún espécimen coincide con los filtros activos
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1A2029] border border-[#252D3A] text-xs font-medium text-[#D99B38]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restablecer filtros
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.slice(0, visibleCount).map((dino) => (
              <SpecimenCard
                key={dino.slug}
                dino={dino}
                onExcavated={handleExcavate}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>

          {filtered.length > visibleCount && (
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + 24)}
                className="px-5 py-2.5 rounded-xl bg-[#1A2029] hover:bg-[#232c38] border border-[#D99B38]/40 text-xs font-semibold text-[#D99B38] transition-colors"
              >
                Cargar 24 especímenes más ({filtered.length - visibleCount} restantes)
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(filtered.length)}
                className="px-4 py-2.5 rounded-xl bg-[#13171E] hover:bg-[#1A2029] border border-[#252D3A] text-xs font-mono text-[#9AA4B2] hover:text-[#F3EFE6] transition-colors"
              >
                Mostrar todos ({filtered.length})
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
