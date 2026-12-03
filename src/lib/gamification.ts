import type {
  DailyFactDTO,
  MasteryLevel,
  MuseumStats,
  QuizQuestion,
  QuizSubmissionAnswer,
  QuestionFeedback,
  RankProgress,
} from "@/types/museum";

export interface RankTier {
  minXp: number;
  title: string;
}

export const RANK_TIERS: RankTier[] = [
  { minXp: 0, title: "Aprendiz de Campo" },
  { minXp: 300, title: "Excavador de Estratos" },
  { minXp: 800, title: "Curador de Museo" },
  { minXp: 1600, title: "Investigador Mesozoico" },
  { minXp: 2800, title: "Paleontólogo Titular" },
];

export const MASTERY_LABELS: Record<MasteryLevel, string> = {
  0: "Sin excavar",
  1: "Fósil parcial",
  2: "Esqueleto completo",
  3: "Reconstrucción científica",
};

export function clampMasteryLevel(level: number): MasteryLevel {
  if (level <= 0) return 0;
  if (level === 1) return 1;
  if (level === 2) return 2;
  return 3;
}

export function getRankForXp(xp: number): string {
  const safeXp = Math.max(0, Math.floor(xp));
  let matched = RANK_TIERS[0].title;
  for (const tier of RANK_TIERS) {
    if (safeXp >= tier.minXp) {
      matched = tier.title;
    }
  }
  return matched;
}

export function getRankProgress(xp: number): RankProgress {
  const safeXp = Math.max(0, Math.floor(xp));
  let currentIndex = 0;
  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (safeXp >= RANK_TIERS[i].minXp) {
      currentIndex = i;
    }
  }

  const currentTier = RANK_TIERS[currentIndex];
  const nextTier = RANK_TIERS[currentIndex + 1] ?? null;

  if (!nextTier) {
    return {
      xp: safeXp,
      rankTitle: currentTier.title,
      nextRankTitle: null,
      currentThreshold: currentTier.minXp,
      nextThreshold: null,
      progressPercent: 100,
      xpToNext: 0,
    };
  }

  const span = nextTier.minXp - currentTier.minXp;
  const gained = safeXp - currentTier.minXp;
  const progressPercent = Math.min(100, Math.max(0, Math.round((gained / span) * 100)));

  return {
    xp: safeXp,
    rankTitle: currentTier.title,
    nextRankTitle: nextTier.title,
    currentThreshold: currentTier.minXp,
    nextThreshold: nextTier.minXp,
    progressPercent,
    xpToNext: Math.max(0, nextTier.minXp - safeXp),
  };
}

function parseIsoDateParts(dateStr: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) return null;
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
}

function diffDaysLocal(earlierStr: string, laterStr: string): number | null {
  const a = parseIsoDateParts(earlierStr);
  const b = parseIsoDateParts(laterStr);
  if (!a || !b) return null;
  const utcA = Date.UTC(a.year, a.month - 1, a.day);
  const utcB = Date.UTC(b.year, b.month - 1, b.day);
  return Math.round((utcB - utcA) / (1000 * 60 * 60 * 24));
}

export function calculateStreakUpdate(
  lastActiveDate: string | null,
  currentStreak: number,
  longestStreak: number,
  todayStr: string
): {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
} {
  if (!lastActiveDate) {
    const next = Math.max(1, currentStreak);
    return {
      currentStreak: next,
      longestStreak: Math.max(longestStreak, next),
      lastActiveDate: todayStr,
    };
  }

  const diff = diffDaysLocal(lastActiveDate, todayStr);
  if (diff === null) {
    const next = 1;
    return {
      currentStreak: next,
      longestStreak: Math.max(longestStreak, next),
      lastActiveDate: todayStr,
    };
  }

  if (diff <= 0) {
    // Same day (or clock shifted back slightly): keep active streak at least 1
    const kept = Math.max(1, currentStreak);
    return {
      currentStreak: kept,
      longestStreak: Math.max(longestStreak, kept),
      lastActiveDate: diff === 0 ? todayStr : lastActiveDate,
    };
  }

  if (diff === 1) {
    const next = Math.max(1, currentStreak) + 1;
    return {
      currentStreak: next,
      longestStreak: Math.max(longestStreak, next),
      lastActiveDate: todayStr,
    };
  }

  // Gap > 1 day: reset streak to 1
  return {
    currentStreak: 1,
    longestStreak: Math.max(longestStreak, 1),
    lastActiveDate: todayStr,
  };
}

export function computeNextMasteryFromQuiz(
  currentMastery: number,
  targetMastery: number,
  scorePercent: number
): MasteryLevel {
  const current = clampMasteryLevel(currentMastery);
  const target = clampMasteryLevel(targetMastery);

  let earned = 1;
  if (scorePercent >= 100 && (target >= 2 || current >= 2)) {
    earned = 3;
  } else if (scorePercent >= 70) {
    earned = Math.max(2, target);
  } else if (scorePercent >= 40) {
    earned = Math.min(Math.max(1, target), 2);
  }

  return clampMasteryLevel(Math.max(current, earned));
}

