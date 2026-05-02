import { BRAND_CHART_COLORS, normalizeHex } from "./chartTheme";
import { defaultEvaluationScale, defaultStudyMeta } from "./defaultScale";
import { DEFAULT_RUBRIC, type RubricMacro } from "./rubric";
import type {
  BenchmarkState,
  Brand,
  CellNotes,
  EvaluationScale,
  Scores,
} from "./types";

export const STORAGE_KEY = "benchmark-rubric-v2";
/** Clave anterior (solo lectura para migrar datos guardados). */
export const STORAGE_KEY_LEGACY = "benchmark-rubric-v1";

function cloneRubricTemplate(): RubricMacro[] {
  return JSON.parse(JSON.stringify(DEFAULT_RUBRIC)) as RubricMacro[];
}

export function createEmptyBenchmarkState(): BenchmarkState {
  return {
    version: 2,
    meta: defaultStudyMeta(),
    rubric: cloneRubricTemplate(),
    scale: defaultEvaluationScale(),
    brands: [],
    scores: {},
    cellNotes: {},
  };
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function parseScores(raw: unknown, scale: EvaluationScale): Scores {
  if (!isRecord(raw)) return {};
  const safeScores: Scores = {};
  const lo = Math.min(scale.min, scale.max);
  const hi = Math.max(scale.min, scale.max);
  for (const [subId, row] of Object.entries(raw)) {
    if (!isRecord(row)) continue;
    safeScores[subId] = {};
    for (const [bid, val] of Object.entries(row)) {
      if (typeof val === "number" && !Number.isNaN(val) && val >= lo && val <= hi) {
        safeScores[subId][bid] = val;
      }
    }
  }
  return safeScores;
}

function parseRubric(raw: unknown): RubricMacro[] | null {
  if (!Array.isArray(raw)) return null;
  const out: RubricMacro[] = [];
  for (const m of raw) {
    if (!isRecord(m)) continue;
    if (typeof m.id !== "string" || typeof m.label !== "string") continue;
    const subsRaw = m.subcategories;
    if (!Array.isArray(subsRaw)) continue;
    const subcategories: RubricMacro["subcategories"] = [];
    for (const s of subsRaw) {
      if (!isRecord(s)) continue;
      if (typeof s.id !== "string" || typeof s.label !== "string") continue;
      subcategories.push({ id: s.id, label: s.label });
    }
    out.push({ id: m.id, label: m.label, subcategories });
  }
  return out.length > 0 ? out : null;
}

function parseScale(raw: unknown): EvaluationScale | null {
  if (!isRecord(raw)) return null;
  const min = Number(raw.min);
  const max = Number(raw.max);
  const step = Number(raw.step);
  const bandsRaw = raw.bands;
  if (!Number.isFinite(min) || !Number.isFinite(max) || !Number.isFinite(step))
    return null;
  if (!Array.isArray(bandsRaw)) return null;
  const bands: EvaluationScale["bands"] = [];
  for (const b of bandsRaw) {
    if (!isRecord(b)) continue;
    if (typeof b.label !== "string") continue;
    const bmin = Number(b.min);
    const bmax = Number(b.max);
    if (!Number.isFinite(bmin) || !Number.isFinite(bmax)) continue;
    bands.push({ label: b.label, min: bmin, max: bmax });
  }
  if (bands.length === 0) return null;
  return { min, max, step, bands };
}

function parseCellNotes(raw: unknown): CellNotes {
  if (!isRecord(raw)) return {};
  const out: CellNotes = {};
  for (const [subId, row] of Object.entries(raw)) {
    if (!isRecord(row)) continue;
    out[subId] = {};
    for (const [bid, text] of Object.entries(row)) {
      if (typeof text === "string" && text.trim()) {
        out[subId][bid] = text.slice(0, 12000);
      }
    }
    if (Object.keys(out[subId]).length === 0) delete out[subId];
  }
  return out;
}

function parseMeta(raw: unknown): BenchmarkState["meta"] | null {
  if (!isRecord(raw)) return null;
  const studyTitle =
    typeof raw.studyTitle === "string" ? raw.studyTitle : "";
  const authors = typeof raw.authors === "string" ? raw.authors : "";
  const description =
    typeof raw.description === "string" ? raw.description : "";
  return { studyTitle, authors, description };
}

/**
 * Valida y normaliza JSON de archivo / portapapeles (exportación completa).
 * También acepta el formato antiguo solo con marcas y puntuaciones.
 */
export function parseBenchmarkPayload(raw: unknown): BenchmarkState | null {
  if (!isRecord(raw)) return null;

  const scaleDefault = defaultEvaluationScale();

  if (Number(raw.version) === 2) {
    const rubric = parseRubric(raw.rubric) ?? cloneRubricTemplate();
    const scale = parseScale(raw.scale) ?? scaleDefault;
    const meta = parseMeta(raw.meta) ?? defaultStudyMeta();
    const brands = raw.brands;
    const scores = raw.scores;
    if (!Array.isArray(brands) || !isRecord(scores)) return null;

    const safeBrands: Brand[] = [];
    brands.forEach((b, i) => {
      if (
        !isRecord(b) ||
        typeof b.id !== "string" ||
        typeof b.name !== "string"
      ) {
        return;
      }
      const rawColor = typeof b.color === "string" ? b.color : "";
      const color =
        normalizeHex(rawColor) ??
        BRAND_CHART_COLORS[i % BRAND_CHART_COLORS.length];
      safeBrands.push({ id: b.id, name: b.name, color });
    });

    const cellNotes =
      raw.cellNotes !== undefined
        ? parseCellNotes(raw.cellNotes)
        : {};

    return {
      version: 2,
      meta,
      rubric,
      scale,
      brands: safeBrands,
      scores: parseScores(scores, scale),
      cellNotes,
    };
  }

  /** Migración v1: sin rubrico ni escala en archivo */
  const brands = raw.brands;
  const scores = raw.scores;
  if (!Array.isArray(brands) || !isRecord(scores)) return null;

  const safeBrands: Brand[] = [];
  brands.forEach((b, i) => {
    if (
      !isRecord(b) ||
      typeof b.id !== "string" ||
      typeof b.name !== "string"
    ) {
      return;
    }
    const rawColor = typeof b.color === "string" ? b.color : "";
    const color =
      normalizeHex(rawColor) ??
      BRAND_CHART_COLORS[i % BRAND_CHART_COLORS.length];
    safeBrands.push({ id: b.id, name: b.name, color });
  });

  const scale = scaleDefault;
  const looseScores: Scores = {};
  for (const [subId, row] of Object.entries(scores)) {
    if (!isRecord(row)) continue;
    looseScores[subId] = {};
    for (const [bid, val] of Object.entries(row)) {
      if (typeof val === "number" && val >= 0 && val <= 10) {
        looseScores[subId][bid] = val;
      }
    }
  }

  return {
    version: 2,
    meta: defaultStudyMeta(),
    rubric: cloneRubricTemplate(),
    scale,
    brands: safeBrands,
    scores: looseScores,
    cellNotes: {},
  };
}

export function loadBenchmarkState(): BenchmarkState {
  if (typeof window === "undefined") return createEmptyBenchmarkState();
  try {
    let raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) raw = localStorage.getItem(STORAGE_KEY_LEGACY);
    if (!raw) return createEmptyBenchmarkState();
    const parsed: unknown = JSON.parse(raw);
    const state = parseBenchmarkPayload(parsed);
    return state ?? createEmptyBenchmarkState();
  } catch {
    return createEmptyBenchmarkState();
  }
}

export function saveBenchmarkState(state: BenchmarkState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // espacio o modo privado
  }
}
