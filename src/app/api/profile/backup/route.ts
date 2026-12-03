import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getRankForXp } from "@/lib/gamification";
import { DEFAULT_PROFILE_ID, ensureUserProfile, getProfilePayload } from "@/lib/queries";
import { backupPayloadSchema } from "@/lib/validators";

const INITIAL_UNLOCKED_SLUGS = new Set([
  "herrerasaurus",
  "allosaurus",
  "tyrannosaurus-rex",
]);

export async function GET() {
  try {
    const profile = await ensureUserProfile();
    const [speciesProgress, lessonProgress, chatMessages] = await Promise.all([
      prisma.userSpeciesProgress.findMany({
        where: { profileId: profile.id },
        include: { dinosaur: { select: { slug: true } } },
      }),
      prisma.userLessonProgress.findMany({
        where: { profileId: profile.id },
        include: { lesson: { select: { slug: true } } },
      }),
      prisma.paleontologistMessage.findMany({
        where: { profileId: profile.id },
        orderBy: { createdAt: "asc" },
      }),
    ]);

    const backup = {
      version: 1 as const,
      exportedAt: new Date().toISOString(),
      profile: {
        displayName: profile.displayName,
        xp: profile.xp,
        currentStreak: profile.currentStreak,
        longestStreak: profile.longestStreak,
        lastActiveDate: profile.lastActiveDate,
      },
      speciesProgress: speciesProgress.map((sp) => ({
        dinosaurSlug: sp.dinosaur.slug,
        masteryLevel: sp.masteryLevel,
        isFavorite: sp.isFavorite,
        unlockedAt: sp.unlockedAt ? sp.unlockedAt.toISOString() : null,
      })),
      lessonProgress: lessonProgress.map((lp) => ({
        lessonSlug: lp.lesson.slug,
        completed: lp.completed,
        bestScore: lp.bestScore,
        attempts: lp.attempts,
        completedAt: lp.completedAt ? lp.completedAt.toISOString() : null,
      })),
      chatMessages: chatMessages.map((msg) => ({
        contextType: msg.contextType as
          | "general"
          | "dinosaur"
          | "period"
          | "event"
          | "lesson",
        contextSlug: msg.contextSlug,
        role: msg.role as "user" | "assistant",
        content: msg.content,
        createdAt: msg.createdAt.toISOString(),
      })),
    };

    return new NextResponse(JSON.stringify(backup, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="strata-backup-${new Date()
          .toISOString()
          .slice(0, 10)}.json"`,
      },
    });
  } catch (error) {
    console.error("GET /api/profile/backup error:", error);
    return NextResponse.json(
      { error: "No se pudo exportar el respaldo." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = backupPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Archivo de respaldo inválido o corrupto.",
          details: parsed.error.issues.slice(0, 3),
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    await ensureUserProfile();

    const [dinosaurs, lessons] = await Promise.all([
      prisma.dinosaur.findMany({ select: { id: true, slug: true } }),
      prisma.lesson.findMany({ select: { id: true, slug: true } }),
    ]);

    const dinoBySlug = new Map(dinosaurs.map((d) => [d.slug, d.id]));
    const lessonBySlug = new Map(lessons.map((l) => [l.slug, l.id]));

    await prisma.$transaction(async (tx) => {
      await tx.userProfile.update({
        where: { id: DEFAULT_PROFILE_ID },
        data: {
          displayName: data.profile.displayName,
          xp: data.profile.xp,
          rankTitle: getRankForXp(data.profile.xp),
          currentStreak: data.profile.currentStreak,
          longestStreak: data.profile.longestStreak,
          lastActiveDate: data.profile.lastActiveDate,
        },
      });

      await tx.userSpeciesProgress.deleteMany({
        where: { profileId: DEFAULT_PROFILE_ID },
      });

      const seenDinos = new Set<string>();
      for (const sp of data.speciesProgress) {
        const dinosaurId = dinoBySlug.get(sp.dinosaurSlug);
        if (!dinosaurId || seenDinos.has(dinosaurId)) continue;
        seenDinos.add(dinosaurId);
        await tx.userSpeciesProgress.create({
          data: {
            profileId: DEFAULT_PROFILE_ID,
            dinosaurId,
            masteryLevel: sp.masteryLevel,
            isFavorite: sp.isFavorite,
            unlockedAt: sp.unlockedAt ? new Date(sp.unlockedAt) : null,
          },
        });
      }

      // Ensure any species missing from backup starts at 0
      for (const dino of dinosaurs) {
        if (!seenDinos.has(dino.id)) {
          await tx.userSpeciesProgress.create({
            data: {
              profileId: DEFAULT_PROFILE_ID,
              dinosaurId: dino.id,
              masteryLevel: 0,
              isFavorite: false,
            },
          });
        }
      }

      await tx.userLessonProgress.deleteMany({
        where: { profileId: DEFAULT_PROFILE_ID },
      });

      for (const lp of data.lessonProgress) {
        const lessonId = lessonBySlug.get(lp.lessonSlug);
        if (!lessonId) continue;
        await tx.userLessonProgress.create({
          data: {
            profileId: DEFAULT_PROFILE_ID,
            lessonId,
            completed: lp.completed,
            bestScore: lp.bestScore,
            attempts: lp.attempts,
            completedAt: lp.completedAt ? new Date(lp.completedAt) : null,
          },
        });
      }

      if (data.chatMessages) {
        await tx.paleontologistMessage.deleteMany({
          where: { profileId: DEFAULT_PROFILE_ID },
        });
        for (const msg of data.chatMessages.slice(-200)) {
          await tx.paleontologistMessage.create({
            data: {
              profileId: DEFAULT_PROFILE_ID,
              contextType: msg.contextType,
              contextSlug: msg.contextSlug ?? null,
              role: msg.role,
              content: msg.content,
            },
          });
        }
      }
    });

    const updated = await getProfilePayload();
    return NextResponse.json({ ok: true, profile: updated });
  } catch (error) {
    console.error("POST /api/profile/backup error:", error);
    return NextResponse.json(
      { error: "No se pudo restaurar el respaldo." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    await ensureUserProfile();
    const dinosaurs = await prisma.dinosaur.findMany({
      select: { id: true, slug: true },
    });

    await prisma.$transaction(async (tx) => {
      await tx.userProfile.update({
        where: { id: DEFAULT_PROFILE_ID },
        data: {
          xp: 0,
          rankTitle: "Aprendiz de Campo",
          currentStreak: 0,
          longestStreak: 0,
          lastActiveDate: null,
        },
      });

      await tx.userLessonProgress.deleteMany({
        where: { profileId: DEFAULT_PROFILE_ID },
      });

      await tx.paleontologistMessage.deleteMany({
        where: { profileId: DEFAULT_PROFILE_ID },
      });

      await tx.userSpeciesProgress.deleteMany({
        where: { profileId: DEFAULT_PROFILE_ID },
      });

      for (const dino of dinosaurs) {
        const initialLevel = INITIAL_UNLOCKED_SLUGS.has(dino.slug) ? 1 : 0;
        await tx.userSpeciesProgress.create({
          data: {
            profileId: DEFAULT_PROFILE_ID,
            dinosaurId: dino.id,
            masteryLevel: initialLevel,
            isFavorite: false,
            unlockedAt: initialLevel > 0 ? new Date() : null,
          },
        });
      }
    });

    const resetProfile = await getProfilePayload();
    return NextResponse.json({ ok: true, profile: resetProfile });
  } catch (error) {
    console.error("DELETE /api/profile/backup error:", error);
    return NextResponse.json(
      { error: "No se pudo reiniciar el progreso del museo." },
      { status: 500 }
    );
  }
}
