import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, KeyRound, RotateCcw, Sun, Upload } from 'lucide-react';
import type { PortfolioContent, Settings } from '@/data/types';
import { contentStore } from '@/data/store';
import { applyThemeColors, defaultThemeColors, type ThemeColors } from '@/theme/tokens';
import { auth, MIN_PASSWORD_LENGTH } from '@/services/auth';
import { downloadBlob, exportBackup, importBackup, resetAll } from '@/services/backup';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { useEditor } from '../hooks/useEditor';
import { useToast } from '../hooks/toast';
import { useConfirm } from '../hooks/confirm';
import { unsaved } from '../hooks/unsaved';
import { PageHeader, Panel, SaveBar } from '../ui/layout';
import { Field, TagInput, TextArea, TextInput, Toggle } from '../ui/fields';
import { openPreview } from '../ui/pickers';

interface Form {
  settings: Settings;
  heroIntro: string;
}
const select = (c: PortfolioContent): Form => ({ settings: c.settings, heroIntro: c.profile.heroIntro });
const apply = (d: PortfolioContent, v: Form) => {
  d.settings = v.settings;
  d.profile.heroIntro = v.heroIntro;
};

const PRESETS: { name: string; colors: ThemeColors }[] = [
  { name: 'Mauve (default)', colors: defaultThemeColors },
  { name: 'Sage', colors: { accent: '#A8C3A0', accentInk: '#4F6F4A', ink: '#343039', background: '#FFFCF6' } },
  { name: 'Rose', colors: { accent: '#E3AEBB', accentInk: '#8C4A5C', ink: '#38303A', background: '#FFFBF8' } },
  { name: 'Powder blue', colors: { accent: '#A9C6DD', accentInk: '#41657F', ink: '#30343B', background: '#FBFCFD' } },
  { name: 'Butter', colors: { accent: '#E2CD84', accentInk: '#7A6420', ink: '#36322E', background: '#FFFCF3' } },
];

const COLOR_FIELDS: { key: keyof ThemeColors; label: string; hint: string }[] = [
  { key: 'accent', label: 'Accent', hint: 'Decorative highlights, dots, lines' },
  { key: 'accentInk', label: 'Accent text', hint: 'Italic words and small accent text — keep it dark enough to read' },
  { key: 'ink', label: 'Text', hint: 'Main text and dark buttons' },
  { key: 'background', label: 'Background', hint: 'Page background — keep it very light' },
];

