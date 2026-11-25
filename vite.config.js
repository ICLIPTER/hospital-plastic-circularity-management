import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // @ffmpeg/ffmpeg creates its own module worker; Vite's dependency optimizer
  // can otherwise rewrite it to a missing node_modules/.vite/deps/worker.js.
  optimizeDeps: {
    // Keep FFmpeg's bundled module Worker out of Vite's .vite/deps graph.
    // Only pre-bundle the stable app dependencies; no dependency crawling.
    include: ['react', 'react-dom/client', 'three'],
    exclude: ['@ffmpeg/ffmpeg', '@ffmpeg/core'],
    noDiscovery: true,
    force: true
  },
  worker: { format: 'es' },
  server: { host: '0.0.0.0', port: 5173, strictPort: true },
  preview: { host: '0.0.0.0', port: 4173, strictPort: true }
});
