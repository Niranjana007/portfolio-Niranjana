import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-ink/8 bg-white/80 px-3 py-1 text-[0.76rem] font-medium tracking-wide text-ink-soft',
        className,
      )}
    >
      {children}
    </span>
  );
}
