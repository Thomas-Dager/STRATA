import { describe, expect, it } from "vitest";
import {
  backupPayloadSchema,
  completeLessonSchema,
  paleontologistRequestSchema,
} from "@/lib/validators";

describe("validators", () => {
  it("accepts a valid lesson submission", () => {
    const parsed = completeLessonSchema.safeParse({
      lessonSlug: "sobrevivir-al-permico-triasico",
      answers: [
        { questionId: "q1", selectedIndex: 0 },
        { questionId: "q3", orderedItems: ["A", "B", "C"] },
      ],
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects lesson submission without lessonId or lessonSlug", () => {
    const parsed = completeLessonSchema.safeParse({
      answers: [{ questionId: "q1", selectedIndex: 0 }],
    });
    expect(parsed.success).toBe(false);
  });

  it("validates a complete backup JSON and rejects corrupted data", () => {
    const validBackup = {
      version: 1,
      exportedAt: "2026-12-03T17:00:00.000Z",
      profile: {
        displayName: "Ana",
        xp: 420,
        currentStreak: 3,
        longestStreak: 5,
        lastActiveDate: "2026-12-03",
      },
      speciesProgress: [
        {
          dinosaurSlug: "tyrannosaurus-rex",
          masteryLevel: 3,
          isFavorite: true,
          unlockedAt: "2026-12-01T10:00:00.000Z",
        },
      ],
      lessonProgress: [
        {
          lessonSlug: "sobrevivir-al-permico-triasico",
          completed: true,
          bestScore: 100,
          attempts: 1,
          completedAt: "2026-12-03T10:00:00.000Z",
        },
      ],
    };

    expect(backupPayloadSchema.safeParse(validBackup).success).toBe(true);

    const corruptedBackup = {
      ...validBackup,
      profile: {
        ...validBackup.profile,
        xp: -50,
      },
    };
    expect(backupPayloadSchema.safeParse(corruptedBackup).success).toBe(false);

    const invalidMastery = {
      ...validBackup,
      speciesProgress: [
        { dinosaurSlug: "tyrannosaurus-rex", masteryLevel: 9, isFavorite: false },
      ],
    };
    expect(backupPayloadSchema.safeParse(invalidMastery).success).toBe(false);
  });

  it("enforces message bounds on paleontologist requests", () => {
    expect(
      paleontologistRequestSchema.safeParse({
        message: "¿Tenía plumas Velociraptor?",
        contextType: "dinosaur",
        contextSlug: "velociraptor",
      }).success
    ).toBe(true);

    expect(
      paleontologistRequestSchema.safeParse({
        message: "   ",
        contextType: "general",
      }).success
    ).toBe(false);

    expect(
      paleontologistRequestSchema.safeParse({
        message: "a".repeat(1001),
        contextType: "general",
      }).success
    ).toBe(false);
  });
});
