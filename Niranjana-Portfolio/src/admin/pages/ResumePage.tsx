import { CloudUpload, Download, ExternalLink } from 'lucide-react';
import type { PortfolioContent } from '@/data/types';
import { contentStore } from '@/data/store';
import { useMedia } from '@/services/media';
import { PdfViewer } from '@/components/ui/PdfViewer';
import { Button } from '@/components/ui/Button';
import { useEditor } from '../hooks/useEditor';
import { useToast } from '../hooks/toast';
import { PageHeader, Panel, SaveBar } from '../ui/layout';
import { TextInput } from '../ui/fields';
import { MediaField } from '../ui/MediaField';

interface Form {
  resume: string;
  resumeFileName: string;
}
const select = (c: PortfolioContent): Form => ({ resume: c.profile.resume, resumeFileName: c.profile.resumeFileName });
const apply = (d: PortfolioContent, v: Form) => {
  d.profile.resume = v.resume;
  const name = v.resumeFileName.trim() || 'resume';
  d.profile.resumeFileName = /\.pdf$/i.test(name) ? name : `${name}.pdf`;
};

export default function ResumePage() {
  const ed = useEditor(select, apply);
  const toast = useToast();
  const current = useMedia(ed.value.resume);

  const onFile = (ref: string) => {
    ed.patch({ resume: ref });
  };

  const save = async (publish = false) => {
    try {
      await ed.save();
      if (publish) {
        await contentStore.publish();
        toast('Resume saved and published — every Download Resume button now uses it.');
      } else toast('Resume saved to draft. Publish to make it live.');
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  };

  return (
    <div>
      <PageHeader title="Resume" description="Upload a new PDF to replace your resume. Every “Download Resume” button on the site uses the latest saved resume." />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-6">
          <Panel title="Upload">
            <MediaField label="Resume (PDF)" value={ed.value.resume} onChange={onFile} kinds={['pdf']} aspect="aspect-[3/4]" fit="contain" hint="PDF only, up to 20 MB." />
            <TextInput
              label="Download file name"
              value={ed.value.resumeFileName}
              onChange={(v) => ed.patch({ resumeFileName: v })}
              hint="The name visitors see when the file downloads."
            />
            {ed.dirty && (
              <div>
                <Button variant="soft" icon={<CloudUpload className="size-4" />} onClick={() => save(true)} loading={ed.saving}>
                  Save & publish resume now
                </Button>
                <p className="mt-1.5 text-xs text-ink-soft">Publishing also applies any other saved draft changes.</p>
              </div>
            )}
          </Panel>
        </div>
        <Panel
          title="Current resume"
          actions={
            current.url && (
              <div className="flex gap-2">
                <a href={current.url} download={ed.value.resumeFileName || 'resume.pdf'} className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-sm hover:bg-lavender">
                  <Download className="size-3.5" /> Download
                </a>
                <a href={current.url} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-sm hover:bg-lavender">
                  <ExternalLink className="size-3.5" /> Open
                </a>
              </div>
            )
          }
        >
          {current.url ? (
            <div className="max-h-[70vh] overflow-y-auto rounded-2xl bg-cream p-3">
              <PdfViewer src={current.url} title="Resume" />
            </div>
          ) : (
            <p className="rounded-2xl bg-cream p-8 text-center text-sm text-ink-soft">No resume uploaded — the Download Resume buttons are hidden until you add one.</p>
          )}
        </Panel>
      </div>
      <SaveBar dirty={ed.dirty} saving={ed.saving} onSave={() => save(false)} onCancel={ed.reset} />
    </div>
  );
}
