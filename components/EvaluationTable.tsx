"use client";

import type { RubricMacro } from "@/lib/rubric";
import { rowAverage, totalAverageForBrand } from "@/lib/aggregates";
import {
  formatScoreTooltip,
  getQualitativeLabel,
  getScoreBackgroundColor,
  getScoreTextColor,
} from "@/lib/scoring";
import type { Brand, CellNotes, EvaluationScale, Scores } from "@/lib/types";

type Props = {
  rubric: RubricMacro[];
  scale: EvaluationScale;
  brands: Brand[];
  scores: Scores;
  cellNotes: CellNotes;
  subcategoryIds: string[];
  onScoreChange: (
    subcategoryId: string,
    brandId: string,
    value: string,
  ) => void;
  onCellNoteChange: (
    subcategoryId: string,
    brandId: string,
    value: string,
  ) => void;
};

/** Tabla núcleo: filas = subcategorías dinámicas, columnas = marcas. */
export function EvaluationTable({
  rubric,
  scale,
  brands,
  scores,
  cellNotes,
  subcategoryIds,
  onScoreChange,
  onCellNoteChange,
}: Props) {
  const brandIds = brands.map((b) => b.id);
  const { min, max, step } = scale;

  return (
    <section className="overflow-x-auto rounded-2xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="border-b border-zinc-100 px-5 py-4 dark:border-zinc-800">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Matriz de evaluación
        </h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Puntuación entre {min} y {max} (paso {step}). Opcionalmente, añada
          argumentación por celda; se incluirá en el informe PDF.
        </p>
      </div>

      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
            <th className="px-3 py-3 font-semibold text-zinc-700 dark:text-zinc-200">
              Macro
            </th>
            <th className="px-3 py-3 font-semibold text-zinc-700 dark:text-zinc-200">
              Subcategoría
            </th>
            {brands.map((b) => (
              <th
                key={b.id}
                className="px-2 py-3 text-center font-semibold text-zinc-700 dark:text-zinc-200"
              >
                {b.name}
              </th>
            ))}
            <th className="px-3 py-3 text-center font-semibold text-zinc-700 dark:text-zinc-200">
              Promedio fila
            </th>
          </tr>
        </thead>
        <tbody>
          {rubric.map((macro) =>
            macro.subcategories.map((sub, idx) => {
              const rowAvg = rowAverage(sub.id, brandIds, scores);
              const isFirst = idx === 0;
              const rowSpan = Math.max(1, macro.subcategories.length);

              return (
                <tr
                  key={sub.id}
                  className="border-b border-zinc-100 dark:border-zinc-800/80"
                >
                  {isFirst ? (
                    <td
                      rowSpan={rowSpan}
                      className="align-top bg-zinc-50/80 px-3 py-3 text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:bg-zinc-900/40 dark:text-zinc-400"
                    >
                      {macro.label}
                    </td>
                  ) : null}
                  <td className="px-3 py-2 font-medium text-zinc-800 dark:text-zinc-200">
                    {sub.label}
                  </td>
                  {brands.map((b) => {
                    const val = scores[sub.id]?.[b.id];
                    const has = typeof val === "number";
                    const note = cellNotes[sub.id]?.[b.id] ?? "";
                    const bg = has
                      ? getScoreBackgroundColor(val, scale)
                      : "#f4f4f5";
                    const fg = has
                      ? getScoreTextColor(val, scale)
                      : "#71717a";
                    return (
                      <td key={b.id} className="min-w-[7rem] p-1 align-top">
                        <input
                          type="number"
                          min={min}
                          max={max}
                          step={step}
                          value={has ? val : ""}
                          title={
                            has
                              ? formatScoreTooltip(val, scale)
                              : "Sin puntuación"
                          }
                          placeholder="—"
                          onChange={(e) =>
                            onScoreChange(sub.id, b.id, e.target.value)
                          }
                          className="w-full min-w-[4rem] rounded-lg border border-zinc-200/80 px-2 py-2 text-center text-sm font-semibold tabular-nums outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-700"
                          style={{
                            backgroundColor: bg,
                            color: fg,
                          }}
                        />
                        {has ? (
                          <span className="mt-0.5 block text-center text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                            {getQualitativeLabel(val, scale)}
                          </span>
                        ) : null}
                        <label className="mt-1.5 block">
                          <span className="sr-only">
                            Argumentación para {b.name} — {sub.label}
                          </span>
                          <textarea
                            value={note}
                            onChange={(e) =>
                              onCellNoteChange(sub.id, b.id, e.target.value)
                            }
                            rows={2}
                            placeholder="Argumentación…"
                            className="w-full resize-y rounded-lg border border-zinc-200/90 bg-zinc-50/80 px-2 py-1.5 text-[11px] leading-snug text-zinc-700 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-400/50 dark:border-zinc-700 dark:bg-zinc-900/50 dark:text-zinc-200 dark:placeholder:text-zinc-500"
                          />
                        </label>
                      </td>
                    );
                  })}
                  <td className="px-3 py-2 text-center">
                    {rowAvg === null ? (
                      <span className="text-zinc-400">—</span>
                    ) : (
                      <span
                        className="inline-flex min-w-[3rem] flex-col items-center rounded-lg px-2 py-1 text-sm font-bold tabular-nums"
                        style={{
                          backgroundColor: getScoreBackgroundColor(
                            rowAvg,
                            scale,
                          ),
                          color: getScoreTextColor(rowAvg, scale),
                        }}
                        title={formatScoreTooltip(rowAvg, scale)}
                      >
                        {rowAvg.toFixed(1)}
                        <span className="text-[10px] font-medium opacity-90">
                          {getQualitativeLabel(rowAvg, scale)}
                        </span>
                      </span>
                    )}
                  </td>
                </tr>
              );
            }),
          )}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-zinc-300 bg-zinc-100/90 dark:border-zinc-600 dark:bg-zinc-900/80">
            <td
              colSpan={2}
              className="px-3 py-3 text-sm font-bold text-zinc-800 dark:text-zinc-100"
            >
              Promedio total (marca)
            </td>
            {brands.map((b) => {
              const t = totalAverageForBrand(subcategoryIds, b.id, scores);
              return (
                <td key={b.id} className="px-2 py-3 text-center">
                  {t === null ? (
                    <span className="text-zinc-400">—</span>
                  ) : (
                    <span
                      className="inline-flex min-w-[3.5rem] flex-col items-center rounded-lg px-2 py-1 text-sm font-bold tabular-nums"
                      style={{
                        backgroundColor: getScoreBackgroundColor(t, scale),
                        color: getScoreTextColor(t, scale),
                      }}
                      title={formatScoreTooltip(t, scale)}
                    >
                      {t.toFixed(2)}
                      <span className="text-[10px] font-medium opacity-90">
                        {getQualitativeLabel(t, scale)}
                      </span>
                    </span>
                  )}
                </td>
              );
            })}
            <td className="px-3 py-3 text-center text-zinc-400">—</td>
          </tr>
        </tfoot>
      </table>
    </section>
  );
}
