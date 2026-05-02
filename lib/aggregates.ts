import type { RubricMacro } from "./rubric";
import type { Scores } from "./types";

function mean(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

/** Media de todas las marcas con dato en esa subcategoría (fila). */
export function rowAverage(
  subcategoryId: string,
  brandIds: string[],
  scores: Scores,
): number | null {
  const vals = brandIds
    .map((id) => scores[subcategoryId]?.[id])
    .filter((v): v is number => typeof v === "number" && !Number.isNaN(v));
  return mean(vals);
}

/** Media de subcategorías de una macro para una marca. */
export function macroAverageForBrand(
  macro: RubricMacro,
  brandId: string,
  scores: Scores,
): number | null {
  const vals = macro.subcategories
    .map((s) => scores[s.id]?.[brandId])
    .filter((v): v is number => typeof v === "number" && !Number.isNaN(v));
  return mean(vals);
}

/** Media global de una marca (todas las subcategorías con dato). */
export function totalAverageForBrand(
  subcategoryIds: string[],
  brandId: string,
  scores: Scores,
): number | null {
  const vals = subcategoryIds
    .map((sid) => scores[sid]?.[brandId])
    .filter((v): v is number => typeof v === "number" && !Number.isNaN(v));
  return mean(vals);
}

export type MacroBarDatum = {
  macroKey: string;
  macroLabel: string;
  [brandId: string]: string | number | null;
};

/** Filas para gráfico de barras: una por macro, columnas numéricas por brandId. */
export function buildMacroBarData(
  rubric: RubricMacro[],
  brandIds: string[],
  scores: Scores,
): MacroBarDatum[] {
  return rubric.map((macro) => {
    const row: MacroBarDatum = {
      macroKey: macro.id,
      macroLabel: macro.label,
    };
    for (const bid of brandIds) {
      row[bid] = macroAverageForBrand(macro, bid, scores);
    }
    return row;
  });
}

export type RadarDatum = {
  subject: string;
  subId: string;
  [brandId: string]: string | number | null | undefined;
};

/** Puntos por subcategoría; cada marca es una serie (valor o null si sin dato). */
export function buildRadarData(
  subcategories: Array<{ id: string; label: string }>,
  brandIds: string[],
  scores: Scores,
): RadarDatum[] {
  return subcategories.map((sub) => {
    const row: RadarDatum = {
      subject: sub.label,
      subId: sub.id,
    };
    for (const bid of brandIds) {
      const v = scores[sub.id]?.[bid];
      row[bid] = typeof v === "number" ? v : null;
    }
    return row;
  });
}
