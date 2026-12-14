import { ExternalLink, FileText } from 'lucide-react';
import type { MediaRef } from '@/data/types';
import { useMedia } from '@/services/media';
import { PdfViewer } from './PdfViewer';

/** Full-size view of any MediaRef: image, multi-page PDF, or video. */
export function MediaViewer({ src, title, poster }: { src: MediaRef; title: string; poster?: string }) {
  const m = useMedia(src);
  if (!src)
    return (
      <div className="flex h-56 flex-col items-center justify-center gap-2 rounded-2xl bg-cream text-sm text-brown">
        <FileText className="size-7" strokeWidth={1.4} />
        The document image hasn’t been added yet.
      </div>
    );
  if (m.loading) return <div className="h-72 animate-pulse rounded-2xl bg-gradient-to-br from-lavender via-white to-pink" />;
  if (m.missing) return <div className="rounded-2xl bg-pink p-6 text-sm">This file is no longer available.</div>;
  if (m.kind === 'pdf') return <PdfViewer src={m.url} title={title} />;
  if (m.kind === 'video')
    return (
      <video
        src={m.url}
        poster={poster ?? (m.thumbUrl || undefined)}
        controls
        playsInline
        preload="metadata"
        className="w-full rounded-2xl bg-ink/5"
        aria-label={title}
      />
    );
  return <img src={m.url} alt={title} className="mx-auto max-h-[75dvh] w-auto rounded-2xl object-contain" />;
}

export function OpenOriginal({ src, label = 'Open original' }: { src: MediaRef; label?: string }) {
  const m = useMedia(src);
  if (!src || !m.url) return null;
  return (
    <a
      href={m.url}
      target="_blank"
      rel="noopener noreferrer"
      className="link-lux inline-flex items-center gap-1.5 text-sm font-medium text-accent-ink"
    >
      {label} <ExternalLink className="size-3.5" />
    </a>
  );
}
