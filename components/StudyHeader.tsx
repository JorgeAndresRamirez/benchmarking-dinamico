"use client";

import type { StudyMeta } from "@/lib/types";

type Props = {
  meta: StudyMeta;
  onChange: (patch: Partial<StudyMeta>) => void;
};

/** Metadatos del estudio (título, equipo, descripción). */
export function StudyHeader({ meta, onChange }: Props) {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        Estudio
      </h2>
      <div className="mt-4 grid gap-4 md:grid-cols-1 lg:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
          Título del estudio
          <input
            type="text"
            value={meta.studyTitle}
            onChange={(e) => onChange({ studyTitle: e.target.value })}
            placeholder="Ej. Benchmark apps de delivery — abril 2026"
            className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200 lg:col-span-2">
          Personas que realizan el estudio (una por línea o separadas por coma)
          <textarea
            value={meta.authors}
            onChange={(e) => onChange({ authors: e.target.value })}
            rows={3}
            placeholder={"Nombre Apellido\nOtro integrante"}
            className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200 lg:col-span-2">
          Descripción / contexto
          <textarea
            value={meta.description}
            onChange={(e) => onChange({ description: e.target.value })}
            rows={4}
            placeholder="Objetivo del benchmarking, alcance, hipótesis…"
            className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </label>
      </div>
    </section>
  );
}
