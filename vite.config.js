import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Writes sw.js with the list of built files, so pages that load on demand also open offline.
const serviceWorker = {
  name: 'service-worker',
  apply: 'build',
  generateBundle: {
    order: 'post',
    handler(_, bundle) {
      const files = ['manifest.webmanifest', 'icon-192.png', ...Object.keys(bundle).filter((f) => f.startsWith('assets/'))];
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: `const FILES = ${JSON.stringify(files)};\n${readFileSync(new URL('src/sw.js', import.meta.url), 'utf8')}` });
    },
  },
};

// Relative base: the build works at a domain root and in a sub-folder such as GitHub Pages.
export default defineConfig({ base: './', plugins: [react(), serviceWorker] });
