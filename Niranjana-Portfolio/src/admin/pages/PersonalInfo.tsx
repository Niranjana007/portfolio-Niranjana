import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';
import type { PortfolioContent, Profile } from '@/data/types';
import { uid } from '@/data/ids';
import { useEditor } from '../hooks/useEditor';
import { useToast } from '../hooks/toast';
import { PageHeader, Panel, SaveBar } from '../ui/layout';
import { TextArea, TextInput, urlError } from '../ui/fields';
import { MediaField } from '../ui/MediaField';
import { openPreview } from '../ui/pickers';
import { useMedia } from '@/services/media';

interface Form {
  profile: Profile;
  linkedin: string;
  github: string;
}

const socialUrl = (c: PortfolioContent, icon: string) => c.socials.find((s) => s.icon === icon)?.url ?? '';

function setSocial(c: PortfolioContent, icon: string, label: string, url: string) {
  const s = c.socials.find((x) => x.icon === icon);
  if (s) s.url = url.trim();
  else if (url.trim()) c.socials.push({ id: uid('soc'), label, url: url.trim(), icon, showInHero: true });
}

const select = (c: PortfolioContent): Form => ({ profile: c.profile, linkedin: socialUrl(c, 'linkedin'), github: socialUrl(c, 'github') });
const apply = (d: PortfolioContent, v: Form) => {
  d.profile = v.profile;
  setSocial(d, 'linkedin', 'LinkedIn', v.linkedin);
  setSocial(d, 'github', 'GitHub', v.github);
};

export default function PersonalInfo() {
  const ed = useEditor(select, apply);
  const toast = useToast();
  const p = ed.value.profile;
  const set = (patch: Partial<Profile>) => ed.setValue((v) => ({ ...v, profile: { ...v.profile, ...patch } }));
  const resume = useMedia(p.resume);

  const errors = {
    fullName: !p.fullName.trim() ? 'Your name is required.' : undefined,
    email: p.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email) ? 'Enter a valid email address.' : undefined,
    linkedin: urlError(ed.value.linkedin),
    github: urlError(ed.value.github),
  };
  const valid = !Object.values(errors).some(Boolean);

  const save = async () => {
    if (!valid) return toast('Please fix the highlighted fields first.', 'error');
    try {
      await ed.save();
      toast('Personal information saved to draft.');
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  };

  return (
    <div>
      <PageHeader title="Personal Information" description="Your name, headline, contact details and the images shown at the top of the site." />
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Panel title="Identity">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput label="Full name" value={p.fullName} onChange={(v) => set({ fullName: v })} error={errors.fullName} autoComplete="name" />
              <TextInput label="Short name" value={p.shortName} onChange={(v) => set({ shortName: v })} hint="Shown large in the hero (e.g. your first name)." />
            </div>
            <TextInput label="Professional title" value={p.title} onChange={(v) => set({ title: v })} />
            <TextInput label="Tagline" value={p.tagline} onChange={(v) => set({ tagline: v })} hint="The italic quote under your title." />
            <TextArea label="Profile introduction" value={p.heroIntro} onChange={(v) => set({ heroIntro: v })} rows={4} hint="One or two sentences in the hero section." />
            <TextInput label="Availability line" value={p.availability} onChange={(v) => set({ availability: v })} optional hint="Small status line above your name, e.g. “Open to data analytics roles”." />
          </Panel>

          <Panel title="Contact">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput label="Email" type="email" value={p.email} onChange={(v) => set({ email: v })} error={errors.email} inputMode="email" />
              <TextInput label="Phone number" type="tel" value={p.phone} onChange={(v) => set({ phone: v })} optional inputMode="tel" hint="Visibility is controlled in Website Settings." />
            </div>
            <TextInput label="Location" value={p.location} onChange={(v) => set({ location: v })} optional />
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput label="LinkedIn URL" value={ed.value.linkedin} onChange={(v) => ed.patch({ linkedin: v })} error={errors.linkedin} placeholder="https://www.linkedin.com/in/…" inputMode="url" />
              <TextInput label="GitHub URL" value={ed.value.github} onChange={(v) => ed.patch({ github: v })} error={errors.github} placeholder="https://github.com/…" inputMode="url" />
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Images">
            <MediaField label="Profile photo" value={p.profileImage} onChange={(r) => set({ profileImage: r })} aspect="aspect-[4/5]" hint="Used in About and as the fallback hero image." />
            <MediaField label="Hero image" value={p.heroImage} onChange={(r) => set({ heroImage: r })} aspect="aspect-[4/5]" hint="Shown in the arch frame at the top. Portrait images (4:5) work best." />
          </Panel>
          <Panel title="Resume">
            <div className="flex items-center gap-3 rounded-2xl bg-ivory p-4">
              <FileText className="size-5 text-accent-ink" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{p.resumeFileName || resume.name || 'No resume yet'}</p>
                <p className="text-xs text-ink-soft">Used by every “Download Resume” button.</p>
              </div>
            </div>
            <Link to="/admin/resume" className="link-lux inline-block text-sm text-accent-ink">
              Manage resume →
            </Link>
          </Panel>
        </div>
      </div>
      <SaveBar dirty={ed.dirty} saving={ed.saving} onSave={save} onCancel={ed.reset} onPreview={() => valid && openPreview(ed.save)} />
    </div>
  );
}
