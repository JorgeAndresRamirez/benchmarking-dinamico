import { BRAND_CHART_COLORS } from "./chartTheme";
import { newRubricId } from "./rubric";
import type { RubricMacro } from "./rubric";
import { clampScore } from "./scoring";
import type { BenchmarkState, Brand, Scores } from "./types";

/** Parser CSV simple con campos entrecomillados. */
export function splitCsvLines(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = "";
  let i = 0;
  let inQuotes = false;
  while (i < text.length) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          cur += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i++;
        continue;
      }
      cur += c;
      i++;
      continue;
    }
    if (c === '"') {
      inQuotes = true;
      i++;
      continue;
    }
    if (c === ",") {
      row.push(cur);
      cur = "";
      i++;
      continue;
    }
    if (c === "\r") {
      i++;
      continue;
    }
    if (c === "\n") {
      row.push(cur);
      rows.push(row);
      row = [];
      cur = "";
      i++;
      continue;
    }
    cur += c;
    i++;
  }
  row.push(cur);
  rows.push(row);
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

/**
 * Importa la matriz exportada por esta app.
 * Reconstruye rúbrica, marcas y puntuaciones; conserva `meta` y `scale` del estado actual.
 */
export function importMatrixCsv(
  current: BenchmarkState,
  rawText: string,
): { state: BenchmarkState; error?: string } {
  const table = splitCsvLines(rawText.trim());
  if (table.length < 2) {
    return { state: current, error: "El CSV no tiene filas de datos." };
  }

  const header = table[0].map((c) => c.trim());
  const h0 = header[0]?.toLowerCase() ?? "";
  const h1 = header[1]?.toLowerCase() ?? "";
  if (
    !h0.includes("macro") ||
    (!h1.includes("sub") && !h1.includes("categoría"))
  ) {
    return {
      state: current,
      error:
        'Cabecera esperada: "Macro", "Subcategoría", y una columna por marca.',
    };
  }

  const brandNames = header.slice(2).map((s) => s.trim()).filter(Boolean);
  if (brandNames.length === 0) {
    return {
      state: current,
      error: "No hay columnas de marcas después de Macro y Subcategoría.",
    };
  }

  const dataRows = table.slice(1).filter((r) => {
    const first = r[0]?.trim().toLowerCase() ?? "";
    return first !== "promedio total (marca)" && first !== "promedio total";
  });

  type Pair = { macro: string; sub: string };
  const order: Pair[] = [];
  const seen = new Set<string>();

  for (const r of dataRows) {
    const macro = (r[0] ?? "").trim();
    const sub = (r[1] ?? "").trim();
    if (!macro || !sub) continue;
    const key = `${macro}\u0000${sub}`;
    if (!seen.has(key)) {
      seen.add(key);
      order.push({ macro, sub });
    }
  }

  if (order.length === 0) {
    return { state: current, error: "No hay filas Macro / Subcategoría válidas." };
  }

  const macroLabels: string[] = [];
  const macroIds = new Map<string, string>();
  const subsByMacro = new Map<string, RubricMacro["subcategories"]>();

  for (const { macro, sub } of order) {
    if (!macroIds.has(macro)) {
      const id = newRubricId("macro");
      macroIds.set(macro, id);
      macroLabels.push(macro);
      subsByMacro.set(macro, []);
    }
    const list = subsByMacro.get(macro)!;
    if (!list.some((s) => s.label === sub)) {
      list.push({ id: newRubricId("sub"), label: sub });
    }
  }

  const rubric: RubricMacro[] = macroLabels.map((label) => ({
    id: macroIds.get(label)!,
    label,
    subcategories: subsByMacro.get(label) ?? [],
  }));

  const brands: Brand[] = brandNames.map((name, i) => ({
    id: newRubricId("brand"),
    name: name || `Marca ${i + 1}`,
    color: BRAND_CHART_COLORS[i % BRAND_CHART_COLORS.length],
  }));

  const scores: Scores = {};
  const scale = current.scale;
  for (const r of dataRows) {
    const macro = (r[0] ?? "").trim();
    const sub = (r[1] ?? "").trim();
    if (!macro || !sub) continue;
    const subId = rubric
      .find((m) => m.label === macro)
      ?.subcategories.find((s) => s.label === sub)?.id;
    if (!subId) continue;
    scores[subId] = scores[subId] ?? {};
    for (let c = 0; c < brands.length; c++) {
      const cell = (r[2 + c] ?? "").trim();
      if (cell === "") continue;
      const n = Number(cell.replace(",", "."));
      if (!Number.isFinite(n)) continue;
      scores[subId][brands[c].id] = clampScore(n, scale);
    }
  }

  return {
    state: {
      ...current,
      version: 2,
      rubric,
      brands,
      scores,
      cellNotes: {},
    },
  };
}
