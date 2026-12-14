import { Plus, Share2, X } from 'lucide-react';
import type { PortfolioContent, SocialLink } from '@/data/types';
import { uid } from '@/data/ids';
import { useEditor } from '../hooks/useEditor';
import { useToast } from '../hooks/toast';
import { arr, EmptyState, MoveButtons, PageHeader, SaveBar } from '../ui/layout';
import { IconBtn, TextInput, Toggle, urlError } from '../ui/fields';
import { IconPicker, openPreview } from '../ui/pickers';
import { Button } from '@/components/ui/Button';

const SOCIAL_ICONS = ['linkedin', 'github', 'gitlab', 'mail', 'globe', 'twitter', 'instagram', 'youtube', 'link'];
const select = (c: PortfolioContent) => c.socials;
const apply = (d: PortfolioContent, v: SocialLink[]) => {
  d.socials = v.map((s) => ({ ...s, url: s.url.trim() }));
};

export default function SocialPage() {
  const ed = useEditor(select, apply);
  const toast = useToast();
  const links = ed.value;
  const setLink = (id: string, p: Partial<SocialLink>) => ed.setValue((v) => v.map((s) => (s.id === id ? { ...s, ...p } : s)));
  const add = () => ed.setValue((v) => [...v, { id: uid('soc'), label: '', url: '', icon: 'link', showInHero: false }]);
  const invalid = links.some((s) => urlError(s.url, { allowMailto: true }) || !s.label.trim());

  const save = async () => {
    if (invalid) return toast('Each link needs a label and a full URL (https:// or mailto:).', 'error');
    try {
      await ed.save();
      toast('Social links saved to draft.');
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Social Links"
        description="Links shown in the hero, mobile menu, contact section and footer. Links with an empty URL are hidden."
        actions={
          <Button icon={<Plus className="size-4" />} onClick={add}>
            Add link
          </Button>
        }
      />
      {links.length === 0 && <EmptyState icon={<Share2 className="size-6" />} title="No links yet" action={<Button onClick={add}>Add link</Button>} />}
      <ul className="space-y-3">
        {links.map((s, i) => (
          <li key={s.id} className="rounded-[1.25rem] border border-line bg-white p-4 shadow-[var(--shadow-soft)]">
            <div className="grid gap-4 md:grid-cols-[auto_12rem_1fr] md:items-end">
              <div>
                <p className="mb-1.5 text-[0.8rem] font-medium">Icon</p>
                <IconPicker compact value={s.icon} onChange={(icon) => setLink(s.id, { icon })} filter={SOCIAL_ICONS} label={`Icon for ${s.label}`} />
              </div>
              <TextInput label="Label" value={s.label} onChange={(v) => setLink(s.id, { label: v })} error={!s.label.trim() ? 'Required' : undefined} />
              <TextInput label="URL" value={s.url} onChange={(v) => setLink(s.id, { url: v })} placeholder="https://…" error={urlError(s.url, { allowMailto: true })} inputMode="url" />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <div className="min-w-60 flex-1">
                <Toggle label="Show in hero" checked={s.showInHero} onChange={(v) => setLink(s.id, { showInHero: v })} />
              </div>
              <MoveButtons index={i} count={links.length} label={s.label} onMove={(f, t) => ed.setValue((v) => arr.move(v, f, t))} />
              <IconBtn label={`Remove ${s.label || 'link'}`} tone="danger" onClick={() => ed.setValue((v) => arr.remove(v, s.id))}>
                <X className="size-4" />
              </IconBtn>
            </div>
          </li>
        ))}
      </ul>
      <SaveBar dirty={ed.dirty} saving={ed.saving} onSave={save} onCancel={ed.reset} onPreview={() => !invalid && openPreview(ed.save, '/#contact')} />
    </div>
  );
}
