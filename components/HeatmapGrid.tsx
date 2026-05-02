"use client";

import { getAllSubcategories } from "@/lib/rubric";
import type { RubricMacro } from "@/lib/rubric";
import {
  formatScoreTooltip,
  getQualitativeLabel,
  getScoreBackgroundColor,
  getScoreTextColor,
} from "@/lib/scoring";
import type { Brand, EvaluationScale, Scores } from "@/lib/types";

type Props = {
  rubric: RubricMacro[];
  scale: EvaluationScale;
  brands: Brand[];
  scores: Scores;
};

/** Matriz de calor alineada con la escala parametrizada. */
export function HeatmapGrid({ rubric, scale, brands, scores }: Props) {
  const rows = getAllSubcategories(rubric);

  if (brands.length === 0) {
    return (
      <p className="text-sm text-zinc-500">
        Agrega marcas para ver el mapa de calor.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[480px] border-collapse text-xs">
        <thead>
          <tr>
            <th className="border border-zinc-200 bg-zinc-50 px-2 py-2 text-left font-semibold text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
              Subcategoría
            </th>
            {brands.map((b) => (
              <th
                key={b.id}
                className="border border-zinc-200 bg-zinc-50 px-2 py-2 text-center font-semibold text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
              >
                {b.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="border border-zinc-200 px-2 py-1.5 font-medium text-zinc-800 dark:border-zinc-700 dark:text-zinc-200">
                <span className="block text-[10px] font-normal text-zinc-500 dark:text-zinc-400">
                  {r.macroLabel}
                </span>
                {r.label}
              </td>
              {brands.map((b) => {
                const v = scores[r.id]?.[b.id];
                const has = typeof v === "number";
                const bg = has
                  ? getScoreBackgroundColor(v, scale)
                  : "#f4f4f5";
                const fg = has ? getScoreTextColor(v, scale) : "#a1a1aa";
                return (
                  <td
                    key={b.id}
                    className="border border-zinc-200 p-0 text-center dark:border-zinc-700"
                    title={
                      has
                        ? formatScoreTooltip(v, scale)
                        : "Sin puntuación"
                    }
                  >
                    <div
                      className="flex min-h-[2.5rem] flex-col items-center justify-center px-1 py-2 font-bold tabular-nums"
                      style={{ backgroundColor: bg, color: fg }}
                    >
                      {has ? (
                        <>
                          <span>{v}</span>
                          <span className="text-[9px] font-medium opacity-90">
                            {getQualitativeLabel(v, scale)}
                          </span>
                        </>
                      ) : (
                        <span className="font-normal">—</span>
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-[10px] text-zinc-500 dark:text-zinc-400">
        Los colores siguen las franjas cualitativas definidas en la escala de
        evaluación.
      </p>
    </div>
  );
}
