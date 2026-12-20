// Parti comuni a tutte le pagine.
import { esc, jsonLD, indirizzoRiga, linkMappe, orariRaggruppati, giorniChiusura, GIORNI } from './dati.mjs';

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const versione = path => createHash('sha256')
  .update(readFileSync(new URL('../assets/' + path, import.meta.url)))
  .digest('hex').slice(0, 12);
const CSS_V = versione('css/sito.css');
const JS_V = versione('js/sito.js');

// Il gallo: disegno a linea (assets/img/gallo.svg). Con disegna=true ogni tratto viene animato.
export const gallo = (svg, { classe = '', disegna = false, etichetta = '' } = {}) => {
  let interno = svg.slice(svg.indexOf('>') + 1, svg.lastIndexOf('</svg>')).replace(/<!--.*?-->/g, '');
  if (disegna) {
    let i = 0;
    interno = interno.replace(/<path /g, () => `<path pathLength="1" style="--i:${i++}" `);
  }
  const a11y = etichetta ? `role="img" aria-label="${esc(etichetta)}"` : 'aria-hidden="true" focusable="false"';
  return `<svg class="gallo ${classe}${disegna ? ' gallo--disegna' : ''}" viewBox="0 0 240 240" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" ${a11y}>${interno}</svg>`;
};

// Solo la testa del gallo, per marchio piccolo e favicon
export const testaGallo = (classe = '') => `<svg class="testa ${classe}" viewBox="140 30 74 74" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M150 52c-3-9 3-15 9-10c0-10 9-13 13-5c3-9 13-9 14 0c6-6 14-1 10 8"/><path d="M150 56c4-6 14-9 24-7c10 2 17 9 19 17"/><path d="M193 66l15 5l-16 5"/><circle cx="178" cy="62" r="3.4" fill="currentColor" stroke="none"/><path d="M188 80c3 9 0 17-7 17c-6 0-7-8-3-15"/><path d="M150 56c-8 14-10 30-6 44"/><path d="M182 82c-2 14-1 24 4 36"/></svg>`;

export const freccia = `<svg class="freccia" viewBox="0 0 24 12" aria-hidden="true" focusable="false"><path d="M0 6h22M17 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`;

// Fotografia con didascalia. Se manca il file, un segnaposto disegnato.
export const foto = (ctx, chiave, { classe = '', sizes = '100vw', priorita = false, didascalia = true } = {}) => {
  const f = ctx.sito.foto[chiave];
  if (!f) return '';
  const img = f.src ? ctx.immagini[f.src] : null;
  const cap = didascalia && f.didascalia ? `<figcaption>${esc(f.didascalia)}</figcaption>` : '';
  if (img) {
    const srcset = img.varianti.map((v) => `assets/img/foto/${v.file} ${v.w}w`).join(', ');
    const esempio = ctx.sito.anteprima && f.esempio ? '<span class="foto__esempio">Foto di esempio</span>' : '';
    return `<figure class="foto ${classe}"><div class="foto__cornice"><img src="assets/img/foto/${img.predefinita}" srcset="${srcset}" sizes="${sizes}" width="${img.w}" height="${img.h}" alt="${esc(f.alt)}" ${priorita ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" style="--fuoco:${esc(f.fuoco || '50% 50%')}">${esempio}</div>${cap}</figure>`;
  }
  const nota = ctx.sito.anteprima ? `<span class="foto__nota"><b>Foto da realizzare</b>${esc(f.scatto || '')}</span>` : '';
  return `<figure class="foto foto--vuota ${classe}"><div class="foto__cornice" role="img" aria-label="${esc(f.alt)}">${gallo(ctx.galloSVG, { classe: 'foto__gallo' })}${nota}</div>${cap}</figure>`;
};

