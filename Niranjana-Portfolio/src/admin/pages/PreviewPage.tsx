import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Laptop, Monitor, RefreshCw, Smartphone, Tablet } from 'lucide-react';
import { useHasUnpublished } from '@/data/store';
import { cn } from '@/lib/cn';
import { PageHeader } from '../ui/layout';

const DEVICES = [
  { id: 'mobile', label: 'Mobile', width: 390, height: 844, icon: Smartphone },
  { id: 'tablet', label: 'Tablet', width: 768, height: 1024, icon: Tablet },
  { id: 'laptop', label: 'Laptop', width: 1280, height: 800, icon: Laptop },
  { id: 'desktop', label: 'Desktop', width: 1440, height: 900, icon: Monitor },
] as const;

/** Live preview of the draft inside the admin, at real device widths (scaled to fit). */
export default function PreviewPage() {
  const [device, setDevice] = useState<(typeof DEVICES)[number]>(DEVICES[0]);
  const [mode, setMode] = useState<'draft' | 'live'>('draft');
  const [key, setKey] = useState(0);
  const host = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const hasUnpublished = useHasUnpublished();

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(1, (el.clientWidth - 2) / device.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [device]);

  const src = mode === 'draft' ? '/?preview=draft' : '/?preview=off';

  return (
    <div>
      <PageHeader
        title="Preview Portfolio"
        description={
          mode === 'draft'
            ? hasUnpublished
              ? 'Showing your saved draft, including unpublished changes. It updates when you save in another tab.'
              : 'Showing your saved draft — it matches what’s published.'
            : 'Showing the published (live) version.'
        }
        actions={
          <>
            <button onClick={() => setKey((k) => k + 1)} className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm hover:bg-lavender">
              <RefreshCw className="size-4" /> Reload
            </button>
            <a href={src} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-medium text-ivory">
              Open in new tab <ExternalLink className="size-4" />
            </a>
          </>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div role="group" aria-label="Device size" className="flex gap-1 rounded-full border border-line bg-white p-1">
          {DEVICES.map((d) => (
            <button
              key={d.id}
              aria-pressed={device.id === d.id}
              onClick={() => setDevice(d)}
              className={cn('inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm transition-colors', device.id === d.id ? 'bg-ink text-ivory' : 'text-ink-soft hover:text-ink')}
            >
              <d.icon className="size-4" />
              <span className="hidden sm:inline">{d.label}</span>
            </button>
          ))}
        </div>
        <div role="group" aria-label="Version" className="flex gap-1 rounded-full border border-line bg-white p-1">
          {(['draft', 'live'] as const).map((m) => (
            <button
              key={m}
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
              className={cn('h-9 rounded-full px-3 text-sm capitalize transition-colors', mode === m ? 'bg-lavender-deep text-ink' : 'text-ink-soft hover:text-ink')}
            >
              {m === 'draft' ? 'Draft' : 'Live'}
            </button>
          ))}
        </div>
        <span className="text-xs text-ink-soft">
          {device.width}×{device.height}
          {scale < 1 && ` · shown at ${Math.round(scale * 100)}%`}
        </span>
      </div>

      <div ref={host} className="w-full">
        <div
          className="mx-auto overflow-hidden rounded-[1.75rem] border-[6px] border-white bg-white shadow-[var(--shadow-lift)]"
          style={{ width: device.width * scale + 12, height: Math.min(device.height, 900) * scale + 12 }}
        >
          <iframe
            key={`${key}-${mode}-${device.id}`}
            title={`Portfolio preview — ${device.label}`}
            src={src}
            style={{ width: device.width, height: Math.min(device.height, 900), transform: `scale(${scale})`, transformOrigin: 'top left', border: 0 }}
          />
        </div>
      </div>
    </div>
  );
}
