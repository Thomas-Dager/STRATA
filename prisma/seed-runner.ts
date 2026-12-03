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

export async function seedDatabase(prisma: PrismaClient) {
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

  // 4. Dinosaurios (24 especies) + progreso inicial sin sobrescribir progreso existente
  const dinoMap = new Map<string, string>();
  for (const dino of dinosaursData) {
    const periodId = periodMap.get(dino.periodSlug);
    if (!periodId) {
      throw new Error(`Period not found for dinosaur ${dino.slug}: ${dino.periodSlug}`);
    }

    const savedDino = await prisma.dinosaur.upsert({
      where: { slug: dino.slug },
      update: {
        name: dino.name,
        meaning: dino.meaning,
        pronunciation: dino.pronunciation,
        periodId,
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
      create: {
        slug: dino.slug,
        name: dino.name,
        meaning: dino.meaning,
        pronunciation: dino.pronunciation,
        periodId,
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
    });
    dinoMap.set(savedDino.slug, savedDino.id);

    const existingProgress = await prisma.userSpeciesProgress.findUnique({
      where: {
        profileId_dinosaurId: {
          profileId: profile.id,
          dinosaurId: savedDino.id,
        },
      },
    });

    if (!existingProgress) {
      const initialLevel = INITIAL_UNLOCKED_SLUGS.has(savedDino.slug) ? 1 : 0;
      await prisma.userSpeciesProgress.create({
        data: {
          profileId: profile.id,
          dinosaurId: savedDino.id,
          masteryLevel: initialLevel,
          isFavorite: false,
          unlockedAt: initialLevel > 0 ? new Date() : null,
        },
      });
    }
  }

  // 5. Rutas de expedición, lecciones y vínculos LessonDinosaur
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

      for (const link of lesson.dinosaurs) {
        const dinosaurId = dinoMap.get(link.slug);
        if (!dinosaurId) {
          throw new Error(`Dinosaur not found for lesson ${lesson.slug}: ${link.slug}`);
        }
        await prisma.lessonDinosaur.upsert({
          where: {
            lessonId_dinosaurId: {
              lessonId: savedLesson.id,
              dinosaurId,
            },
          },
          update: {
            targetMastery: link.targetMastery,
          },
          create: {
            lessonId: savedLesson.id,
            dinosaurId,
            targetMastery: link.targetMastery,
          },
        });
      }
    }
  }

  const [periodCount, eventCount, dinoCount, pathCount, lessonCount] =
    await Promise.all([
      prisma.period.count(),
      prisma.geologicalEvent.count(),
      prisma.dinosaur.count(),
      prisma.learningPath.count(),
      prisma.lesson.count(),
    ]);

  return { periodCount, eventCount, dinoCount, pathCount, lessonCount };
}
