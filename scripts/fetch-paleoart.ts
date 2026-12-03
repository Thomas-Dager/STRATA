import fs from "node:fs";
import path from "node:path";

const USER_AGENT =
  "STRATA-PaleontologyMuseum/1.0 (https://github.com/Thomas-Dager/STRATA; educational museum app)";

interface PaleoartTarget {
  slug: string;
  commonsFiles: string[];
  phylopicTerms: string[];
}

const SPECIES_TARGETS: PaleoartTarget[] = [
  {
    slug: "herrerasaurus",
    commonsFiles: [
      "File:Herrerasaurus ischigualastensis Illustration.jpg",
      "File:Herrerasaurus TD.png",
    ],
    phylopicTerms: ["Herrerasaurus", "Staurikosaurus"],
  },
  {
    slug: "coelophysis",
    commonsFiles: ["File:Coelophysis TD.png", "File:Coelophysis bauriNV.jpg"],
    phylopicTerms: ["Coelophysis", "Syntarsus"],
  },
  {
    slug: "plateosaurus",
    commonsFiles: [
      "File:Life restoration of Plateosaurus trossingensis.jpg",
      "File:Plateosaurus TD.png",
    ],
    phylopicTerms: ["Plateosaurus"],
  },
  {
    slug: "eoraptor",
    commonsFiles: ["File:Eoraptor Lunensis 20250105.jpg", "File:Eoraptor TD.png"],
    phylopicTerms: ["Eoraptor", "Panphagia"],
  },
  {
    slug: "allosaurus",
    commonsFiles: [
      "File:Allosaurus anax illustration.jpg",
      "File:Allosaurus TD.png",
    ],
    phylopicTerms: ["Allosaurus"],
  },
  {
    slug: "stegosaurus",
    commonsFiles: ["File:Stegosaurus TD.png", "File:Stegosaurus stenops.png"],
    phylopicTerms: ["Stegosaurus"],
  },
  {
    slug: "diplodocus",
    commonsFiles: ["File:Diplodocus TD.png", "File:DiplodocusDB.jpg"],
    phylopicTerms: ["Diplodocus"],
  },
  {
    slug: "brachiosaurus",
    commonsFiles: ["File:Brachiosaurus DB.jpg", "File:Brachiosaurus TD.png"],
    phylopicTerms: ["Brachiosaurus", "Giraffatitan"],
  },
  {
    slug: "archaeopteryx",
    commonsFiles: ["File:Archaeopteryx NT.jpg", "File:Archaeopteryx TD.png"],
    phylopicTerms: ["Archaeopteryx"],
  },
  {
    slug: "ceratosaurus",
    commonsFiles: [
      "File:Life reconstruction of Ceratosaurus nasicornis.png",
      "File:Ceratosaurus in Takikawa.jpg",
    ],
    phylopicTerms: ["Ceratosaurus"],
  },
  {
    slug: "kentrosaurus",
    commonsFiles: ["File:Kentrosaurus aethiopicus.png"],
    phylopicTerms: ["Kentrosaurus", "Stegosaurus"],
  },
  {
    slug: "compsognathus",
    commonsFiles: ["File:Compsognathus TD.png", "File:Compsognathus longipes.jpg"],
    phylopicTerms: ["Compsognathus", "Sinosauropteryx"],
  },
  {
    slug: "tyrannosaurus-rex",
    commonsFiles: [
      "File:Tyrannosaurus TD.png",
      "File:Tyrannosaurus-rex-Profile-steveoc86 (coloured)(mirror).png",
    ],
    phylopicTerms: ["Tyrannosaurus"],
  },
  {
    slug: "velociraptor",
    commonsFiles: ["File:Velociraptor Restoration.png"],
    phylopicTerms: ["Velociraptor", "Deinonychus"],
  },
  {
    slug: "spinosaurus",
    commonsFiles: [
      "File:Spinosaurus by Joschua Knüppe 2020.jpg",
      "File:Spinosaurus 2020 reconstruction.jpg",
    ],
    phylopicTerms: ["Spinosaurus"],
  },
  {
    slug: "triceratops",
    commonsFiles: ["File:Triceratops TD.png", "File:Triceratops4 NT small.jpg"],
    phylopicTerms: ["Triceratops"],
  },
  {
    slug: "ankylosaurus",
    commonsFiles: [
      "File:Ankylosaurus TD.png",
      "File:Ankylosaurus magniventris by sphenaphinae.png",
    ],
    phylopicTerms: ["Ankylosaurus", "Euoplocephalus"],
  },
  {
    slug: "sinosauropteryx",
    commonsFiles: ["File:Sinosauropteryx NT.jpg", "File:Sinosauropteryx.jpg"],
    phylopicTerms: ["Sinosauropteryx", "Compsognathus"],
  },
  {
    slug: "borealopelta",
    commonsFiles: ["File:Borealopelta markmitchelli.png"],
    phylopicTerms: ["Borealopelta", "Edmontonia", "Nodosauridae"],
  },
  {
    slug: "patagotitan",
    commonsFiles: ["File:Patagotitan TD.png"],
    phylopicTerms: ["Patagotitan", "Argentinosaurus", "Dreadnoughtus"],
  },
  {
    slug: "therizinosaurus",
    commonsFiles: ["File:Therizinosaurus NT.jpg", "File:Therizinosaurus TD.png"],
    phylopicTerms: ["Therizinosaurus", "Nothronychus"],
  },
  {
    slug: "parasaurolophus",
    commonsFiles: [
      "File:Life reconstruction of Parasaurolophus walkeri.png",
      "File:Parasaurolophus walkeri.jpg",
    ],
    phylopicTerms: ["Parasaurolophus"],
  },
  {
    slug: "microraptor",
    commonsFiles: ["File:Microraptor Restoration.png", "File:Microraptor zhaoianus.jpg"],
    phylopicTerms: ["Microraptor", "Velociraptor"],
  },
  {
    slug: "jakapil",
    commonsFiles: ["File:Jakapil TD.png"],
    phylopicTerms: ["Jakapil", "Scutellosaurus", "Scelidosaurus"],
  },
];

