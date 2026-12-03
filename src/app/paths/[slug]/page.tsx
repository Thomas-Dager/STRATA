import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Sparkles } from "lucide-react";
import { getLearningPathBySlug } from "@/lib/queries";
import { MasteryBadge } from "@/components/dinodex/MasteryBadge";

export const dynamic = "force-dynamic";

export default async function PathDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const path = await getLearningPathBySlug(slug);

  if (!path) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link
        href="/paths"
        className="inline-flex items-center gap-1.5 text-xs font-mono text-[#9AA4B2] hover:text-[#F3EFE6] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Todas las Rutas de Expedición
      </Link>

      <header className="museum-card p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <span
            className="px-2.5 py-0.5 rounded-full border"
            style={{
              borderColor: `${path.accentColor}66`,
              color: path.accentColor,
            }}
          >
            Nivel: {path.difficulty}
          </span>
          <span className="inline-flex items-center gap-1 text-[#9AA4B2]">
            <Clock className="w-3.5 h-3.5" />
            ~{path.estimatedMins} minutos totales · {path.completedCount}/
            {path.totalLessons} completadas
          </span>
        </div>

        <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#F3EFE6]">
          {path.title}
        </h1>
        <p className="text-sm sm:text-base text-[#9AA4B2] leading-relaxed">
          {path.description}
        </p>
      </header>

      <div className="space-y-4">
        {path.lessons.map((lesson) => (
          <Link
            key={lesson.slug}
            href={`/paths/${path.slug}/${lesson.slug}`}
            className="group museum-card p-5 hover:border-[#D99B38]/55 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-[#0E1218] border border-[#252D3A] text-xs font-mono text-[#D99B38] flex items-center justify-center">
                  0{lesson.order}
                </span>
                <span className="text-xs font-mono text-[#9AA4B2]">
                  +{lesson.xpReward} XP
                </span>
                {lesson.completed && (
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-[#2FA889]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Mejor marca: {lesson.bestScore}%
                  </span>
                )}
              </div>

              <h2 className="font-serif-editorial text-2xl font-semibold text-[#F3EFE6] group-hover:text-[#D99B38] transition-colors">
                {lesson.title}
              </h2>

              <div className="flex flex-wrap items-center gap-2">
                {lesson.linkedSpecies.slice(0, 5).map((sp) => (
                  <div
                    key={sp.slug}
                    className="inline-flex items-center gap-1.5 text-xs px-2.5 py-0.5 rounded-full bg-[#0E1218] border border-[#252D3A]"
                  >
                    <span className="font-serif-editorial italic text-[#F3EFE6]">
                      {sp.name}
                    </span>
                    <MasteryBadge level={sp.masteryLevel} compact />
                  </div>
                ))}
                {lesson.linkedSpecies.length > 5 && (
                  <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-[#0E1218] border border-[#D99B38]/35 text-[#D99B38]">
                    +{lesson.linkedSpecies.length - 5} especies del clado
                  </span>
                )}
              </div>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1A2029] group-hover:bg-[#D99B38] text-[#F3EFE6] group-hover:text-[#0B0D10] text-xs font-semibold shrink-0 transition-colors self-start sm:self-center">
              {lesson.completed ? (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  Repasar
                </>
              ) : (
                <>
                  Comenzar
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
