"use client";

import { useRef, useState, type ReactNode } from "react";
import {
  downloadChartPng,
  downloadChartSvg,
  downloadHtmlElementPng,
} from "@/lib/exportChart";

type ExportMode = "recharts" | "html";

type Props = {
  title: string;
  exportBaseName: string;
  exportMode: ExportMode;
  /** Sin datos: desactiva exportación (evita archivos vacíos). */
  exportDisabled?: boolean;
  /** id del contenedor del gráfico (captura para informe PDF). */
  captureWrapId?: string;
  children: ReactNode;
};

/**
 * Encabezado de gráfico con acciones de descarga.
 * Recharts: SVG + PNG desde el SVG del DOM. HTML (heatmap): solo PNG.
 */
export function ChartPanel({
  title,
  exportBaseName,
  exportMode,
  exportDisabled = false,
  captureWrapId,
  children,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);

  function handleSvg() {
    if (exportDisabled || !wrapRef.current || exportMode !== "recharts") return;
    const r = downloadChartSvg(wrapRef.current, exportBaseName);
    if (!r.ok) window.alert(r.reason);
  }

  async function handlePng() {
    if (exportDisabled || !wrapRef.current) return;
    if (exportMode === "recharts") {
      const r = await downloadChartPng(wrapRef.current, exportBaseName);
      if (!r.ok) window.alert(r.reason);
      return;
    }
    setBusy(true);
    try {
      const r = await downloadHtmlElementPng(wrapRef.current, exportBaseName);
      if (!r.ok) window.alert(r.reason);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">
          {title}
        </h3>
        <div className="flex flex-wrap gap-2">
          {exportMode === "recharts" ? (
            <button
              type="button"
              disabled={exportDisabled}
              onClick={handleSvg}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 shadow-sm hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              Descargar SVG
            </button>
          ) : null}
          <button
            type="button"
            disabled={exportDisabled || busy}
            onClick={() => void handlePng()}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 shadow-sm hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            {busy ? "Generando PNG…" : "Descargar PNG"}
          </button>
        </div>
      </div>
      <div
        ref={wrapRef}
        id={captureWrapId}
        className="min-h-[120px]"
      >
        {children}
      </div>
      {exportMode === "html" ? (
        <p className="mt-2 text-[10px] text-zinc-500 dark:text-zinc-400">
          El mapa de calor se exporta como PNG (captura del bloque).
        </p>
      ) : null}
    </article>
  );
}