export const head = (ctx, { titolo, descrizione, pagina }) => {
  const { sito } = ctx;
  const base = sito.url.replace(/\/$/, '');
  const url = pagina === 'index' ? `${base}/` : `${base}/${pagina}.html`;
  // La 404 può essere servita a qualsiasi profondità: <base> tiene validi i percorsi relativi
  const radice = `${new URL(sito.url).pathname.replace(/\/?$/, '/')}`;
  return `<!DOCTYPE html>
<html lang="it" data-momento="giorno">
<head>
<meta charset="utf-8">
${pagina === '404' ? `<base href="${esc(radice)}">\n` : ''}${sito.anteprima ? '<meta name="robots" content="noindex">\n' : ''}<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(titolo)}</title>
<meta name="description" content="${esc(descrizione)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#0E5C36">
<meta property="og:type" content="restaurant">
<meta property="og:locale" content="it_IT">
<meta property="og:site_name" content="${esc(sito.nomeCompleto)}">
<meta property="og:title" content="${esc(titolo)}">
<meta property="og:description" content="${esc(descrizione)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${base}/assets/img/condivisione.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="manifest" href="site.webmanifest">
<link rel="preload" href="assets/fonts/sofia-sans-extra-condensed.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/sofia-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/sito.css?v=${CSS_V}">
<script type="application/ld+json">${jsonLD(sito)}</script>
<script>document.documentElement.classList.add('js')</script>
</head>`;
};

// Dati per lo stato "aperto ora", letti da assets/js/sito.js
export const datiOrari = (sito) => `<script type="application/json" id="dati-orari">${JSON.stringify({
  fuso: sito.orari.fusoOrario,
  settimana: sito.orari.settimana,
  chiusure: sito.orari.chiusure || [],
}).replace(/</g, '\\u003c')}</script>`;

export const striscia = (ctx) => {
  const { sito } = ctx;
  const t = sito.telefoni[0];
  const chiusi = giorniChiusura(sito.orari.settimana);
  const statico = `Pranzo e cena${chiusi.length ? ` · ${chiusi.join(', ')} chiuso` : ''}`;
  return `<div class="striscia" role="status" aria-live="polite">
  <div class="striscia__in">
    <p class="striscia__stato"><span class="spia" aria-hidden="true"></span><span data-stato="breve">${esc(statico)}</span></p>
    <p class="striscia__tel"><a href="tel:${t.tel}"><span class="solo-largo">Prenota </span>${esc(t.numero)}</a></p>
  </div>
</div>`;
};

const VOCI = [
  ['menu', 'menu.html', 'Menù'],
  ['pizze', 'menu.html#pizzeria', 'Pizze'],
  ['storia', 'index.html#storia', 'Storia'],
  ['orari', 'index.html#orari', 'Orari'],
  ['dove', 'index.html#dove', 'Dove siamo'],
];

export const testata = (ctx, attiva) => `<a class="salta" href="#contenuto">Vai al contenuto</a>
${striscia(ctx)}
<header class="testata">
  <div class="testata__in">
    <a class="marchio" href="index.html" aria-label="${esc(ctx.sito.nome)}, pagina iniziale">${testaGallo('marchio__testa')}<span class="marchio__nome">Gallo Verde</span></a>
    <nav class="nav" aria-label="Principale">
      <ul>
        ${VOCI.map(([k, href, label]) => `<li><a href="${href}"${k === attiva ? ' aria-current="page"' : ''}>${label}</a></li>`).join('')}
        <li><a class="nav__prenota" href="index.html#prenota">Prenota</a></li>
      </ul>
    </nav>
    <button class="apri-indice" type="button" aria-expanded="false" aria-controls="indice"><span>Indice</span><i aria-hidden="true"></i></button>
  </div>
</header>
${indice(ctx)}`;

// Pannello di navigazione per schermi piccoli
const indice = (ctx) => {
  const { sito } = ctx;
  return `<div class="indice" id="indice" hidden>
  <div class="indice__in">
    <nav aria-label="Indice">
      <ul>
        <li><a href="index.html">Inizio</a></li>
        ${VOCI.map(([, href, label]) => `<li><a href="${href}">${label}</a></li>`).join('')}
        <li><a href="index.html#prenota">Prenota</a></li>
      </ul>
    </nav>
    <div class="indice__piede">
      ${sito.telefoni.map((t) => `<a href="tel:${t.tel}">${esc(t.numero)}</a>`).join('')}
      <span>${esc(sito.indirizzo.via)}<br>${esc(sito.indirizzo.comune)} (${esc(sito.indirizzo.provincia)})</span>
    </div>
    ${gallo(ctx.galloSVG, { classe: 'indice__gallo' })}
  </div>
</div>`;
};

