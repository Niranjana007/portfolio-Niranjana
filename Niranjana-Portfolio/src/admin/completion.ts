import type { PortfolioContent } from '@/data/types';

export interface CompletionItem {
  label: string;
  done: boolean;
  to: string;
}

/** What makes a portfolio "complete" — drives the dashboard meter and to-do list. */
export function completion(c: PortfolioContent): { percent: number; items: CompletionItem[] } {
  const social = (icon: string) => c.socials.some((s) => s.icon === icon && s.url.trim());
  const items: CompletionItem[] = [
    { label: 'Name, title and tagline', done: !!(c.profile.fullName && c.profile.title && c.profile.tagline), to: '/admin/profile' },
    { label: 'Hero introduction', done: c.profile.heroIntro.trim().length > 40, to: '/admin/profile' },
    { label: 'Contact email', done: /@/.test(c.profile.email), to: '/admin/profile' },
    { label: 'Profile photo', done: !!c.profile.profileImage, to: '/admin/profile' },
    { label: 'Resume PDF', done: !!c.profile.resume, to: '/admin/resume' },
    { label: 'LinkedIn link', done: social('linkedin'), to: '/admin/social' },
    { label: 'GitHub link', done: social('github'), to: '/admin/social' },
    { label: 'About me story', done: c.about.paragraphs.filter((p) => p.trim()).length > 0, to: '/admin/about' },
    { label: 'At least one experience', done: c.experience.length > 0, to: '/admin/experience' },
    { label: 'Education', done: c.education.length > 0, to: '/admin/education' },
    { label: 'Skills', done: c.skills.some((s) => s.skills.length > 0), to: '/admin/skills' },
    { label: 'At least three projects', done: c.projects.length >= 3, to: '/admin/projects' },
    { label: 'Every project has a cover', done: c.projects.length > 0 && c.projects.every((p) => !!p.cover), to: '/admin/projects' },
    { label: 'Project GitHub links', done: c.projects.length > 0 && c.projects.some((p) => !!p.githubUrl), to: '/admin/projects' },
    { label: 'Certificates', done: c.certificates.length > 0, to: '/admin/certificates' },
    { label: 'Every certificate has an image', done: c.certificates.length > 0 && c.certificates.every((x) => !!x.file), to: '/admin/certificates' },
  ];
  const percent = Math.round((items.filter((i) => i.done).length / items.length) * 100);
  return { percent, items };
}
