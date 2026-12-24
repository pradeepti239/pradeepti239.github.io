// node scripts/build.mjs            builds dist/ for the Express server
// node scripts/build.mjs --watch    same, rebuilds on change and starts the server
// node scripts/build.mjs --static   builds docs/index.html, one file with the content inside, plus docs/photos/
import * as esbuild from 'esbuild';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { PHOTOS, withPhotos } from '../server/photos.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const isStatic = process.argv.includes('--static');
const watch = process.argv.includes('--watch');
const data = await withPhotos(JSON.parse(await readFile(`${root}data/portfolio.json`, 'utf8')));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const html = (await readFile(`${root}client/index.html`, 'utf8'))
  .replaceAll('{{name}}', () => esc(data.name))
  .replaceAll('{{summary}}', () => esc(data.summary));

const options = {
  entryPoints: [`${root}client/src/main.jsx`],
  bundle: true, minify: !watch, jsx: 'automatic', target: 'es2020',
  loader: { '.woff': 'dataurl' },
  define: { 'process.env.NODE_ENV': watch ? '"development"' : '"production"' },
  outdir: `${root}dist`, logLevel: 'info'
};

if (isStatic) {
  const { outputFiles } = await esbuild.build({ ...options, write: false, logLevel: 'error' });
  const text = (ext) => outputFiles.find((f) => f.path.endsWith(ext)).text;
  const js = text('.js').replace(/<\/script/gi, '<\\/script');
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  const page = html
    .replace('<link rel="stylesheet" href="main.css">', () => `<style>${text('.css')}</style>`)
    .replace('<script defer src="main.js"></script>', '')
    .replace('</body>', () => `<script>window.__PORTFOLIO__=${json}</script>\n<script>${js}</script>\n</body>`);
  await mkdir(`${root}docs`, { recursive: true });
  await writeFile(`${root}docs/index.html`, page);
  const photos = [...data.moments, ...data.talents].map((m) => m.photo).concat(data.portrait).filter(Boolean);
  if (photos.length) await mkdir(`${root}docs/photos`, { recursive: true });
  for (const photo of photos) await copyFile(`${PHOTOS}/${photo}`, `${root}docs/photos/${photo}`);
  console.log('Built docs/index.html');
} else {
  await mkdir(`${root}dist`, { recursive: true });
  await writeFile(`${root}dist/index.html`, html);
  if (watch) {
    await (await esbuild.context(options)).watch();
    await import('../server/index.js');
  } else await esbuild.build(options);
}
