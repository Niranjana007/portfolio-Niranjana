import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { initContentStore, isPreviewMode, useStore } from '@/data/store';
import { applyThemeColors } from '@/theme/tokens';
import { router } from './router';

initContentStore();

export default function App() {
  // Apply the admin-configurable theme colours (draft while previewing or in admin).
  const theme = useStore((s) =>
    isPreviewMode() || window.location.pathname.startsWith('/admin') ? s.draft.settings.theme : s.published.settings.theme,
  );
  useEffect(() => {
    applyThemeColors(theme);
  }, [theme]);

  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider router={router} />
    </MotionConfig>
  );
}
