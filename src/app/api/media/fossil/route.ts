import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { fetchAndCacheFossilMedia } from "@/lib/wikimedia";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug")?.trim();
    const refresh = searchParams.get("refresh") === "true";

    if (!slug) {
      return NextResponse.json(
        { error: "Se requiere el parámetro slug." },
        { status: 400 }
      );
    }

    const dino = await prisma.dinosaur.findUnique({
      where: { slug },
      select: { slug: true, wikimediaQuery: true },
    });

    if (!dino) {
      return NextResponse.json(
        { error: "Espécimen no encontrado." },
        { status: 404 }
      );
    }

    const media = await fetchAndCacheFossilMedia(
      dino.slug,
      dino.wikimediaQuery,
      refresh
    );
    return NextResponse.json(media);
  } catch (error) {
    console.error("GET /api/media/fossil error:", error);
    return NextResponse.json(
      {
        found: false,
        cached: false,
        reason: "Error interno al consultar evidencia fósil.",
      },
      { status: 500 }
    );
  }
}
