import type { RubricMacro } from "./rubric";

/** Identidad de una marca evaluada (nombre editable; id estable para puntuaciones). */
export type Brand = {
  id: string;
  name: string;
  /** Color en gráficos (#rrggbb), editable por el usuario. */
  color: string;
};

/** subcategoryId -> brandId -> puntuación o vacío */
export type Scores = Record<string, Record<string, number | undefined>>;

/** Argumentación opcional por celda (subcategoría × marca). */
export type CellNotes = Record<string, Record<string, string>>;

/** Rango cualitativo dentro de la escala numérica configurada. */
export type QualitativeBandRow = {
  label: string;
  min: number;
  max: number;
};

/** Escala de evaluación parametrizable (mínimo, máximo, paso y franjas cualitativas). */
export type EvaluationScale = {
  min: number;
  max: number;
  step: number;
  bands: QualitativeBandRow[];
};

/** Metadatos del estudio (equipo, descripción). */
export type StudyMeta = {
  studyTitle: string;
  authors: string;
  description: string;
};

export type BenchmarkState = {
  version: 2;
  meta: StudyMeta;
  rubric: RubricMacro[];
  scale: EvaluationScale;
  brands: Brand[];
  scores: Scores;
  cellNotes: CellNotes;
};
