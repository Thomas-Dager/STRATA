import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, Compass } from "lucide-react";
import { getLearningPaths } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function PathsPage() {
  const paths = await getLearningPaths();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#D99B38]">
          Expediciones Guiadas
        </p>
        <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#F3EFE6]">
          Rutas de Expedición
        </h1>
        <p className="text-sm text-[#9AA4B2]">
          Completa micro-lecciones de 3–5 minutos para ganar XP, mantener tu racha y
          desbloquear nuevas reconstrucciones en el Museo DinoDex.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {paths.map((path, index) => {
          const pct =
            path.totalLessons === 0
              ? 0
              : Math.round((path.completedCount / path.totalLessons) * 100);
          const allSpecies = Array.from(
            new Map(
              path.lessons.flatMap((l) =>
                l.linkedSpecies.map((s) => [s.slug, s])
              )
            ).values()
          );

          return (
            <Link
              key={path.slug}
              href={`/paths/${path.slug}`}
              className="group museum-card p-6 hover:border-[#D99B38]/55 transition-all flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs font-mono">
                  <span
                    className="px-2.5 py-0.5 rounded-full border"
                    style={{
                      borderColor: `${path.accentColor}66`,
                      color: path.accentColor,
                    }}
                  >
                    Ruta 0{index + 1} · {path.difficulty}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#9AA4B2]">
                    <Clock className="w-3.5 h-3.5" />
                    ~{path.estimatedMins} min
                  </span>
                </div>

                <div>
                  <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#F3EFE6] group-hover:text-[#D99B38] transition-colors">
                    {path.title}
                  </h2>
                  <p className="text-xs text-[#D99B38]/90 mt-0.5">
                    {path.subtitle}
                  </p>
                </div>

                <p className="text-sm text-[#9AA4B2] leading-relaxed">
                  {path.description}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {allSpecies.slice(0, 6).map((sp) => (
                    <span
                      key={sp.slug}
                      className="text-[11px] font-serif-editorial italic px-2 py-0.5 rounded-md bg-[#0E1218] border border-[#252D3A] text-[#9AA4B2]"
                    >
                      {sp.name}
                    </span>
                  ))}
                  {allSpecies.length > 6 && (
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-[#0E1218] border border-[#D99B38]/35 text-[#D99B38]">
                      +{allSpecies.length - 6} especies más
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-[#252D3A]">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#9AA4B2] inline-flex items-center gap-1.5">
                    {pct === 100 ? (
                      <CheckCircle2 className="w-4 h-4 text-[#2FA889]" />
                    ) : (
                      <Compass className="w-4 h-4 text-[#D99B38]" />
                    )}
                    {path.completedCount}/{path.totalLessons} lecciones completadas
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#D99B38] font-medium">
                    Explorar ruta
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[#0B0D10] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: path.accentColor,
                    }}
                  />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
