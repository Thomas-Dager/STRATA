import type { PrismaClient } from "@prisma/client";
import periodsData from "./data/periods.json";
import eventsData from "./data/events.json";
import dinosaursData from "./data/dinosaurs.json";
import pathsData from "./data/paths.json";

const INITIAL_UNLOCKED_SLUGS = new Set([
  "herrerasaurus",
  "allosaurus",
  "tyrannosaurus-rex",
]);

interface DinoInput {
  slug: string;
  name: string;
  meaning: string;
  pronunciation: string;
  periodSlug: string;
  epochLabel: string;
  clade: string;
  diet: string;
  lengthMeters: number;
  heightMeters: number;
  weightKg: number;
  regionName: string;
  latitude: number;
  longitude: number;
  formation: string;
  discoveryYear: number;
  isRecentDiscovery: boolean;
  summary: string;
  paleobiology: string;
  modernScience: string;
  mythTitle: string;
  mythText: string;
  scienceRealityText: string;
  curiousFacts: string[];
  paleoartPath: string;
  silhouetteType: string;
  wikimediaQuery: string;
}

function classifyLessonSlugsForDinosaur(dino: DinoInput): string[] {
  const clade = dino.clade.toLowerCase();
  const region = dino.regionName.toLowerCase();
  const sil = dino.silhouetteType.toLowerCase();
  const p = dino.periodSlug;

  if (p === "triasico") {
    if (sil === "sauropod" || clade.includes("sauropod")) {
      return ["gigantes-bajo-el-golpe-triasico"];
    }
    if (sil === "theropod" || sil === "raptor" || clade.includes("theropod")) {
      return ["ingenieria-de-huesos-huecos"];
    }
    return ["cenizas-de-siberia-y-carniano"];
  }

  if (p === "jurasico") {
    if (sil === "sauropod" || clade.includes("sauropod")) {
      return ["ingenieria-del-gigantismo-sauropodo"];
    }
    if (sil === "stegosaur" || sil === "ankylosaur" || sil === "ornithopod" || clade.includes("thyreophor") || clade.includes("ornithisch") || clade.includes("ornithopod")) {
      return ["escudos-placas-y-colas-letales"];
    }
    return ["cazadores-del-jurasico-y-antiguo-sur"];
  }

  // Cretácico: distribuir por clado y región en las 9 lecciones temáticas del Cretácico + Métodos
  if (sil === "spinosaur" || clade.includes("spinosaur")) {
    return ["revolucion-floral-y-monstruos-de-africa"];
  }
  if (clade.includes("oviraptor") || clade.includes("ornithomim")) {
    return ["aves-dinosaurios-que-heredaron-la-tierra"];
  }
  if (clade.includes("troodont") || clade.includes("paraves") || clade.includes("alvarezsaur")) {
    return ["cuatro-alas-y-lagunas-de-solnhofen"];
  }
  if (sil === "raptor" || clade.includes("dromaeosaur") || clade.includes("therizinosaur")) {
    return ["verdadero-rostro-raptores-y-therizinosaurus"];
  }
  if (sil === "ceratopsian" || clade.includes("ceratops")) {
    return ["hell-creek-rey-triceratops-ankylosaurus"];
  }
  if (clade.includes("tyrannosaur")) {
    return ["hell-creek-rey-triceratops-ankylosaurus", "relojes-atomicos-y-anillos-de-hueso"];
  }
  if (sil === "ankylosaur" || clade.includes("ankylosaur") || clade.includes("nodosaur") || clade.includes("thyreophor")) {
    return clade.includes("nodosaur")
      ? ["momias-3d-y-coros-del-cretacico"]
      : ["hell-creek-rey-triceratops-ankylosaurus"];
  }
  if (sil === "sauropod" || clade.includes("sauropod") || clade.includes("titanosaur")) {
    return ["gondwana-patagonia-titanes-y-carnotaurus"];
  }
  if (sil === "ornithopod" || clade.includes("hadrosaur") || clade.includes("ornithopod") || clade.includes("pachycephalosaur") || clade.includes("ornithisch")) {
    return ["momias-3d-y-coros-del-cretacico"];
  }
  if (
    region.includes("argentina") ||
    region.includes("brasil") ||
    region.includes("chile") ||
    region.includes("australia") ||
    region.includes("india") ||
    region.includes("madagascar") ||
    region.includes("antártida")
  ) {
    return ["gondwana-patagonia-titanes-y-carnotaurus"];
  }
  if (
    region.includes("áfrica") ||
    region.includes("níger") ||
    region.includes("reino unido") ||
    region.includes("españa") ||
    region.includes("francia") ||
    region.includes("rumania") ||
    region.includes("europa")
  ) {
    return ["revolucion-floral-y-monstruos-de-africa"];
  }
  if (region.includes("china") || region.includes("mongolia") || region.includes("asia")) {
    return ["colores-reales-sinosauropteryx"];
  }
  if (region.includes("norteamérica") || region.includes("canadá") || region.includes("méxico")) {
    return ["chicxulub-minuto-a-minuto-tanis"];
  }

  return ["auditoria-definitiva-mitos-paleontologicos"];
}

