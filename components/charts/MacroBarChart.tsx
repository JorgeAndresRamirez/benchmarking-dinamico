"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { buildMacroBarData } from "@/lib/aggregates";
import { resolveBrandColor } from "@/lib/chartTheme";
import { formatScoreTooltip } from "@/lib/scoring";
import type { Brand, EvaluationScale, Scores } from "@/lib/types";
import type { RubricMacro } from "@/lib/rubric";

type Props = {
  rubric: RubricMacro[];
  scale: EvaluationScale;
  brands: Brand[];
  scores: Scores;
  studyHasBrands: boolean;
};

/** Promedio por macro-categoría y por marca (barras agrupadas). */
export function MacroBarChart({
  rubric,
  scale,
  brands,
  scores,
  studyHasBrands,
}: Props) {
  const brandIds = brands.map((b) => b.id);
  const data = buildMacroBarData(rubric, brandIds, scores);

  if (rubric.length === 0) {
    return (
      <p className="flex h-[300px] items-center justify-center px-4 text-center text-sm text-zinc-500">
        Añade al menos una macro en la rúbrica para ver promedios por macro.
      </p>
    );
  }

  const yMax = Math.max(scale.min, scale.max);
  const yMin = Math.min(scale.min, scale.max);

  if (!studyHasBrands) {
    return (
      <p className="flex h-[300px] items-center justify-center px-4 text-center text-sm text-zinc-500">
        Agrega marcas para ver el gráfico de barras.
      </p>
    );
  }

  if (brands.length === 0) {
    return (
      <p className="flex h-[300px] items-center justify-center px-4 text-center text-sm text-zinc-500">
        Activa al menos una marca abajo para ver promedios por macro.
      </p>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart
        data={data}
        margin={{ top: 8, right: 8, left: 0, bottom: 48 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
        <XAxis
          dataKey="macroLabel"
          tick={{ fontSize: 10, fill: "#52525b" }}
          interval={0}
          angle={-20}
          textAnchor="end"
          height={56}
        />
        <YAxis
          domain={[yMin, yMax]}
          tick={{ fontSize: 11, fill: "#71717a" }}
        />
        <Tooltip
          formatter={(value) => {
            if (value === undefined || value === null) return "Sin dato";
            const n = typeof value === "number" ? value : Number(value);
            if (Number.isNaN(n)) return "Sin dato";
            return formatScoreTooltip(n, scale);
          }}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        {brands.map((b, i) => (
          <Bar
            key={b.id}
            dataKey={b.id}
            name={b.name}
            fill={resolveBrandColor(b, i)}
            radius={[4, 4, 0, 0]}
            maxBarSize={28}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
