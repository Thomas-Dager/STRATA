import { NextResponse } from "next/server";
import { getLearningPaths } from "@/lib/queries";

export async function GET() {
  try {
    const paths = await getLearningPaths();
    return NextResponse.json({ paths });
  } catch (error) {
    console.error("GET /api/paths error:", error);
    return NextResponse.json(
      { error: "No se pudieron cargar las rutas de expedición." },
      { status: 500 }
    );
  }
}