export default function SettingsPage() {
  const ed = useEditor(select, apply);
  const toast = useToast();
  const s = ed.value.settings;
  const set = (p: Partial<Settings>) => ed.setValue((v) => ({ ...v, settings: { ...v.settings, ...p } }));
  const setColor = (k: keyof ThemeColors, c: string) => set({ theme: { ...s.theme, [k]: c } });

  // Live-preview colour edits across the admin; restore the saved theme when leaving the page.
  useEffect(() => {
    // only apply complete hex colours (the text box may hold a half-typed value)
    if (Object.values(s.theme).every((c) => /^#[0-9a-f]{6}$/i.test(c))) applyThemeColors(s.theme);
  }, [s.theme]);
  useEffect(() => () => applyThemeColors(contentStore.getState().draft.settings.theme), []);

  const save = async () => {
    if (!s.siteTitle.trim()) return toast('Website title is required.', 'error');
    try {
      await ed.save();
      toast('Website settings saved to draft.');
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  };

  return (
    <div>
      <PageHeader title="Website Settings" description="Site-wide text, theme colours, display options, backups and admin security." />
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <Panel title="General">
            <TextInput label="Website title" value={s.siteTitle} onChange={(v) => set({ siteTitle: v })} hint="Shown in the browser tab and search results." />
            <TextArea label="Search description" value={s.metaDescription} onChange={(v) => set({ metaDescription: v })} rows={3} hint="One or two sentences for search engines and link previews." />
            <TextArea label="Hero introduction" value={ed.value.heroIntro} onChange={(v) => ed.patch({ heroIntro: v })} rows={3} />
            <TextInput label="Footer text" value={s.footerText} onChange={(v) => set({ footerText: v })} />
          </Panel>
          <Panel title="Contact section">
            <TextInput label="Closing heading" value={s.closingHeading} onChange={(v) => set({ closingHeading: v })} hint="Supports *italic* words." />
            <TextArea label="Closing message" value={s.closingMessage} onChange={(v) => set({ closingMessage: v })} rows={3} />
            <Toggle label="Show phone number" checked={s.showPhone} onChange={(v) => set({ showPhone: v })} />
            <p className="text-xs text-ink-soft">
              Email, phone, location and profile photo are edited in{' '}
              <Link to="/admin/profile" className="underline">
                Personal Information
              </Link>
              ; links in{' '}
              <Link to="/admin/social" className="underline">
                Social Links
              </Link>
              .
            </p>
          </Panel>
          <Panel title="Display">
            <Toggle label="Show intro loading screen" checked={s.showLoader} onChange={(v) => set({ showLoader: v })} hint="The monogram animation shown once per visit." />
            <TagInput label="Project categories" tags={s.projectCategories} onChange={(v) => set({ projectCategories: v })} hint="Suggested when you edit a project. The site’s filter uses the categories your projects actually have." />
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Theme colours" description="Changes preview live inside the admin. Save and publish to apply them to the site.">
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => {
                const active = JSON.stringify(p.colors) === JSON.stringify(s.theme);
                return (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => set({ theme: p.colors })}
                    className={cn('inline-flex h-10 items-center gap-2 rounded-full border px-3 text-sm', active ? 'border-ink bg-lavender' : 'border-line bg-white hover:bg-ivory')}
                    aria-pressed={active}
                  >
                    <span className="flex -space-x-1">
                      <span className="size-4 rounded-full border border-white" style={{ background: p.colors.accent }} />
                      <span className="size-4 rounded-full border border-white" style={{ background: p.colors.accentInk }} />
                    </span>
                    {p.name}
                  </button>
                );
              })}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {COLOR_FIELDS.map((f) => (
                <Field key={f.key} label={f.label} hint={f.hint}>
                  <div className="field flex h-11 items-center gap-3 !py-0">
                    <input
                      type="color"
                      value={s.theme[f.key]}
                      onChange={(e) => setColor(f.key, e.target.value.toUpperCase())}
                      className="size-7 cursor-pointer rounded-full border-0 bg-transparent p-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-line [&::-webkit-color-swatch-wrapper]:p-0"
                      aria-label={`${f.label} colour`}
                    />
                    <input
                      className="min-w-0 flex-1 bg-transparent font-mono text-sm uppercase outline-none"
                      value={s.theme[f.key]}
                      maxLength={7}
                      onChange={(e) => /^#[0-9a-f]{0,6}$/i.test(e.target.value) && setColor(f.key, e.target.value.toUpperCase())}
                      aria-label={`${f.label} hex value`}
                    />
                  </div>
                </Field>
              ))}
            </div>
            <div className="rounded-2xl border border-line p-5" style={{ background: s.theme.background, color: s.theme.ink }}>
              <p className="font-display text-3xl">
                Preview <em style={{ color: s.theme.accentInk }}>text</em>
                <span style={{ color: s.theme.accent }}>.</span>
              </p>
              <p className="mt-1 text-sm opacity-80">Body text on your background colour.</p>
            </div>
            <Button variant="ghost" size="sm" icon={<RotateCcw className="size-3.5" />} onClick={() => set({ theme: defaultThemeColors })}>
              Reset colours
            </Button>
            <div className="flex gap-3 rounded-2xl bg-butter/70 p-4 text-xs leading-relaxed text-ink-soft">
              <Sun className="mt-0.5 size-4 shrink-0 text-brown" />
              <p>
                <strong className="font-medium text-ink">Appearance:</strong> the design is intentionally light-only (bright pastel editorial). A dark mode isn’t included because the brief asked to avoid dark backgrounds.
              </p>
            </div>
          </Panel>
          <BackupPanel />
          <PasswordPanel />
        </div>
      </div>
      <SaveBar dirty={ed.dirty} saving={ed.saving} onSave={save} onCancel={ed.reset} onPreview={() => openPreview(ed.save)} />
    </div>
  );
}

function BackupPanel() {
  const toast = useToast();
  const confirm = useConfirm();
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<'' | 'export' | 'import' | 'reset'>('');

  const doExport = async () => {
    setBusy('export');
    try {
      const { blob, filename } = await exportBackup();
      downloadBlob(blob, filename);
      toast('Backup downloaded. Keep it somewhere safe.');
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setBusy('');
    }
  };

  const doImport = async (f: File) => {
    const ok = await confirm({
      title: 'Restore from this backup?',
      message: `“${f.name}” will replace ALL current content and uploaded files in this browser. Consider exporting a backup first.`,
      confirmLabel: 'Restore backup',
      danger: true,
    });
    if (!ok) return;
    setBusy('import');
    try {
      unsaved.clearAll();
      const r = await importBackup(f);
      toast(`Backup restored (${r.mediaCount} file${r.mediaCount === 1 ? '' : 's'}).`);
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setBusy('');
    }
  };

  const doReset = async () => {
    const ok = await confirm({
      title: 'Reset to demo content?',
      message: 'This deletes all your edits, published content and uploaded files in this browser, and restores the original demo content. This can’t be undone — export a backup first if you might need it.',
      confirmLabel: 'Reset everything',
      danger: true,
    });
    if (!ok) return;
    setBusy('reset');
    try {
      unsaved.clearAll();
      await resetAll();
      toast('Portfolio reset to demo content.', 'info');
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setBusy('');
    }
  };

  return (
    <Panel title="Backup & restore" description="A backup is one JSON file with all content and uploaded files. Use it to move your edits to another browser or computer.">
      <div className="flex flex-wrap gap-2">
        <Button icon={<Download className="size-4" />} onClick={doExport} loading={busy === 'export'}>
          Export JSON backup
        </Button>
        <Button variant="secondary" icon={<Upload className="size-4" />} onClick={() => file.current?.click()} loading={busy === 'import'}>
          Import backup
        </Button>
        <input
          ref={file}
          type="file"
          aria-label="Choose a backup file to import"
          accept="application/json,.json"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) void doImport(f);
          }}
        />
      </div>
      <div className="border-t border-line pt-4">
        <Button variant="danger" size="sm" icon={<RotateCcw className="size-3.5" />} onClick={doReset} loading={busy === 'reset'}>
          Reset to demo content
        </Button>
      </div>
    </Panel>
  );
}

function PasswordPanel() {
  const toast = useToast();
  const [cur, setCur] = useState('');
  const [next, setNext] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await auth.changePassword(cur, next);
      setCur('');
      setNext('');
      toast('Admin password changed.');
    } catch (err) {
      toast((err as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Panel title="Admin password" description="Local convenience lock only — not secure authentication.">
      <form onSubmit={submit} className="space-y-4">
        <TextInput label="Current password" type="password" value={cur} onChange={setCur} autoComplete="current-password" />
        <TextInput label="New password" type="password" value={next} onChange={setNext} autoComplete="new-password" hint={`At least ${MIN_PASSWORD_LENGTH} characters.`} />
        <Button type="submit" variant="secondary" icon={<KeyRound className="size-4" />} loading={busy} disabled={!cur || next.length < MIN_PASSWORD_LENGTH}>
          Change password
        </Button>
      </form>
    </Panel>
  );
}
