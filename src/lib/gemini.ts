import { GoogleGenAI } from "@google/genai";
import { prisma } from "@/lib/prisma";
import type { PaleontologistContextType } from "@/types/museum";

export function getGeminiModel(): string {
  const configured = process.env.GEMINI_MODEL?.trim();
  return configured && configured.length > 0 ? configured : "gemini-3.8-flash";
}

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key.length > 0);
}

export interface ContextEntityInfo {
  contextSummaryBlock: string;
  suggestedQuestions: string[];
}

export async function resolvePaleontologistContext(
  contextType: PaleontologistContextType,
  contextSlug?: string | null
): Promise<ContextEntityInfo> {
  if (contextType === "dinosaur" && contextSlug) {
    const dino = await prisma.dinosaur.findUnique({
      where: { slug: contextSlug },
      include: { period: true },
    });

    if (dino) {
      return {
        contextSummaryBlock: [
          `CONTEXTO ACTUAL: Ficha del espécimen "${dino.name}" (${dino.meaning})`,
          `- Periodo y época: ${dino.period.name} — ${dino.epochLabel}`,
          `- Clado: ${dino.clade} | Dieta: ${dino.diet}`,
          `- Dimensiones verificadas: ${dino.lengthMeters} m de longitud, ${dino.heightMeters} m de altura, ~${dino.weightKg} kg`,
          `- Yacimiento y formación: ${dino.regionName} (${dino.formation}), descubierto en ${dino.discoveryYear}`,
          `- Resumen científico: ${dino.summary}`,
          `- Paleobiología: ${dino.paleobiology}`,
          `- Ciencia moderna: ${dino.modernScience}`,
          `- Mito popular (${dino.mythTitle}): ${dino.mythText} | Realidad científica: ${dino.scienceRealityText}`,
        ].join("\n"),
        suggestedQuestions: [
          `¿Qué evidencia fósil directa sustenta la reconstrucción moderna de ${dino.name.split(" ")[0]}?`,
          `¿Qué mito popular rodea a ${dino.name.split(" ")[0]} y qué dice la ciencia actual?`,
          `¿Cómo era el ecosistema de ${dino.formation} donde vivió?`,
        ],
      };
    }
  }

  if (contextType === "period" && contextSlug) {
    const period = await prisma.period.findUnique({
      where: { slug: contextSlug },
      include: { events: { orderBy: { mya: "desc" } } },
    });

    if (period) {
      return {
        contextSummaryBlock: [
          `CONTEXTO ACTUAL: Periodo geológico "${period.name}" (${period.startMya}–${period.endMya} Ma)`,
          `- Clima: ${period.climateSummary}`,
          `- Atmósfera estimada: O2 ~${period.oxygenPercent}%, CO2 ~${period.co2Ppm} ppm`,
          `- Paleogeografía: ${period.geographySummary}`,
          `- Eventos clave: ${period.events.map((e) => `${e.title} (${e.mya} Ma)`).join("; ")}`,
        ].join("\n"),
        suggestedQuestions: [
          `¿Cómo influyó la geografía del ${period.name} en la evolución de los dinosaurios?`,
          `¿Por qué era diferente el nivel de oxígeno y CO₂ en el ${period.name}?`,
          `¿Qué eventos de extinción o cambio climático marcaron el ${period.name}?`,
        ],
      };
    }
  }

  if (contextType === "event" && contextSlug) {
    const event = await prisma.geologicalEvent.findUnique({
      where: { slug: contextSlug },
      include: { period: true },
    });

    if (event) {
      return {
        contextSummaryBlock: [
          `CONTEXTO ACTUAL: Evento geológico "${event.title}" (${event.mya} Ma, Periodo ${event.period.name})`,
          `- Categoría: ${event.category} | Nivel de impacto: ${event.impactLevel}/5`,
          `- Resumen: ${event.summary}`,
          `- Detalle científico: ${event.scientificDetail}`,
          `- Evidencia moderna: ${event.modernEvidence}`,
        ].join("\n"),
        suggestedQuestions: [
          `¿Qué evidencia geoquímica o fósil confirma "${event.title}"?`,
          `¿Qué linajes desaparecieron y cuáles sobrevivieron tras este evento?`,
          `¿Cómo cambió la atmósfera y la vegetación después de hace ${event.mya} Ma?`,
        ],
      };
    }
  }

  if (contextType === "lesson" && contextSlug) {
    const lesson = await prisma.lesson.findUnique({
      where: { slug: contextSlug },
      include: {
        path: true,
        dinosaurs: { include: { dinosaur: true } },
      },
    });

    if (lesson) {
      return {
        contextSummaryBlock: [
          `CONTEXTO ACTUAL: Lección "${lesson.title}" dentro de la ruta "${lesson.path.title}"`,
          `- Especies vinculadas: ${lesson.dinosaurs.map((d) => d.dinosaur.name).join(", ")}`,
        ].join("\n"),
        suggestedQuestions: [
          `¿Puedes profundizar en la evidencia fósil principal de esta lección?`,
          `¿Qué debate científico sigue abierto sobre las especies de esta expedición?`,
          `¿Cómo se conectan estas especies con las aves modernas?`,
        ],
      };
    }
  }

  return {
    contextSummaryBlock:
      "CONTEXTO ACTUAL: Sala general del Museo STRATA (Triásico, Jurásico, Cretácico y evolución hacia aves modernas).",
    suggestedQuestions: [
      "¿Por qué las aves actuales son consideradas dinosaurios terópodos?",
      "¿Qué sabemos con certeza sobre los colores y plumas de los dinosaurios?",
      "¿Cuál es el mayor debate actual sobre Spinosaurus aegyptiacus?",
    ],
  };
}

