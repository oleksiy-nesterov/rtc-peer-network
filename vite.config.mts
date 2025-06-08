import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  root: 'demo',
  resolve: {
    alias: {
      '@rtc': path.resolve(process.cwd(), './src'),
      '@demo': path.resolve(__dirname, './demo'),
      '@/shadcn': path.resolve(__dirname, './demo/shadcn'),
    },
  },
});
