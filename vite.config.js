import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { marked } from 'marked';

// Writes sw.js with the list of built files, so pages that load on demand also open offline.
// The guide's pictures are left out: they are big, and are kept once seen.
const serviceWorker = {
  name: 'service-worker',
  apply: 'build',
  generateBundle: {
    order: 'post',
    handler(_, bundle) {
      const files = [
        'manifest.webmanifest',
        'icons/app-192.png',
        'icons/favicon.svg',
        ...Object.keys(bundle).filter((f) => f.startsWith('assets/') && !f.endsWith('.png')),
      ];
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: `const FILES = ${JSON.stringify(files)};\n${readFileSync(new URL('src/sw.js', import.meta.url), 'utf8')}`,
      });
    },
  },
};

// Turns GUIDE.md into HTML for the guide page, so the app and GitHub show the same text.
const guide = {
  name: 'guide',
  transform(md, id) {
    if (!id.endsWith('.md')) return;
    const pictures = [];
    const html = marked
      .parse(md)
      // The same section names as on GitHub. The g- keeps them apart from the app's own ids.
      .replace(
        /<h2>(.*?)<\/h2>/g,
        (_, title) =>
          `<h2 id="g-${title
            .toLowerCase()
            .replace(/&#?\w+;|[^\w\s-]/g, '')
            .replace(/\s/g, '-')}">${title}</h2>`,
      )
      .replaceAll('href="#', 'href="#/guide/')
      .replaceAll('href="README.md"', 'href="https://github.com/Kolosidis/postgame#readme"')
      .replaceAll('<table>', '<div class="wide-table"><table>')
      .replaceAll('</table>', '</table></div>')
      // The size is in the file, so the page does not jump while pictures load.
      .replace(/<img src="(docs\/images\/[\w-]+\.png)"/g, (_, src) => {
        const png = readFileSync(new URL(src, import.meta.url));
        return `<img loading="lazy" width="${png.readUInt32BE(16)}" height="${png.readUInt32BE(20)}" src="@@${pictures.push(src) - 1}@@"`;
      })
      .replace(/( width="\d+" height="\d+" src="[^"]+" alt="[^"]*") width="\d+"/g, '$1');
    return {
      code: `${pictures.map((src, i) => `import p${i} from './${src}';`).join('\n')}
export default ${JSON.stringify(html)}.replace(/@@(\\d+)@@/g, (_, i) => [${pictures.map((_, i) => `p${i}`)}][i]);`,
      moduleType: 'js',
    };
  },
};

// Relative base: the build works at a domain root and in a sub-folder such as GitHub Pages.
export default defineConfig({ base: './', plugins: [react(), guide, serviceWorker] });
