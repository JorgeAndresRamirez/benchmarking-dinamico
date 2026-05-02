"use client";

import { useEffect, useState } from "react";
import { normalizeHex } from "@/lib/chartTheme";
import type { Brand } from "@/lib/types";

type Props = {
  brands: Brand[];
  onAdd: (name: string) => void;
  onRename: (id: string, name: string) => void;
  onColorChange: (id: string, hex: string) => void;
  onRemove: (id: string) => void;
};

/** Selector + campo HEX sincronizados con el estado de la marca. */
function BrandColorField({
  brand,
  onColorChange,
}: {
  brand: Brand;
  onColorChange: (id: string, hex: string) => void;
}) {
  const [hexText, setHexText] = useState(brand.color);

  useEffect(() => {
    setHexText(brand.color);
  }, [brand.color]);

  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <input
        type="color"
        aria-label={`Color de gráfico para ${brand.name}`}
        value={brand.color}
        onChange={(e) => onColorChange(brand.id, e.target.value)}
        className="h-9 w-10 cursor-pointer rounded-lg border border-zinc-300 bg-white p-0.5 dark:border-zinc-600"
      />
      <input
        type="text"
        inputMode="text"
        autoComplete="off"
        spellCheck={false}
        aria-label={`Código HEX para ${brand.name}`}
        placeholder="#000000"
        value={hexText}
        onChange={(e) => {
          const v = e.target.value;
          setHexText(v);
          const n = normalizeHex(v);
          if (n) onColorChange(brand.id, n);
        }}
        className="w-[5.75rem] rounded-lg border border-zinc-300 bg-white px-2 py-1.5 font-mono text-xs text-zinc-900 outline-none focus:ring-2 focus:ring-zinc-400 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
      />
    </div>
  );
}

/** Alta, renombrado, color de gráficos y baja de marcas. */
export function BrandManager({
  brands,
  onAdd,
  onRename,
  onColorChange,
  onRemove,
}: Props) {
  const [draft, setDraft] = useState("");

  function submitAdd(e: React.FormEvent) {
    e.preventDefault();
    onAdd(draft);
    setDraft("");
  }

  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        Marcas a comparar
      </h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
        Añade marcas o servicios; cada una será una columna. El color HEX se
        usa en radar y barras para distinguir series.
      </p>

      <form
        onSubmit={submitAdd}
        className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
      >
        <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
          Nueva marca
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ej. Amazon, Mercado Libre…"
            className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 outline-none ring-zinc-400 placeholder:text-zinc-400 focus:ring-2 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </label>
        <button
          type="submit"
          className="rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
        >
          Agregar marca
        </button>
      </form>

      {brands.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500 dark:text-zinc-400">
          Aún no hay marcas. Agrega al menos una para comenzar a puntuar.
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-2">
          {brands.map((b) => (
            <li
              key={b.id}
              className="flex flex-col gap-2 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-3 sm:flex-row sm:items-center dark:border-zinc-700 dark:bg-zinc-900"
            >
              <input
                type="text"
                aria-label={`Nombre de ${b.name}`}
                value={b.name}
                onChange={(e) => onRename(b.id, e.target.value)}
                className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 py-1 text-sm font-medium text-zinc-900 outline-none focus:border-zinc-300 dark:text-zinc-100 dark:focus:border-zinc-600"
              />
              <BrandColorField brand={b} onColorChange={onColorChange} />
              <button
                type="button"
                onClick={() => onRemove(b.id)}
                className="shrink-0 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 sm:py-1 dark:text-red-400 dark:hover:bg-red-950/50"
              >
                Eliminar
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
