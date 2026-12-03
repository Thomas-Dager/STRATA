import { NextResponse } from "next/server";
import { getExploreData } from "@/lib/queries";

export async function GET() {
  try {
    const data = await getExploreData();
    return NextResponse.json(data);
  } catch (error) {
    console.error("GET /api/explore error:", error);
    return NextResponse.json(
      { error: "No se pudo cargar el módulo de exploración geológica." },
      { status: 500 }
    );
  }
}
