"use client";

import { defaultEvaluationScale } from "@/lib/defaultScale";
import type { EvaluationScale, QualitativeBandRow } from "@/lib/types";

type Props = {
  scale: EvaluationScale;
  onApply: (scale: EvaluationScale) => void;
};

/** Parametriza rango numérico y franjas cualitativas (colores en tabla y mapa). */
export function ScaleEditor({ scale, onApply }: Props) {
  function update(patch: Partial<EvaluationScale>) {
    onApply({ ...scale, ...patch });
  }

  function updateBand(
    index: number,
    patch: Partial<QualitativeBandRow>,
  ) {
    const bands = [...scale.bands];
    bands[index] = { ...bands[index], ...patch };
    update({ bands });
  }

  function addBand() {
    const last = scale.bands[scale.bands.length - 1];
    const refMax = last?.max ?? scale.max;
    update({
      bands: [
        ...scale.bands,
        {
          label: "Nueva franja",
          min: refMax,
          max: Math.min(scale.max, refMax + 1),
        },
      ],
    });
  }

  function removeBand(index: number) {
    if (scale.bands.length <= 1) return;
    update({
      bands: scale.bands.filter((_, i) => i !== index),
    });
  }

  function resetDefaults() {
    onApply(defaultEvaluationScale());
  }

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Escala de evaluación
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Rango numérico de los inputs y etiquetas por intervalo (semáforo).
          </p>
        </div>
        <button
          type="button"
          onClick={resetDefaults}
          className="text-xs font-semibold text-zinc-600 underline hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          Restaurar escala 0–10 clásica
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-4">
        <label className="flex flex-col gap-1 text-xs font-semibold text-zinc-600 dark:text-zinc-300">
          Mínimo
          <input
            type="number"
            value={scale.min}
            onChange={(e) => update({ min: Number(e.target.value) })}
            className="w-24 rounded-lg border border-zinc-300 px-2 py-1.5 text-sm dark:border-zinc-600 dark:bg-zinc-900"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-zinc-600 dark:text-zinc-300">
          Máximo
          <input
            type="number"
            value={scale.max}
            onChange={(e) => update({ max: Number(e.target.value) })}
            className="w-24 rounded-lg border border-zinc-300 px-2 py-1.5 text-sm dark:border-zinc-600 dark:bg-zinc-900"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-zinc-600 dark:text-zinc-300">
          Paso (inputs)
          <input
            type="number"
            min={0.01}
            step={0.01}
            value={scale.step}
            onChange={(e) => update({ step: Number(e.target.value) })}
            className="w-24 rounded-lg border border-zinc-300 px-2 py-1.5 text-sm dark:border-zinc-600 dark:bg-zinc-900"
          />
        </label>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-zinc-200 dark:border-zinc-700">
              <th className="py-2 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                Etiqueta cualitativa
              </th>
              <th className="py-2 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                Desde (inclusive)
              </th>
              <th className="py-2 text-left text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                Hasta (inclusive)
              </th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody>
            {scale.bands.map((b, i) => (
              <tr key={i} className="border-b border-zinc-100 dark:border-zinc-800">
                <td className="py-2 pr-2">
                  <input
                    type="text"
                    value={b.label}
                    onChange={(e) =>
                      updateBand(i, { label: e.target.value })
                    }
                    className="w-full min-w-[8rem] rounded-lg border border-zinc-300 px-2 py-1.5 dark:border-zinc-600 dark:bg-zinc-900"
                  />
                </td>
                <td className="py-2 pr-2">
                  <input
                    type="number"
                    value={b.min}
                    onChange={(e) =>
                      updateBand(i, { min: Number(e.target.value) })
                    }
                    className="w-24 rounded-lg border border-zinc-300 px-2 py-1.5 dark:border-zinc-600 dark:bg-zinc-900"
                  />
                </td>
                <td className="py-2 pr-2">
                  <input
                    type="number"
                    value={b.max}
                    onChange={(e) =>
                      updateBand(i, { max: Number(e.target.value) })
                    }
                    className="w-24 rounded-lg border border-zinc-300 px-2 py-1.5 dark:border-zinc-600 dark:bg-zinc-900"
                  />
                </td>
                <td className="py-2">
                  <button
                    type="button"
                    onClick={() => removeBand(i)}
                    className="text-xs font-semibold text-red-600 dark:text-red-400"
                  >
                    Quitar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button
          type="button"
          onClick={addBand}
          className="mt-3 text-xs font-semibold text-zinc-700 underline dark:text-zinc-300"
        >
          + Añadir franja
        </button>
      </div>
    </section>
  );
}
