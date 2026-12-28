// Gallo Verde: build statico senza dipendenze.
// Legge content/*.json e content/lingue/*.json, genera le pagine in dist/ e copia gli asset.
// La prima lingua di sito.json → "lingue" sta nella radice; le altre in dist/<codice>/.
// Uso: node build.mjs  (facoltativo: SITO_URL=https://.../ per un indirizzo diverso)

import { readFile, writeFile, mkdir, cp, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pagine, paginaNonTrovata } from './src/pagine.mjs';
import { urlAssoluto } from './src/parti.mjs';
import { controlla, stampa } from './src/pronto.mjs';
import { caricaLingue, creaTraduttore, traduciMenu, unisci, rapportoMancanti } from './src/lingue.mjs';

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

const { it, lingue } = await caricaLingue(root, sito.lingue?.length ? sito.lingue : ['it']);
const tutte = Object.fromEntries(lingue.map((l) => [l.codice, creaTraduttore(l, it)]));

// Fuori dall'anteprima non si pubblicano contenuti di esempio o non confermati
if (!sito.anteprima) {
  const esito = controlla(sito, menu, rapportoMancanti(lingue, sito, menu, it));
  if (esito.bloccanti.length) {
    stampa(esito);
    console.error('\nBuild fermato: "anteprima" è false ma il sito non è pronto. Completa i punti qui sopra o rimetti "anteprima": true.');
    process.exit(1);
  }
}

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(join(root, 'assets'), join(out, 'assets'), { recursive: true });

let generate = 0;
for (const lingua of lingue) {
  const ctx = {
    sito: unisci(sito, lingua.sito),
    menu: traduciMenu(menu, lingua.menu),
    galloSVG, immagini, anno: new Date().getFullYear(),
    lingua, lingue, it, tutte,
    t: tutte[lingua.codice],
    radice: lingua.cartella ? '../' : '',
  };
  const cartella = join(out, lingua.cartella);
  await mkdir(cartella, { recursive: true });
  for (const [file, render] of Object.entries(pagine)) {
    await writeFile(join(cartella, file), render(ctx));
    generate++;
  }
  if (lingua === lingue[0]) { await writeFile(join(out, '404.html'), paginaNonTrovata(ctx)); generate++; }
}

// File di servizio
const base = sito.url.replace(/\/$/, '');
await writeFile(join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`);
await writeFile(join(out, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
  lingue.flatMap((l) => ['index', 'menu', 'privacy'].map((p) => `  <url>\n    <loc>${urlAssoluto(sito, l, p)}</loc>\n` +
    [...lingue.map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${urlAssoluto(sito, a, p)}"/>`),
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${urlAssoluto(sito, lingue[0], p)}"/>`].join('\n') +
    `\n  </url>`)).join('\n') +
  `\n</urlset>\n`);
await writeFile(join(out, 'site.webmanifest'), JSON.stringify({
  name: sito.nomeCompleto, short_name: sito.nome, lang: lingue[0].hreflang, start_url: './', display: 'browser',
  background_color: '#0E5C36', theme_color: '#0E5C36',
  icons: [{ src: 'assets/img/favicon.svg', type: 'image/svg+xml', sizes: 'any' }],
}, null, 2));

console.log(`Gallo Verde: ${generate} pagine in ${lingue.length} lingue (${lingue.map((l) => l.codice).join(', ')}) in dist/`);
for (const { codice, mancanti } of rapportoMancanti(lingue, sito, menu, it)) {
  if (mancanti) console.log(`  ${codice}: ${mancanti} testi da tradurre, al loro posto c'è l'italiano → node scripts/testi-da-tradurre.mjs ${codice}`);
}
if (sito.anteprima) console.log('Nota: modalità anteprima attiva (content/sito.json → "anteprima": true).');
