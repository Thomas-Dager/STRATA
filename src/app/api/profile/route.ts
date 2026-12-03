import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_PROFILE_ID,
  ensureUserProfile,
  getProfilePayload,
} from "@/lib/queries";
import { updateProfileSchema } from "@/lib/validators";

export async function GET() {
  try {
    const payload = await getProfilePayload();
    return NextResponse.json(payload);
  } catch (error) {
    console.error("GET /api/profile error:", error);
    return NextResponse.json(
      { error: "No se pudo cargar el perfil del museo." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    await ensureUserProfile();
    const body: unknown = await request.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Datos inválidos" },
        { status: 400 }
      );
    }

    await prisma.userProfile.update({
      where: { id: DEFAULT_PROFILE_ID },
      data: { displayName: parsed.data.displayName },
    });

    const payload = await getProfilePayload();
    return NextResponse.json(payload);
  } catch (error) {
    console.error("PATCH /api/profile error:", error);
    return NextResponse.json(
      { error: "No se pudo actualizar el perfil." },
      { status: 500 }
    );
  }
}
