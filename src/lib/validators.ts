import { z } from "zod";

export const updateProfileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(40, "El nombre no puede superar 40 caracteres"),
});

export const quizAnswerSchema = z.object({
  questionId: z.string().min(1),
  selectedIndex: z.number().int().min(0).max(20).optional(),
  orderedItems: z.array(z.string().min(1)).optional(),
});

export const completeLessonSchema = z
  .object({
    lessonId: z.string().min(1).optional(),
    lessonSlug: z.string().min(1).optional(),
    answers: z.array(quizAnswerSchema).min(1),
  })
  .refine((data) => Boolean(data.lessonId || data.lessonSlug), {
    message: "Se requiere lessonId o lessonSlug",
  });

export const excavateSpeciesSchema = z.object({
  mode: z.enum(["field_excavate", "mastery_challenge"]).default("field_excavate"),
  selectedAnswer: z.number().int().min(0).max(10).optional(),
});

export const paleontologistRequestSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Escribe una pregunta para el paleontólogo")
    .max(1000, "El mensaje no puede superar los 1000 caracteres"),
  contextType: z
    .enum(["general", "dinosaur", "period", "event", "lesson"])
    .default("general"),
  contextSlug: z.string().trim().max(120).nullable().optional(),
});

export const backupPayloadSchema = z.object({
  version: z.literal(1),
  exportedAt: z.string().min(1),
  profile: z.object({
    displayName: z.string().trim().min(1).max(40),
    xp: z.number().int().min(0).max(1000000),
    currentStreak: z.number().int().min(0).max(36500),
    longestStreak: z.number().int().min(0).max(36500),
    lastActiveDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  }),
  speciesProgress: z.array(
    z.object({
      dinosaurSlug: z.string().min(1),
      masteryLevel: z.number().int().min(0).max(3),
      isFavorite: z.boolean(),
      unlockedAt: z.string().nullable().optional(),
    })
  ),
  lessonProgress: z.array(
    z.object({
      lessonSlug: z.string().min(1),
      completed: z.boolean(),
      bestScore: z.number().int().min(0).max(100),
      attempts: z.number().int().min(0).max(10000),
      completedAt: z.string().nullable().optional(),
    })
  ),
  chatMessages: z
    .array(
      z.object({
        contextType: z.enum(["general", "dinosaur", "period", "event", "lesson"]),
        contextSlug: z.string().nullable().optional(),
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(15000),
        createdAt: z.string().optional(),
      })
    )
    .optional(),
});

export type BackupPayload = z.infer<typeof backupPayloadSchema>;
