import { prisma } from "@/lib/prisma";
import type { FossilMediaDTO } from "@/types/museum";

const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const WIKIMEDIA_API_URL = "https://commons.wikimedia.org/w/api.php";
const USER_AGENT =
  "STRATA-PaleontologyMuseum/1.0 (https://localhost:3000; educational local museum app)";

interface WikimediaPageInfo {
  title?: string;
  imageinfo?: {
    url?: string;
    thumburl?: string;
    descriptionurl?: string;
    mime?: string;
    extmetadata?: {
      Artist?: { value?: string };
      LicenseShortName?: { value?: string };
      ObjectName?: { value?: string };
    };
  }[];
}

function stripHtmlTags(raw: string | undefined): string {
  if (!raw) return "";
  return raw
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function isAllowedImageMime(mime: string | undefined): boolean {
  return mime === "image/jpeg" || mime === "image/png" || mime === "image/webp";
}

function cleanTitle(rawTitle: string): string {
  return rawTitle.replace(/^File:/i, "").replace(/\.[a-z0-9]+$/i, "");
}

export async function fetchAndCacheFossilMedia(
  slug: string,
  query: string,
  forceRefresh = false
): Promise<FossilMediaDTO> {
  const cacheKey = `fossil:${slug}`;

  if (!forceRefresh) {
    const cached = await prisma.mediaCache.findUnique({
      where: { cacheKey },
    });

    if (cached) {
      const age = Date.now() - cached.fetchedAt.getTime();
      if (age < CACHE_TTL_MS) {
        return {
          found: true,
          cached: true,
          imageUrl: cached.imageUrl,
          thumbUrl: cached.thumbUrl,
          title: cached.title,
          author: cached.author,
          license: cached.license,
          sourceUrl: cached.sourceUrl,
        };
      }
    }
  }

  try {
    const params = new URLSearchParams({
      action: "query",
      format: "json",
      generator: "search",
      gsrnamespace: "6",
      gsrsearch: query,
      gsrlimit: "8",
      prop: "imageinfo",
      iiprop: "url|mime|extmetadata",
      iiurlwidth: "1200",
    });

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 9000);

    const response = await fetch(`${WIKIMEDIA_API_URL}?${params.toString()}`, {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "application/json",
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      return {
        found: false,
        cached: false,
        reason: `Wikimedia Commons respondió con estado ${response.status}.`,
      };
    }

    const data = (await response.json()) as {
      query?: { pages?: Record<string, WikimediaPageInfo> };
    };

    const pages = Object.values(data.query?.pages ?? {});
    const validCandidate = pages.find((page) => {
      const info = page.imageinfo?.[0];
      if (!info || !isAllowedImageMime(info.mime) || !info.url) return false;
      const lowerTitle = (page.title ?? "").toLowerCase();
      // Prefer actual specimen/skeleton photos over range maps or cladograms
      if (
        lowerTitle.includes("range") ||
        lowerTitle.includes("map") ||
        lowerTitle.includes("scale")
      ) {
        return false;
      }
      return true;
    }) ??
      pages.find((page) => {
        const info = page.imageinfo?.[0];
        return Boolean(info && isAllowedImageMime(info.mime) && info.url);
      });

    const info = validCandidate?.imageinfo?.[0];
    if (!validCandidate || !info?.url) {
      return {
        found: false,
        cached: false,
        reason: "No se encontró una fotografía fósil adecuada en Wikimedia Commons.",
      };
    }

    const title =
      stripHtmlTags(info.extmetadata?.ObjectName?.value) ||
      cleanTitle(validCandidate.title ?? slug);
    const author =
      stripHtmlTags(info.extmetadata?.Artist?.value) || "Colaboradores de Wikimedia Commons";
    const license =
      stripHtmlTags(info.extmetadata?.LicenseShortName?.value) || "CC / Dominio Público";
    const sourceUrl =
      info.descriptionurl ||
      `https://commons.wikimedia.org/wiki/${encodeURIComponent(validCandidate.title ?? "")}`;
    const thumbUrl = info.thumburl || info.url;

    await prisma.mediaCache.upsert({
      where: { cacheKey },
      update: {
        imageUrl: info.url,
        thumbUrl,
        title,
        author: author.slice(0, 220),
        license: license.slice(0, 120),
        sourceUrl,
        fetchedAt: new Date(),
      },
      create: {
        cacheKey,
        imageUrl: info.url,
        thumbUrl,
        title,
        author: author.slice(0, 220),
        license: license.slice(0, 120),
        sourceUrl,
      },
    });

    return {
      found: true,
      cached: false,
      imageUrl: info.url,
      thumbUrl,
      title,
      author: author.slice(0, 220),
      license: license.slice(0, 120),
      sourceUrl,
    };
  } catch (error) {
    console.warn(`Wikimedia fetch warning for ${slug}:`, error);
    return {
      found: false,
      cached: false,
      reason: "Sin conexión o tiempo de espera agotado al consultar Wikimedia Commons.",
    };
  }
}
