import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { fetchAndCacheFossilMedia } from "../src/lib/wikimedia";

const prisma = new PrismaClient();

async function main() {
  const dinosaurs = await prisma.dinosaur.findMany({
    orderBy: [{ period: { order: "asc" } }, { name: "asc" }],
  });

  console.log(`🦴 Sincronizando caché fósil de Wikimedia para ${dinosaurs.length} especies...\n`);

  let cachedOrFetched = 0;
  let missingLocalArt = 0;

  for (const dino of dinosaurs) {
    const media = await fetchAndCacheFossilMedia(dino.slug, dino.wikimediaQuery);
    const paleoartFile = path.join(
      process.cwd(),
      "public",
      dino.paleoartPath.replace(/^\//, "")
    );
    const hasLocalArt = fs.existsSync(paleoartFile);

    if (media.found) cachedOrFetched += 1;
    if (!hasLocalArt) missingLocalArt += 1;

    const wikiStatus = media.found
      ? media.cached
        ? "CACHÉ OK"
        : "DESCARGADO"
      : `SIN FOTO (${media.reason ?? "desconocido"})`;
    const artStatus = hasLocalArt ? "PALEOARTE OK" : "LÁMINA SVG FALLBACK";

    console.log(
      `- ${dino.slug.padEnd(20)} | Fósil: ${wikiStatus.padEnd(28)} | Arte: ${artStatus}`
    );

    // Gentle pacing when hitting Wikimedia Commons API
    if (!media.cached) {
      await new Promise((r) => setTimeout(r, 250));
    }
  }

  console.log("\n📊 Resumen:");
  console.log(`   Fósiles reales en MediaCache: ${cachedOrFetched}/${dinosaurs.length}`);
  console.log(
    `   Paleoartes locales faltantes en public/images/paleoart/: ${missingLocalArt}/${dinosaurs.length}`
  );
  console.log(
    "   Nota: Mientras no añadas archivos .webp propios, STRATA muestra láminas científicas SVG de museo sin imágenes rotas."
  );
}

main()
  .catch((error) => {
    console.error("Error en sync-fossil-media:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
