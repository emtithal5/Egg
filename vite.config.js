import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  server: { proxy: { '/api': 'http://localhost:8787' } },
  define: { __DEMO__: JSON.stringify(mode === 'demo') },
  build: {
    target: ['es2020', 'safari14'],
    chunkSizeWarningLimit: 1500,
  },
}));
