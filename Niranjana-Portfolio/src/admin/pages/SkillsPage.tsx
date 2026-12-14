import { Plus, Sparkles, Trash2, X } from 'lucide-react';
import type { PortfolioContent, SkillCategory } from '@/data/types';
import { uid } from '@/data/ids';
import { tintAt } from '@/theme/tokens';
import { Button } from '@/components/ui/Button';
import { useEditor } from '../hooks/useEditor';
import { useToast } from '../hooks/toast';
import { useConfirm } from '../hooks/confirm';
import { arr, EmptyState, MoveButtons, PageHeader, Panel, SaveBar } from '../ui/layout';
import { IconBtn, TextInput } from '../ui/fields';
import { IconPicker, openPreview, TintPicker } from '../ui/pickers';

const select = (c: PortfolioContent) => c.skills;
const apply = (d: PortfolioContent, v: SkillCategory[]) => {
  d.skills = v.map((c) => ({ ...c, skills: c.skills.filter((s) => s.name.trim()) }));
};

export default function SkillsPage() {
  const ed = useEditor(select, apply);
  const toast = useToast();
  const confirm = useConfirm();
  const cats = ed.value;

  const setCat = (id: string, patch: Partial<SkillCategory>) => ed.setValue((v) => v.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  const addCat = () =>
    ed.setValue((v) => [...v, { id: uid('cat'), name: 'New category', description: '', tint: tintAt(v.length), skills: [{ id: uid('sk'), name: '', icon: 'sparkles', note: '' }] }]);
  const removeCat = async (c: SkillCategory) => {
    if (await confirm({ title: `Delete “${c.name}”?`, message: `This removes the category and its ${c.skills.length} skill(s) from the form. Nothing is saved until you click Save changes.`, confirmLabel: 'Delete category', danger: true }))
      ed.setValue((v) => arr.remove(v, c.id));
  };

  const save = async () => {
    if (cats.some((c) => !c.name.trim())) return toast('Every category needs a name.', 'error');
    try {
      await ed.save();
      toast('Skills saved to draft.');
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Skills"
        description="Group skills into categories. Each skill has an icon and an optional short note (e.g. the libraries you use). No percentage bars — just what you know."
        actions={
          <Button icon={<Plus className="size-4" />} onClick={addCat}>
            Add category
          </Button>
        }
      />

      {cats.length === 0 && <EmptyState icon={<Sparkles className="size-6" />} title="No skill categories" action={<Button onClick={addCat}>Add category</Button>} />}

      <div className="space-y-6">
        {cats.map((c, ci) => (
          <Panel
            key={c.id}
            actions={
              <div className="flex items-center">
                <MoveButtons index={ci} count={cats.length} label={c.name} onMove={(f, t) => ed.setValue((v) => arr.move(v, f, t))} />
                <IconBtn label={`Delete category ${c.name}`} tone="danger" onClick={() => removeCat(c)}>
                  <Trash2 className="size-4" />
                </IconBtn>
              </div>
            }
            title={c.name || 'Untitled category'}
          >
            <div className="grid gap-5 md:grid-cols-2">
              <TextInput label="Category name" value={c.name} onChange={(x) => setCat(c.id, { name: x })} />
              <TextInput label="Short description" value={c.description} onChange={(x) => setCat(c.id, { description: x })} optional />
            </div>
            <TintPicker value={c.tint} onChange={(t) => setCat(c.id, { tint: t })} />

            <div>
              <p className="mb-2 text-[0.8rem] font-medium">Skills ({c.skills.length})</p>
              <ul className="space-y-2">
                {c.skills.map((s, si) => (
                  <li key={s.id} className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-ivory p-2 sm:flex-nowrap">
                    <IconPicker compact value={s.icon} onChange={(icon) => setCat(c.id, { skills: c.skills.map((x) => (x.id === s.id ? { ...x, icon } : x)) })} label={`Icon for ${s.name || 'skill'}`} />
                    <input
                      className="field h-11 min-w-0 flex-1 basis-40"
                      placeholder="Skill name"
                      aria-label="Skill name"
                      value={s.name}
                      onChange={(e) => setCat(c.id, { skills: c.skills.map((x) => (x.id === s.id ? { ...x, name: e.target.value } : x)) })}
                    />
                    <input
                      className="field h-11 min-w-0 flex-1 basis-48"
                      placeholder="Note (optional)"
                      aria-label="Skill note"
                      value={s.note}
                      onChange={(e) => setCat(c.id, { skills: c.skills.map((x) => (x.id === s.id ? { ...x, note: e.target.value } : x)) })}
                    />
                    <div className="ml-auto flex">
                      <MoveButtons index={si} count={c.skills.length} label={s.name} onMove={(f, t) => setCat(c.id, { skills: arr.move(c.skills, f, t) })} />
                      <IconBtn label={`Remove ${s.name || 'skill'}`} tone="danger" onClick={() => setCat(c.id, { skills: arr.remove(c.skills, s.id) })}>
                        <X className="size-4" />
                      </IconBtn>
                    </div>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => setCat(c.id, { skills: [...c.skills, { id: uid('sk'), name: '', icon: 'sparkles', note: '' }] })}
                className="mt-2 inline-flex h-10 items-center gap-1.5 rounded-full border border-dashed border-accent/60 px-4 text-sm text-accent-ink hover:bg-lavender"
              >
                <Plus className="size-4" /> Add skill
              </button>
            </div>
          </Panel>
        ))}
      </div>
      <SaveBar dirty={ed.dirty} saving={ed.saving} onSave={save} onCancel={ed.reset} onPreview={() => openPreview(ed.save, '/#skills')} />
    </div>
  );
}
