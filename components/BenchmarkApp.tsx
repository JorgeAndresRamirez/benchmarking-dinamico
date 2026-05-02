"use client";

import { useRef, useState } from "react";
import { BrandManager } from "@/components/BrandManager";
import { CopyrightFooter } from "@/components/CopyrightFooter";
import { Dashboard } from "@/components/Dashboard";
import { EvaluationTable } from "@/components/EvaluationTable";
import { RubricEditor } from "@/components/RubricEditor";
import { ScaleEditor } from "@/components/ScaleEditor";
import { StudyHeader } from "@/components/StudyHeader";
import { useBenchmarkState } from "@/hooks/useBenchmarkState";
import { buildBenchmarkCsv, downloadCsv } from "@/lib/csv";
import { captureElementAsPngDataUrl } from "@/lib/exportChart";
import {
  downloadProfessionalBenchmarkPdf,
  type BenchmarkPdfSnapshots,
} from "@/lib/pdfReport";

/** Orquesta estado, persistencia, import/export y vistas. */
export function BenchmarkApp() {
  const csvInputRef = useRef<HTMLInputElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);
  const [pdfBusy, setPdfBusy] = useState(false);

  const {
    state,
    hydrated,
    setMeta,
    setScale,
    addMacro,
    removeMacro,
    updateMacroLabel,
    addSubcategory,
    removeSubcategory,
    updateSubLabel,
    addBrand,
    removeBrand,
    renameBrand,
    setBrandColor,
    setScore,
    setCellNote,
    resetAll,
    importFromCsvText,
    importFromJsonText,
    exportJsonString,
    subcategoryIds,
  } = useBenchmarkState();

  if (!hydrated) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-zinc-500">
        Cargando datos guardados…
      </div>
    );
  }

  function handleExportCsv() {
    const csv = buildBenchmarkCsv(state);
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCsv(`benchmark-${stamp}.csv`, csv);
  }

  function handleExportJson() {
    const json = exportJsonString();
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.style.display = "none";
    a.href = url;
    a.download = `benchmark-completo-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    window.setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 600);
  }

  async function handleExportPdf() {
    setPdfBusy(true);
    try {
      if (typeof document !== "undefined" && document.fonts?.ready) {
        try {
          await document.fonts.ready;
        } catch {
          /* continuar */
        }
      }

      const snapshots: BenchmarkPdfSnapshots = {};
      const pairs: Array<
        [keyof BenchmarkPdfSnapshots, string]
      > = [
        ["radar", "report-capture-radar"],
        ["barras", "report-capture-barras"],
        ["heatmap", "report-capture-heatmap"],
      ];

      for (const [key, id] of pairs) {
        const el = document.getElementById(id);
        if (!(el instanceof HTMLElement)) continue;
        el.scrollIntoView({ block: "nearest", behavior: "auto" });
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => resolve()),
        );
        const cap = await captureElementAsPngDataUrl(el, 2);
        if (cap) snapshots[key] = cap;
      }

      downloadProfessionalBenchmarkPdf(state, snapshots);
    } finally {
      setPdfBusy(false);
    }
  }

  function onCsvFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    void file.text().then((text) => {
      const err = importFromCsvText(text);
      if (err) window.alert(err);
      else window.alert("CSV importado: se actualizaron rúbrica, marcas y notas.");
    });
  }

  function onJsonFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    void file.text().then((text) => {
      const err = importFromJsonText(text);
      if (err) window.alert(err);
      else window.alert("Estudio completo restaurado desde JSON.");
    });
  }

  return (
    <div className="mx-auto max-w-7xl flex-1 space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Benchmarking dinámico
        </h1>
        <p className="max-w-2xl text-zinc-600 dark:text-zinc-400">
          Define tu rúbrica, escala y marcas; tabula y visualiza resultados en
          el navegador. Los datos se guardan en este equipo (localStorage).
        </p>

        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 shadow-sm hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            Descargar CSV (matriz)
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 shadow-sm hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            Descargar JSON (estudio completo)
          </button>
          <button
            type="button"
            disabled={pdfBusy}
            onClick={() => void handleExportPdf()}
            className="rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 shadow-sm hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            {pdfBusy ? "Generando PDF…" : "Descargar PDF (informe)"}
          </button>

          <input
            ref={csvInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={onCsvFile}
          />
          <button
            type="button"
            onClick={() => csvInputRef.current?.click()}
            className="rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            Importar CSV (matriz)
          </button>

          <input
            ref={jsonInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={onJsonFile}
          />
          <button
            type="button"
            onClick={() => jsonInputRef.current?.click()}
            className="rounded-xl border border-emerald-700/40 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-900 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-100 dark:hover:bg-emerald-950"
          >
            Importar JSON (copia completa)
          </button>

          <button
            type="button"
            onClick={() => {
              if (
                typeof window !== "undefined" &&
                window.confirm(
                  "¿Reiniciar todo el estudio? Se borrarán marcas, notas, rúbrica personalizada y metadatos.",
                )
              ) {
                resetAll();
              }
            }}
            className="rounded-xl px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
          >
            Reiniciar estudio
          </button>
        </div>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          <strong>CSV:</strong> reemplaza rúbrica reconstruida desde filas, marcas
          y puntuaciones; conserva título/autores y escala actual.{" "}
          <strong>JSON:</strong> restaura el estudio exactamente como se exportó.
        </p>
      </header>

      <StudyHeader meta={state.meta} onChange={setMeta} />

      <RubricEditor
        rubric={state.rubric}
        onAddMacro={addMacro}
        onRemoveMacro={removeMacro}
        onUpdateMacroLabel={updateMacroLabel}
        onAddSubcategory={addSubcategory}
        onRemoveSubcategory={removeSubcategory}
        onUpdateSubLabel={updateSubLabel}
      />

      <ScaleEditor scale={state.scale} onApply={setScale} />

      <BrandManager
        brands={state.brands}
        onAdd={addBrand}
        onRename={renameBrand}
        onColorChange={setBrandColor}
        onRemove={removeBrand}
      />

      <EvaluationTable
        rubric={state.rubric}
        scale={state.scale}
        brands={state.brands}
        scores={state.scores}
        cellNotes={state.cellNotes}
        subcategoryIds={subcategoryIds}
        onScoreChange={setScore}
        onCellNoteChange={setCellNote}
      />

      <Dashboard
        studyTitle={state.meta.studyTitle}
        rubric={state.rubric}
        scale={state.scale}
        brands={state.brands}
        scores={state.scores}
      />

      <CopyrightFooter />
    </div>
  );
}
