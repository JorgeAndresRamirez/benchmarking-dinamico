"use client";

import type { RubricMacro } from "@/lib/rubric";

type Props = {
  rubric: RubricMacro[];
  onAddMacro: () => void;
  onRemoveMacro: (macroId: string) => void;
  onUpdateMacroLabel: (macroId: string, label: string) => void;
  onAddSubcategory: (macroId: string) => void;
  onRemoveSubcategory: (macroId: string, subId: string) => void;
  onUpdateSubLabel: (macroId: string, subId: string, label: string) => void;
};

/** Editor de macros y subcategorías (estructura de la matriz). */
export function RubricEditor({
  rubric,
  onAddMacro,
  onRemoveMacro,
  onUpdateMacroLabel,
  onAddSubcategory,
  onRemoveSubcategory,
  onUpdateSubLabel,
}: Props) {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            Estructura de la rúbrica
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Define macro-categorías y sus subcategorías; la tabla y los gráficos
            se adaptan al instante.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddMacro}
          className="shrink-0 rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
        >
          Añadir macro
        </button>
      </div>

      <ul className="mt-5 space-y-4">
        {rubric.map((macro) => (
          <li
            key={macro.id}
            className="rounded-xl border border-zinc-200 bg-zinc-50/80 p-4 dark:border-zinc-700 dark:bg-zinc-900/50"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label className="flex min-w-0 flex-1 flex-col gap-1 text-xs font-semibold uppercase text-zinc-500 dark:text-zinc-400">
                Macro
                <input
                  type="text"
                  value={macro.label}
                  onChange={(e) =>
                    onUpdateMacroLabel(macro.id, e.target.value)
                  }
                  className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-semibold text-zinc-900 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100"
                />
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onAddSubcategory(macro.id)}
                  className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                >
                  + Subcategoría
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveMacro(macro.id)}
                  className="rounded-lg px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                >
                  Eliminar macro
                </button>
              </div>
            </div>

            {macro.subcategories.length === 0 ? (
              <p className="mt-3 text-xs text-zinc-500">
                Sin subcategorías. Usa “+ Subcategoría” para añadir ítems a
                evaluar.
              </p>
            ) : (
              <ul className="mt-3 space-y-2 border-t border-zinc-200 pt-3 dark:border-zinc-700">
                {macro.subcategories.map((sub) => (
                  <li
                    key={sub.id}
                    className="flex flex-col gap-2 sm:flex-row sm:items-center"
                  >
                    <input
                      type="text"
                      value={sub.label}
                      onChange={(e) =>
                        onUpdateSubLabel(macro.id, sub.id, e.target.value)
                      }
                      className="min-w-0 flex-1 rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onRemoveSubcategory(macro.id, sub.id)
                      }
                      className="shrink-0 text-xs font-semibold text-red-600 hover:underline dark:text-red-400"
                    >
                      Quitar
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
