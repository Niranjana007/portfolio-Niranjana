import { useState } from 'react';
import { Copy, GraduationCap, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Education } from '@/data/types';
import { uid } from '@/data/ids';
import { Button } from '@/components/ui/Button';
import { EmptyState, MoveButtons, PageHeader } from '../ui/layout';
import { IconBtn, TagInput, TextArea, TextInput, Toggle } from '../ui/fields';
import { ItemSheet, Row, useCollection } from '../ui/collection';

const blank = (): Education => ({
  id: uid('edu'),
  institution: '',
  degree: '',
  field: '',
  location: '',
  start: '',
  end: '',
  grade: '',
  showGrade: true,
  description: '',
  highlights: [],
});

export default function EducationPage() {
  const col = useCollection('education', 'education entry');
  const [editing, setEditing] = useState<Education | null>(null);
  const isNew = editing ? !col.list.some((e) => e.id === editing.id) : false;

  return (
    <div>
      <PageHeader
        title="Education"
        description="Degrees shown as cards in the Education section."
        actions={
          <Button icon={<Plus className="size-4" />} onClick={() => setEditing(blank())}>
            Add education
          </Button>
        }
      />
      {col.list.length === 0 ? (
        <EmptyState icon={<GraduationCap className="size-6" />} title="No education yet" action={<Button onClick={() => setEditing(blank())}>Add education</Button>} />
      ) : (
        <ul className="space-y-3">
          {col.list.map((e, i) => (
            <li key={e.id}>
              <Row
                title={`${e.degree}${e.field ? ` — ${e.field}` : ''}`}
                meta={`${e.institution} · ${e.start}${e.end ? `–${e.end}` : ''}${e.grade ? ` · ${e.grade}${e.showGrade ? '' : ' (hidden)'}` : ''}`}
                thumb={
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-mint">
                    <GraduationCap className="size-5 text-ink/60" />
                  </span>
                }
                onOpen={() => setEditing(e)}
                actions={
                  <>
                    <MoveButtons index={i} count={col.list.length} label={e.degree} onMove={col.move} />
                    <IconBtn label={`Edit ${e.degree}`} onClick={() => setEditing(e)}>
                      <Pencil className="size-4" />
                    </IconBtn>
                    <IconBtn label={`Duplicate ${e.degree}`} onClick={() => col.duplicate(e)}>
                      <Copy className="size-4" />
                    </IconBtn>
                    <IconBtn label={`Delete ${e.degree}`} tone="danger" onClick={() => col.remove(e, `${e.degree} — ${e.institution}`)}>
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
        title={isNew ? 'Add education' : 'Edit education'}
        onClose={() => setEditing(null)}
        onSave={col.save}
        validate={(v) => (!v.institution.trim() ? 'Institution is required.' : !v.degree.trim() ? 'Degree is required.' : null)}
      >
        {(v, set) => (
          <>
            <div className="grid gap-5 sm:grid-cols-2">
              <TextInput label="Degree" value={v.degree} onChange={(x) => set({ degree: x })} placeholder="Master of Technology" />
              <TextInput label="Field of study" value={v.field} onChange={(x) => set({ field: x })} />
              <TextInput label="Institution" value={v.institution} onChange={(x) => set({ institution: x })} />
              <TextInput label="Location" value={v.location} onChange={(x) => set({ location: x })} optional />
              <TextInput label="Start year" value={v.start} onChange={(x) => set({ start: x })} inputMode="numeric" maxLength={4} />
              <TextInput label="End year" value={v.end} onChange={(x) => set({ end: x })} inputMode="numeric" maxLength={4} optional />
              <TextInput label="Grade / CGPA" value={v.grade} onChange={(x) => set({ grade: x })} optional placeholder="8.56 CGPA" />
            </div>
            <Toggle label="Show grade on the site" checked={v.showGrade} onChange={(x) => set({ showGrade: x })} />
            <TextArea label="Description" value={v.description} onChange={(x) => set({ description: x })} rows={3} optional />
            <TagInput label="Highlights" tags={v.highlights} onChange={(x) => set({ highlights: x })} hint="Short tags such as specialisations or achievements." />
          </>
        )}
      </ItemSheet>
    </div>
  );
}
