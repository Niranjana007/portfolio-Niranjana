
import { lazy, Suspense, useEffect, useState } from 'react';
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
  const [loggedIn, setLoggedIn] = useState(false);
  const [checking, setChecking] = useState(true);

  useDocumentMeta('Admin — Portfolio', 'Portfolio content management');

  useEffect(() => {
    let active = true;

    const unsubscribe = auth.onAuthStateChange((isAdmin) => {
      if (active) {
        setLoggedIn(isAdmin);
        setChecking(false);
      }
    });

    auth.getSession()
      .then((user) => {
        if (active) {
          setLoggedIn(Boolean(user));
          setChecking(false);
        }
      })
      .catch(() => {
        if (active) {
          setLoggedIn(false);
          setChecking(false);
        }
      });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  if (checking) {
    return (
      <main className="grid min-h-svh place-items-center bg-ivory">
        <div className="size-8 animate-spin rounded-full border-2 border-lavender border-t-accent" />
        <span className="sr-only">Checking admin session...</span>
      </main>
    );
  }

  return (
    <ToastProvider>
      <ConfirmProvider>
        {!loggedIn ? (
          <AdminLogin onSuccess={() => setLoggedIn(true)} />
        ) : (
          <Routes>
            <Route
              element={
                <AdminLayout onLogout={() => setLoggedIn(false)} />
              }
            >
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
