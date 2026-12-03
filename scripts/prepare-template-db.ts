import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { seedDatabase } from "../prisma/seed-runner";

async function main() {
  const rootDir = process.cwd();
  const prismaDir = path.join(rootDir, "prisma");
  const templatePath = path.join(prismaDir, "template.db");
  const journalPath = path.join(prismaDir, "template.db-journal");

  for (const file of [templatePath, journalPath]) {
    if (fs.existsSync(file)) {
      fs.unlinkSync(file);
    }
  }

  const prismaCli = path.join(rootDir, "node_modules", "prisma", "build", "index.js");
  const templateDbUrl = "file:./template.db";

  console.log("🗄️ Generando prisma/template.db con migraciones y catálogo inicial...");
  execFileSync(process.execPath, [prismaCli, "migrate", "deploy"], {
    cwd: rootDir,
    stdio: "inherit",
    env: {
      ...process.env,
      DATABASE_URL: templateDbUrl,
    },
  });

  const absTemplateUrl = `file:${templatePath.replace(/\\/g, "/")}`;
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: absTemplateUrl,
      },
    },
  });

  try {
    const counts = await seedDatabase(prisma);
    console.log(
      `✅ template.db poblada: ${counts.periodCount} periodos, ${counts.eventCount} eventos, ${counts.dinoCount} dinosaurios, ${counts.pathCount} rutas, ${counts.lessonCount} lecciones.`
    );
  } finally {
    await prisma.$disconnect();
  }

  if (!fs.existsSync(templatePath)) {
    throw new Error("No se generó prisma/template.db");
  }
  const sizeKb = (fs.statSync(templatePath).size / 1024).toFixed(1);
  console.log(`📦 prisma/template.db lista (${sizeKb} KB).`);
}

main().catch((error) => {
  console.error("❌ Error preparando template.db:", error);
  process.exit(1);
});
