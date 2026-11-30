import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Renders the vault-driven sections of each page at build (and dev) time, so the shipped
// pages are plain HTML. In dev, edits to src/data or src/render trigger a full reload.
//   index.html          → src/render/index.js    renderSections()
//   drishti/index.html  → src/render/drishti.js  renderDrishti()
//   hi/index.html       → src/render/hi.js       renderHi()  (+ emits ayan-sadhukhan.vcf)
// The build-time imports are literal so Vite's config bundler can resolve them.
const PAGES = {
  'hi/index.html': ['/src/render/hi.js', () => import('./src/render/hi.js'), 'renderHi'],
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
    // The "Save contact" card on /hi/, built from the vault so it never drifts from the page.
    async generateBundle() {
      const { vcard } = await import('./src/render/hi.js');
      this.emitFile({ type: 'asset', fileName: 'ayan-sadhukhan.vcf', source: vcard() });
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
        hi: resolve(import.meta.dirname, 'hi/index.html'),
      },
    },
  },
});
