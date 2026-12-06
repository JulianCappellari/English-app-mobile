import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

// Sólo en producción: la página no puede conectarse a ningún destino fuera de la app y la API de Claude.
const csp: Plugin = {
  name: 'csp',
  apply: 'build',
  transformIndexHtml: () => [{
    tag: 'meta',
    attrs: {
      'http-equiv': 'Content-Security-Policy',
      content: "default-src 'self'; connect-src 'self' https://api.anthropic.com; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'",
    },
    injectTo: 'head-prepend',
  }],
};

export default defineConfig({ base: './', plugins: [react(), csp] });
