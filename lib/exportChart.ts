/**
 * Exportación de gráficos Recharts (SVG en DOM) o bloques HTML (mapa de calor).
 * PNG de gráficos vectoriales: captura del bloque con html2canvas para igualar
 * tipografía (Poppins) y colores a lo que ves en pantalla.
 */

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.style.display = "none";
  a.href = url;
  a.download = filename;
  a.setAttribute("download", filename);
  document.body.appendChild(a);
  a.click();
  window.setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 800);
}

function triggerDownloadDataUrl(dataUrl: string, filename: string): void {
  const a = document.createElement("a");
  a.style.display = "none";
  a.href = dataUrl;
  a.download = filename;
  a.setAttribute("download", filename);
  document.body.appendChild(a);
  a.click();
  window.setTimeout(() => document.body.removeChild(a), 800);
}

function getSvgExportSize(svg: SVGSVGElement): { w: number; h: number } {
  const rect = svg.getBoundingClientRect();
  let w = Math.max(1, Math.ceil(rect.width));
  let h = Math.max(1, Math.ceil(rect.height));
  if (w < 16 || h < 16) {
    const vb = svg.getAttribute("viewBox");
    if (vb) {
      const p = vb.trim().split(/[\s,]+/).map(Number);
      if (p.length === 4 && p[2] > 0 && p[3] > 0) {
        w = Math.ceil(p[2]);
        h = Math.ceil(p[3]);
      }
    }
  }
  if (w < 16 || h < 16) {
    w = 800;
    h = 400;
  }
  return { w, h };
}

/** Inserta estilos para que el SVG suelto use Poppins como en la app. */
function injectSvgExportStyles(clone: SVGSVGElement): void {
  const ns = "http://www.w3.org/2000/svg";
  let defs = clone.querySelector("defs");
  if (!defs) {
    defs = document.createElementNS(ns, "defs");
    clone.insertBefore(defs, clone.firstChild);
  }
  const style = document.createElementNS(ns, "style");
  style.setAttribute("type", "text/css");
  style.textContent = `
    @import url("https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap");
    svg {
      font-family: Poppins, ui-sans-serif, system-ui, sans-serif !important;
      -webkit-font-smoothing: antialiased;
    }
    text, tspan {
      font-family: inherit !important;
    }
  `;
  defs.appendChild(style);
}

function getChartSvg(container: HTMLElement): SVGSVGElement | null {
  const svgs = container.querySelectorAll("svg");
  let best: SVGSVGElement | null = null;
  let bestArea = 0;
  svgs.forEach((node) => {
    const svg = node as SVGSVGElement;
    const r = svg.getBoundingClientRect();
    const area = r.width * r.height;
    if (area >= bestArea) {
      bestArea = area;
      best = svg;
    }
  });
  return best;
}

export type ExportResult = { ok: true } | { ok: false; reason: string };

/** Tamaño útil del nodo para rasterizar (tablas con overflow, etc.). */
function captureBoxSize(element: HTMLElement): { width: number; height: number } {
  const width = Math.ceil(
    Math.max(element.scrollWidth, element.offsetWidth, element.clientWidth, 1),
  );
  const height = Math.ceil(
    Math.max(
      element.scrollHeight,
      element.offsetHeight,
      element.clientHeight,
      1,
    ),
  );
  return { width, height };
}

/** Fuerza apariencia clara en el clon (html2canvas + temas del sistema). */
function normalizeCloneDocForCapture(
  clonedDoc: Document,
  root: HTMLElement,
): void {
  clonedDoc.documentElement.style.colorScheme = "light";
  clonedDoc.documentElement.classList.remove("dark");
  clonedDoc.body.style.backgroundColor = "#ffffff";
  root.style.backgroundColor = "#ffffff";
  root.style.colorScheme = "light";
}

async function captureHtmlBlockWithHtmlToImage(
  element: HTMLElement,
  pixelRatio: number,
): Promise<HTMLCanvasElement | null> {
  try {
    const { toCanvas } = await import("html-to-image");
    const { width, height } = captureBoxSize(element);
    return await toCanvas(element, {
      backgroundColor: "#ffffff",
      pixelRatio,
      cacheBust: true,
      width,
      height,
      style: {
        fontFamily: "Poppins, ui-sans-serif, system-ui, sans-serif",
      },
    });
  } catch {
    return null;
  }
}

