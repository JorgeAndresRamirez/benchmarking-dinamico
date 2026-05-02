"use client";

import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { getAllSubcategories } from "@/lib/rubric";
import { buildRadarData } from "@/lib/aggregates";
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

/** Comparación multimarca por subcategoría (eje angular = ítems de la rúbrica). */
export function RadarComparison({
  rubric,
  scale,
  brands,
  scores,
  studyHasBrands,
}: Props) {
  const subs = getAllSubcategories(rubric);
  if (subs.length === 0) {
    return (
      <p className="flex h-[300px] items-center justify-center px-4 text-center text-sm text-zinc-500">
        Añade al menos una subcategoría en la rúbrica para graficar el radar.
      </p>
    );
  }

  const brandIds = brands.map((b) => b.id);
  const data = buildRadarData(
    subs.map((s) => ({ id: s.id, label: s.label })),
    brandIds,
    scores,
  );

  const domainMax = Math.max(scale.min, scale.max);
  const domainMin = Math.min(scale.min, scale.max);

  if (!studyHasBrands) {
    return (
      <p className="flex h-[300px] items-center justify-center px-4 text-center text-sm text-zinc-500">
        Agrega marcas para ver el radar.
      </p>
    );
  }

  if (brands.length === 0) {
    return (
      <p className="flex h-[300px] items-center justify-center px-4 text-center text-sm text-zinc-500">
        Activa al menos una marca abajo para comparar en el radar.
      </p>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={360}>
      <RadarChart cx="50%" cy="50%" outerRadius="78%" data={data}>
        <PolarGrid stroke="#d4d4d8" />
        <PolarAngleAxis
          dataKey="subject"
          tick={{ fill: "#52525b", fontSize: 10 }}
        />
        <PolarRadiusAxis
          angle={30}
          domain={[domainMin, domainMax]}
          tickCount={6}
          tick={{ fill: "#a1a1aa", fontSize: 10 }}
        />
        {brands.map((b, i) => {
          const c = resolveBrandColor(b, i);
          return (
            <Radar
              key={b.id}
              name={b.name}
              dataKey={b.id}
              stroke={c}
              fill={c}
              fillOpacity={0.2}
              strokeWidth={2}
              connectNulls
            />
          );
        })}
        <Tooltip
          formatter={(value) => {
            if (value === undefined || value === null) return "Sin dato";
            const n = typeof value === "number" ? value : Number(value);
            if (Number.isNaN(n)) return "Sin dato";
            return formatScoreTooltip(n, scale);
          }}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
      </RadarChart>
    </ResponsiveContainer>
  );
}
