"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { BRAND_CHART_COLORS, normalizeHex } from "@/lib/chartTheme";
import {
  deleteMacroFromCellNotes,
  deleteSubFromCellNotes,
  stripBrandFromCellNotes,
} from "@/lib/cellNotes";
import { importMatrixCsv } from "@/lib/csvImport";
import { parseBenchmarkJson, stringifyBenchmarkState } from "@/lib/jsonBundle";
import {
  getAllSubcategoryIds,
  newRubricId,
  type RubricMacro,
} from "@/lib/rubric";
import {
  createEmptyBenchmarkState,
  loadBenchmarkState,
  saveBenchmarkState,
} from "@/lib/storage";
import type {
  BenchmarkState,
  Brand,
  EvaluationScale,
  Scores,
} from "@/lib/types";
import { clampScore } from "@/lib/scoring";

function newBrand(name: string, colorIndex: number): Brand {
  return {
    id: newRubricId("brand"),
    name: name.trim() || "Sin nombre",
    color: BRAND_CHART_COLORS[colorIndex % BRAND_CHART_COLORS.length],
  };
}

function stripBrandFromScores(scores: Scores, brandId: string): Scores {
  const next: Scores = {};
  for (const [subId, row] of Object.entries(scores)) {
    next[subId] = { ...row };
    delete next[subId][brandId];
  }
  return next;
}

function deleteSubFromScores(scores: Scores, subId: string): Scores {
  const next = { ...scores };
  delete next[subId];
  return next;
}

function deleteMacroFromScores(
  scores: Scores,
  macro: RubricMacro,
): Scores {
  const next = { ...scores };
  for (const s of macro.subcategories) {
    delete next[s.id];
  }
  return next;
}

