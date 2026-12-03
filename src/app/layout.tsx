import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { getProfilePayload } from "@/lib/queries";
import { MuseumUIProvider } from "@/components/layout/MuseumUIContext";
import { MuseumShell } from "@/components/layout/MuseumShell";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains",
});

export const metadata: Metadata = {
  title: "STRATA — Museo Paleontológico Interactivo",
  description:
    "Explora el Mesozoico con rigor científico actualizado: rutas de expedición, DinoDex evolutivo, mapas paleogeográficos y un Paleontólogo IA.",
  icons: {
    icon: "/icons/strata-icon.svg",
    apple: "/icons/strata-icon.svg",
  },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialProfile = await getProfilePayload();

  return (
    <html
      lang="es"
      className={`${cormorant.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body className="antialiased bg-[#0B0D10] text-[#F3EFE6]">
        <MuseumUIProvider initialProfile={initialProfile}>
          <MuseumShell>{children}</MuseumShell>
        </MuseumUIProvider>
      </body>
    </html>
  );
}
