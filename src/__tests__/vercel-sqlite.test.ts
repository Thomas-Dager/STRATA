import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { resolveRuntimeDatabaseUrl } from "@/lib/prisma";

describe("Vercel /tmp SQLite runtime resolver", () => {
  const prevVercel = process.env.VERCEL;
  const prevDbUrl = process.env.DATABASE_URL;
  const tmpDbPath = path.join(os.tmpdir(), "strata.db");

  afterEach(() => {
    if (prevVercel === undefined) {
      delete process.env.VERCEL;
    } else {
      process.env.VERCEL = prevVercel;
    }

    if (prevDbUrl === undefined) {
      delete process.env.DATABASE_URL;
    } else {
      process.env.DATABASE_URL = prevDbUrl;
    }
  });

  it("copies prisma/template.db into os.tmpdir() when VERCEL=1 and DATABASE_URL is empty", () => {
    const templatePath = path.join(process.cwd(), "prisma", "template.db");
    expect(fs.existsSync(templatePath)).toBe(true);

    if (fs.existsSync(tmpDbPath)) {
      fs.unlinkSync(tmpDbPath);
    }

    process.env.VERCEL = "1";
    process.env.DATABASE_URL = "";

    const resolvedUrl = resolveRuntimeDatabaseUrl();

    expect(resolvedUrl).toBe(`file:${tmpDbPath.replace(/\\/g, "/")}`);
    expect(process.env.DATABASE_URL).toBe(resolvedUrl);
    expect(fs.existsSync(tmpDbPath)).toBe(true);
    expect(fs.statSync(tmpDbPath).size).toBeGreaterThan(0);

    // Clean up temporary copy created by test
    if (fs.existsSync(tmpDbPath)) {
      fs.unlinkSync(tmpDbPath);
    }
  });
});
