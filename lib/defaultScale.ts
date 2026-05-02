import type { EvaluationScale } from "./types";

/** Escala por defecto (0–10, cinco niveles cualitativos). */
export function defaultEvaluationScale(): EvaluationScale {
  return {
    min: 0,
    max: 10,
    step: 1,
    bands: [
      { label: "Deficiente", min: 0, max: 2 },
      { label: "Bajo", min: 3, max: 4 },
      { label: "Aceptable", min: 5, max: 6 },
      { label: "Bueno", min: 7, max: 8 },
      { label: "Excelente", min: 9, max: 10 },
    ],
  };
}

export function defaultStudyMeta() {
  return {
    studyTitle: "",
    authors: "",
    description: "",
  };
}
