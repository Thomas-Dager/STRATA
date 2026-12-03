import { NextResponse } from "next/server";
import { getDinosaursList } from "@/lib/queries";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const species = await getDinosaursList({
      period: searchParams.get("period") ?? undefined,
      clade: searchParams.get("clade") ?? undefined,
      diet: searchParams.get("diet") ?? undefined,
      mastery: searchParams.get("mastery") ?? undefined,
      recent: searchParams.get("recent") === "true",
      favorite: searchParams.get("favorite") === "true",
      search: searchParams.get("search") ?? undefined,
    });

    return NextResponse.json({ species, total: species.length });
  } catch (error) {
    console.error("GET /api/dinodex error:", error);
    return NextResponse.json(
      { error: "No se pudo consultar el catálogo DinoDex." },
      { status: 500 }
    );
  }
}
