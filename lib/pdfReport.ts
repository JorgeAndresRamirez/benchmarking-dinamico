import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import { totalAverageForBrand } from "./aggregates";
import type { ChartCaptureResult } from "./exportChart";
import { getAllSubcategories, getAllSubcategoryIds } from "./rubric";
import type { BenchmarkState } from "./types";

/** Capturas opcionales generadas en el cliente antes de armar el PDF. */
export type BenchmarkPdfSnapshots = {
  radar?: ChartCaptureResult;
  barras?: ChartCaptureResult;
  heatmap?: ChartCaptureResult;
};

const MARGIN = 16;
const FOOTER_LINES = 3;
const CSS_PX_PER_MM = 96 / 25.4;

function captureToPrintMm(
  cap: ChartCaptureResult,
  maxWidthMm: number,
): { w: number; h: number } {
  const cssW = cap.widthPx / cap.scale;
  const cssH = cap.heightPx / cap.scale;
  let wMm = cssW / CSS_PX_PER_MM;
  let hMm = cssH / CSS_PX_PER_MM;
  if (wMm > maxWidthMm) {
    const r = maxWidthMm / wMm;
    wMm = maxWidthMm;
    hMm *= r;
  }
  return { w: wMm, h: hMm };
}

function pageInnerWidth(doc: jsPDF): number {
  return doc.internal.pageSize.getWidth() - 2 * MARGIN;
}

function ensureVerticalSpace(
  doc: jsPDF,
  y: number,
  neededMm: number,
): number {
  const pageH = doc.internal.pageSize.getHeight();
  const bottomSafe = 22 + FOOTER_LINES * 4;
  if (y + neededMm > pageH - bottomSafe) {
    doc.addPage();
    return MARGIN + 6;
  }
  return y;
}

function drawFooter(doc: jsPDF, pageNumber: number, totalPages: number): void {
  const pageH = doc.internal.pageSize.getHeight();
  const pageW = doc.internal.pageSize.getWidth();
  const y = pageH - 10;
  doc.setFontSize(7.5);
  doc.setTextColor(110, 110, 115);
  doc.setFont("helvetica", "normal");
  doc.text(
    "Benchmarking dinámico — Master en Diseño de Experiencia de Usuario · UNIR",
    MARGIN,
    y,
  );
  doc.text(
    "© 2026 Mariana Escobar Peralta · Jorge Andrés Ramírez Sierra",
    MARGIN,
    y + 3.5,
  );
  doc.text(`Página ${pageNumber} de ${totalPages}`, pageW - MARGIN, y, {
    align: "right",
  });
}

function addFigureBlock(
  doc: jsPDF,
  y: number,
  caption: string,
  cap: ChartCaptureResult,
): number {
  const pageW = doc.internal.pageSize.getWidth();
  const maxW = pageInnerWidth(doc);
  const { w, h } = captureToPrintMm(cap, maxW);
  y = ensureVerticalSpace(doc, y, h + 18);

  doc.setFontSize(8.5);
  doc.setTextColor(55, 55, 60);
  doc.setFont("helvetica", "italic");
  const capLines = doc.splitTextToSize(caption, maxW);
  doc.text(capLines, MARGIN, y);
  y += capLines.length * 4 + 2;

  doc.setDrawColor(230, 230, 232);
  doc.setLineWidth(0.2);
  doc.roundedRect(MARGIN - 0.5, y - 1, maxW + 1, h + 2, 1, 1, "S");

  try {
    doc.addImage(cap.dataUrl, "PNG", MARGIN, y, w, h);
  } catch {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(160, 160, 165);
    doc.text("No se pudo incrustar la imagen.", MARGIN, y + 8);
  }

  return y + h + 10;
}

/**
 * Genera un informe PDF con portada, parámetros, figuras incrustadas,
 * tabla de puntuaciones y anexo de argumentaciones por celda.
 */
