/**
 * Escala cualitativa y colores tipo semáforo según `EvaluationScale`.
 */

import type { EvaluationScale } from "./types";

const BAND_BACKGROUNDS = [
  "#fecaca",
  "#fed7aa",
  "#fef08a",
  "#bbf7d0",
  "#86efac",
  "#a5b4fc",
  "#fbcfe8",
];

const BAND_TEXT = [
  "#7f1d1d",
  "#9a3412",
  "#713f12",
  "#14532d",
  "#14532d",
  "#312e81",
  "#9d174d",
];

/** Limita al rango configurado. */
export function clampScore(n: number, scale: EvaluationScale): number {
  if (Number.isNaN(n)) return scale.min;
  return Math.min(scale.max, Math.max(scale.min, n));
}

/** Índice de franja cualitativa o -1. */
export function getBandIndex(score: number, scale: EvaluationScale): number {
  const s = clampScore(score, scale);
  for (let i = 0; i < scale.bands.length; i++) {
    const b = scale.bands[i];
    if (s >= b.min && s <= b.max) return i;
  }
  return 0;
}

export function getQualitativeLabel(
  score: number,
  scale: EvaluationScale,
): string {
  const s = clampScore(score, scale);
  for (const b of scale.bands) {
    if (s >= b.min && s <= b.max) return b.label;
  }
  return scale.bands[0]?.label ?? "—";
}

export function getScoreBackgroundColor(
  score: number,
  scale: EvaluationScale,
): string {
  const i = getBandIndex(score, scale);
  return BAND_BACKGROUNDS[i % BAND_BACKGROUNDS.length];
}

export function getScoreTextColor(
  score: number,
  scale: EvaluationScale,
): string {
  const i = getBandIndex(score, scale);
  return BAND_TEXT[i % BAND_TEXT.length];
}

export function formatScoreTooltip(
  score: number,
  scale: EvaluationScale,
): string {
  return `${score} — ${getQualitativeLabel(score, scale)}`;
}
