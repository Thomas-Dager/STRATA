import React from "react";

export default function Loading() {
  return (
    <div className="space-y-6 animate-pulse" aria-label="Cargando sala del museo">
      <div className="h-44 rounded-2xl bg-[#13171E] border border-[#252D3A]" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="h-52 rounded-2xl bg-[#13171E] border border-[#252D3A]" />
        <div className="h-52 rounded-2xl bg-[#13171E] border border-[#252D3A]" />
      </div>
      <div className="h-36 rounded-2xl bg-[#13171E] border border-[#252D3A]" />
    </div>
  );
}