export function useBenchmarkState() {
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<BenchmarkState>(createEmptyBenchmarkState);

  useEffect(() => {
    setState(loadBenchmarkState());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveBenchmarkState(state);
  }, [state, hydrated]);

  const setMeta = useCallback(
    (patch: Partial<BenchmarkState["meta"]>) => {
      setState((prev) => ({
        ...prev,
        meta: { ...prev.meta, ...patch },
      }));
    },
    [],
  );

  const setScale = useCallback((scale: EvaluationScale) => {
    setState((prev) => {
      const nextScores: Scores = { ...prev.scores };
      for (const [subId, row] of Object.entries(nextScores)) {
        const r = { ...row };
        for (const [bid, v] of Object.entries(r)) {
          if (typeof v === "number")
            r[bid] = clampScore(v, scale);
        }
        nextScores[subId] = r;
      }
      return { ...prev, scale, scores: nextScores };
    });
  }, []);

  const addMacro = useCallback(() => {
    setState((prev) => ({
      ...prev,
      rubric: [
        ...prev.rubric,
        {
          id: newRubricId("macro"),
          label: "Nueva macro",
          subcategories: [],
        },
      ],
    }));
  }, []);

  const removeMacro = useCallback((macroId: string) => {
    setState((prev) => {
      const macro = prev.rubric.find((m) => m.id === macroId);
      let scores = prev.scores;
      let cellNotes = prev.cellNotes;
      if (macro) {
        scores = deleteMacroFromScores(scores, macro);
        cellNotes = deleteMacroFromCellNotes(cellNotes, macro);
      }
      return {
        ...prev,
        rubric: prev.rubric.filter((m) => m.id !== macroId),
        scores,
        cellNotes,
      };
    });
  }, []);

  const updateMacroLabel = useCallback((macroId: string, label: string) => {
    const t = label.trim();
    if (!t) return;
    setState((prev) => ({
      ...prev,
      rubric: prev.rubric.map((m) =>
        m.id === macroId ? { ...m, label: t } : m,
      ),
    }));
  }, []);

  const addSubcategory = useCallback((macroId: string) => {
    setState((prev) => ({
      ...prev,
      rubric: prev.rubric.map((m) =>
        m.id === macroId
          ? {
              ...m,
              subcategories: [
                ...m.subcategories,
                { id: newRubricId("sub"), label: "Nueva subcategoría" },
              ],
            }
          : m,
      ),
    }));
  }, []);

  const removeSubcategory = useCallback(
    (macroId: string, subId: string) => {
      setState((prev) => ({
        ...prev,
        rubric: prev.rubric.map((m) =>
          m.id === macroId
            ? {
                ...m,
                subcategories: m.subcategories.filter((s) => s.id !== subId),
              }
            : m,
        ),
        scores: deleteSubFromScores(prev.scores, subId),
        cellNotes: deleteSubFromCellNotes(prev.cellNotes, subId),
      }));
    },
    [],
  );

  const updateSubLabel = useCallback(
    (macroId: string, subId: string, label: string) => {
      const t = label.trim();
      if (!t) return;
      setState((prev) => ({
        ...prev,
        rubric: prev.rubric.map((m) =>
          m.id === macroId
            ? {
                ...m,
                subcategories: m.subcategories.map((s) =>
                  s.id === subId ? { ...s, label: t } : s,
                ),
              }
            : m,
        ),
      }));
    },
    [],
  );

  const addBrand = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      brands: [...prev.brands, newBrand(trimmed, prev.brands.length)],
    }));
  }, []);

  const removeBrand = useCallback((brandId: string) => {
    setState((prev) => ({
      ...prev,
      brands: prev.brands.filter((b) => b.id !== brandId),
      scores: stripBrandFromScores(prev.scores, brandId),
      cellNotes: stripBrandFromCellNotes(prev.cellNotes, brandId),
    }));
  }, []);

  const renameBrand = useCallback((brandId: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      brands: prev.brands.map((b) =>
        b.id === brandId ? { ...b, name: trimmed } : b,
      ),
    }));
  }, []);

  const setBrandColor = useCallback((brandId: string, hex: string) => {
    const normalized = normalizeHex(hex);
    if (!normalized) return;
    setState((prev) => ({
      ...prev,
      brands: prev.brands.map((b) =>
        b.id === brandId ? { ...b, color: normalized } : b,
      ),
    }));
  }, []);

  const setScore = useCallback(
    (subcategoryId: string, brandId: string, raw: string) => {
      const t = raw.trim();
      setState((prev) => {
        const row = { ...(prev.scores[subcategoryId] ?? {}) };
        if (t === "") {
          delete row[brandId];
        } else {
          const n = Number(t);
          if (!Number.isFinite(n)) return prev;
          row[brandId] = clampScore(n, prev.scale);
        }
        return {
          ...prev,
          scores: { ...prev.scores, [subcategoryId]: row },
        };
      });
    },
    [],
  );

  const setCellNote = useCallback(
    (subcategoryId: string, brandId: string, text: string) => {
      const slice = text.slice(0, 12000);
      setState((prev) => {
        const row = { ...(prev.cellNotes[subcategoryId] ?? {}) };
        if (!slice.trim()) {
          delete row[brandId];
        } else {
          row[brandId] = slice;
        }
        const cellNotes = { ...prev.cellNotes };
        if (Object.keys(row).length === 0) {
          delete cellNotes[subcategoryId];
        } else {
          cellNotes[subcategoryId] = row;
        }
        return { ...prev, cellNotes };
      });
    },
    [],
  );

  const resetAll = useCallback(() => {
    const empty = createEmptyBenchmarkState();
    setState(empty);
    saveBenchmarkState(empty);
  }, []);

  const importFromCsvText = useCallback((text: string): string | undefined => {
    let error: string | undefined;
    setState((prev) => {
      const r = importMatrixCsv(prev, text);
      if (r.error) {
        error = r.error;
        return prev;
      }
      return r.state;
    });
    return error;
  }, []);

  const importFromJsonText = useCallback((text: string): string | undefined => {
    const parsed = parseBenchmarkJson(text);
    if (!parsed) return "No se pudo leer el JSON (formato inválido).";
    setState(parsed);
    saveBenchmarkState(parsed);
    return undefined;
  }, []);

  const exportJsonString = useCallback(() => {
    return stringifyBenchmarkState(state);
  }, [state]);

  const subcategoryIds = useMemo(
    () => getAllSubcategoryIds(state.rubric),
    [state.rubric],
  );

  return {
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
  };
}
