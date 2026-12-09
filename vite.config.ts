import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { razorpayDevApi } from './server/devApi';

export default defineConfig(({ mode }) => {
  // Loads every variable (not just VITE_*) for the server-side dev API only.
  // Only VITE_* variables are ever exposed to browser code.
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react(), razorpayDevApi(env)],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    css: {
      preprocessorOptions: {
        scss: { api: 'modern-compiler' },
      },
    },
    server: { port: 5173 },
    preview: { port: 4173 },
  };
});
