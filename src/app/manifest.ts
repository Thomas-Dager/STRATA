import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "STRATA — Museo Paleontológico Interactivo",
    short_name: "STRATA",
    description:
      "Museo paleontológico interactivo oscuro con rutas de expedición, DinoDex evolutivo, exploración geológica y Paleontólogo IA.",
    start_url: "/",
    display: "standalone",
    background_color: "#0B0D10",
    theme_color: "#0B0D10",
    icons: [
      {
        src: "/icons/strata-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
