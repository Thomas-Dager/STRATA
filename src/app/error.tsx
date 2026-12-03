"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="museum-card p-8 max-w-xl mx-auto my-12 text-center space-y-4">
      <AlertTriangle className="w-8 h-8 text-[#C85A3B] mx-auto" />
      <h2 className="font-serif-editorial text-2xl font-semibold text-[#F3EFE6]">
        Interrupción en los estratos del museo
      </h2>
      <p className="text-sm text-[#9AA4B2]">
        {error.message || "Ocurrió un error inesperado al cargar esta sección."}
      </p>
      <div className="flex items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D99B38] text-[#0B0D10] text-sm font-semibold"
        >
          <RefreshCw className="w-4 h-4" />
          Reintentar
        </button>
        <Link
          href="/"
          className="px-4 py-2 rounded-xl bg-[#1A2029] border border-[#252D3A] text-sm text-[#F3EFE6]"
        >
          Ir a Sala Principal
        </Link>
      </div>
    </div>
  );
}
