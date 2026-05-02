import { getAllSubcategories, getAllSubcategoryIds } from "./rubric";
import { totalAverageForBrand } from "./aggregates";
import type { BenchmarkState } from "./types";

function escapeCsvField(s: string): string {
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

/** Genera CSV con macro, subcategoría, columnas por marca y fila de promedios. */
export function buildBenchmarkCsv(state: BenchmarkState): string {
  const rows = getAllSubcategories(state.rubric);
  const headers = [
    "Macro",
    "Subcategoría",
    ...state.brands.map((b) => b.name),
  ];
  const lines: string[] = [headers.map(escapeCsvField).join(",")];

  for (const row of rows) {
    const vals = state.brands.map((b) => {
      const v = state.scores[row.id]?.[b.id];
      return v === undefined ? "" : String(v);
    });
    lines.push(
      [
        escapeCsvField(row.macroLabel),
        escapeCsvField(row.label),
        ...vals,
      ].join(","),
    );
  }

  const subIds = getAllSubcategoryIds(state.rubric);
  const avgParts = state.brands.map((b) => {
    const m = totalAverageForBrand(subIds, b.id, state.scores);
    return m === null ? "" : m.toFixed(2);
  });
  lines.push(
    [
      escapeCsvField("Promedio total (marca)"),
      escapeCsvField("—"),
      ...avgParts,
    ].join(","),
  );

  return lines.join("\r\n");
}

export function downloadCsv(filename: string, content: string): void {
  const blob = new Blob(["\ufeff" + content], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.style.display = "none";
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  window.setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 600);
}