export function calculateLessonXpAward(
  xpReward: number,
  scorePercent: number,
  previousBestScore: number,
  wasCompleted: boolean
): number {
  const safeReward = Math.max(0, xpReward);
  const clampedScore = Math.min(100, Math.max(0, Math.round(scorePercent)));

  if (!wasCompleted) {
    // First completion awards proportional XP with a 35% floor for finishing the lesson
    const factor = Math.max(0.35, clampedScore / 100);
    return Math.round(safeReward * factor);
  }

  if (clampedScore <= previousBestScore) {
    return 0;
  }

  // Subsequent attempt only awards the improvement delta (prevents infinite XP farming)
  const prevFactor = Math.max(0.35, Math.min(100, previousBestScore) / 100);
  const nextFactor = Math.max(0.35, clampedScore / 100);
  const prevXp = Math.round(safeReward * prevFactor);
  const nextXp = Math.round(safeReward * nextFactor);
  return Math.max(0, nextXp - prevXp);
}

export function evaluateQuizSubmission(
  questions: QuizQuestion[],
  answers: QuizSubmissionAnswer[]
): {
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  feedbackPerQuestion: QuestionFeedback[];
} {
  const answerMap = new Map<string, QuizSubmissionAnswer>();
  for (const ans of answers) {
    answerMap.set(ans.questionId, ans);
  }

  let correctCount = 0;
  const feedbackPerQuestion: QuestionFeedback[] = [];

  for (const q of questions) {
    const submitted = answerMap.get(q.id);
    let isCorrect = false;
    let expectedDisplay = "";

    if (q.type === "chronology" && Array.isArray(q.correctAnswer)) {
      const expected = q.correctAnswer;
      expectedDisplay = expected.join(" → ");
      const received = submitted?.orderedItems ?? [];
      isCorrect =
        received.length === expected.length &&
        expected.every((item, idx) => received[idx] === item);
    } else if (typeof q.correctAnswer === "number") {
      const expectedIndex = q.correctAnswer;
      expectedDisplay = q.options[expectedIndex] ?? "";
      isCorrect = submitted?.selectedIndex === expectedIndex;
    }

    if (isCorrect) {
      correctCount += 1;
    }

    feedbackPerQuestion.push({
      questionId: q.id,
      correct: isCorrect,
      explanation: q.explanation,
      expectedDisplay,
    });
  }

  const totalQuestions = questions.length;
  const scorePercent =
    totalQuestions === 0 ? 100 : Math.round((correctCount / totalQuestions) * 100);

  return {
    scorePercent,
    correctCount,
    totalQuestions,
    feedbackPerQuestion,
  };
}

export interface SpeciesProgressStatItem {
  periodSlug: string;
  periodName: string;
  periodColor: string;
  masteryLevel: number;
}

export function calculateMuseumStats(
  speciesItems: SpeciesProgressStatItem[],
  completedLessons: number,
  totalLessons: number
): MuseumStats {
  const totalSpecies = speciesItems.length;
  const discoveredSpecies = speciesItems.filter((s) => s.masteryLevel >= 1).length;
  const reconstructedSpecies = speciesItems.filter((s) => s.masteryLevel >= 3).length;
  const totalPossibleMastery = totalSpecies * 3;
  const accumulatedMastery = speciesItems.reduce(
    (sum, item) => sum + clampMasteryLevel(item.masteryLevel),
    0
  );

  const periodBuckets = new Map<
    string,
    {
      slug: string;
      name: string;
      colorHex: string;
      total: number;
      discovered: number;
      reconstructed: number;
    }
  >();

  for (const item of speciesItems) {
    const bucket = periodBuckets.get(item.periodSlug) ?? {
      slug: item.periodSlug,
      name: item.periodName,
      colorHex: item.periodColor,
      total: 0,
      discovered: 0,
      reconstructed: 0,
    };
    bucket.total += 1;
    if (item.masteryLevel >= 1) bucket.discovered += 1;
    if (item.masteryLevel >= 3) bucket.reconstructed += 1;
    periodBuckets.set(item.periodSlug, bucket);
  }

  return {
    totalSpecies,
    discoveredSpecies,
    discoveryPercent:
      totalSpecies === 0 ? 0 : Math.round((discoveredSpecies / totalSpecies) * 100),
    reconstructedSpecies,
    masteryPercent:
      totalPossibleMastery === 0
        ? 0
        : Math.round((accumulatedMastery / totalPossibleMastery) * 100),
    byPeriod: Array.from(periodBuckets.values()),
    completedLessons,
    totalLessons,
  };
}

export function getDailyFact(
  dinosaurs: {
    slug: string;
    name: string;
    periodName: string;
    periodColor: string;
    curiousFacts: string[];
  }[],
  dateStr: string
): DailyFactDTO {
  if (dinosaurs.length === 0) {
    return {
      date: dateStr,
      dinosaurSlug: "tyrannosaurus-rex",
      dinosaurName: "Tyrannosaurus rex",
      periodName: "Cretácico",
      periodColor: "#D99B38",
      fact: "Las aves modernas son dinosaurios terópodos manirraptores que sobrevivieron al límite K–Pg hace 66 millones de años.",
    };
  }

  // Deterministic hash from YYYY-MM-DD
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash * 31 + dateStr.charCodeAt(i)) >>> 0;
  }

  const dino = dinosaurs[hash % dinosaurs.length];
  const factIndex = dino.curiousFacts.length > 0 ? hash % dino.curiousFacts.length : 0;

  return {
    date: dateStr,
    dinosaurSlug: dino.slug,
    dinosaurName: dino.name,
    periodName: dino.periodName,
    periodColor: dino.periodColor,
    fact:
      dino.curiousFacts[factIndex] ??
      "Cada estrato geológico conserva pistas únicas sobre la evolución mesozoica.",
  };
}
