import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

function isRelativeSqliteUrl(url: string | undefined): boolean {
  if (!url || !url.trim()) return true;
  const trimmed = url.trim();
  return (
    trimmed.startsWith("file:./") ||
    trimmed.startsWith("file:../") ||
    trimmed === "file:dev.db" ||
    trimmed === "file:template.db"
  );
}

export function resolveRuntimeDatabaseUrl(): string {
  const configuredUrl = process.env.DATABASE_URL?.trim();
  const isVercel = Boolean(process.env.VERCEL);

  if (isVercel && isRelativeSqliteUrl(configuredUrl)) {
    const tmpDbPath = path.join(os.tmpdir(), "strata.db");

    if (!fs.existsSync(tmpDbPath)) {
      const templateCandidates = [
        path.join(process.cwd(), "prisma", "template.db"),
        path.join(process.cwd(), "prisma", "dev.db"),
      ];
      const sourcePath = templateCandidates.find((candidate) =>
        fs.existsSync(candidate)
      );

      if (!sourcePath) {
        throw new Error(
          "No se encontró prisma/template.db para inicializar SQLite en Vercel."
        );
      }

      const stagingPath = path.join(
        os.tmpdir(),
        `strata.db.init.${process.pid}.${Date.now()}`
      );
      fs.copyFileSync(sourcePath, stagingPath);
      try {
        fs.renameSync(stagingPath, tmpDbPath);
      } catch {
        if (fs.existsSync(stagingPath)) {
          fs.unlinkSync(stagingPath);
        }
      }
    }

    const fileUrl = `file:${tmpDbPath.replace(/\\/g, "/")}`;
    process.env.DATABASE_URL = fileUrl;
    return fileUrl;
  }

  const fallbackUrl = configuredUrl || "file:./dev.db";
  if (!configuredUrl) {
    process.env.DATABASE_URL = fallbackUrl;
  }
  return fallbackUrl;
}

const resolvedDatabaseUrl = resolveRuntimeDatabaseUrl();

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: resolvedDatabaseUrl,
      },
    },
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
