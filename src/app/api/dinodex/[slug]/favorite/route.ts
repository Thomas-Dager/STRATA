import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureUserProfile } from "@/lib/queries";

export async function PATCH(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const profile = await ensureUserProfile();
    const dino = await prisma.dinosaur.findUnique({ where: { slug } });
    if (!dino) {
      return NextResponse.json(
        { error: "Especie no encontrada." },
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

    const nextFavorite = !(existing?.isFavorite ?? false);
    const updated = await prisma.userSpeciesProgress.upsert({
      where: {
        profileId_dinosaurId: {
          profileId: profile.id,
          dinosaurId: dino.id,
        },
      },
      update: { isFavorite: nextFavorite },
      create: {
        profileId: profile.id,
        dinosaurId: dino.id,
        masteryLevel: 0,
        isFavorite: nextFavorite,
      },
    });

    return NextResponse.json({
      ok: true,
      isFavorite: updated.isFavorite,
    });
  } catch (error) {
    console.error("PATCH /api/dinodex/[slug]/favorite error:", error);
    return NextResponse.json(
      { error: "No se pudo actualizar favorito." },
      { status: 500 }
    );
  }
}
