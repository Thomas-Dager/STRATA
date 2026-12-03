import { NextResponse } from "next/server";
import { getLearningPathBySlug } from "@/lib/queries";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const path = await getLearningPathBySlug(slug);
    if (!path) {
      return NextResponse.json(
        { error: "Ruta de expedición no encontrada." },
        { status: 404 }
      );
    }
    return NextResponse.json(path);
  } catch (error) {
    console.error("GET /api/paths/[slug] error:", error);
    return NextResponse.json(
      { error: "Error al cargar la ruta." },
      { status: 500 }
    );
  }
}