// Barra fissa in basso, solo su telefono
export const barra = (ctx, attiva) => {
  const { sito } = ctx;
  const m = linkMappe(sito);
  return `<nav class="barra" aria-label="Azioni rapide">
  <a href="tel:${sito.telefoni[0].tel}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.5h3l1.5 4-2 1.3a9 9 0 0 0 4.7 4.7l1.3-2 4 1.5v3c0 .8-.7 1.5-1.5 1.5C9 16.5 3.5 11 3.5 4c0-.8.7-1.5 1.5-1.5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>Chiama</a>
  <a href="${attiva === 'menu' ? 'index.html#orari' : 'menu.html'}">${attiva === 'menu'
    ? '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 5.5V10l3 2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>Orari'
    : '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4.5h12M4 10h12M4 15.5h8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>Menù'}</a>
  <a href="${m.indicazioni}" rel="noopener"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 18s5.5-5.2 5.5-9.5a5.5 5.5 0 0 0-11 0C4.5 12.8 10 18 10 18z" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="10" cy="8.5" r="2" fill="currentColor"/></svg>Indicazioni</a>
</nav>`;
};

export const piede = (ctx) => {
  const { sito, anno } = ctx;
  const gruppi = orariRaggruppati(sito.orari.settimana);
  const social = Object.entries(sito.social || {}).filter(([, v]) => v);
  return `<footer class="piede">
  <div class="piede__in">
    <div class="piede__insegna">
      ${gallo(ctx.galloSVG, { classe: 'piede__gallo' })}
      <p class="piede__nome">Gallo Verde</p>
      <p class="piede__sotto">Ristorante e pizzeria${sito.storia.annoApertura ? ` dal ${esc(sito.storia.annoApertura)}` : ''}</p>
    </div>
    <div class="piede__col">
      <h2>Indirizzo</h2>
      <p>${esc(sito.indirizzo.via)}<br>${esc(sito.indirizzo.cap || '')} ${esc(sito.indirizzo.comune)} (${esc(sito.indirizzo.provincia)})<br>${esc(sito.indirizzo.zona)}</p>
    </div>
    <div class="piede__col">
      <h2>Telefono</h2>
      <p>${sito.telefoni.map((t) => `<a href="tel:${t.tel}">${esc(t.numero)}</a>`).join('<br>')}<br><a href="mailto:${esc(sito.email)}">${esc(sito.email)}</a></p>
    </div>
    <div class="piede__col">
      <h2>Orari</h2>
      <dl class="piede__orari">${gruppi.map((g) => `<dt>${esc(g.etichetta)}</dt><dd>${g.chiuso ? 'chiuso' : g.testo.split(' · ').map(esc).join('<br>')}</dd>`).join('')}</dl>
    </div>
  </div>
  <div class="piede__fondo">
    <p>© ${anno} ${esc(sito.nomeCompleto)}${sito.partitaIva ? ` · P. IVA ${esc(sito.partitaIva)}` : ''}</p>
    ${social.length ? `<p>${social.map(([k, v]) => `<a href="${esc(v)}" rel="noopener">${k === 'facebook' ? 'Facebook' : 'Instagram'}</a>`).join(' · ')}</p>` : ''}
    <p>Questo sito non usa cookie né sistemi di tracciamento.</p>
  </div>
</footer>`;
};

export const etichettaAnteprima = (ctx) => ctx.sito.anteprima
  ? `<aside class="anteprima" aria-label="Anteprima"><b>Anteprima</b> Contenuti e foto da confermare</aside>` : '';

export const coda = (ctx, attiva) => `${barra(ctx, attiva)}
${etichettaAnteprima(ctx)}
${datiOrari(ctx.sito)}
<script src="assets/js/sito.js?v=${JS_V}" defer></script>
</body>
</html>
`;

export { GIORNI };