async function captureHtmlBlockWithHtml2Canvas(
  element: HTMLElement,
  scale: number,
  foreignObjectRendering: boolean,
): Promise<HTMLCanvasElement | null> {
  try {
    const html2canvas = (await import("html2canvas")).default;
    const { width, height } = captureBoxSize(element);
    return await html2canvas(element, {
      backgroundColor: "#ffffff",
      scale,
      logging: false,
      useCORS: true,
      allowTaint: true,
      foreignObjectRendering,
      windowWidth: width,
      windowHeight: height,
      scrollX: 0,
      scrollY: 0,
      onclone: (clonedDoc, el) => {
        const root = el as HTMLElement;
        normalizeCloneDocForCapture(clonedDoc, root);
        root.style.fontFamily =
          "Poppins, ui-sans-serif, system-ui, sans-serif";
        clonedDoc.documentElement.style.fontFamily =
          "Poppins, ui-sans-serif, system-ui, sans-serif";
      },
    });
  } catch {
    return null;
  }
}

/** Descarga el SVG del gráfico (vectorial); incluye referencia a Poppins para tipografía fiel al abrir el archivo). */
export function downloadChartSvg(
  container: HTMLElement,
  baseName: string,
): ExportResult {
  const svg = getChartSvg(container);
  if (!svg) return { ok: false, reason: "No se encontró el gráfico SVG." };

  const { w, h } = getSvgExportSize(svg);
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("width", String(w));
  clone.setAttribute("height", String(h));
  if (!clone.getAttribute("xmlns")) {
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  }
  injectSvgExportStyles(clone);

  const xml = new XMLSerializer().serializeToString(clone);
  const blob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
  triggerDownload(blob, `${baseName}.svg`);
  return { ok: true };
}

/** Rasteriza el área del gráfico con html2canvas (misma apariencia que en pantalla). */
export async function downloadChartPng(
  container: HTMLElement,
  baseName: string,
  scale = 2,
): Promise<ExportResult> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      /* continuar */
    }
  }

  try {
    const html2canvas = (await import("html2canvas")).default;
    const canvas = await html2canvas(container, {
      backgroundColor: "#ffffff",
      scale,
      logging: false,
      useCORS: true,
      allowTaint: true,
      foreignObjectRendering: false,
      onclone: (clonedDoc, element) => {
        const el = element as HTMLElement;
        el.style.fontFamily =
          'Poppins, ui-sans-serif, system-ui, sans-serif';
        const svgTexts = el.querySelectorAll("text, tspan");
        svgTexts.forEach((node) => {
          (node as SVGTextElement).setAttribute(
            "font-family",
            "Poppins, ui-sans-serif, system-ui, sans-serif",
          );
        });
        clonedDoc.documentElement.style.fontFamily =
          'Poppins, ui-sans-serif, system-ui, sans-serif';
      },
    });

    return await new Promise((resolve) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            triggerDownload(blob, `${baseName}.png`);
            resolve({ ok: true });
            return;
          }
          try {
            const du = canvas.toDataURL("image/png");
            triggerDownloadDataUrl(du, `${baseName}.png`);
            resolve({ ok: true });
          } catch {
            resolve({ ok: false, reason: "toBlob / toDataURL falló." });
          }
        },
        "image/png",
        1,
      );
    });
  } catch {
    return downloadChartPngFromSvgRaster(container, baseName, scale);
  }
}

