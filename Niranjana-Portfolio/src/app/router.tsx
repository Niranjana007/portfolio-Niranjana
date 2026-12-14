import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import PublicLayout from '@/public/PublicLayout';
import HomePage from '@/public/pages/HomePage';
import ProjectPage from '@/public/pages/ProjectPage';
import NotFound from '@/public/pages/NotFound';

// The admin portal is a separate bundle — visitors never download it.
const AdminApp = lazy(() => import('@/admin/AdminApp'));

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/projects/:slug', element: <ProjectPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
  {
    path: '/admin/*',
    element: (
      <Suspense fallback={<div className="grid min-h-svh place-items-center bg-ivory text-sm text-ink-soft">Loading admin…</div>}>
        <AdminApp />
      </Suspense>
    ),
  },
]);
