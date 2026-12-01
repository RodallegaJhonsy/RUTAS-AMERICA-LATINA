import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Configuración estática compatible con Vercel Hobby (plan gratuito)
 * y ejecución local sin depender de un servidor Node.js permanente.
 */
export default defineConfig({
  output: 'static',
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
