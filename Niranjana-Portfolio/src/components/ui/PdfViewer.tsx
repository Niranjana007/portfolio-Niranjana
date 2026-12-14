import { useEffect, useRef, useState } from 'react';
import { LoaderCircle } from 'lucide-react';
import { openPdf, renderPdfPage } from '@/services/pdf';

/**
 * Renders every page of a PDF as images — works on phones too, where inline PDF
 * embeds are unreliable.
 */
export function PdfViewer({ src, title }: { src: string; title: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [pages, setPages] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const el = host.current;
    if (!el || !src) return;
    el.replaceChildren();
    setStatus('loading');
    (async () => {
      try {
        const doc = await openPdf(src);
        if (cancelled) return;
        setPages(doc.numPages);
        const width = Math.min(el.clientWidth || 800, 1100);
        for (let i = 1; i <= doc.numPages && !cancelled; i++) {
          const canvas = await renderPdfPage(doc, i, width);
          canvas.className = 'w-full h-auto rounded-xl shadow-[var(--shadow-soft)] bg-white';
          canvas.setAttribute('role', 'img');
          canvas.setAttribute('aria-label', `${title} — page ${i} of ${doc.numPages}`);
          if (!cancelled) el.appendChild(canvas);
          if (i === 1 && !cancelled) setStatus('ready');
        }
        void doc.destroy();
      } catch {
        if (!cancelled) setStatus('error');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [src, title]);

  return (
    <div>
      {status === 'loading' && (
        <div className="flex h-64 items-center justify-center gap-3 rounded-xl bg-cream text-sm text-brown">
          <LoaderCircle className="size-5 animate-spin" /> Preparing document…
        </div>
      )}
      {status === 'error' && (
        <div className="rounded-xl bg-pink p-6 text-sm text-ink-soft">
          This document couldn’t be displayed here. Use “Open original” to view it.
        </div>
      )}
      <div ref={host} className="space-y-4" aria-live="polite" aria-label={pages > 1 ? `${pages} pages` : undefined} />
    </div>
  );
}
