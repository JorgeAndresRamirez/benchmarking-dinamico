/** Segmento seguro para nombres de archivo (sin espacios ni acentos problemáticos). */
export function slugifySegment(input: string, maxLen = 48): string {
  const s = input
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return (s || "x").slice(0, maxLen);
}

const CHART_PREFIX = {
  radar: "radar-benchmark",
  barras: "barras-macro-benchmark",
  heatmap: "heatmap-benchmark",
} as const;

export type ChartExportKind = keyof typeof CHART_PREFIX;

/**
 * Nombre descriptivo: tipo de gráfico, opcional título del estudio, marcas
 * implicadas y fecha-hora (reduce colisiones con el sufijo (1) del SO).
 */
export function buildChartExportBasename(params: {
  chart: ChartExportKind;
  studyTitle: string;
  brands: { name: string }[];
}): string {
  const prefix = CHART_PREFIX[params.chart];
  const studyRaw = params.studyTitle.trim();
  const studyPart = studyRaw
    ? `${slugifySegment(studyRaw, 36)}-`
    : "";

  const names = params.brands
    .map((b) => slugifySegment(b.name.trim(), 28))
    .filter((s) => s.length > 0);

  let brandPart: string;
  if (names.length === 0) {
    brandPart = "sin-marcas";
  } else if (names.length === 1) {
    brandPart = names[0];
  } else if (names.length === 2) {
    brandPart = `${names[0]}-${names[1]}`;
  } else {
    brandPart = `${names.length}-marcas-${names[0]}-${names[1]}`;
  }

  const now = new Date();
  const date = now.toISOString().slice(0, 10);
  const time = now.toTimeString().slice(0, 8).replace(/:/g, "");

  return `${prefix}-${studyPart}${brandPart}-${date}-${time}`;
}
