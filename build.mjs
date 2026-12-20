// Gallo Verde: build statico senza dipendenze.
// Legge content/*.json, genera le pagine in dist/ e copia gli asset.
// Uso: node build.mjs  (facoltativo: SITO_URL=https://.../ per un indirizzo diverso)

import { readFile, writeFile, mkdir, cp, rm, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pagine } from './src/pagine.mjs';

const root = new URL('.', import.meta.url).pathname;
const out = join(root, 'dist');

const leggiJSON = async (p) => JSON.parse(await readFile(join(root, p), 'utf8'));
const sito = await leggiJSON('content/sito.json');
// Indirizzo pubblico del sito: per un'anteprima (es. GitHub Pages) si passa SITO_URL,
// ad esempio SITO_URL=https://utente.github.io/GalloVerde/ node build.mjs
if (process.env.SITO_URL) sito.url = process.env.SITO_URL.replace(/\/?$/, '/');
const menu = await leggiJSON('content/menu.json');
const galloSVG = await readFile(join(root, 'assets/img/gallo.svg'), 'utf8');
const immagini = existsSync(join(root, 'assets/img/foto/manifest.json'))
  ? await leggiJSON('assets/img/foto/manifest.json')
  : {};

const ctx = { sito, menu, galloSVG, immagini, anno: new Date().getFullYear() };

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(join(root, 'assets'), join(out, 'assets'), { recursive: true });

for (const [file, render] of Object.entries(pagine)) {
  await writeFile(join(out, file), render(ctx));
}

// File di servizio
const base = sito.url.replace(/\/$/, '');
await writeFile(join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`);
await writeFile(join(out, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  ['', 'menu.html'].map((p) => `  <url><loc>${base}/${p}</loc></url>`).join('\n') +
  `\n</urlset>\n`);
await writeFile(join(out, 'site.webmanifest'), JSON.stringify({
  name: sito.nomeCompleto, short_name: sito.nome, start_url: './', display: 'browser',
  background_color: '#0E5C36', theme_color: '#0E5C36',
  icons: [{ src: 'assets/img/favicon.svg', type: 'image/svg+xml', sizes: 'any' }],
}, null, 2));

const files = await readdir(out);
console.log(`Gallo Verde: generati ${files.filter((f) => f.endsWith('.html')).length} file HTML in dist/`);
if (sito.anteprima) console.log('Nota: modalità anteprima attiva (content/sito.json → "anteprima": true).');
