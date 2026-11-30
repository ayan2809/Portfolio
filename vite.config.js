import { defineConfig } from 'vite';

// Renders the vault-driven sections of index.html at build (and dev) time, so the shipped
// page is plain HTML. In dev, edits to src/data or src/render trigger a full reload.
const vaultRender = () => {
  let server = null;
  return {
    name: 'vault-render',
    configureServer(s) {
      server = s;
    },
    transformIndexHtml: {
      order: 'pre',
      async handler(html) {
        const mod = server
          ? await server.ssrLoadModule('/src/render/index.js')
          : await import('./src/render/index.js');
        return mod.renderSections(html);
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
  },
});
