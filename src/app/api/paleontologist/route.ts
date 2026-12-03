import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  buildPaleontologistSystemPrompt,
  createPaleontologistTextStream,
  getGeminiModel,
  isGeminiConfigured,
  resolvePaleontologistContext,
} from "@/lib/gemini";
import { DEFAULT_PROFILE_ID, ensureUserProfile } from "@/lib/queries";
import { paleontologistRequestSchema } from "@/lib/validators";
import type { PaleontologistContextType } from "@/types/museum";

function normalizeContextType(raw: string | null): PaleontologistContextType {
  if (
    raw === "dinosaur" ||
    raw === "period" ||
    raw === "event" ||
    raw === "lesson"
  ) {
    return raw;
  }
  return "general";
}

export async function GET(request: Request) {
  try {
    const profile = await ensureUserProfile();
    const { searchParams } = new URL(request.url);
    const contextType = normalizeContextType(searchParams.get("contextType"));
    const contextSlug = searchParams.get("contextSlug")?.trim() || null;

    const [messages, contextInfo] = await Promise.all([
      prisma.paleontologistMessage.findMany({
        where: {
          profileId: profile.id,
          contextType,
          contextSlug,
        },
        orderBy: { createdAt: "asc" },
        take: 40,
      }),
      resolvePaleontologistContext(contextType, contextSlug),
    ]);

    return NextResponse.json({
      configured: isGeminiConfigured(),
      model: getGeminiModel(),
      suggestedQuestions: contextInfo.suggestedQuestions,
      messages: messages.map((m) => ({
        id: m.id,
        role: m.role as "user" | "assistant",
        content: m.content,
        createdAt: m.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("GET /api/paleontologist error:", error);
    return NextResponse.json(
      { error: "No se pudo cargar el historial del Paleontólogo IA." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const profile = await ensureUserProfile();
    const { searchParams } = new URL(request.url);
    const contextType = normalizeContextType(searchParams.get("contextType"));
    const contextSlug = searchParams.get("contextSlug")?.trim() || null;

    await prisma.paleontologistMessage.deleteMany({
      where: {
        profileId: profile.id,
        contextType,
        contextSlug,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/paleontologist error:", error);
    return NextResponse.json(
      { error: "No se pudo limpiar la conversación." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    if (!isGeminiConfigured()) {
      return NextResponse.json(
        {
          configured: false,
          error:
            "GEMINI_API_KEY no está configurada en .env.local. Añade tu clave de Google AI Studio para conversar con el Paleontólogo IA.",
        },
        { status: 503 }
      );
    }

    const body: unknown = await request.json();
    const parsed = paleontologistRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Mensaje inválido." },
        { status: 400 }
      );
    }

    const profile = await ensureUserProfile();
    const contextType = parsed.data.contextType;
    const contextSlug = parsed.data.contextSlug?.trim() || null;
    const userMessage = parsed.data.message;

    const [recentMessages, contextInfo] = await Promise.all([
      prisma.paleontologistMessage.findMany({
        where: {
          profileId: profile.id,
          contextType,
          contextSlug,
        },
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
      resolvePaleontologistContext(contextType, contextSlug),
    ]);

    const orderedHistory = [...recentMessages].reverse();
    const systemInstruction = buildPaleontologistSystemPrompt(
      contextInfo.contextSummaryBlock,
      orderedHistory
    );

    await prisma.paleontologistMessage.create({
      data: {
        profileId: DEFAULT_PROFILE_ID,
        contextType,
        contextSlug,
        role: "user",
        content: userMessage,
      },
    });

    const interactionStream = await createPaleontologistTextStream({
      message: userMessage,
      systemInstruction,
    });

    const encoder = new TextEncoder();
    let fullAssistantReply = "";

    const readable = new ReadableStream<Uint8Array>({
      async start(controller) {
        try {
          for await (const event of interactionStream) {
            if (
              event.event_type === "step.delta" &&
              event.delta?.type === "text" &&
              event.delta.text
            ) {
              fullAssistantReply += event.delta.text;
              controller.enqueue(encoder.encode(event.delta.text));
            }
          }

          if (fullAssistantReply.trim().length > 0) {
            await prisma.paleontologistMessage.create({
              data: {
                profileId: DEFAULT_PROFILE_ID,
                contextType,
                contextSlug,
                role: "assistant",
                content: fullAssistantReply.trim(),
              },
            });
          }
          controller.close();
        } catch (streamError) {
          console.error("Gemini stream error:", streamError);
          if (!fullAssistantReply.trim()) {
            controller.enqueue(
              encoder.encode(
                "\n\n[Error al recibir respuesta desde Gemini API. Verifica tu GEMINI_API_KEY o conexión.]"
              )
            );
          }
          controller.close();
        }
      },
    });

    return new Response(readable, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (error) {
    console.error("POST /api/paleontologist error:", error);
    return NextResponse.json(
      { error: "No se pudo consultar al Paleontólogo IA." },
      { status: 500 }
    );
  }
}
