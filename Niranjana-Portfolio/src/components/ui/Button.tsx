import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'soft' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

const base =
  'group/btn relative inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-[0.01em] whitespace-nowrap select-none ' +
  'transition-[background-color,color,box-shadow,transform,border-color] duration-500 ease-[var(--ease-lux)] ' +
  'active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none';

const variants: Record<Variant, string> = {
  primary:
    'bg-ink text-ivory shadow-[0_8px_24px_-12px_rgb(52_48_57/0.5)] hover:bg-[#4a4450] hover:shadow-[0_14px_32px_-14px_rgb(110_90_130/0.6)]',
  secondary: 'bg-white text-ink border border-line hover:border-accent hover:bg-lavender/60',
  soft: 'bg-lavender text-ink hover:bg-lavender-deep',
  ghost: 'text-ink hover:bg-ink/5',
  danger: 'bg-[#fbe3e3] text-[#8a2f2f] hover:bg-[#f6d0d0] border border-[#f0c4c4]',
};

const sizes: Record<Size, string> = {
  sm: 'h-9 px-4 text-[0.82rem]',
  md: 'h-11 px-6 text-[0.92rem]',
  lg: 'h-13 px-7 text-[0.98rem]',
};

interface Common {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  iconRight?: ReactNode;
  loading?: boolean;
  className?: string;
  children?: ReactNode;
}

const Inner = ({ icon, iconRight, loading, children }: Common) => (
  <>
    {loading ? <LoaderCircle className="size-4 animate-spin" aria-hidden /> : icon}
    {children && <span>{children}</span>}
    {iconRight && (
      <span className="transition-transform duration-500 ease-[var(--ease-lux)] group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5">
        {iconRight}
      </span>
    )}
  </>
);

export const Button = forwardRef<HTMLButtonElement, Common & ComponentPropsWithoutRef<'button'>>(function Button(
  { variant = 'primary', size = 'md', icon, iconRight, loading, className, children, type = 'button', ...rest },
  ref,
) {
  return (
    <button ref={ref} type={type} className={cn(base, variants[variant], sizes[size], className)} {...rest}>
      <Inner icon={icon} iconRight={iconRight} loading={loading}>
        {children}
      </Inner>
    </button>
  );
});

/** Anchor styled as a button. Internal paths use the router; others open normally. */
export function ButtonLink({
  href,
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  className,
  children,
  external,
  download,
  ...rest
}: Common & { href: string; external?: boolean; download?: string | boolean } & Omit<
    ComponentPropsWithoutRef<'a'>,
    'href' | 'download'
  >) {
  const cls = cn(base, variants[variant], sizes[size], className);
  const inner = (
    <Inner icon={icon} iconRight={iconRight}>
      {children}
    </Inner>
  );
  const isInternal = href.startsWith('/') && !href.startsWith('//') && !external && !download && !href.startsWith('/seed/');
  if (isInternal)
    return (
      <Link to={href} className={cls} {...rest}>
        {inner}
      </Link>
    );
  return (
    <a
      href={href}
      className={cls}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...(download ? { download: typeof download === 'string' ? download : '' } : {})}
      {...rest}
    >
      {inner}
    </a>
  );
}
