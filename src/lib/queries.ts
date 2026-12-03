import { prisma } from "@/lib/prisma";
import {
  calculateMuseumStats,
  clampMasteryLevel,
  getDailyFact,
  getRankForXp,
  getRankProgress,
} from "@/lib/gamification";
import { getTodayLocalDateString, parseJsonArray } from "@/lib/utils";
import type {
  DinosaurSummaryDTO,
  GeologicalEventDTO,
  LearningPathDTO,
  LessonDTO,
  LessonEditorialSection,
  MasteryLevel,
  PeriodDTO,
  ProfilePayload,
  QuizQuestion,
  SilhouetteType,
} from "@/types/museum";

export const DEFAULT_PROFILE_ID = "default-user";

export async function ensureUserProfile() {
  return prisma.userProfile.upsert({
    where: { id: DEFAULT_PROFILE_ID },
    update: {},
    create: {
      id: DEFAULT_PROFILE_ID,
      displayName: "Curador",
      xp: 0,
      rankTitle: "Aprendiz de Campo",
      currentStreak: 0,
      longestStreak: 0,
    },
  });
}

function mapDinosaurToDTO(
  dino: {
    id: string;
    slug: string;
    name: string;
    meaning: string;
    pronunciation: string;
    periodId: string;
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
    curiousFactsJson: string;
    paleoartPath: string;
    silhouetteType: string;
    wikimediaQuery: string;
    period: {
      slug: string;
      name: string;
      colorHex: string;
    };
    userProgress: {
      masteryLevel: number;
      isFavorite: boolean;
      unlockedAt: Date | null;
    }[];
  }
): DinosaurSummaryDTO {
  const prog = dino.userProgress[0];
  return {
    id: dino.id,
    slug: dino.slug,
    name: dino.name,
    meaning: dino.meaning,
    pronunciation: dino.pronunciation,
    periodId: dino.periodId,
    periodSlug: dino.period.slug,
    periodName: dino.period.name,
    periodColor: dino.period.colorHex,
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
    curiousFacts: parseJsonArray<string>(dino.curiousFactsJson),
    paleoartPath: dino.paleoartPath,
    silhouetteType: dino.silhouetteType as SilhouetteType,
    wikimediaQuery: dino.wikimediaQuery,
    masteryLevel: clampMasteryLevel(prog?.masteryLevel ?? 0),
    isFavorite: prog?.isFavorite ?? false,
    unlockedAt: prog?.unlockedAt ? prog.unlockedAt.toISOString() : null,
  };
}

export async function getProfilePayload(): Promise<ProfilePayload> {
  const profile = await ensureUserProfile();

  const [dinosaurs, paths, lessonProgress] = await Promise.all([
    prisma.dinosaur.findMany({
      include: {
        period: true,
        userProgress: {
          where: { profileId: profile.id },
        },
      },
      orderBy: [{ period: { order: "asc" } }, { name: "asc" }],
    }),
    prisma.learningPath.findMany({
      orderBy: { order: "asc" },
      include: {
        lessons: {
          orderBy: { order: "asc" },
        },
      },
    }),
    prisma.userLessonProgress.findMany({
      where: { profileId: profile.id },
    }),
  ]);

  const completedSet = new Set(
    lessonProgress.filter((lp) => lp.completed).map((lp) => lp.lessonId)
  );
  const totalLessons = paths.reduce((acc, p) => acc + p.lessons.length, 0);

  let nextLesson: ProfilePayload["nextLesson"] = null;
  for (const path of paths) {
    for (const lesson of path.lessons) {
      if (!completedSet.has(lesson.id)) {
        nextLesson = {
          pathSlug: path.slug,
          pathTitle: path.title,
          lessonSlug: lesson.slug,
          lessonTitle: lesson.title,
          xpReward: lesson.xpReward,
        };
        break;
      }
    }
    if (nextLesson) break;
  }

  const stats = calculateMuseumStats(
    dinosaurs.map((d) => ({
      periodSlug: d.period.slug,
      periodName: d.period.name,
      periodColor: d.period.colorHex,
      masteryLevel: d.userProgress[0]?.masteryLevel ?? 0,
    })),
    completedSet.size,
    totalLessons
  );

  const today = getTodayLocalDateString();
  const dailyFact = getDailyFact(
    dinosaurs.map((d) => ({
      slug: d.slug,
      name: d.name,
      periodName: d.period.name,
      periodColor: d.period.colorHex,
      curiousFacts: parseJsonArray<string>(d.curiousFactsJson),
    })),
    today
  );

  const rankTitle = getRankForXp(profile.xp);

  return {
    id: profile.id,
    displayName: profile.displayName,
    xp: profile.xp,
    rankTitle,
    currentStreak: profile.currentStreak,
    longestStreak: profile.longestStreak,
    lastActiveDate: profile.lastActiveDate,
    rankProgress: getRankProgress(profile.xp),
    stats,
    dailyFact,
    nextLesson,
  };
}

