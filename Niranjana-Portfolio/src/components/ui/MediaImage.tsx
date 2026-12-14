import { useState } from 'react';
import { FileText, ImageOff } from 'lucide-react';
import type { MediaRef } from '@/data/types';
import { useMedia } from '@/services/media';
import { cn } from '@/lib/cn';

interface Props {
  src: MediaRef;
  alt: string;
  className?: string;
  imgClassName?: string;
  /** For PDFs / videos, show the generated preview (default) */
  preview?: boolean;
  eager?: boolean;
  fallback?: React.ReactNode;
}

/**
 * Renders any MediaRef as an image (PDF/video → their generated preview), with a soft
 * shimmer while loading and a gentle fade-in once decoded.
 */
export function MediaImage({ src, alt, className, imgClassName, preview = true, eager, fallback }: Props) {
  const m = useMedia(src);
  const [loadedUrl, setLoadedUrl] = useState('');
  const url = preview ? m.thumbUrl : m.url;
  const loaded = !!url && loadedUrl === url;

  return (
    <div className={cn('relative overflow-hidden', className)}>
      {!loaded && (url || m.loading) && (
        <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-lavender/70 via-white to-pink/60" aria-hidden />
      )}
      {url ? (
        <img
          src={url}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoadedUrl(url)}
          className={cn(
            'size-full object-cover transition-[opacity,transform,filter] duration-[900ms] ease-[var(--ease-lux)]',
            loaded ? 'opacity-100 blur-0' : 'opacity-0 blur-sm',
            imgClassName,
          )}
        />
      ) : (
        !m.loading &&
        (fallback ?? (
          <div className="flex size-full flex-col items-center justify-center gap-2 bg-cream text-brown/70">
            {m.kind === 'pdf' ? <FileText className="size-7" strokeWidth={1.4} /> : <ImageOff className="size-7" strokeWidth={1.4} />}
            <span className="text-xs">{src ? 'Preview unavailable' : 'No image yet'}</span>
          </div>
        ))
      )}
    </div>
  );
}
