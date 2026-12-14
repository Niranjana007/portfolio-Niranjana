/**
 * PDF helpers built on pdf.js. Loaded lazily so visitors who never open a PDF
 * never download the ~1 MB library.
 */
import type { PDFDocumentProxy } from 'pdfjs-dist';

let libPromise: Promise<typeof import('pdfjs-dist')> | null = null;

async function lib() {
  if (!libPromise) {
    libPromise = Promise.all([
      import('pdfjs-dist'),
      import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
    ]).then(([pdfjs, worker]) => {
      pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
      return pdfjs;
    });
  }
  return libPromise;
}

export async function openPdf(src: Blob | string): Promise<PDFDocumentProxy> {
  const pdfjs = await lib();
  const data =
    typeof src === 'string'
      ? new Uint8Array(await (await fetch(src)).arrayBuffer())
      : new Uint8Array(await src.arrayBuffer());
  return pdfjs.getDocument({ data }).promise;
}

/** Render one page into a canvas sized to `targetWidth` CSS pixels (× devicePixelRatio). */
export async function renderPdfPage(doc: PDFDocumentProxy, pageNo: number, targetWidth: number) {
  const page = await doc.getPage(pageNo);
  const base = page.getViewport({ scale: 1 });
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const viewport = page.getViewport({ scale: (targetWidth / base.width) * dpr });
  const canvas = document.createElement('canvas');
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport }).promise;
  return canvas;
}

export function canvasToBlob(canvas: HTMLCanvasElement, type = 'image/webp', quality = 0.86): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not encode image'))), type, quality),
  );
}

/** First page of a PDF as a compact WEBP preview. */
export async function pdfThumbnail(src: Blob | string, width = 720): Promise<Blob> {
  const doc = await openPdf(src);
  try {
    const canvas = await renderPdfPage(doc, 1, width / Math.min(window.devicePixelRatio || 1, 2));
    return await canvasToBlob(canvas);
  } finally {
    void doc.destroy();
  }
}