export interface DinodexFilterOptions {
  period?: string;
  clade?: string;
  diet?: string;
  mastery?: string;
  recent?: boolean;
  favorite?: boolean;
  search?: string;
}

export async function getDinosaursList(
  filters: DinodexFilterOptions = {}
): Promise<DinosaurSummaryDTO[]> {
  const profile = await ensureUserProfile();
  const dinosaurs = await prisma.dinosaur.findMany({
    include: {
      period: true,
      userProgress: {
        where: { profileId: profile.id },
      },
    },
    orderBy: [{ period: { order: "asc" } }, { name: "asc" }],
  });

  const mapped = dinosaurs.map(mapDinosaurToDTO);
  const searchLower = filters.search?.trim().toLowerCase() ?? "";

  return mapped.filter((d) => {
    if (filters.period && filters.period !== "all" && d.periodSlug !== filters.period) {
      return false;
    }
    if (filters.clade && filters.clade !== "all" && !d.clade.toLowerCase().includes(filters.clade.toLowerCase())) {
      return false;
    }
    if (filters.diet && filters.diet !== "all" && !d.diet.toLowerCase().includes(filters.diet.toLowerCase())) {
      return false;
    }
    if (filters.mastery && filters.mastery !== "all") {
      const m = Number(filters.mastery);
      if (!Number.isNaN(m) && d.masteryLevel !== m) {
        return false;
      }
    }
    if (filters.recent && !d.isRecentDiscovery) {
      return false;
    }
    if (filters.favorite && !d.isFavorite) {
      return false;
    }
    if (searchLower) {
      const haystack = `${d.name} ${d.meaning} ${d.clade} ${d.regionName} ${d.formation}`.toLowerCase();
      if (!haystack.includes(searchLower)) {
        return false;
      }
    }
    return true;
  });
}

export async function getDinosaurDetail(slug: string) {
  const profile = await ensureUserProfile();
  const dino = await prisma.dinosaur.findUnique({
    where: { slug },
    include: {
      period: {
        include: {
          events: {
            orderBy: { mya: "desc" },
          },
        },
      },
      userProgress: {
        where: { profileId: profile.id },
      },
      lessonLinks: {
        include: {
          lesson: {
            include: {
              path: true,
              userProgress: {
                where: { profileId: profile.id },
              },
            },
          },
        },
      },
    },
  });

  if (!dino) return null;

  return {
    dinosaur: mapDinosaurToDTO(dino),
    period: {
      id: dino.period.id,
      slug: dino.period.slug,
      name: dino.period.name,
      startMya: dino.period.startMya,
      endMya: dino.period.endMya,
      colorHex: dino.period.colorHex,
      summary: dino.period.summary,
      climateSummary: dino.period.climateSummary,
      oxygenPercent: dino.period.oxygenPercent,
      co2Ppm: dino.period.co2Ppm,
      geographySummary: dino.period.geographySummary,
      order: dino.period.order,
    } satisfies PeriodDTO,
    contemporaryEvents: dino.period.events.map(
      (ev): GeologicalEventDTO => ({
        id: ev.id,
        slug: ev.slug,
        title: ev.title,
        mya: ev.mya,
        category: ev.category,
        impactLevel: ev.impactLevel,
        summary: ev.summary,
        scientificDetail: ev.scientificDetail,
        modernEvidence: ev.modernEvidence,
        periodId: ev.periodId,
        periodSlug: dino.period.slug,
        periodName: dino.period.name,
        periodColor: dino.period.colorHex,
      })
    ),
    relatedLessons: dino.lessonLinks.map((link) => ({
      lessonId: link.lesson.id,
      lessonSlug: link.lesson.slug,
      lessonTitle: link.lesson.title,
      pathSlug: link.lesson.path.slug,
      pathTitle: link.lesson.path.title,
      accentColor: link.lesson.path.accentColor,
      targetMastery: link.targetMastery,
      completed: link.lesson.userProgress[0]?.completed ?? false,
    })),
  };
}

