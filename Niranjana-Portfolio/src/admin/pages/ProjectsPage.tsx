import { Link, useNavigate } from 'react-router-dom';
import { Copy, ExternalLink, FolderKanban, Pencil, Play, Plus, Star, Trash2 } from 'lucide-react';
import { uniqueSlug } from '@/data/ids';
import { MediaImage } from '@/components/ui/MediaImage';
import { Button } from '@/components/ui/Button';
import { tintBg } from '@/theme/tokens';
import { cn } from '@/lib/cn';
import { EmptyState, MoveButtons, PageHeader } from '../ui/layout';
import { IconBtn } from '../ui/fields';
import { useCollection } from '../ui/collection';

export default function ProjectsPage() {
  const col = useCollection('projects', 'project');
  const navigate = useNavigate();

  return (
    <div>
      <PageHeader
        title="Projects"
        description="Everything in the Projects gallery. Order here = order on the site. Starred projects are marked “Featured”."
        actions={
          <Button icon={<Plus className="size-4" />} onClick={() => navigate('/admin/projects/new')}>
            Add project
          </Button>
        }
      />

      {col.list.length === 0 ? (
        <EmptyState icon={<FolderKanban className="size-6" />} title="No projects yet" text="Add your first project to fill the gallery." action={<Button onClick={() => navigate('/admin/projects/new')}>Add project</Button>} />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {col.list.map((p, i) => (
            <li key={p.id} className="flex flex-col overflow-hidden rounded-[1.5rem] border border-line bg-white shadow-[var(--shadow-soft)] transition-shadow hover:shadow-[var(--shadow-lift)]">
              <Link to={`/admin/projects/${p.id}`} className={cn('relative block', tintBg[p.tint])}>
                <MediaImage src={p.cover} alt="" className="aspect-[16/8]" />
                <span className="absolute left-3 top-3 flex gap-1.5">
                  {p.featured && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[0.65rem] font-medium uppercase tracking-wider">
                      <Star className="size-3 fill-[#e3c766] text-[#e3c766]" /> Featured
                    </span>
                  )}
                  {p.demoVideo && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[0.65rem] font-medium uppercase tracking-wider">
                      <Play className="size-3 fill-current" /> Video
                    </span>
                  )}
                </span>
                <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 font-display text-sm italic">#{i + 1}</span>
              </Link>
              <div className="flex flex-1 flex-col p-4">
                <p className="eyebrow !text-[0.62rem]">
                  {p.category || 'Uncategorised'} {p.year && `· ${p.year}`}
                </p>
                <Link to={`/admin/projects/${p.id}`} className="mt-1 font-display text-2xl leading-tight hover:underline">
                  {p.title || 'Untitled project'}
                </Link>
                <p className="mt-1 line-clamp-2 text-sm text-ink-soft">{p.summary || 'No summary yet.'}</p>
                <div className="mt-auto flex flex-wrap items-center gap-0.5 border-t border-line pt-3">
                  <IconBtn
                    label={p.featured ? `Unmark ${p.title} as featured` : `Mark ${p.title} as featured`}
                    onClick={() => col.save({ ...p, featured: !p.featured }, p.featured ? 'Removed from featured (draft).' : 'Marked as featured (draft).')}
                  >
                    <Star className={cn('size-4', p.featured && 'fill-[#e3c766] text-[#c9a83f]')} />
                  </IconBtn>
                  <MoveButtons index={i} count={col.list.length} label={p.title} onMove={col.move} />
                  <IconBtn label={`Edit ${p.title}`} onClick={() => navigate(`/admin/projects/${p.id}`)}>
                    <Pencil className="size-4" />
                  </IconBtn>
                  <IconBtn
                    label={`Duplicate ${p.title}`}
                    onClick={() =>
                      col.duplicate(p, {
                        title: `${p.title} (copy)`,
                        slug: uniqueSlug(`${p.slug}-copy`, col.list.map((x) => x.slug)),
                        featured: false,
                      })
                    }
                  >
                    <Copy className="size-4" />
                  </IconBtn>
                  <IconBtn label={`Delete ${p.title}`} tone="danger" onClick={() => col.remove(p, p.title)}>
                    <Trash2 className="size-4" />
                  </IconBtn>
                  <a
                    href={`/projects/${p.slug}?preview=draft`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-xs text-ink-soft hover:bg-lavender hover:text-ink"
                  >
                    Preview <ExternalLink className="size-3.5" />
                  </a>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
