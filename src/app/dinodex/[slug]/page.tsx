import React from "react";
import { notFound } from "next/navigation";
import { getDinosaurDetail } from "@/lib/queries";
import { SpecimenDetailClient } from "@/components/dinodex/SpecimenDetailClient";

export const dynamic = "force-dynamic";

export default async function DinosaurDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = await getDinosaurDetail(slug);

  if (!detail) {
    notFound();
  }

  return (
    <SpecimenDetailClient
      initialDino={detail.dinosaur}
      relatedLessons={detail.relatedLessons}
    />
  );
}
