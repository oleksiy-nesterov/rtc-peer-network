import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  server: { host: true },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'demo-network-url',
      transformIndexHtml(_html, { server }) {
        return (server?.resolvedUrls?.network ?? []).map((url) => ({
          tag: 'meta',
          attrs: { name: 'demo-network-url', content: url },
          injectTo: 'head',
        }));
      },
    },
  ],
  root: 'demo',
  resolve: {
    alias: {
      '@rtc': path.resolve(import.meta.dirname, './src'),
      '@demo': path.resolve(import.meta.dirname, './demo'),
      '@/shadcn': path.resolve(import.meta.dirname, './demo/shadcn'),
    },
  },
});