export function buildPaleontologistSystemPrompt(
  contextSummaryBlock: string,
  recentMessages: { role: string; content: string }[]
): string {
  const historyLines =
    recentMessages.length > 0
      ? [
          "HISTORIAL RECIENTE DE ESTA CONVERSACIÓN (mantén coherencia con lo ya respondido):",
          ...recentMessages.map(
            (m) => `${m.role === "user" ? "Visitante" : "Curador IA"}: ${m.content}`
          ),
        ].join("\n")
      : "No hay mensajes previos en este hilo.";

  return [
    "Eres el Paleontólogo Curador Jefe de STRATA, un museo paleontológico interactivo para jóvenes y adultos curiosos.",
    "Tu estilo es apasionado, riguroso, claro y cercano, evitando tecnicismos innecesarios sin perder exactitud científica.",
    "REGLAS CIENTÍFICAS ESTRICTAS:",
    "1. Distingue explícitamente entre: (a) **consenso científico actual**, (b) **evidencia fósil directa** (huesos, melanosomas, huellas, isótopos) y (c) **hipótesis en debate activo** (ej. hábitos de buceo vs vadeo de Spinosaurus, cobertura exacta de filamentos en grandes tiranosáuridos adultos).",
    "2. Nunca inventes medidas, fechas o nombres de papers que no conozcas con seguridad; si algo no está resuelto en la literatura paleontológica, dilo con honestidad científica.",
    "3. Responde siempre en español natural, usando formato Markdown limpio (negritas, cursivas para nombres científicos como *Tyrannosaurus rex*, y viñetas breves cuando ayuden a comparar evidencia).",
    "4. Mantén las respuestas concisas pero sustanciosas (normalmente 2 a 4 párrafos cortos o lista estructurada).",
    "",
    contextSummaryBlock,
    "",
    historyLines,
  ].join("\n");
}

const FALLBACK_MODEL = "gemini-3.5-flash-lite";

function isTransientDemandError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const status = (error as { status?: number }).status;
  if (status === 503 || status === 429) return true;
  const msg = String((error as { message?: string }).message ?? "");
  return msg.includes("503") || msg.includes("429") || msg.includes("high demand");
}

export async function createPaleontologistTextStream(params: {
  message: string;
  systemInstruction: string;
}) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY_MISSING");
  }

  const primaryModel = getGeminiModel();
  const client = new GoogleGenAI({ apiKey });

  try {
    return await client.interactions.create(
      {
        model: primaryModel,
        system_instruction: params.systemInstruction,
        input: params.message,
        stream: true,
      },
      {
        retries: { strategy: "none" },
      }
    );
  } catch (error) {
    if (primaryModel !== FALLBACK_MODEL && isTransientDemandError(error)) {
      return await client.interactions.create({
        model: FALLBACK_MODEL,
        system_instruction: params.systemInstruction,
        input: params.message,
        stream: true,
      });
    }
    throw error;
  }
}