export function downloadProfessionalBenchmarkPdf(
  state: BenchmarkState,
  snapshots: BenchmarkPdfSnapshots = {},
): void {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const maxTextW = pageInnerWidth(doc);

  let y = MARGIN + 4;

  doc.setFillColor(250, 250, 252);
  doc.rect(0, 0, pageW, 52, "F");
  doc.setDrawColor(220, 220, 225);
  doc.setLineWidth(0.35);
  doc.line(MARGIN, 48, pageW - MARGIN, 48);

  doc.setTextColor(28, 28, 32);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  const title =
    state.meta.studyTitle.trim() || "Informe de benchmarking comparativo";
  const titleLines = doc.splitTextToSize(title, maxTextW);
  doc.text(titleLines, MARGIN, y + 6);
  y += titleLines.length * 9 + 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  const authors = state.meta.authors.trim();
  if (authors) {
    doc.setTextColor(70, 70, 75);
    doc.text("Autoría", MARGIN, y);
    y += 5;
    doc.setFontSize(10);
    const authLines = doc.splitTextToSize(
      authors.replace(/\n+/g, " · "),
      maxTextW,
    );
    doc.text(authLines, MARGIN, y);
    y += authLines.length * 5 + 4;
  }

  doc.setFontSize(9);
  doc.setTextColor(120, 120, 128);
  doc.text(
    `Generado el ${new Date().toLocaleDateString("es", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })}`,
    MARGIN,
    y,
  );
  y += 14;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(32, 32, 36);
  doc.text("1. Contexto del estudio", MARGIN, y);
  y += 8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(45, 45, 50);
  const desc = state.meta.description.trim();
  if (desc) {
    const descLines = doc.splitTextToSize(desc, maxTextW);
    y = ensureVerticalSpace(doc, y, descLines.length * 5 + 4);
    doc.text(descLines, MARGIN, y);
    y += descLines.length * 5 + 8;
  } else {
    doc.setTextColor(130, 130, 135);
    doc.text(
      "No se ha registrado una descripción del estudio en los metadatos.",
      MARGIN,
      y,
    );
    y += 12;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(32, 32, 36);
  y = ensureVerticalSpace(doc, y, 40);
  doc.text("2. Parámetros de la escala de evaluación", MARGIN, y);
  y += 8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(45, 45, 50);
  doc.text(
    `Rango numérico: ${state.scale.min} – ${state.scale.max} (paso ${state.scale.step}).`,
    MARGIN,
    y,
  );
  y += 6;
  const bandTxt = state.scale.bands
    .map((b) => `${b.label}: ${b.min}–${b.max}`)
    .join(" · ");
  const bandLines = doc.splitTextToSize(
    `Franjas cualitativas: ${bandTxt}`,
    maxTextW,
  );
  doc.text(bandLines, MARGIN, y);
  y += bandLines.length * 5 + 10;

  const hasFigures =
    snapshots.radar || snapshots.barras || snapshots.heatmap;
  if (hasFigures) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(32, 32, 36);
    y = ensureVerticalSpace(doc, y, 14);
    doc.text("3. Síntesis visual", MARGIN, y);
    y += 10;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(85, 85, 90);
    const introFig = doc.splitTextToSize(
      "Las siguientes figuras reproducen los gráficos del panel de resultados en el momento de la exportación.",
      maxTextW,
    );
    doc.text(introFig, MARGIN, y);
    y += introFig.length * 4 + 6;

    let figIdx = 1;
    if (snapshots.radar) {
      y = addFigureBlock(
        doc,
        y,
        `Figura ${figIdx}. Comparación radar por subcategoría (marcas visibles en el panel).`,
        snapshots.radar,
      );
      figIdx += 1;
    }
    if (snapshots.barras) {
      y = addFigureBlock(
        doc,
        y,
        `Figura ${figIdx}. Promedio por macro-categoría (marcas visibles en el panel).`,
        snapshots.barras,
      );
      figIdx += 1;
    }
    if (snapshots.heatmap) {
      y = addFigureBlock(
        doc,
        y,
        `Figura ${figIdx}. Mapa de calor de puntuaciones.`,
        snapshots.heatmap,
      );
    }
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(32, 32, 36);
  y = ensureVerticalSpace(doc, y, 14);
  doc.text(
    hasFigures
      ? "4. Matriz de puntuaciones"
      : "3. Matriz de puntuaciones",
    MARGIN,
    y,
  );
  y += 8;

  const subs = getAllSubcategories(state.rubric);
  const head = ["Macro", "Subcategoría", ...state.brands.map((b) => b.name)];
  const body = subs.map((r) => [
    r.macroLabel,
    r.label,
    ...state.brands.map((b) => {
      const v = state.scores[r.id]?.[b.id];
      return v === undefined ? "—" : String(v);
    }),
  ]);

  const subIds = getAllSubcategoryIds(state.rubric);
  body.push([
    "Promedio total (marca)",
    "—",
    ...state.brands.map((b) => {
      const m = totalAverageForBrand(subIds, b.id, state.scores);
      return m === null ? "—" : m.toFixed(2);
    }),
  ]);

  autoTable(doc, {
    startY: y,
    head: [head],
    body,
    styles: {
      fontSize: 8,
      cellPadding: 2,
      lineColor: [220, 220, 224],
      lineWidth: 0.1,
    },
    headStyles: {
      fillColor: [44, 44, 48],
      fontStyle: "bold",
      textColor: 255,
    },
    alternateRowStyles: { fillColor: [252, 252, 253] },
    margin: { left: MARGIN, right: MARGIN },
    tableLineColor: [220, 220, 224],
    tableLineWidth: 0.15,
  });

  const g = doc as unknown as {
    lastAutoTable?: { finalY: number };
  };
  y = (g.lastAutoTable?.finalY ?? y + 40) + 14;

  const obsRows: string[][] = [];
  for (const sub of subs) {
    for (const b of state.brands) {
      const note = state.cellNotes[sub.id]?.[b.id]?.trim();
      if (!note) continue;
      const score = state.scores[sub.id]?.[b.id];
      obsRows.push([
        sub.macroLabel,
        sub.label,
        b.name,
        score !== undefined ? String(score) : "—",
        note,
      ]);
    }
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(32, 32, 36);
  y = ensureVerticalSpace(doc, y, 18);
  doc.text(
    hasFigures
      ? "5. Argumentaciones y criterios (por celda)"
      : "4. Argumentaciones y criterios (por celda)",
    MARGIN,
    y,
  );
  y += 8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(70, 70, 75);
  if (obsRows.length === 0) {
    const emptyMsg = doc.splitTextToSize(
      "No hay argumentaciones registradas. Puede añadir texto en el campo «Argumentación» bajo cada nota en la matriz de evaluación.",
      maxTextW,
    );
    y = ensureVerticalSpace(doc, y, emptyMsg.length * 4 + 4);
    doc.text(emptyMsg, MARGIN, y);
    y += emptyMsg.length * 4 + 6;
  } else {
    autoTable(doc, {
      startY: y,
      head: [["Macro", "Subcategoría", "Marca", "Nota", "Argumentación"]],
      body: obsRows,
      styles: {
        fontSize: 8,
        cellPadding: 2,
        overflow: "linebreak",
        valign: "top",
      },
      columnStyles: {
        0: { cellWidth: 28 },
        1: { cellWidth: 30 },
        2: { cellWidth: 24 },
        3: { cellWidth: 14, halign: "center" },
        4: { cellWidth: maxTextW - 28 - 30 - 24 - 14 },
      },
      headStyles: {
        fillColor: [44, 44, 48],
        fontStyle: "bold",
        textColor: 255,
      },
      alternateRowStyles: { fillColor: [252, 252, 253] },
      margin: { left: MARGIN, right: MARGIN },
    });
    const g2 = doc as unknown as { lastAutoTable?: { finalY: number } };
    y = (g2.lastAutoTable?.finalY ?? y) + 12;
  }

  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    drawFooter(doc, i, totalPages);
  }

  doc.save(`informe-benchmark-${new Date().toISOString().slice(0, 10)}.pdf`);
}

/** @deprecated Preferir `downloadProfessionalBenchmarkPdf` con capturas de gráficos. */
export function downloadBenchmarkPdf(state: BenchmarkState): void {
  downloadProfessionalBenchmarkPdf(state, {});
}
