import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { marked } from 'marked';

// Writes sw.js with the list of built files, so pages that load on demand also open offline.
// The guide's pictures and the portraits in the recap are left out: they are big, and are kept once seen.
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
        ...Object.keys(bundle).filter((f) => f.startsWith('assets/') && !/\.(png|jpg)$/.test(f)),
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
// Its list of contents, the first list in it, becomes data for the menu instead: [group, [[section, title], …]], …
const guide = {
  name: 'guide',
  transform(md, id) {
    if (!id.endsWith('.md')) return;
    const pictures = [];
    const tokens = marked.lexer(md);
    const list = tokens.find((t) => t.type === 'list');
    const contents = list.items.map(({ tokens: [group, topics] }) => [
      group.text,
      topics.items.map((topic) => topic.tokens[0].tokens[0]).map((link) => [link.href.slice(1), link.text]),
    ]);
    const html = marked
      .parser(tokens.filter((t) => t !== list && t.text !== '**Contents**'))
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
export const contents = ${JSON.stringify(contents)};
export default ${JSON.stringify(html)}.replace(/@@(\\d+)@@/g, (_, i) => [${pictures.map((_, i) => `p${i}`)}][i]);`,
      moduleType: 'js',
    };
  },
};

// The browser runs only the site's own code and talks only to the two chess sites and the visit
// counter (src/lib/count.js). Pictures of players come from Chess.com. Not while developing: Vite adds scripts of
// its own then. Styles need 'unsafe-inline' for the dropdowns, which write theirs into the page.
const contentPolicy = {
  name: 'content-policy',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      attrs: {
        'http-equiv': 'Content-Security-Policy',
        content: [
          "default-src 'self'",
          "script-src 'self' 'wasm-unsafe-eval'",
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data: https://images.chesscomfiles.com",
          "font-src 'self' data:",
          "connect-src 'self' https://api.chess.com https://lichess.org https://postgame.goatcounter.com",
          "object-src 'none'",
          "base-uri 'none'",
          "form-action 'none'",
        ].join('; '),
      },
      injectTo: 'head-prepend',
    },
  ],
};

// Relative base: the build works at a domain root and in a sub-folder such as GitHub Pages.
export default defineConfig({ base: './', plugins: [react(), guide, serviceWorker, contentPolicy] });
