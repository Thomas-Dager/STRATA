import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  calculateLessonXpAward,
  calculateStreakUpdate,
  clampMasteryLevel,
  computeNextMasteryFromQuiz,
  evaluateQuizSubmission,
  getRankForXp,
} from "@/lib/gamification";
import { DEFAULT_PROFILE_ID, ensureUserProfile } from "@/lib/queries";
import { getTodayLocalDateString, parseJsonArray } from "@/lib/utils";
import { completeLessonSchema } from "@/lib/validators";
import type { QuizQuestion } from "@/types/museum";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = completeLessonSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Envío de quiz inválido." },
        { status: 400 }
      );
    }

    const profile = await ensureUserProfile();

    const lesson = await prisma.lesson.findFirst({
      where: parsed.data.lessonId
        ? { id: parsed.data.lessonId }
        : { slug: parsed.data.lessonSlug },
      include: {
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
        userProgress: {
          where: { profileId: profile.id },
        },
      },
    });

    if (!lesson) {
      return NextResponse.json(
        { error: "Lección no encontrada." },
        { status: 404 }
      );
    }

    const questions = parseJsonArray<QuizQuestion>(lesson.quizJson);
    const evaluation = evaluateQuizSubmission(questions, parsed.data.answers);

    const existingLessonProgress = lesson.userProgress[0];
    const wasCompleted = existingLessonProgress?.completed ?? false;
    const previousBestScore = existingLessonProgress?.bestScore ?? 0;

    const xpEarned = calculateLessonXpAward(
      lesson.xpReward,
      evaluation.scorePercent,
      previousBestScore,
      wasCompleted
    );

    const today = getTodayLocalDateString();
    const streak = calculateStreakUpdate(
      profile.lastActiveDate,
      profile.currentStreak,
      profile.longestStreak,
      today
    );

    const totalXp = profile.xp + xpEarned;
    const rankTitle = getRankForXp(totalXp);
    const rankUp = rankTitle !== profile.rankTitle;

    const unlockedSpecies: {
      slug: string;
      name: string;
      periodName: string;
      periodColor: string;
      previousMastery: number;
      newMastery: number;
    }[] = [];

    await prisma.$transaction(
      async (tx) => {
        await tx.userLessonProgress.upsert({
          where: {
            profileId_lessonId: {
              profileId: profile.id,
              lessonId: lesson.id,
            },
          },
          update: {
            completed: true,
            bestScore: Math.max(previousBestScore, evaluation.scorePercent),
            attempts: (existingLessonProgress?.attempts ?? 0) + 1,
            completedAt: existingLessonProgress?.completedAt ?? new Date(),
          },
          create: {
            profileId: profile.id,
            lessonId: lesson.id,
            completed: true,
            bestScore: evaluation.scorePercent,
            attempts: 1,
            completedAt: new Date(),
          },
        });

        await tx.userProfile.update({
          where: { id: DEFAULT_PROFILE_ID },
          data: {
            xp: totalXp,
            rankTitle,
            currentStreak: streak.currentStreak,
            longestStreak: streak.longestStreak,
            lastActiveDate: streak.lastActiveDate,
          },
        });

        const now = new Date();
        const toCreate: {
          profileId: string;
          dinosaurId: string;
          masteryLevel: number;
          isFavorite: boolean;
          unlockedAt: Date;
        }[] = [];
        const toUpdate: { id: string; masteryLevel: number; unlockedAt: Date }[] = [];

        for (const link of lesson.dinosaurs) {
          const existingSpeciesProg = link.dinosaur.userProgress[0];
          const prevMastery = clampMasteryLevel(
            existingSpeciesProg?.masteryLevel ?? 0
          );
          const nextMastery = computeNextMasteryFromQuiz(
            prevMastery,
            link.targetMastery,
            evaluation.scorePercent
          );

          if (!existingSpeciesProg) {
            toCreate.push({
              profileId: profile.id,
              dinosaurId: link.dinosaur.id,
              masteryLevel: nextMastery,
              isFavorite: false,
              unlockedAt: now,
            });
          } else if (nextMastery > prevMastery) {
            toUpdate.push({
              id: existingSpeciesProg.id,
              masteryLevel: nextMastery,
              unlockedAt: existingSpeciesProg.unlockedAt ?? now,
            });
          }

          unlockedSpecies.push({
            slug: link.dinosaur.slug,
            name: link.dinosaur.name,
            periodName: link.dinosaur.period.name,
            periodColor: link.dinosaur.period.colorHex,
            previousMastery: prevMastery,
            newMastery: nextMastery,
          });
        }

        if (toCreate.length > 0) {
          await tx.userSpeciesProgress.createMany({ data: toCreate });
        }

        for (const upd of toUpdate) {
          await tx.userSpeciesProgress.update({
            where: { id: upd.id },
            data: {
              masteryLevel: upd.masteryLevel,
              unlockedAt: upd.unlockedAt,
            },
          });
        }
      },
      { timeout: 25000 }
    );

    unlockedSpecies.sort(
      (a, b) =>
        b.newMastery - b.previousMastery - (a.newMastery - a.previousMastery)
    );

    return NextResponse.json({
      ok: true,
      score: evaluation.scorePercent,
      correctCount: evaluation.correctCount,
      totalQuestions: evaluation.totalQuestions,
      xpEarned,
      totalXp,
      rankTitle,
      rankUp,
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
      unlockedSpecies,
      feedbackPerQuestion: evaluation.feedbackPerQuestion,
    });
  } catch (error) {
    console.error("POST /api/lessons/complete error:", error);
    return NextResponse.json(
      { error: "No se pudo evaluar la lección." },
      { status: 500 }
    );
  }
}
