import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, Copy, Download, Mail, MapPin, Phone, Send } from 'lucide-react';
import type { PortfolioContent } from '@/data/types';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal, RevealGroup, RevealItem } from '@/components/ui/Reveal';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/icons';
import { Sparkle } from '@/components/decor/Decor';
import { useMedia } from '@/services/media';
import { isSafeUrl } from '@/lib/format';
import { easeLux } from '@/theme/motion';

interface Form {
  name: string;
  email: string;
  subject: string;
  message: string;
}
const empty: Form = { name: '', email: '', subject: '', message: '' };

export function Contact({ content }: { content: PortfolioContent }) {
  const { profile, settings, socials } = content;
  const resume = useMedia(profile.resume);
  const [form, setForm] = useState<Form>(empty);
  const [errors, setErrors] = useState<Partial<Form>>({});
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);

  const links = socials.filter((s) => s.url && isSafeUrl(s.url) && s.icon !== 'mail');

  const validate = (f: Form) => {
    const e: Partial<Form> = {};
    if (!f.name.trim()) e.name = 'Please share your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = 'Please enter a valid email address.';
    if (f.message.trim().length < 10) e.message = 'A few more words, please (10+ characters).';
    return e;
  };

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validate(form);
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(`cf-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    // No backend yet: hand the message to the visitor's email app, pre-filled.
    const subject = form.subject.trim() || `Portfolio enquiry from ${form.name.trim()}`;
    const body = `${form.message.trim()}\n\n— ${form.name.trim()}\n${form.email.trim()}`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
    setForm(empty);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked — the mailto link still works */
    }
  };

  const field = (k: keyof Form) => ({
    id: `cf-${k}`,
    value: form[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((f) => ({ ...f, [k]: e.target.value }));
      if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
    },
    'aria-invalid': !!errors[k] || undefined,
    'aria-describedby': errors[k] ? `cf-${k}-err` : undefined,
  });

  return (
    <section id="contact" className="relative overflow-hidden py-24 md:py-32" aria-label="Contact">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(70%_60%_at_15%_20%,var(--pink),transparent_70%),radial-gradient(60%_60%_at_90%_80%,var(--blue),transparent_70%)] opacity-80" aria-hidden />
      <div className="container-lux">
        <SectionHeading index="07" eyebrow="Contact" title={settings.closingHeading} lede={settings.closingMessage} />

        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          {/* details */}
          <RevealGroup className="space-y-4">
            <RevealItem>
              <div className="rounded-[1.5rem] border border-white bg-white/80 p-6 shadow-[var(--shadow-soft)] backdrop-blur sm:p-7">
                <p className="eyebrow">Email</p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <a href={`mailto:${profile.email}`} className="link-lux break-all font-display text-[clamp(1.3rem,2.4vw,1.75rem)] text-ink">
                    {profile.email}
                  </a>
                  <button
                    onClick={copyEmail}
                    className="grid size-9 place-items-center rounded-full border border-line bg-white transition-colors hover:bg-lavender"
                    aria-label={copied ? 'Email copied' : 'Copy email address'}
                  >
                    {copied ? <Check className="size-4 text-[#4f7a4c]" /> : <Copy className="size-4" />}
                  </button>
                </div>
              </div>
            </RevealItem>

            <RevealItem className="grid gap-4 sm:grid-cols-2">
              {settings.showPhone && profile.phone && (
                <a href={`tel:${profile.phone.replace(/\s+/g, '')}`} className="group rounded-[1.5rem] border border-white bg-white/80 p-6 shadow-[var(--shadow-soft)] backdrop-blur transition-transform duration-500 hover:-translate-y-0.5">
                  <Phone className="size-4 text-accent-ink" />
                  <p className="eyebrow mt-4">Phone</p>
                  <p className="mt-1 text-ink">{profile.phone}</p>
                </a>
              )}
              {profile.location && (
                <div className="rounded-[1.5rem] border border-white bg-white/80 p-6 shadow-[var(--shadow-soft)] backdrop-blur">
                  <MapPin className="size-4 text-accent-ink" />
                  <p className="eyebrow mt-4">Based in</p>
                  <p className="mt-1 text-ink">{profile.location}</p>
                </div>
              )}
            </RevealItem>

            <RevealItem className="flex flex-wrap gap-3 pt-2">
              {links.map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white px-5 text-sm transition-colors duration-500 hover:border-accent hover:bg-lavender"
                >
                  <Icon name={s.icon} className="size-4" /> {s.label}
                  <ArrowUpRight className="size-3.5 opacity-50 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              ))}
              {resume.url && (
                <a
                  href={resume.url}
                  download={profile.resumeFileName || 'resume.pdf'}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-ivory transition-shadow duration-500 hover:shadow-[var(--shadow-lift)]"
                >
                  <Download className="size-4" /> Download Resume
                </a>
              )}
            </RevealItem>
          </RevealGroup>

          {/* form */}
          <Reveal delay={0.15}>
            <div className="relative rounded-[1.75rem] border border-white bg-white/90 p-6 shadow-[var(--shadow-lift)] backdrop-blur sm:p-9">
              <Sparkle className="-right-2 -top-3 size-6 text-accent" />
              <AnimatePresence mode="wait">
                {sent ? (
                  <motion.div
                    key="sent"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6, ease: easeLux }}
                    className="flex min-h-[22rem] flex-col items-center justify-center text-center"
                    role="status"
                  >
                    <span className="grid size-14 place-items-center rounded-full bg-mint">
                      <Mail className="size-6 text-[#4f7a4c]" />
                    </span>
                    <p className="mt-5 font-display text-3xl">Thank you!</p>
                    <p className="mt-2 max-w-sm text-sm text-ink-soft">
                      Your email app should have opened with your message ready to send. If it didn’t, write to{' '}
                      <a className="text-accent-ink underline" href={`mailto:${profile.email}`}>
                        {profile.email}
                      </a>
                      .
                    </p>
                    <Button variant="secondary" size="sm" className="mt-6" onClick={() => setSent(false)}>
                      Write another message
                    </Button>
                  </motion.div>
                ) : (
                  <motion.form key="form" onSubmit={submit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
                    <p className="font-display text-2xl">Send a message</p>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field label="Your name" error={errors.name} htmlFor="cf-name">
                        <input className="field" autoComplete="name" {...field('name')} />
                      </Field>
                      <Field label="Email address" error={errors.email} htmlFor="cf-email">
                        <input className="field" type="email" autoComplete="email" inputMode="email" {...field('email')} />
                      </Field>
                    </div>
                    <Field label="Subject (optional)" htmlFor="cf-subject">
                      <input className="field" {...field('subject')} />
                    </Field>
                    <Field label="Message" error={errors.message} htmlFor="cf-message">
                      <textarea className="field min-h-36 resize-y" rows={5} {...field('message')} />
                    </Field>
                    <div className="flex flex-col-reverse gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs text-ink-soft">Opens your email app with the message ready to send.</p>
                      <Button type="submit" size="lg" iconRight={<Send className="size-4" />}>
                        Send message
                      </Button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Field({ label, error, htmlFor, children }: { label: string; error?: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[0.8rem] font-medium text-ink-soft">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${htmlFor}-err`} className="mt-1.5 text-xs text-[#a3434f]">
          {error}
        </p>
      )}
    </div>
  );
}
