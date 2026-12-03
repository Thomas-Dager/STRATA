import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  calculateStreakUpdate,
  clampMasteryLevel,
  getRankForXp,
} from "@/lib/gamification";
import { DEFAULT_PROFILE_ID, ensureUserProfile } from "@/lib/queries";
import { getTodayLocalDateString } from "@/lib/utils";
import { excavateSpeciesSchema } from "@/lib/validators";

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const body: unknown = await request.json().catch(() => ({}));
    const parsed = excavateSpeciesSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Solicitud de excavación inválida." },
        { status: 400 }
      );
    }

    const profile = await ensureUserProfile();
    const dino = await prisma.dinosaur.findUnique({
      where: { slug },
      include: { period: true },
    });

    if (!dino) {
      return NextResponse.json(
        { error: "Espécimen no encontrado." },
        { status: 404 }
      );
    }

    const existing = await prisma.userSpeciesProgress.findUnique({
      where: {
        profileId_dinosaurId: {
          profileId: profile.id,
          dinosaurId: dino.id,
        },
      },
    });

    const currentLevel = clampMasteryLevel(existing?.masteryLevel ?? 0);

    // Build deterministic 3-option micro-challenge from verified fields if mode is mastery_challenge
    if (parsed.data.mode === "mastery_challenge") {
      // Option 0 is always the verified period/diet truth when passed from client challenge card,
      // or client sends selectedAnswer where correct index = 0 (we shuffle display on client with originalIndex)
      if (parsed.data.selectedAnswer !== 0) {
        return NextResponse.json({
          ok: false,
          correct: false,
          masteryLevel: currentLevel,
          xpEarned: 0,
          message: `Revisa los estratos de ${dino.name} (${dino.period.name}, ${dino.epochLabel}) e inténtalo de nuevo.`,
        });
      }
    }

    const nextLevel = clampMasteryLevel(Math.min(3, currentLevel + 1));
    const didAdvance = nextLevel > currentLevel;
    const xpEarned = didAdvance ? 25 : 0;

    const today = getTodayLocalDateString();
    const streak = calculateStreakUpdate(
      profile.lastActiveDate,
      profile.currentStreak,
      profile.longestStreak,
      today
    );

    const newXp = profile.xp + xpEarned;
    const newRank = getRankForXp(newXp);
    const rankUp = newRank !== profile.rankTitle;

    await prisma.$transaction(async (tx) => {
      await tx.userSpeciesProgress.upsert({
        where: {
          profileId_dinosaurId: {
            profileId: profile.id,
            dinosaurId: dino.id,
          },
        },
        update: {
          masteryLevel: nextLevel,
          unlockedAt: existing?.unlockedAt ?? new Date(),
        },
        create: {
          profileId: profile.id,
          dinosaurId: dino.id,
          masteryLevel: nextLevel,
          isFavorite: false,
          unlockedAt: new Date(),
        },
      });

      if (didAdvance) {
        await tx.userProfile.update({
          where: { id: DEFAULT_PROFILE_ID },
          data: {
            xp: newXp,
            rankTitle: newRank,
            currentStreak: streak.currentStreak,
            longestStreak: streak.longestStreak,
            lastActiveDate: streak.lastActiveDate,
          },
        });
      }
    });

    return NextResponse.json({
      ok: true,
      correct: true,
      previousMastery: currentLevel,
      masteryLevel: nextLevel,
      didAdvance,
      xpEarned,
      totalXp: newXp,
      rankTitle: newRank,
      rankUp,
      currentStreak: streak.currentStreak,
    });
  } catch (error) {
    console.error("POST /api/dinodex/[slug]/excavate error:", error);
    return NextResponse.json(
      { error: "No se pudo completar la excavación." },
      { status: 500 }
    );
  }
}
