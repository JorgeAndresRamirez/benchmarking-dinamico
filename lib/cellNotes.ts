import type { RubricMacro } from "./rubric";
import type { CellNotes } from "./types";

export function emptyCellNotes(): CellNotes {
  return {};
}

export function stripBrandFromCellNotes(
  notes: CellNotes,
  brandId: string,
): CellNotes {
  const next: CellNotes = {};
  for (const [subId, row] of Object.entries(notes)) {
    const r = { ...row };
    delete r[brandId];
    if (Object.keys(r).length > 0) next[subId] = r;
  }
  return next;
}

export function deleteSubFromCellNotes(
  notes: CellNotes,
  subId: string,
): CellNotes {
  const next = { ...notes };
  delete next[subId];
  return next;
}

export function deleteMacroFromCellNotes(
  notes: CellNotes,
  macro: RubricMacro,
): CellNotes {
  let next = { ...notes };
  for (const s of macro.subcategories) {
    delete next[s.id];
  }
  return next;
}
