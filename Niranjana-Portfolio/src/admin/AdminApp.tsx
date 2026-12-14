import { lazy, Suspense, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { auth } from '@/services/auth';
import { useDocumentMeta } from '@/lib/useDocumentMeta';
import { ToastProvider } from './hooks/toast';
import { ConfirmProvider } from './hooks/confirm';
import AdminLogin from './AdminLogin';
import AdminLayout from './AdminLayout';
import Dashboard from './pages/Dashboard';

const PersonalInfo = lazy(() => import('./pages/PersonalInfo'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ExperiencePage = lazy(() => import('./pages/ExperiencePage'));
const EducationPage = lazy(() => import('./pages/EducationPage'));
const SkillsPage = lazy(() => import('./pages/SkillsPage'));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'));
const ProjectEdit = lazy(() => import('./pages/ProjectEdit'));
const CertificatesPage = lazy(() => import('./pages/CertificatesPage'));
const MediaPage = lazy(() => import('./pages/MediaPage'));
const ResumePage = lazy(() => import('./pages/ResumePage'));
const SocialPage = lazy(() => import('./pages/SocialPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const PreviewPage = lazy(() => import('./pages/PreviewPage'));

export default function AdminApp() {
  const [loggedIn, setLoggedIn] = useState(() => auth.isLoggedIn());
  useDocumentMeta('Admin — Portfolio', 'Portfolio content management');

  return (
    <ToastProvider>
      <ConfirmProvider>
        {!loggedIn ? (
          <AdminLogin onSuccess={() => setLoggedIn(true)} />
        ) : (
          <Routes>
            <Route element={<AdminLayout onLogout={() => setLoggedIn(false)} />}>
              <Route index element={<Dashboard />} />
              <Route path="profile" element={<Lazy el={<PersonalInfo />} />} />
              <Route path="about" element={<Lazy el={<AboutPage />} />} />
              <Route path="experience" element={<Lazy el={<ExperiencePage />} />} />
              <Route path="education" element={<Lazy el={<EducationPage />} />} />
              <Route path="skills" element={<Lazy el={<SkillsPage />} />} />
              <Route path="projects" element={<Lazy el={<ProjectsPage />} />} />
              <Route path="projects/:id" element={<Lazy el={<ProjectEdit />} />} />
              <Route path="certificates" element={<Lazy el={<CertificatesPage />} />} />
              <Route path="media" element={<Lazy el={<MediaPage />} />} />
              <Route path="resume" element={<Lazy el={<ResumePage />} />} />
              <Route path="social" element={<Lazy el={<SocialPage />} />} />
              <Route path="settings" element={<Lazy el={<SettingsPage />} />} />
              <Route path="preview" element={<Lazy el={<PreviewPage />} />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Route>
          </Routes>
        )}
      </ConfirmProvider>
    </ToastProvider>
  );
}

function Lazy({ el }: { el: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4" aria-busy="true">
          <div className="h-10 w-56 animate-pulse rounded-full bg-lavender" />
          <div className="h-64 animate-pulse rounded-[1.5rem] bg-white" />
        </div>
      }
    >
      {el}
    </Suspense>
  );
}
