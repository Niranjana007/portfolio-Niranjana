import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': '/src' },
  },
  // pdf.js is imported lazily; pre-bundle it so the dev server doesn't reload mid-session.
  optimizeDeps: {
    include: ['pdfjs-dist', 'react', 'react-dom', 'react-dom/client', 'react-router-dom', 'framer-motion', 'lucide-react'],
  },
});
