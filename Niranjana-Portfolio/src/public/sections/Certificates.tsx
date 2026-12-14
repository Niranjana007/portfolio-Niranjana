import { useState } from 'react';
import { motion } from 'framer-motion';
import { Award, BadgeCheck, Calendar, ExternalLink, Maximize2 } from 'lucide-react';
import type { Certificate, PortfolioContent } from '@/data/types';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { MediaImage } from '@/components/ui/MediaImage';
import { Modal } from '@/components/ui/Modal';
import { MediaViewer, OpenOriginal } from '@/components/ui/MediaViewer';
import { formatDate, isSafeUrl } from '@/lib/format';
import { tintBg, tintDeep } from '@/theme/tokens';
import { easeLux } from '@/theme/motion';
import { cn } from '@/lib/cn';

export function Certificates({ content }: { content: PortfolioContent }) {
  const certs = content.certificates;
  const [open, setOpen] = useState<Certificate | null>(null);

  return (
    <section id="certificates" className="relative py-24 md:py-32" aria-label="Certifications">
      <div className="container-lux">
        <SectionHeading
          index="06"
          eyebrow="Certifications"
          title="Always *learning*, always *growing*."
          lede="Courses, conferences and recognitions along the way. Select any certificate to view it in full."
        />

        {certs.length === 0 ? (
          <p className="rounded-2xl bg-cream p-8 text-center text-ink-soft">Certificates will appear here soon.</p>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {certs.map((c, i) => (
              <motion.li
                key={c.id}
                initial={{ opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                transition={{ duration: 0.9, ease: easeLux, delay: (i % 3) * 0.1 }}
              >
                <button
                  onClick={() => setOpen(c)}
                  className="group flex h-full w-full flex-col overflow-hidden rounded-[1.5rem] border border-line bg-white text-left transition-[transform,box-shadow] duration-700 ease-[var(--ease-lux)] hover:-translate-y-1.5 hover:shadow-[var(--shadow-lift)]"
                  aria-label={`View certificate: ${c.name}`}
                >
                  <div className={cn('relative p-4 pb-0', tintBg[c.tint])}>
                    <div className="relative overflow-hidden rounded-t-xl bg-white shadow-[var(--shadow-soft)]">
                      <MediaImage
                        src={c.file}
                        alt=""
                        className="aspect-[4/3]"
                        imgClassName="object-top transition-transform duration-[1.2s] ease-[var(--ease-lux)] group-hover:scale-[1.04]"
                        fallback={<CertificatePlaceholder cert={c} />}
                      />
                      <span className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white/90 opacity-0 shadow-sm backdrop-blur transition-opacity duration-500 group-hover:opacity-100">
                        <Maximize2 className="size-4" />
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <p className="eyebrow !tracking-[0.16em]">{c.issuer}</p>
                    <h3 className="mt-2 font-display text-[1.45rem] leading-tight text-ink">{c.name}</h3>
                    <div className="mt-auto flex items-center justify-between gap-3 pt-5 text-xs text-ink-soft">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="size-3.5" /> {formatDate(c.date, true)}
                      </span>
                      {c.verifyUrl && (
                        <span className="inline-flex items-center gap-1 text-[#4f7a4c]">
                          <BadgeCheck className="size-3.5" /> Verifiable
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              </motion.li>
            ))}
          </ul>
        )}
      </div>

      <Modal
        open={!!open}
        onClose={() => setOpen(null)}
        title={open?.name ?? ''}
        size="lg"
        footer={
          open && (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              {open.verifyUrl && isSafeUrl(open.verifyUrl) && (
                <a
                  href={open.verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-ivory"
                >
                  <BadgeCheck className="size-4" /> Verify credential
                </a>
              )}
              <OpenOriginal src={open.file} />
            </div>
          )
        }
      >
        {open && (
          <div className="space-y-6">
            <dl className="grid gap-4 rounded-2xl bg-ivory p-5 sm:grid-cols-3">
              <div>
                <dt className="eyebrow !text-[0.62rem]">Issued by</dt>
                <dd className="mt-1 text-sm">{open.issuer}</dd>
              </div>
              <div>
                <dt className="eyebrow !text-[0.62rem]">Date</dt>
                <dd className="mt-1 text-sm">{formatDate(open.date, true)}</dd>
              </div>
              {open.credentialId && (
                <div className="min-w-0">
                  <dt className="eyebrow !text-[0.62rem]">Credential ID</dt>
                  <dd className="mt-1 break-all font-mono text-xs leading-relaxed">{open.credentialId}</dd>
                </div>
              )}
            </dl>
            {open.description && <p className="text-ink-soft">{open.description}</p>}
            {open.file ? (
              <MediaViewer src={open.file} title={open.name} />
            ) : (
              <CertificatePlaceholder cert={open} large />
            )}
          </div>
        )}
      </Modal>
    </section>
  );
}

/** Typographic stand-in when no certificate image has been uploaded yet. */
function CertificatePlaceholder({ cert, large }: { cert: Certificate; large?: boolean }) {
  return (
    <div
      className={cn(
        'relative flex size-full flex-col items-center justify-center overflow-hidden p-6 text-center',
        tintBg[cert.tint],
        large ? 'min-h-72 rounded-2xl' : '',
      )}
    >
      <div className={cn('absolute -right-10 -top-10 size-40 rounded-full', tintDeep[cert.tint])} aria-hidden />
      <div className="absolute inset-3 rounded-lg border border-white/80" aria-hidden />
      <Award className="relative size-8 text-accent-ink" strokeWidth={1.3} />
      <p className="eyebrow relative mt-3 !text-[0.6rem]">Certificate</p>
      <p className="relative mt-2 line-clamp-3 max-w-[16rem] font-display text-lg italic leading-snug">{cert.name}</p>
      {large && (
        <p className="relative mt-4 inline-flex items-center gap-1 text-xs text-ink-soft">
          <ExternalLink className="size-3" /> Certificate image coming soon
        </p>
      )}
    </div>
  );
}
