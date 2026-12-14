import {
  Award,
  Briefcase,
  Eye,
  FileText,
  FolderKanban,
  GraduationCap,
  Images,
  LayoutDashboard,
  Settings,
  Share2,
  Sparkles,
  User,
  UserRound,
  type LucideIcon,
} from 'lucide-react';

export interface AdminNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

export const adminNav: { group: string; items: AdminNavItem[] }[] = [
  { group: 'Overview', items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true }] },
  {
    group: 'Content',
    items: [
      { to: '/admin/profile', label: 'Personal Information', icon: User },
      { to: '/admin/about', label: 'About Me', icon: UserRound },
      { to: '/admin/experience', label: 'Experience', icon: Briefcase },
      { to: '/admin/education', label: 'Education', icon: GraduationCap },
      { to: '/admin/skills', label: 'Skills', icon: Sparkles },
      { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
      { to: '/admin/certificates', label: 'Certificates', icon: Award },
    ],
  },
  {
    group: 'Assets',
    items: [
      { to: '/admin/media', label: 'Images & Media', icon: Images },
      { to: '/admin/resume', label: 'Resume', icon: FileText },
      { to: '/admin/social', label: 'Social Links', icon: Share2 },
    ],
  },
  {
    group: 'Site',
    items: [
      { to: '/admin/settings', label: 'Website Settings', icon: Settings },
      { to: '/admin/preview', label: 'Preview Portfolio', icon: Eye },
    ],
  },
];
