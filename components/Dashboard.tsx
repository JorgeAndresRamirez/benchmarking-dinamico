"use client";

import { useEffect, useMemo, useState } from "react";
import { ChartPanel } from "@/components/ChartPanel";
import { MacroBarChart } from "@/components/charts/MacroBarChart";
import { RadarComparison } from "@/components/charts/RadarComparison";
import { HeatmapGrid } from "@/components/HeatmapGrid";
import { buildChartExportBasename } from "@/lib/exportFilename";
import type { RubricMacro } from "@/lib/rubric";
import type { Brand, EvaluationScale, Scores } from "@/lib/types";

type Props = {
  studyTitle: string;
  rubric: RubricMacro[];
  scale: EvaluationScale;
  brands: Brand[];
  scores: Scores;
};

/** Panel de visualización: radar, barras por macro y mapa de calor. */
export function Dashboard({
  studyTitle,
  rubric,
  scale,
  brands,
  scores,
}: Props) {
  const noBrands = brands.length === 0;

  const [visibleById, setVisibleById] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setVisibleById((prev) => {
      const next: Record<string, boolean> = {};
      for (const b of brands) {
        next[b.id] = prev[b.id] ?? true;
      }
      return next;
    });
  }, [brands]);

  const visibleBrands = useMemo(
    () => brands.filter((b) => visibleById[b.id] !== false),
    [brands, visibleById],
  );

  const chartExportOk = visibleBrands.length > 0;

  const exportRadarBase = useMemo(
    () =>
      buildChartExportBasename({
        chart: "radar",
        studyTitle,
        brands: visibleBrands,
      }),
    [studyTitle, visibleBrands],
  );

  const exportBarrasBase = useMemo(
    () =>
      buildChartExportBasename({
        chart: "barras",
        studyTitle,
        brands: visibleBrands,
      }),
    [studyTitle, visibleBrands],
  );

  const exportHeatmapBase = useMemo(
    () =>
      buildChartExportBasename({
        chart: "heatmap",
        studyTitle,
        brands,
      }),
    [studyTitle, brands],
  );

  function toggleBrandOnCharts(brandId: string) {
    setVisibleById((v) => {
      const cur = v[brandId] !== false;
      return { ...v, [brandId]: !cur };
    });
  }

  function showAllChartBrands() {
    setVisibleById((v) => {
      const next = { ...v };
      for (const b of brands) next[b.id] = true;
      return next;
    });
  }

  function hideAllChartBrands() {
    setVisibleById((v) => {
      const next = { ...v };
      for (const b of brands) next[b.id] = false;
      return next;
    });
  }

  return (
    <section className="space-y-8">
      <div className="border-b border-zinc-200 pb-2 dark:border-zinc-800">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          Resultados en tiempo real
        </h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Los gráficos reflejan al instante los valores de la tabla. El eje Y
          respeta el rango ({scale.min}–{scale.max}) definido en la escala.
          Descarga SVG o PNG desde cada tarjeta.
        </p>
      </div>

      {!noBrands ? (
        <div className="rounded-2xl border border-zinc-200 bg-zinc-50/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">
              Marcas visibles en radar y barras
            </p>
            <div className="flex flex-wrap gap-2 text-xs">
              <button
                type="button"
                onClick={showAllChartBrands}
                className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1 font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Mostrar todas
              </button>
              <button
                type="button"
                onClick={hideAllChartBrands}
                className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1 font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Ocultar todas
              </button>
            </div>
          </div>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            El mapa de calor sigue mostrando todas las marcas; solo filtra estos
            dos gráficos.
          </p>
          <ul className="mt-3 flex flex-wrap gap-3">
            {brands.map((b) => {
              const on = visibleById[b.id] !== false;
              return (
                <li key={b.id}>
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm shadow-sm dark:border-zinc-700 dark:bg-zinc-950">
                    <input
                      type="checkbox"
                      className="size-4 rounded border-zinc-400 text-zinc-900 focus:ring-zinc-500"
                      checked={on}
                      onChange={() => toggleBrandOnCharts(b.id)}
                    />
                    <span
                      className="size-2.5 shrink-0 rounded-full ring-1 ring-zinc-300 dark:ring-zinc-600"
                      style={{ backgroundColor: b.color }}
                      aria-hidden
                    />
                    <span className="font-medium text-zinc-800 dark:text-zinc-100">
                      {b.name}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-2">
        <ChartPanel
          title="Radar por subcategoría"
          exportBaseName={exportRadarBase}
          exportMode="recharts"
          exportDisabled={noBrands || !chartExportOk}
          captureWrapId="report-capture-radar"
        >
          <RadarComparison
            rubric={rubric}
            scale={scale}
            brands={visibleBrands}
            scores={scores}
            studyHasBrands={!noBrands}
          />
        </ChartPanel>
        <ChartPanel
          title="Promedio por macro-categoría"
          exportBaseName={exportBarrasBase}
          exportMode="recharts"
          exportDisabled={noBrands || !chartExportOk}
          captureWrapId="report-capture-barras"
        >
          <MacroBarChart
            rubric={rubric}
            scale={scale}
            brands={visibleBrands}
            scores={scores}
            studyHasBrands={!noBrands}
          />
        </ChartPanel>
      </div>

      <ChartPanel
        title="Mapa de calor"
        exportBaseName={exportHeatmapBase}
        exportMode="html"
        exportDisabled={noBrands}
        captureWrapId="report-capture-heatmap"
      >
        <HeatmapGrid
          rubric={rubric}
          scale={scale}
          brands={brands}
          scores={scores}
        />
      </ChartPanel>
    </section>
  );
}