export async function getExploreData() {
  const profile = await ensureUserProfile();
  const [periods, dinosaurs] = await Promise.all([
    prisma.period.findMany({
      orderBy: { order: "asc" },
      include: {
        events: {
          orderBy: { mya: "desc" },
        },
      },
    }),
    prisma.dinosaur.findMany({
      include: {
        period: true,
        userProgress: {
          where: { profileId: profile.id },
        },
      },
      orderBy: { name: "asc" },
    }),
  ]);

  return {
    periods: periods.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      startMya: p.startMya,
      endMya: p.endMya,
      colorHex: p.colorHex,
      summary: p.summary,
      climateSummary: p.climateSummary,
      oxygenPercent: p.oxygenPercent,
      co2Ppm: p.co2Ppm,
      geographySummary: p.geographySummary,
      order: p.order,
      events: p.events.map(
        (ev): GeologicalEventDTO => ({
          id: ev.id,
          slug: ev.slug,
          title: ev.title,
          mya: ev.mya,
          category: ev.category,
          impactLevel: ev.impactLevel,
          summary: ev.summary,
          scientificDetail: ev.scientificDetail,
          modernEvidence: ev.modernEvidence,
          periodId: ev.periodId,
          periodSlug: p.slug,
          periodName: p.name,
          periodColor: p.colorHex,
        })
      ),
    })),
    fossilSites: dinosaurs.map((d) => ({
      slug: d.slug,
      name: d.name,
      periodSlug: d.period.slug,
      periodName: d.period.name,
      periodColor: d.period.colorHex,
      regionName: d.regionName,
      formation: d.formation,
      epochLabel: d.epochLabel,
      latitude: d.latitude,
      longitude: d.longitude,
      diet: d.diet,
      clade: d.clade,
      silhouetteType: d.silhouetteType as SilhouetteType,
      masteryLevel: clampMasteryLevel(d.userProgress[0]?.masteryLevel ?? 0),
    })),
  };
}

export async function getLearningPaths(): Promise<LearningPathDTO[]> {
  const profile = await ensureUserProfile();
  const paths = await prisma.learningPath.findMany({
    orderBy: { order: "asc" },
    include: {
      lessons: {
        orderBy: { order: "asc" },
        include: {
          userProgress: {
            where: { profileId: profile.id },
          },
          dinosaurs: {
            include: {
              dinosaur: {
                include: {
                  userProgress: {
                    where: { profileId: profile.id },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  return paths.map((p) => {
    const lessons = p.lessons.map((l) => {
      const prog = l.userProgress[0];
      return {
        id: l.id,
        slug: l.slug,
        title: l.title,
        order: l.order,
        xpReward: l.xpReward,
        completed: prog?.completed ?? false,
        bestScore: prog?.bestScore ?? 0,
        linkedSpecies: l.dinosaurs.map((link) => ({
          slug: link.dinosaur.slug,
          name: link.dinosaur.name,
          masteryLevel: clampMasteryLevel(
            link.dinosaur.userProgress[0]?.masteryLevel ?? 0
          ),
        })),
      };
    });

    return {
      id: p.id,
      slug: p.slug,
      title: p.title,
      subtitle: p.subtitle,
      description: p.description,
      difficulty: p.difficulty,
      estimatedMins: p.estimatedMins,
      accentColor: p.accentColor,
      order: p.order,
      lessons,
      completedCount: lessons.filter((l) => l.completed).length,
      totalLessons: lessons.length,
    };
  });
}

export async function getLearningPathBySlug(
  slug: string
): Promise<LearningPathDTO | null> {
  const all = await getLearningPaths();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function getLessonDetail(
  pathSlug: string,
  lessonSlug: string
): Promise<LessonDTO | null> {
  const profile = await ensureUserProfile();
  const lesson = await prisma.lesson.findUnique({
    where: { slug: lessonSlug },
    include: {
      path: true,
      userProgress: {
        where: { profileId: profile.id },
      },
      dinosaurs: {
        include: {
          dinosaur: {
            include: {
              period: true,
              userProgress: {
                where: { profileId: profile.id },
              },
            },
          },
        },
      },
    },
  });

  if (!lesson || lesson.path.slug !== pathSlug) {
    return null;
  }

  const prog = lesson.userProgress[0];

  return {
    id: lesson.id,
    pathId: lesson.pathId,
    pathSlug: lesson.path.slug,
    pathTitle: lesson.path.title,
    slug: lesson.slug,
    title: lesson.title,
    order: lesson.order,
    xpReward: lesson.xpReward,
    sections: parseJsonArray<LessonEditorialSection>(lesson.contentJson),
    questions: parseJsonArray<QuizQuestion>(lesson.quizJson),
    completed: prog?.completed ?? false,
    bestScore: prog?.bestScore ?? 0,
    attempts: prog?.attempts ?? 0,
    linkedDinosaurs: lesson.dinosaurs.map((link) => ({
      id: link.dinosaur.id,
      slug: link.dinosaur.slug,
      name: link.dinosaur.name,
      periodSlug: link.dinosaur.period.slug,
      periodColor: link.dinosaur.period.colorHex,
      targetMastery: link.targetMastery,
      currentMastery: clampMasteryLevel(
        link.dinosaur.userProgress[0]?.masteryLevel ?? 0
      ) as MasteryLevel,
      silhouetteType: link.dinosaur.silhouetteType as SilhouetteType,
    })),
  };
}
