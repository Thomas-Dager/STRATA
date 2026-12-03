import React from "react";
import { getDinosaursList } from "@/lib/queries";
import { DinodexGalleryClient } from "@/components/dinodex/DinodexGalleryClient";

export const dynamic = "force-dynamic";

export default async function DinodexPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string; recent?: string }>;
}) {
  const params = await searchParams;
  const species = await getDinosaursList();

  return (
    <DinodexGalleryClient
      initialSpecies={species}
      initialPeriod={params.period ?? "all"}
      initialRecent={params.recent === "true"}
    />
  );
}
