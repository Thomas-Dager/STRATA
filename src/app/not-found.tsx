import React from "react";
import Link from "next/link";
import { Bone } from "lucide-react";

export default function NotFound() {
  return (
    <div className="museum-card p-10 max-w-lg mx-auto my-12 text-center space-y-4">
      <Bone className="w-9 h-9 text-[#D99B38] mx-auto" />
      <p className="text-xs font-mono uppercase tracking-widest text-[#9AA4B2]">
        Estrato 404
      </p>
      <h1 className="font-serif-editorial text-3xl font-semibold text-[#F3EFE6]">
        Registro fósil no encontrado
      </h1>
      <p className="text-sm text-[#9AA4B2]">
        La vitrina o expedición solicitada no figura en el archivo de STRATA.
      </p>
      <Link
        href="/"
        className="inline-block px-5 py-2.5 rounded-xl bg-[#D99B38] text-[#0B0D10] font-semibold text-sm"
      >
        Volver a Sala Principal
      </Link>
    </div>
  );
}
