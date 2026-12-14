import { Link } from 'react-router-dom';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import type { PortfolioContent } from '@/data/types';
import { Icon } from '@/components/icons';
import { Divider } from '@/components/decor/Decor';
import { isSafeUrl } from '@/lib/format';
import { NAV_ITEMS } from './Nav';

export function Footer({ content }: { content: PortfolioContent }) {
  const { profile, settings, socials } = content;
  const year = new Date().getFullYear();
  const links = socials.filter((s) => s.url && isSafeUrl(s.url));

  return (
    <footer className="relative overflow-hidden bg-white pt-16">
      <Divider className="mb-16" />
      <div className="container-lux">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="font-display text-[clamp(2.6rem,6vw,4.5rem)] leading-[0.95]">
              {profile.shortName}
              <span className="text-accent">.</span>
            </p>
            <p className="mt-4 max-w-sm text-sm text-ink-soft">{profile.title}</p>
          </div>
          <nav aria-label="Footer">
            <p className="eyebrow mb-4">Explore</p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
              {NAV_ITEMS.map((n) => (
                <li key={n.id}>
                  <Link to={`/#${n.id}`} className="link-lux text-ink-soft hover:text-ink">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="eyebrow mb-4">Elsewhere</p>
            <ul className="space-y-2.5 text-sm">
              {links.map((s) => (
                <li key={s.id}>
                  <a href={s.url} target={s.url.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="group inline-flex items-center gap-2 text-ink-soft hover:text-ink">
                    <Icon name={s.icon} className="size-4" />
                    <span className="link-lux">{s.label}</span>
                    <ArrowUpRight className="size-3 opacity-50" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-line py-8 text-xs text-ink-soft sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {profile.fullName}. {settings.footerText}
          </p>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="group inline-flex items-center gap-2 self-start text-ink sm:self-auto"
          >
            <span className="link-lux">Back to top</span>
            <span className="grid size-8 place-items-center rounded-full border border-line transition-transform duration-500 group-hover:-translate-y-0.5">
              <ArrowUp className="size-3.5" />
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
