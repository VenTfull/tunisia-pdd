import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/src/data/questions/')) return 'questions-data';
          if (id.includes('/node_modules/lucide-react/')) return 'icons';
          if (/\/node_modules\/react(-dom)?\//.test(id)) return 'react-vendor';
        },
      },
    },
  },
  server: {
    host: true,
    port: 5173,
  },
});