const PALEO_MAPS = [
  {
    slug: "triasico",
    commonsFile: "File:Mollweide Paleographic Map of Earth, 220 Ma (Norian Age).png",
    label: "Triásico Superior (~220 Ma · Noriense)",
  },
  {
    slug: "jurasico",
    commonsFile: "File:Mollweide Paleographic Map of Earth, 170 Ma (Bajocian Age).png",
    label: "Jurásico Medio (~170 Ma · Bajociense)",
  },
  {
    slug: "cretacico",
    commonsFile: "File:Mollweide Paleographic Map of Earth, 105 Ma (Albian Age).png",
    label: "Cretácico (~105 Ma · Albiense)",
  },
];

function stripHtml(raw: string | undefined): string {
  if (!raw) return "";
  return raw
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();
}

async function resolveCommonsImage(fileTitle: string) {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    titles: fileTitle,
    prop: "imageinfo",
    iiprop: "url|mime|extmetadata",
    iiurlwidth: "1200",
  });

  const res = await fetch(`https://commons.wikimedia.org/w/api.php?${params.toString()}`, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
  });
  if (!res.ok) return null;

  const data = (await res.json()) as {
    query?: {
      pages?: Record<
        string,
        {
          missing?: string;
          title?: string;
          imageinfo?: {
            url?: string;
            thumburl?: string;
            descriptionurl?: string;
            mime?: string;
            extmetadata?: {
              Artist?: { value?: string };
              LicenseShortName?: { value?: string };
            };
          }[];
        }
      >;
    };
  };

  const page = Object.values(data.query?.pages ?? {})[0];
  if (!page || page.missing !== undefined) return null;
  const info = page.imageinfo?.[0];
  if (!info?.url) return null;

  return {
    downloadUrl: info.thumburl || info.url,
    mime: info.mime || "image/jpeg",
    author: stripHtml(info.extmetadata?.Artist?.value) || "Wikimedia Commons",
    license: stripHtml(info.extmetadata?.LicenseShortName?.value) || "CC BY-SA",
    sourceUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(fileTitle)}`,
    title: page.title || fileTitle,
  };
}

async function downloadBinary(url: string, destPath: string) {
  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} downloading ${url}`);
  }
  const arrayBuffer = await res.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  if (buffer.length < 1024) {
    throw new Error(`Downloaded file too small (${buffer.length} bytes): ${url}`);
  }
  fs.writeFileSync(destPath, buffer);
  return buffer.length;
}

async function fetchPhyloPicSvg(build: number, terms: string[], destPath: string): Promise<string | null> {
  for (const term of terms) {
    const url = `https://api.phylopic.org/images?build=${build}&page=0&filter_name=${encodeURIComponent(
      term.toLowerCase()
    )}&embed_items=true`;
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
      });
      if (!res.ok) continue;
      const data = (await res.json()) as {
        _embedded?: {
          items?: {
            uuid?: string;
            _links?: {
              vectorFile?: { href?: string };
              attribution?: { title?: string };
            };
          }[];
        };
      };
      const items = data._embedded?.items ?? [];
      const withVector = items.find((it) => Boolean(it._links?.vectorFile?.href));
      const vectorHref = withVector?._links?.vectorFile?.href;
      if (!vectorHref) continue;

      const svgRes = await fetch(vectorHref, {
        headers: { "User-Agent": USER_AGENT },
      });
      if (!svgRes.ok) continue;
      const svgText = await svgRes.text();
      if (!svgText.includes("<svg")) continue;
      fs.writeFileSync(destPath, svgText, "utf8");
      return vectorHref;
    } catch {
      continue;
    }
  }
  return null;
}

