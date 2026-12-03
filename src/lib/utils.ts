import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMya(mya: number): string {
  return `${Number.isInteger(mya) ? mya : mya.toFixed(1)} Ma`;
}

export function formatDimensions(lengthMeters: number, heightMeters: number): string {
  const l = lengthMeters >= 10 ? lengthMeters.toFixed(1) : lengthMeters.toFixed(2).replace(/\.00$/, "");
  const h = heightMeters >= 10 ? heightMeters.toFixed(1) : heightMeters.toFixed(2).replace(/\.00$/, "");
  return `${l} m largo × ${h} m alto`;
}

export function formatWeight(weightKg: number): string {
  if (weightKg >= 1000) {
    const tons = weightKg / 1000;
    return `${tons >= 10 ? tons.toFixed(0) : tons.toFixed(1)} t`;
  }
  if (weightKg < 1) {
    return `${Math.round(weightKg * 1000)} g`;
  }
  return `${Math.round(weightKg).toLocaleString("es-ES")} kg`;
}

export function getTodayLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseJsonArray<T>(raw: string, fallback: T[] = []): T[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

export function parseJsonObject<T>(raw: string, fallback: T): T {
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}
