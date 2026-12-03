import React from "react";
import Link from "next/link";
import { Compass } from "lucide-react";

export default function PathNotFound() {
  return (
    <div className="museum-card p-10 max-w-lg mx-auto my-12 text-center space-y-4">
      <Compass className="w-9 h-9 text-[#2FA889] mx-auto" />
      <h1 className="font-serif-editorial text-3xl font-semibold text-[#F3EFE6]">
        Ruta de expedición no encontrada
      </h1>
      <p className="text-sm text-[#9AA4B2]">
        La expedición solicitada no existe en el registro actual del museo.
      </p>
      <Link
        href="/paths"
        className="inline-block px-5 py-2.5 rounded-xl bg-[#2FA889] text-[#0B0D10] font-semibold text-sm"
      >
        Ver Rutas de Expedición
      </Link>
    </div>
  );
}
