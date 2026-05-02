import type { Brand } from "./types";

/** Paleta por defecto cuando no hay color HEX válido guardado. */
export const BRAND_CHART_COLORS = [
  "#2563eb",
  "#dc2626",
  "#ca8a04",
  "#16a34a",
  "#7c3aed",
  "#db2777",
  "#0891b2",
  "#ea580c",
];

/** Normaliza a `#rrggbb` o devuelve null si no es un HEX usable. */
export function normalizeHex(input: string): string | null {
  let s = input.trim();
  if (!s) return null;
  if (!s.startsWith("#")) s = `#${s}`;
  if (/^#[0-9a-fA-F]{3}$/.test(s)) {
    const r = s[1];
    const g = s[2];
    const b = s[3];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toLowerCase();
  return null;
}

/** Color de serie para radar/barras: HEX de la marca o fallback por índice. */
export function resolveBrandColor(brand: Brand, index: number): string {
  const n = normalizeHex(brand.color);
  if (n) return n;
  return BRAND_CHART_COLORS[index % BRAND_CHART_COLORS.length];
}