/** Reserva si html2canvas falla: rasterizar SVG serializado. */
async function downloadChartPngFromSvgRaster(
  container: HTMLElement,
  baseName: string,
  scale: number,
): Promise<ExportResult> {
  return new Promise((resolve) => {
    const svg = getChartSvg(container);
    if (!svg) {
      resolve({ ok: false, reason: "No se encontró el gráfico SVG." });
      return;
    }

    const { w, h } = getSvgExportSize(svg);
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("width", String(w));
    clone.setAttribute("height", String(h));
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    injectSvgExportStyles(clone);

    const xml = new XMLSerializer().serializeToString(clone);
    const encoded = encodeURIComponent(xml);
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encoded}`;

    const img = new Image();

    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = w * scale;
        canvas.height = h * scale;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve({ ok: false, reason: "No se pudo crear el lienzo." });
          return;
        }
        ctx.scale(scale, scale);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        canvas.toBlob(
          (pngBlob) => {
            if (pngBlob) {
              triggerDownload(pngBlob, `${baseName}.png`);
              resolve({ ok: true });
              return;
            }
            try {
              const du = canvas.toDataURL("image/png");
              triggerDownloadDataUrl(du, `${baseName}.png`);
              resolve({ ok: true });
            } catch {
              resolve({
                ok: false,
                reason:
                  "El navegador bloqueó la exportación PNG (lienzo no disponible).",
              });
            }
          },
          "image/png",
          1,
        );
      } catch {
        resolve({ ok: false, reason: "Error al rasterizar el gráfico." });
      }
    };

    img.onerror = () =>
      resolve({
        ok: false,
        reason:
          "No se pudo generar el PNG. Prueba descargar solo el SVG.",
      });

    img.src = dataUrl;
  });
}

/** PNG del mapa de calor (HTML). Tailwind 4 / tablas: preferimos `html-to-image`; html2canvas como respaldo. */
export async function downloadHtmlElementPng(
  element: HTMLElement,
  baseName: string,
): Promise<ExportResult> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      /* continuar */
    }
  }

  let canvas =
    (await captureHtmlBlockWithHtmlToImage(element, 2)) ??
    (await captureHtmlBlockWithHtml2Canvas(element, 2, false)) ??
    (await captureHtmlBlockWithHtml2Canvas(element, 2, true)) ??
    (await captureHtmlBlockWithHtml2Canvas(element, 1, false));

  if (!canvas) {
    return {
      ok: false,
      reason:
        "No se pudo rasterizar el bloque. Prueba recargar la página o usar otro navegador.",
    };
  }

  return await new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          triggerDownload(blob, `${baseName}.png`);
          resolve({ ok: true });
          return;
        }
        try {
          const du = canvas.toDataURL("image/png");
          triggerDownloadDataUrl(du, `${baseName}.png`);
          resolve({ ok: true });
        } catch {
          resolve({ ok: false, reason: "toBlob / toDataURL falló." });
        }
      },
      "image/png",
      1,
    );
  });
}

/** Resultado de captura para incrustar en PDF (dimensiones + escala usada en rasterizado). */
export type ChartCaptureResult = {
  dataUrl: string;
  widthPx: number;
  heightPx: number;
  /** Misma escala pasada a html2canvas (para convertir px de lienzo a tamaño en pantalla). */
  scale: number;
};

/**
 * Rasteriza un bloque del DOM (gráficos Recharts o HTML) y devuelve PNG en data URL.
 * Usar para informes PDF; misma apariencia que «Descargar PNG».
 */
export async function captureElementAsPngDataUrl(
  element: HTMLElement,
  scale = 2,
): Promise<ChartCaptureResult | null> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      /* continuar */
    }
  }

  const resultFromCanvas = (
    canvas: HTMLCanvasElement,
    usedScale: number,
  ): ChartCaptureResult => ({
    dataUrl: canvas.toDataURL("image/png"),
    widthPx: canvas.width,
    heightPx: canvas.height,
    scale: usedScale,
  });

  try {
    const html2canvas = (await import("html2canvas")).default;
    const { width, height } = captureBoxSize(element);
    const canvas = await html2canvas(element, {
      backgroundColor: "#ffffff",
      scale,
      logging: false,
      useCORS: true,
      allowTaint: true,
      foreignObjectRendering: false,
      windowWidth: width,
      windowHeight: height,
      scrollX: 0,
      scrollY: 0,
      onclone: (clonedDoc, el) => {
        const root = el as HTMLElement;
        normalizeCloneDocForCapture(clonedDoc, root);
        root.style.fontFamily =
          "Poppins, ui-sans-serif, system-ui, sans-serif";
        const svgTexts = root.querySelectorAll("text, tspan");
        svgTexts.forEach((node) => {
          (node as SVGTextElement).setAttribute(
            "font-family",
            "Poppins, ui-sans-serif, system-ui, sans-serif",
          );
        });
        clonedDoc.documentElement.style.fontFamily =
          "Poppins, ui-sans-serif, system-ui, sans-serif";
      },
    });
    return resultFromCanvas(canvas, scale);
  } catch {
    /* mapa de calor / HTML: html-to-image */
  }

  let canvas =
    (await captureHtmlBlockWithHtmlToImage(element, scale)) ??
    (await captureHtmlBlockWithHtml2Canvas(element, scale, true)) ??
    (await captureHtmlBlockWithHtml2Canvas(element, Math.min(scale, 1), false));

  return canvas ? resultFromCanvas(canvas, scale) : null;
}
