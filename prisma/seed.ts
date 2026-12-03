import { PrismaClient } from "@prisma/client";
import { seedDatabase } from "./seed-runner";

const prisma = new PrismaClient();

async function main() {
  console.log("🦴 Iniciando seed científico de STRATA...");
  const counts = await seedDatabase(prisma);
  console.log(
    `✅ Seed completado: ${counts.periodCount} periodos, ${counts.eventCount} eventos, ${counts.dinoCount} dinosaurios (${counts.linkedDinoCount} vinculados a rutas), ${counts.pathCount} rutas, ${counts.lessonCount} lecciones.`
  );
}

main()
  .catch((error) => {
    console.error("❌ Error en seed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
