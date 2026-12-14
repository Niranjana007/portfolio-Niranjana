import { Plus, X } from 'lucide-react';
import type { About, PortfolioContent } from '@/data/types';
import { uid } from '@/data/ids';
import { useEditor } from '../hooks/useEditor';
import { useToast } from '../hooks/toast';
import { arr, MoveButtons, PageHeader, Panel, SaveBar } from '../ui/layout';
import { IconBtn, ListInput, TagInput, TextArea, TextInput } from '../ui/fields';
import { MediaField } from '../ui/MediaField';
import { openPreview } from '../ui/pickers';

const select = (c: PortfolioContent) => c.about;
const apply = (d: PortfolioContent, v: About) => {
  d.about = v;
};

export default function AboutPage() {
  const ed = useEditor(select, apply);
  const toast = useToast();
  const a = ed.value;
  const set = (p: Partial<About>) => ed.patch(p);

  const save = async () => {
    try {
      await ed.save();
      toast('About Me saved to draft.');
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  };

  return (
    <div>
      <PageHeader title="About Me" description="Your story, interests, goals and the highlights shown in the About section. Tip: wrap a word in *asterisks* in the heading to make it italic." />
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Panel title="Introduction">
            <TextInput label="Section heading" value={a.heading} onChange={(v) => set({ heading: v })} hint="Example: Curious about *data*, careful with systems." />
            <TextArea label="Lead paragraph" value={a.intro} onChange={(v) => set({ intro: v })} rows={3} hint="Displayed larger, in the serif font." />
            <ListInput label="Paragraphs" items={a.paragraphs} onChange={(v) => set({ paragraphs: v })} multiline addLabel="Add paragraph" hint="Education, career journey — one idea per paragraph." />
          </Panel>
          <Panel title="Interests & goals">
            <TagInput label="Technical interests" tags={a.interests} onChange={(v) => set({ interests: v })} />
            <TextArea label="Professional goal" value={a.goals} onChange={(v) => set({ goals: v })} rows={3} optional />
          </Panel>
          <Panel
            title="Highlights"
            description="Up to four figures shown in a row (e.g. CGPA, accuracy)."
            actions={
              a.highlights.length < 4 && (
                <button className="inline-flex h-9 items-center gap-1 rounded-full bg-lavender px-3 text-sm" onClick={() => set({ highlights: [...a.highlights, { value: '', label: '' }] })}>
                  <Plus className="size-4" /> Add
                </button>
              )
            }
          >
            {a.highlights.map((h, i) => (
              <div key={i} className="flex items-end gap-2">
                <TextInput wrapClass="w-28 shrink-0" label="Value" value={h.value} onChange={(v) => set({ highlights: a.highlights.map((x, j) => (j === i ? { ...x, value: v } : x)) })} />
                <TextInput wrapClass="flex-1" label="Label" value={h.label} onChange={(v) => set({ highlights: a.highlights.map((x, j) => (j === i ? { ...x, label: v } : x)) })} />
                <IconBtn label={`Remove highlight ${i + 1}`} tone="danger" onClick={() => set({ highlights: a.highlights.filter((_, j) => j !== i) })}>
                  <X className="size-4" />
                </IconBtn>
              </div>
            ))}
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel title="About image">
            <MediaField label="Image" value={a.image} onChange={(r) => set({ image: r })} aspect="aspect-[4/5]" hint="Leave empty to use your profile photo." />
          </Panel>
          <Panel
            title="Career journey"
            description="Milestones shown as a timeline."
            actions={
              <button className="inline-flex h-9 items-center gap-1 rounded-full bg-lavender px-3 text-sm" onClick={() => set({ journey: [...a.journey, { id: uid('j'), year: '', label: '' }] })}>
                <Plus className="size-4" /> Add
              </button>
            }
          >
            {a.journey.length === 0 && <p className="text-sm text-ink-soft">No milestones yet.</p>}
            {a.journey.map((j, i) => (
              <div key={j.id} className="rounded-2xl border border-line bg-ivory p-3">
                <div className="flex items-end gap-2">
                  <TextInput wrapClass="w-24 shrink-0" label="Year" value={j.year} onChange={(v) => set({ journey: a.journey.map((x) => (x.id === j.id ? { ...x, year: v } : x)) })} />
                  <TextInput wrapClass="flex-1" label="Milestone" value={j.label} onChange={(v) => set({ journey: a.journey.map((x) => (x.id === j.id ? { ...x, label: v } : x)) })} />
                </div>
                <div className="mt-1 flex justify-end">
                  <MoveButtons index={i} count={a.journey.length} label="milestone" onMove={(f, t) => set({ journey: arr.move(a.journey, f, t) })} />
                  <IconBtn label="Remove milestone" tone="danger" onClick={() => set({ journey: arr.remove(a.journey, j.id) })}>
                    <X className="size-4" />
                  </IconBtn>
                </div>
              </div>
            ))}
          </Panel>
        </div>
      </div>
      <SaveBar dirty={ed.dirty} saving={ed.saving} onSave={save} onCancel={ed.reset} onPreview={() => openPreview(ed.save, '/#about')} />
    </div>
  );
}
