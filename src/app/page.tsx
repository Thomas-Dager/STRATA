import React from "react";
import { getDinosaursList, getProfilePayload } from "@/lib/queries";
import { MuseumHallClient } from "@/components/home/MuseumHallClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [profile, recentDiscoveries] = await Promise.all([
    getProfilePayload(),
    getDinosaursList({ recent: true }),
  ]);

  return (
    <MuseumHallClient
      initialProfile={profile}
      recentDiscoveries={recentDiscoveries}
    />
  );
}
