import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Renders the vault-driven sections of each page at build (and dev) time, so the shipped
// pages are plain HTML. In dev, edits to src/data or src/render trigger a full reload.
//   index.html          → src/render/index.js    renderSections()
//   drishti/index.html  → src/render/drishti.js  renderDrishti()
// The build-time imports are literal so Vite's config bundler can resolve them.
const PAGES = {
  'drishti/index.html': ['/src/render/drishti.js', () => import('./src/render/drishti.js'), 'renderDrishti'],
  'index.html': ['/src/render/index.js', () => import('./src/render/index.js'), 'renderSections'],
};

const vaultRender = () => {
  let server = null;
  return {
    name: 'vault-render',
    configureServer(s) {
      server = s;
    },
    transformIndexHtml: {
      order: 'pre',
      async handler(html, ctx) {
        const file = (ctx.filename || ctx.path || '').replace(/\\/g, '/');
        const key = Object.keys(PAGES).find((k) => file.endsWith(`/${k}`)) || 'index.html';
        const [devPath, load, fn] = PAGES[key];
        const mod = server ? await server.ssrLoadModule(devPath) : await load();
        return mod[fn](html);
      },
    },
    handleHotUpdate({ file, server: s }) {
      if (/\/src\/(data|render)\//.test(file)) {
        s.moduleGraph.invalidateAll();
        s.ws.send({ type: 'full-reload' });
        return [];
      }
    },
  };
};

export default defineConfig({
  plugins: [vaultRender()],
  build: {
    target: 'es2020',
    cssCodeSplit: false,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        drishti: resolve(import.meta.dirname, 'drishti/index.html'),
      },
    },
  },
});
