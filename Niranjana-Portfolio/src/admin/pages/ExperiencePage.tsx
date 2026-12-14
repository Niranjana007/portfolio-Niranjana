import { useState } from 'react';
import { Briefcase, Copy, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Experience } from '@/data/types';
import { uid } from '@/data/ids';
import { formatRange } from '@/lib/format';
import { Button } from '@/components/ui/Button';
import { EmptyState, MoveButtons, PageHeader } from '../ui/layout';
import { IconBtn, ListInput, TagInput, TextArea, TextInput, Toggle } from '../ui/fields';
import { MediaField } from '../ui/MediaField';
import { ItemSheet, Row, useCollection } from '../ui/collection';

const blank = (): Experience => ({
  id: uid('exp'),
  company: '',
  role: '',
  team: '',
  location: '',
  start: '',
  end: '',
  current: false,
  summary: '',
  bullets: [''],
  tech: [],
  document: '',
  documentLabel: '',
});

export default function ExperiencePage() {
  const col = useCollection('experience', 'experience');
  const [editing, setEditing] = useState<Experience | null>(null);
  const isNew = editing ? !col.list.some((e) => e.id === editing.id) : false;

  return (
    <div>
      <PageHeader
        title="Experience"
        description="Shown as an animated timeline. The order here is the order on the site (most recent first works best)."
        actions={
          <Button icon={<Plus className="size-4" />} onClick={() => setEditing(blank())}>
            Add experience
          </Button>
        }
      />

      {col.list.length === 0 ? (
        <EmptyState icon={<Briefcase className="size-6" />} title="No experience yet" text="Add your first role to start the timeline." action={<Button onClick={() => setEditing(blank())}>Add experience</Button>} />
      ) : (
        <ul className="space-y-3">
          {col.list.map((e, i) => (
            <li key={e.id}>
              <Row
                title={e.company}
                meta={`${e.role}${e.team ? ` · ${e.team}` : ''} · ${formatRange(e.start, e.end, e.current) || 'No dates'}`}
                thumb={
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-lavender">
                    <Briefcase className="size-5 text-ink/60" />
                  </span>
                }
                onOpen={() => setEditing(e)}
                actions={
                  <>
                    <MoveButtons index={i} count={col.list.length} label={e.company} onMove={col.move} />
                    <IconBtn label={`Edit ${e.company}`} onClick={() => setEditing(e)}>
                      <Pencil className="size-4" />
                    </IconBtn>
                    <IconBtn label={`Duplicate ${e.company}`} onClick={() => col.duplicate(e, { company: `${e.company} (copy)` })}>
                      <Copy className="size-4" />
                    </IconBtn>
                    <IconBtn label={`Delete ${e.company}`} tone="danger" onClick={() => col.remove(e, e.company)}>
                      <Trash2 className="size-4" />
                    </IconBtn>
                  </>
                }
              />
            </li>
          ))}
        </ul>
      )}

      <ItemSheet
        item={editing}
        title={isNew ? 'Add experience' : 'Edit experience'}
        onClose={() => setEditing(null)}
        onSave={(v) => col.save({ ...v, bullets: v.bullets.filter((b) => b.trim()) })}
        validate={(v) => (!v.company.trim() ? 'Company is required.' : !v.role.trim() ? 'Role is required.' : null)}
      >
        {(v, set) => (
          <>
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput label="Company" value={v.company} onChange={(x) => set({ company: x })} />
              <TextInput label="Role" value={v.role} onChange={(x) => set({ role: x })} />
              <TextInput label="Team / department" value={v.team} onChange={(x) => set({ team: x })} optional />
              <TextInput label="Location" value={v.location} onChange={(x) => set({ location: x })} optional />
              <TextInput label="Start (month)" type="month" value={v.start} onChange={(x) => set({ start: x })} />
              <TextInput label="End (month)" type="month" value={v.end} onChange={(x) => set({ end: x })} disabled={v.current} hint={v.current ? 'Shown as “Present”.' : undefined} />
            </div>
            <Toggle label="I currently work here" checked={v.current} onChange={(x) => set({ current: x })} />
            <TextArea label="Summary" value={v.summary} onChange={(x) => set({ summary: x })} rows={3} optional />
            <ListInput label="Responsibilities" items={v.bullets} onChange={(x) => set({ bullets: x })} multiline addLabel="Add responsibility" />
            <TagInput label="Technologies" tags={v.tech} onChange={(x) => set({ tech: x })} suggestions={['Azure Logic Apps', 'Azure Function Apps', 'Azure Key Vault', 'Managed Identity', 'Python', 'SQL', 'Power BI']} />
            <div className="grid gap-5 sm:grid-cols-2">
              <MediaField label="Supporting document" value={v.document} onChange={(r) => set({ document: r })} kinds={['pdf', 'image']} aspect="aspect-[4/3]" fit="contain" hint="Optional — e.g. an offer or completion letter." />
              <TextInput label="Document link text" value={v.documentLabel} onChange={(x) => set({ documentLabel: x })} optional placeholder="e.g. Internship completion letter" />
            </div>
          </>
        )}
      </ItemSheet>
    </div>
  );
}
