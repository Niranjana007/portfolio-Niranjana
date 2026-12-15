/**
 * Portfolio content model.
 *
 * Every piece of text and media on the public site comes from one PortfolioContent
 * object. The admin portal edits a draft copy; publishing replaces the live copy.
 *
 * MediaRef is a string that can be:
 *   ''                 → nothing set
 *   '/seed/…'          → a file bundled with the site (in /public)
 *   'media:<id>'       → a file uploaded through the admin (stored in Supabase Storage,
 *                        with IndexedDB used as a local fallback cache)
 *   'https://…'        → an external URL
 */
import type { ThemeColors, Tint } from '@/theme/tokens';

export type MediaRef = string;

export interface Profile {
  fullName: string;
  shortName: string;
  title: string;
  tagline: string;
  heroIntro: string;
  email: string;
  phone: string;
  location: string;
  profileImage: MediaRef;
  heroImage: MediaRef;
  resume: MediaRef;
  resumeFileName: string;
  availability: string;
}

export interface AboutHighlight {
  value: string;
  label: string;
}

export interface JourneyStep {
  id: string;
  year: string;
  label: string;
}

export interface About {
  heading: string;
  intro: string;
  paragraphs: string[];
  interests: string[];
  goals: string;
  highlights: AboutHighlight[];
  journey: JourneyStep[];
  image: MediaRef;
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  team: string;
  location: string;
  start: string; // YYYY-MM
  end: string; // YYYY-MM or ''
  current: boolean;
  summary: string;
  bullets: string[];
  tech: string[];
  document: MediaRef;
  documentLabel: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  field: string;
  location: string;
  start: string; // YYYY
  end: string; // YYYY
  grade: string;
  showGrade: boolean;
  description: string;
  highlights: string[];
}

export interface Skill {
  id: string;
  name: string;
  icon: string; // key in the icon registry
  note: string;
}

export interface SkillCategory {
  id: string;
  name: string;
  description: string;
  tint: Tint;
  skills: Skill[];
}

export interface Screenshot {
  id: string;
  ref: MediaRef;
  caption: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  year: string;
  context: string;
  summary: string;
  overview: string;
  problem: string;
  objectives: string[];
  methodology: string[];
  implementation: string;
  results: string[];
  tech: string[];
  cover: MediaRef;
  screenshots: Screenshot[];
  demoVideo: MediaRef;
  githubUrl: string;
  liveUrl: string;
  featured: boolean;
  tint: Tint;
}

export interface Certificate {
  id: string;
  name: string;
  issuer: string;
  date: string; // YYYY-MM or YYYY-MM-DD
  credentialId: string;
  verifyUrl: string;
  file: MediaRef; // image or PDF
  description: string;
  tint: Tint;
}

export interface SocialLink {
  id: string;
  label: string;
  url: string;
  icon: string;
  showInHero: boolean;
}

export interface Settings {
  siteTitle: string;
  metaDescription: string;
  footerText: string;
  closingHeading: string;
  closingMessage: string;
  showPhone: boolean;
  showLoader: boolean;
  theme: ThemeColors;
  projectCategories: string[];
}

export interface PortfolioContent {
  schemaVersion: number;
  updatedAt: string;
  profile: Profile;
  about: About;
  experience: Experience[];
  education: Education[];
  skills: SkillCategory[];
  projects: Project[];
  certificates: Certificate[];
  socials: SocialLink[];
  settings: Settings;
}

export const SCHEMA_VERSION = 1;
