"use client";

import React, { useState } from "react";
import {
  GeologicalTimeline,
  type PeriodWithEvents,
} from "@/components/explore/GeologicalTimeline";
import {
  PaleoWorldMap,
  type FossilSiteDTO,
} from "@/components/explore/PaleoWorldMap";
import { EventDetailDrawer } from "@/components/explore/EventDetailDrawer";
import type { GeologicalEventDTO } from "@/types/museum";

export function ExploreClient({
  periods,
  fossilSites,
  initialPeriodSlug,
}: {
  periods: PeriodWithEvents[];
  fossilSites: FossilSiteDTO[];
  initialPeriodSlug?: string;
}) {
  const validInitial =
    periods.find((p) => p.slug === initialPeriodSlug)?.slug ??
    periods[0]?.slug ??
    "triasico";

  const [activePeriodSlug, setActivePeriodSlug] = useState(validInitial);
  const [selectedEvent, setSelectedEvent] = useState<GeologicalEventDTO | null>(
    null
  );

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#D99B38]">
          Tiempo Profundo y Paleogeografía
        </p>
        <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#F3EFE6]">
          Exploración Interactiva
        </h1>
        <p className="text-sm text-[#9AA4B2]">
          Recorre las eras geológicas, investiga las grandes extinciones y explora
          los yacimientos fósiles alrededor del planeta.
        </p>
      </div>

      <GeologicalTimeline
        periods={periods}
        activePeriodSlug={activePeriodSlug}
        onSelectPeriod={setActivePeriodSlug}
        onSelectEvent={setSelectedEvent}
      />

      <PaleoWorldMap
        activePeriodSlug={activePeriodSlug}
        fossilSites={fossilSites}
      />

      <EventDetailDrawer
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />
    </div>
  );
}
