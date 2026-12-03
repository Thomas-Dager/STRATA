import React from "react";
import { getExploreData } from "@/lib/queries";
import { ExploreClient } from "@/components/explore/ExploreClient";

export const dynamic = "force-dynamic";

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const params = await searchParams;
  const data = await getExploreData();

  return (
    <ExploreClient
      periods={data.periods}
      fossilSites={data.fossilSites}
      initialPeriodSlug={params.period}
    />
  );
}
