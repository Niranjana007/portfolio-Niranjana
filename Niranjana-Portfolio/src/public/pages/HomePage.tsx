import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSiteContent } from '@/data/store';
import { useDocumentMeta } from '@/lib/useDocumentMeta';
import { Hero } from '../sections/Hero';
import { About } from '../sections/About';
import { Experience } from '../sections/Experience';
import { Education } from '../sections/Education';
import { Skills } from '../sections/Skills';
import { Projects } from '../sections/Projects';
import { Certificates } from '../sections/Certificates';
import { Contact } from '../sections/Contact';
import { useIntroDelay } from '../introDelay';

export default function HomePage() {
  const content = useSiteContent();
  const { hash } = useLocation();
  const introDelay = useIntroDelay();
  useDocumentMeta(content.settings.siteTitle, content.settings.metaDescription);

  // Arriving from another page with /#section → scroll there once the page has rendered.
  useEffect(() => {
    if (!hash) return;
    const id = decodeURIComponent(hash.slice(1));
    const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 450);
    return () => clearTimeout(t);
  }, [hash]);

  return (
    <>
      <Hero content={content} introDelay={introDelay} />
      <About content={content} />
      <Experience content={content} />
      <Education content={content} />
      <Skills content={content} />
      <Projects content={content} />
      <Certificates content={content} />
      <Contact content={content} />
    </>
  );
}
