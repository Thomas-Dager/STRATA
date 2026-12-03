import { describe, expect, it } from "vitest";
import {
  calculateLessonXpAward,
  calculateMuseumStats,
  calculateStreakUpdate,
  computeNextMasteryFromQuiz,
  evaluateQuizSubmission,
  getDailyFact,
  getRankForXp,
  getRankProgress,
} from "@/lib/gamification";
import type { QuizQuestion } from "@/types/museum";

describe("gamification rank tiers", () => {
  it("maps XP thresholds to exact paleontologist ranks", () => {
    expect(getRankForXp(0)).toBe("Aprendiz de Campo");
    expect(getRankForXp(299)).toBe("Aprendiz de Campo");
    expect(getRankForXp(300)).toBe("Excavador de Estratos");
    expect(getRankForXp(800)).toBe("Curador de Museo");
    expect(getRankForXp(1600)).toBe("Investigador Mesozoico");
    expect(getRankForXp(2800)).toBe("Paleontólogo Titular");
    expect(getRankForXp(5000)).toBe("Paleontólogo Titular");
  });

  it("computes progress toward next rank accurately", () => {
    const progress = getRankProgress(550);
    expect(progress.rankTitle).toBe("Excavador de Estratos");
    expect(progress.nextRankTitle).toBe("Curador de Museo");
    expect(progress.xpToNext).toBe(250);
    expect(progress.progressPercent).toBe(50);

    const maxProgress = getRankProgress(3200);
    expect(maxProgress.nextRankTitle).toBeNull();
    expect(maxProgress.progressPercent).toBe(100);
    expect(maxProgress.xpToNext).toBe(0);
  });
});

describe("daily streak calculations", () => {
  it("starts streak at 1 when there is no prior activity", () => {
    const res = calculateStreakUpdate(null, 0, 0, "2026-12-03");
    expect(res).toEqual({
      currentStreak: 1,
      longestStreak: 1,
      lastActiveDate: "2026-12-03",
    });
  });

  it("increments streak on consecutive day and updates longestStreak", () => {
    const res = calculateStreakUpdate("2026-12-02", 4, 4, "2026-12-03");
    expect(res).toEqual({
      currentStreak: 5,
      longestStreak: 5,
      lastActiveDate: "2026-12-03",
    });
  });

  it("keeps streak unchanged when active again on the same day", () => {
    const res = calculateStreakUpdate("2026-12-03", 5, 7, "2026-12-03");
    expect(res).toEqual({
      currentStreak: 5,
      longestStreak: 7,
      lastActiveDate: "2026-12-03",
    });
  });

  it("resets streak to 1 after missing one or more days", () => {
    const res = calculateStreakUpdate("2026-11-30", 8, 8, "2026-12-03");
    expect(res).toEqual({
      currentStreak: 1,
      longestStreak: 8,
      lastActiveDate: "2026-12-03",
    });
  });
});

describe("mastery level progression", () => {
  it("never regresses existing mastery level", () => {
    expect(computeNextMasteryFromQuiz(3, 1, 33)).toBe(3);
    expect(computeNextMasteryFromQuiz(2, 1, 0)).toBe(2);
  });

  it("unlocks level 1 on low score, level 2+ on >=70%, and level 3 on 100% when target >= 2", () => {
    expect(computeNextMasteryFromQuiz(0, 2, 0)).toBe(1);
    expect(computeNextMasteryFromQuiz(0, 2, 70)).toBe(2);
    expect(computeNextMasteryFromQuiz(0, 3, 75)).toBe(3);
    expect(computeNextMasteryFromQuiz(1, 2, 100)).toBe(3);
  });
});

describe("quiz evaluation and anti-farm XP", () => {
  const sampleQuestions: QuizQuestion[] = [
    {
      id: "q1",
      type: "multiple_choice",
      prompt: "Pregunta 1",
      options: ["A", "B", "C"],
      correctAnswer: 1,
      explanation: "B es correcta",
    },
    {
      id: "q2",
      type: "chronology",
      prompt: "Ordena",
      options: ["Triásico", "Jurásico", "Cretácico"],
      correctAnswer: ["Triásico", "Jurásico", "Cretácico"],
      explanation: "Orden estratigráfico",
    },
  ];

  it("evaluates mixed question types accurately", () => {
    const result = evaluateQuizSubmission(sampleQuestions, [
      { questionId: "q1", selectedIndex: 1 },
      { questionId: "q2", orderedItems: ["Triásico", "Jurásico", "Cretácico"] },
    ]);
    expect(result.scorePercent).toBe(100);
    expect(result.correctCount).toBe(2);
    expect(result.feedbackPerQuestion.every((f) => f.correct)).toBe(true);

    const partial = evaluateQuizSubmission(sampleQuestions, [
      { questionId: "q1", selectedIndex: 0 },
      { questionId: "q2", orderedItems: ["Triásico", "Jurásico", "Cretácico"] },
    ]);
    expect(partial.scorePercent).toBe(50);
    expect(partial.correctCount).toBe(1);
  });

  it("awards full XP on first 100%, zero on repeats, and only delta on improvement", () => {
    expect(calculateLessonXpAward(100, 100, 0, false)).toBe(100);
    expect(calculateLessonXpAward(100, 100, 100, true)).toBe(0);
    expect(calculateLessonXpAward(100, 50, 75, true)).toBe(0);

    const firstAttempt = calculateLessonXpAward(100, 50, 0, false);
    expect(firstAttempt).toBe(50);
    const improvedAttempt = calculateLessonXpAward(100, 100, 50, true);
    expect(improvedAttempt).toBe(50);
  });
});

describe("museum stats and daily fact", () => {
  it("computes discovery and mastery percentages", () => {
    const stats = calculateMuseumStats(
      [
        { periodSlug: "triasico", periodName: "Triásico", periodColor: "#C85A3B", masteryLevel: 3 },
        { periodSlug: "triasico", periodName: "Triásico", periodColor: "#C85A3B", masteryLevel: 0 },
        { periodSlug: "jurasico", periodName: "Jurásico", periodColor: "#2FA889", masteryLevel: 1 },
      ],
      4,
      15
    );
    expect(stats.discoveredSpecies).toBe(2);
    expect(stats.reconstructedSpecies).toBe(1);
    expect(stats.discoveryPercent).toBe(67);
    expect(stats.masteryPercent).toBe(44); // 4 / 9 = 44%
    expect(stats.byPeriod).toHaveLength(2);
  });

  it("selects a deterministic daily fact for a date", () => {
    const dinos = [
      {
        slug: "herrerasaurus",
        name: "Herrerasaurus",
        periodName: "Triásico",
        periodColor: "#C85A3B",
        curiousFacts: ["Dato 1", "Dato 2"],
      },
      {
        slug: "spinosaurus",
        name: "Spinosaurus",
        periodName: "Cretácico",
        periodColor: "#D99B38",
        curiousFacts: ["Dato A", "Dato B"],
      },
    ];
    const first = getDailyFact(dinos, "2026-12-03");
    const second = getDailyFact(dinos, "2026-12-03");
    expect(first).toEqual(second);
    expect(first.fact.length).toBeGreaterThan(0);
  });
});