async function main() {
  const root = process.cwd();
  const paleoDir = path.join(root, "public", "images", "paleoart");
  const mapsDir = path.join(root, "public", "images", "maps");
  const silhouettesDir = path.join(root, "public", "images", "silhouettes");
  const dinosaursJsonPath = path.join(root, "prisma", "data", "dinosaurs.json");
  const creditsOutPath = path.join(root, "src", "data", "paleoart-credits.json");

  fs.mkdirSync(paleoDir, { recursive: true });
  fs.mkdirSync(mapsDir, { recursive: true });
  fs.mkdirSync(silhouettesDir, { recursive: true });
  fs.mkdirSync(path.dirname(creditsOutPath), { recursive: true });

  // Get latest PhyloPic build
  const phyloRootRes = await fetch("https://api.phylopic.org/images", {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
  });
  const phyloRoot = (await phyloRootRes.json()) as { build: number };
  const phyloBuild = phyloRoot.build;
  console.log(`🦴 PhyloPic build activo: ${phyloBuild}`);

  // Download Homo sapiens silhouette for ScaleComparator
  const humanSvgPath = path.join(silhouettesDir, "human.svg");
  const humanUrl = await fetchPhyloPicSvg(phyloBuild, ["Homo sapiens"], humanSvgPath);
  console.log(`🧍 Humano PhyloPic: ${humanUrl ? "OK" : "FALLBACK"}`);

  const credits: {
    species: Record<
      string,
      {
        paleoartPath: string;
        author: string;
        license: string;
        sourceUrl: string;
        silhouettePath: string | null;
        phylopicUrl: string | null;
      }
    >;
    maps: Record<
      string,
      {
        mapPath: string;
        label: string;
        author: string;
        license: string;
        sourceUrl: string;
      }
    >;
  } = { species: {}, maps: {} };

  // 1. Download all 24 paleoart images + PhyloPic silhouettes
  const dinosaurs = JSON.parse(fs.readFileSync(dinosaursJsonPath, "utf8")) as Array<
    Record<string, unknown> & { slug: string; paleoartPath: string }
  >;

  for (const target of SPECIES_TARGETS) {
    let resolved = null;
    for (const candidate of target.commonsFiles) {
      resolved = await resolveCommonsImage(candidate);
      if (resolved) break;
      await new Promise((r) => setTimeout(r, 120));
    }

    if (!resolved) {
      throw new Error(`No se encontró paleoarte válido en Commons para ${target.slug}`);
    }

    const ext = resolved.mime === "image/png" ? "png" : resolved.mime === "image/webp" ? "webp" : "jpg";
    const fileName = `${target.slug}.${ext}`;
    const destFile = path.join(paleoDir, fileName);
    const bytes = await downloadBinary(resolved.downloadUrl, destFile);

    const silFile = path.join(silhouettesDir, `${target.slug}.svg`);
    const phylopicUrl = await fetchPhyloPicSvg(phyloBuild, target.phylopicTerms, silFile);

    const publicPaleoPath = `/images/paleoart/${fileName}`;
    const publicSilPath = phylopicUrl ? `/images/silhouettes/${target.slug}.svg` : null;

    credits.species[target.slug] = {
      paleoartPath: publicPaleoPath,
      author: resolved.author.slice(0, 140),
      license: resolved.license.slice(0, 80),
      sourceUrl: resolved.sourceUrl,
      silhouettePath: publicSilPath,
      phylopicUrl,
    };

    const dinoRecord = dinosaurs.find((d) => d.slug === target.slug);
    if (dinoRecord) {
      dinoRecord.paleoartPath = publicPaleoPath;
    }

    console.log(
      `✅ ${target.slug.padEnd(18)} | ${fileName.padEnd(23)} (${Math.round(bytes / 1024)} KB) | PhyloPic: ${phylopicUrl ? "OK" : "NO"}`
    );
    await new Promise((r) => setTimeout(r, 150));
  }

  // 2. Download 3 Mollweide paleogeographic maps
  for (const mapItem of PALEO_MAPS) {
    const resolved = await resolveCommonsImage(mapItem.commonsFile);
    if (!resolved) {
      throw new Error(`No se encontró mapa paleogeográfico para ${mapItem.slug}`);
    }
    const fileName = `${mapItem.slug}.png`;
    const destFile = path.join(mapsDir, fileName);
    const bytes = await downloadBinary(resolved.downloadUrl, destFile);
    credits.maps[mapItem.slug] = {
      mapPath: `/images/maps/${fileName}`,
      label: mapItem.label,
      author: resolved.author.slice(0, 140),
      license: resolved.license.slice(0, 80),
      sourceUrl: resolved.sourceUrl,
    };
    console.log(`🗺️  Mapa ${mapItem.slug.padEnd(10)} (${Math.round(bytes / 1024)} KB)`);
    await new Promise((r) => setTimeout(r, 150));
  }

  fs.writeFileSync(dinosaursJsonPath, JSON.stringify(dinosaurs, null, 2) + "\n", "utf8");
  fs.writeFileSync(creditsOutPath, JSON.stringify(credits, null, 2) + "\n", "utf8");
  console.log("\n🎉 Todos los assets paleontológicos descargados y registrados en src/data/paleoart-credits.json.");
}

main().catch((err) => {
  console.error("❌ Error en fetch-paleoart:", err);
  process.exit(1);
});
