import { NextResponse } from "next/server";
import { getDinosaurDetail } from "@/lib/queries";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const detail = await getDinosaurDetail(slug);
    if (!detail) {
      return NextResponse.json(
        { error: "Especie no encontrada en el catálogo." },
        { status: 404 }
      );
    }
    return NextResponse.json(detail);
  } catch (error) {
    console.error("GET /api/dinodex/[slug] error:", error);
    return NextResponse.json(
      { error: "Error al obtener la ficha del espécimen." },
      { status: 500 }
    );
  }
}
