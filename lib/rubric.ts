/** Subcategoría dentro de una macro. */
export type RubricSubcategory = { id: string; label: string };

/** Macro-categoría con sus subcategorías. */
export type RubricMacro = {
  id: string;
  label: string;
  subcategories: RubricSubcategory[];
};

/**
 * Rúbrica inicial sugerida (plantilla). El usuario puede editarla en la app.
 */
export const DEFAULT_RUBRIC: RubricMacro[] = [
  {
    id: "ux-experience",
    label: "Experiencia de Usuario",
    subcategories: [
      { id: "usability", label: "Usabilidad" },
      { id: "ux", label: "UX" },
      { id: "navigation", label: "Navegación" },
      {
        id: "information-architecture",
        label: "Arquitectura de la información",
      },
    ],
  },
  {
    id: "accessibility",
    label: "Accesibilidad",
    subcategories: [{ id: "accessibility", label: "Accesibilidad" }],
  },
  {
    id: "tech-performance",
    label: "Tecnología y Rendimiento",
    subcategories: [
      { id: "performance", label: "Rendimiento" },
      { id: "os-compatibility", label: "Compatibilidad (S.O.)" },
    ],
  },
  {
    id: "engagement",
    label: "Engagement",
    subcategories: [{ id: "loyalty", label: "Fidelización" }],
  },
];

/** Lista plana de subcategorías en orden de visualización. */
export function getAllSubcategories(
  rubric: RubricMacro[],
): Array<
  RubricSubcategory & { macroId: string; macroLabel: string }
> {
  const out: Array<
    RubricSubcategory & { macroId: string; macroLabel: string }
  > = [];
  for (const macro of rubric) {
    for (const sub of macro.subcategories) {
      out.push({
        ...sub,
        macroId: macro.id,
        macroLabel: macro.label,
      });
    }
  }
  return out;
}

export function getAllSubcategoryIds(rubric: RubricMacro[]): string[] {
  return getAllSubcategories(rubric).map((s) => s.id);
}

export function newRubricId(prefix: string): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
