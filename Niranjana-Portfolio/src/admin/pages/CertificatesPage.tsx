import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Award, BadgeCheck, Copy, ImageOff, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Certificate } from '@/data/types';
import { uid } from '@/data/ids';
import { formatDate } from '@/lib/format';
import { tintAt, tintBg } from '@/theme/tokens';
import { MediaImage } from '@/components/ui/MediaImage';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { EmptyState, MoveButtons, PageHeader } from '../ui/layout';
import { IconBtn, TextArea, TextInput, urlError } from '../ui/fields';
import { MediaField } from '../ui/MediaField';
import { TintPicker } from '../ui/pickers';
import { ItemSheet, useCollection } from '../ui/collection';

const blank = (n: number): Certificate => ({
  id: uid('cert'),
  name: '',
  issuer: '',
  date: '',
  credentialId: '',
  verifyUrl: '',
  file: '',
  description: '',
  tint: tintAt(n),
});

export default function CertificatesPage() {
  const col = useCollection('certificates', 'certificate');
  const [editing, setEditing] = useState<Certificate | null>(null);
  const [params, setParams] = useSearchParams();
  const isNew = editing ? !col.list.some((c) => c.id === editing.id) : false;

  // Dashboard “Add certificate” shortcut → /admin/certificates?new=1
  useEffect(() => {
    if (params.get('new') === '1') {
      setEditing(blank(col.list.length));
      setParams({}, { replace: true });
    }
  }, [params]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <PageHeader
        title="Certificates"
        description="Upload certificate images or PDFs (JPG, PNG, WEBP or PDF). PDFs get an automatic preview image."
        actions={
          <Button icon={<Plus className="size-4" />} onClick={() => setEditing(blank(col.list.length))}>
            Add certificate
          </Button>
        }
      />

      {col.list.length === 0 ? (
        <EmptyState icon={<Award className="size-6" />} title="No certificates yet" action={<Button onClick={() => setEditing(blank(0))}>Add certificate</Button>} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {col.list.map((c, i) => (
            <li key={c.id} className="flex flex-col overflow-hidden rounded-[1.5rem] border border-line bg-white shadow-[var(--shadow-soft)]">
              <button onClick={() => setEditing(c)} className={cn('relative block p-3 pb-0', tintBg[c.tint])} aria-label={`Edit ${c.name}`}>
                <MediaImage
                  src={c.file}
                  alt=""
                  className="aspect-[4/3] rounded-t-xl bg-white"
                  imgClassName="object-top"
                  fallback={
                    <div className="flex size-full flex-col items-center justify-center gap-1.5 bg-white/70 text-xs text-ink-soft">
                      <ImageOff className="size-6" strokeWidth={1.4} /> No image yet — tap to upload
                    </div>
                  }
                />
              </button>
              <div className="flex flex-1 flex-col p-4">
                <p className="eyebrow !text-[0.62rem]">{c.issuer || 'No issuer'}</p>
                <p className="mt-1 line-clamp-2 font-display text-xl leading-tight">{c.name || 'Untitled certificate'}</p>
                <p className="mt-1 flex items-center gap-2 text-xs text-ink-soft">
                  {formatDate(c.date, true) || 'No date'}
                  {c.verifyUrl && (
                    <span className="inline-flex items-center gap-1 text-[#4f7a4c]">
                      <BadgeCheck className="size-3.5" /> link
                    </span>
                  )}
                </p>
                <div className="mt-auto flex flex-wrap items-center gap-0.5 border-t border-line pt-3">
                  <MoveButtons index={i} count={col.list.length} label={c.name} onMove={col.move} />
                  <IconBtn label={`Edit ${c.name}`} onClick={() => setEditing(c)}>
                    <Pencil className="size-4" />
                  </IconBtn>
                  <IconBtn label={`Duplicate ${c.name}`} onClick={() => col.duplicate(c, { name: `${c.name} (copy)` })}>
                    <Copy className="size-4" />
                  </IconBtn>
                  <IconBtn label={`Delete ${c.name}`} tone="danger" onClick={() => col.remove(c, c.name)} className="ml-auto">
                    <Trash2 className="size-4" />
                  </IconBtn>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ItemSheet
        item={editing}
        title={isNew ? 'Add certificate' : 'Edit certificate'}
        onClose={() => setEditing(null)}
        onSave={(v) => col.save({ ...v, name: v.name.trim(), verifyUrl: v.verifyUrl.trim() })}
        validate={(v) => (!v.name.trim() ? 'Certificate name is required.' : !v.issuer.trim() ? 'Issuing organisation is required.' : urlError(v.verifyUrl) ?? null)}
      >
        {(v, set) => (
          <div className="grid gap-6 md:grid-cols-[1fr_1.1fr]">
            <div className="space-y-5">
              <MediaField
                label="Certificate file"
                value={v.file}
                onChange={(r) => set({ file: r })}
                kinds={['image', 'pdf']}
                aspect="aspect-[4/3]"
                fit="contain"
                hint="JPG, PNG, WEBP or PDF. Use Replace to swap the file."
              />
              <TintPicker value={v.tint} onChange={(t) => set({ tint: t })} />
            </div>
            <div className="space-y-5">
              <TextInput label="Certificate name" value={v.name} onChange={(x) => set({ name: x })} />
              <TextInput label="Issuing organisation" value={v.issuer} onChange={(x) => set({ issuer: x })} placeholder="e.g. Microsoft · Coursera" />
              <TextInput label="Date issued" type="date" value={v.date.length === 7 ? `${v.date}-01` : v.date} onChange={(x) => set({ date: x })} />
              <TextInput label="Credential ID" value={v.credentialId} onChange={(x) => set({ credentialId: x })} optional />
              <TextInput label="Verification URL" value={v.verifyUrl} onChange={(x) => set({ verifyUrl: x })} optional placeholder="https://…" error={urlError(v.verifyUrl)} inputMode="url" />
              <TextArea label="Description" value={v.description} onChange={(x) => set({ description: x })} rows={3} optional />
            </div>
          </div>
        )}
      </ItemSheet>
    </div>
  );
}