export async function seedDatabase(prisma: PrismaClient) {
  const dinosaurs = dinosaursData as DinoInput[];

  // 1. Perfil único local (no sobrescribe si ya existe)
  const profile = await prisma.userProfile.upsert({
    where: { id: "default-user" },
    update: {},
    create: {
      id: "default-user",
      displayName: "Curador",
      xp: 0,
      rankTitle: "Aprendiz de Campo",
      currentStreak: 0,
      longestStreak: 0,
    },
  });

  // 2. Periodos geológicos
  const periodMap = new Map<string, string>();
  for (const period of periodsData) {
    const saved = await prisma.period.upsert({
      where: { slug: period.slug },
      update: {
        name: period.name,
        startMya: period.startMya,
        endMya: period.endMya,
        colorHex: period.colorHex,
        summary: period.summary,
        climateSummary: period.climateSummary,
        oxygenPercent: period.oxygenPercent,
        co2Ppm: period.co2Ppm,
        geographySummary: period.geographySummary,
        order: period.order,
      },
      create: period,
    });
    periodMap.set(saved.slug, saved.id);
  }

  // 3. Eventos geológicos
  for (const event of eventsData) {
    const periodId = periodMap.get(event.periodSlug);
    if (!periodId) {
      throw new Error(`Period not found for event ${event.slug}: ${event.periodSlug}`);
    }
    await prisma.geologicalEvent.upsert({
      where: { slug: event.slug },
      update: {
        title: event.title,
        mya: event.mya,
        category: event.category,
        impactLevel: event.impactLevel,
        summary: event.summary,
        scientificDetail: event.scientificDetail,
        modernEvidence: event.modernEvidence,
        periodId,
      },
      create: {
        slug: event.slug,
        title: event.title,
        mya: event.mya,
        category: event.category,
        impactLevel: event.impactLevel,
        summary: event.summary,
        scientificDetail: event.scientificDetail,
        modernEvidence: event.modernEvidence,
        periodId,
      },
    });
  }

  // 4. Dinosaurios en lote transaccional rápido + progreso inicial sin sobrescribir existente
  const existingDinos = await prisma.dinosaur.findMany({
    select: { id: true, slug: true },
  });
  const existingDinoBySlug = new Map(existingDinos.map((d) => [d.slug, d.id]));

  const existingProgressRows = await prisma.userSpeciesProgress.findMany({
    where: { profileId: profile.id },
    select: { dinosaurId: true },
  });
  const hasProgressSet = new Set(existingProgressRows.map((r) => r.dinosaurId));

  const toCreateDinos: DinoInput[] = [];
  const toUpdateDinos: { id: string; data: DinoInput }[] = [];

  for (const dino of dinosaurs) {
    if (!periodMap.has(dino.periodSlug)) {
      throw new Error(`Period not found for dinosaur ${dino.slug}: ${dino.periodSlug}`);
    }
    const existingId = existingDinoBySlug.get(dino.slug);
    if (existingId) {
      toUpdateDinos.push({ id: existingId, data: dino });
    } else {
      toCreateDinos.push(dino);
    }
  }

  if (toCreateDinos.length > 0) {
    await prisma.dinosaur.createMany({
      data: toCreateDinos.map((dino) => ({
        slug: dino.slug,
        name: dino.name,
        meaning: dino.meaning,
        pronunciation: dino.pronunciation,
        periodId: periodMap.get(dino.periodSlug)!,
        epochLabel: dino.epochLabel,
        clade: dino.clade,
        diet: dino.diet,
        lengthMeters: dino.lengthMeters,
        heightMeters: dino.heightMeters,
        weightKg: dino.weightKg,
        regionName: dino.regionName,
        latitude: dino.latitude,
        longitude: dino.longitude,
        formation: dino.formation,
        discoveryYear: dino.discoveryYear,
        isRecentDiscovery: dino.isRecentDiscovery,
        summary: dino.summary,
        paleobiology: dino.paleobiology,
        modernScience: dino.modernScience,
        mythTitle: dino.mythTitle,
        mythText: dino.mythText,
        scienceRealityText: dino.scienceRealityText,
        curiousFactsJson: JSON.stringify(dino.curiousFacts),
        paleoartPath: dino.paleoartPath,
        silhouetteType: dino.silhouetteType,
        wikimediaQuery: dino.wikimediaQuery,
      })),
    });
  }

  // Batch updates in chunks of 100 inside $transaction
  for (let i = 0; i < toUpdateDinos.length; i += 100) {
    const chunk = toUpdateDinos.slice(i, i + 100);
    await prisma.$transaction(
      chunk.map(({ id, data: dino }) =>
        prisma.dinosaur.update({
          where: { id },
          data: {
            name: dino.name,
            meaning: dino.meaning,
            pronunciation: dino.pronunciation,
            periodId: periodMap.get(dino.periodSlug)!,
            epochLabel: dino.epochLabel,
            clade: dino.clade,
            diet: dino.diet,
            lengthMeters: dino.lengthMeters,
            heightMeters: dino.heightMeters,
            weightKg: dino.weightKg,
            regionName: dino.regionName,
            latitude: dino.latitude,
            longitude: dino.longitude,
            formation: dino.formation,
            discoveryYear: dino.discoveryYear,
            isRecentDiscovery: dino.isRecentDiscovery,
            summary: dino.summary,
            paleobiology: dino.paleobiology,
            modernScience: dino.modernScience,
            mythTitle: dino.mythTitle,
            mythText: dino.mythText,
            scienceRealityText: dino.scienceRealityText,
            curiousFactsJson: JSON.stringify(dino.curiousFacts),
            paleoartPath: dino.paleoartPath,
            silhouetteType: dino.silhouetteType,
            wikimediaQuery: dino.wikimediaQuery,
          },
        })
      )
    );
  }

  const allDinosInDb = await prisma.dinosaur.findMany({
    select: { id: true, slug: true },
  });
  const dinoMap = new Map(allDinosInDb.map((d) => [d.slug, d.id]));

  const missingProgressData = allDinosInDb
    .filter((d) => !hasProgressSet.has(d.id))
    .map((d) => {
      const initialLevel = INITIAL_UNLOCKED_SLUGS.has(d.slug) ? 1 : 0;
      return {
        profileId: profile.id,
        dinosaurId: d.id,
        masteryLevel: initialLevel,
        isFavorite: false,
        unlockedAt: initialLevel > 0 ? new Date() : null,
      };
    });

  if (missingProgressData.length > 0) {
    await prisma.userSpeciesProgress.createMany({
      data: missingProgressData,
    });
  }

  // 5. Rutas de expedición, lecciones y vínculos LessonDinosaur (100% del catálogo impactado)
  const validPathSlugs = pathsData.map((p) => p.slug);
  const validLessonSlugs = pathsData.flatMap((p) =>
    p.lessons.map((l) => l.slug)
  );
  await prisma.lesson.deleteMany({
    where: { slug: { notIn: validLessonSlugs } },
  });
  await prisma.learningPath.deleteMany({
    where: { slug: { notIn: validPathSlugs } },
  });

  const lessonIdBySlug = new Map<string, string>();
  const linkPairSet = new Set<string>();
  const allLessonLinks: {
    lessonId: string;
    dinosaurId: string;
    targetMastery: number;
  }[] = [];

  for (const pathItem of pathsData) {
    const savedPath = await prisma.learningPath.upsert({
      where: { slug: pathItem.slug },
      update: {
        title: pathItem.title,
        subtitle: pathItem.subtitle,
        description: pathItem.description,
        difficulty: pathItem.difficulty,
        estimatedMins: pathItem.estimatedMins,
        accentColor: pathItem.accentColor,
        order: pathItem.order,
      },
      create: {
        slug: pathItem.slug,
        title: pathItem.title,
        subtitle: pathItem.subtitle,
        description: pathItem.description,
        difficulty: pathItem.difficulty,
        estimatedMins: pathItem.estimatedMins,
        accentColor: pathItem.accentColor,
        order: pathItem.order,
      },
    });

    for (const lesson of pathItem.lessons) {
      const savedLesson = await prisma.lesson.upsert({
        where: { slug: lesson.slug },
        update: {
          pathId: savedPath.id,
          title: lesson.title,
          order: lesson.order,
          xpReward: lesson.xpReward,
          contentJson: JSON.stringify(lesson.sections),
          quizJson: JSON.stringify(lesson.questions),
        },
        create: {
          pathId: savedPath.id,
          slug: lesson.slug,
          title: lesson.title,
          order: lesson.order,
          xpReward: lesson.xpReward,
          contentJson: JSON.stringify(lesson.sections),
          quizJson: JSON.stringify(lesson.questions),
        },
      });
      lessonIdBySlug.set(savedLesson.slug, savedLesson.id);

      for (const link of lesson.dinosaurs) {
        const dinosaurId = dinoMap.get(link.slug);
        if (!dinosaurId) {
          throw new Error(`Dinosaur not found for lesson ${lesson.slug}: ${link.slug}`);
        }
        const key = `${savedLesson.id}:${dinosaurId}`;
        if (!linkPairSet.has(key)) {
          linkPairSet.add(key);
          allLessonLinks.push({
            lessonId: savedLesson.id,
            dinosaurId,
            targetMastery: link.targetMastery,
          });
        }
      }
    }
  }

  // Auto-link every dinosaur in the catalog to its thematic/chronological lesson(s)
  for (const dino of dinosaurs) {
    const dinosaurId = dinoMap.get(dino.slug);
    if (!dinosaurId) continue;

    const targetLessonSlugs = classifyLessonSlugsForDinosaur(dino);
    for (const lSlug of targetLessonSlugs) {
      const lessonId = lessonIdBySlug.get(lSlug);
      if (!lessonId) continue;
      const key = `${lessonId}:${dinosaurId}`;
      if (!linkPairSet.has(key)) {
        linkPairSet.add(key);
        allLessonLinks.push({
          lessonId,
          dinosaurId,
          targetMastery: lSlug.startsWith("relojes-") || lSlug.startsWith("sincrotron-") || lSlug.startsWith("auditoria-") ? 3 : 2,
        });
      }
    }
  }

  // Rebuild LessonDinosaur links cleanly in one batch
  await prisma.lessonDinosaur.deleteMany({});
  if (allLessonLinks.length > 0) {
    await prisma.lessonDinosaur.createMany({
      data: allLessonLinks,
    });
  }

  const [periodCount, eventCount, dinoCount, pathCount, lessonCount, linkedDinoGroups] =
    await Promise.all([
      prisma.period.count(),
      prisma.geologicalEvent.count(),
      prisma.dinosaur.count(),
      prisma.learningPath.count(),
      prisma.lesson.count(),
      prisma.lessonDinosaur.groupBy({ by: ["dinosaurId"] }),
    ]);

  return {
    periodCount,
    eventCount,
    dinoCount,
    pathCount,
    lessonCount,
    linkedDinoCount: linkedDinoGroups.length,
  };
}
