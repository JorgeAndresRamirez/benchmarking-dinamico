import { parseBenchmarkPayload } from "./storage";
import type { BenchmarkState } from "./types";

/** Snapshot JSON completo (recomendado para respaldo y compartir todo el estudio). */
export function stringifyBenchmarkState(state: BenchmarkState): string {
  return JSON.stringify(state, null, 2);
}

export function parseBenchmarkJson(text: string): BenchmarkState | null {
  try {
    const v: unknown = JSON.parse(text);
    return parseBenchmarkPayload(v);
  } catch {
    return null;
  }
}
