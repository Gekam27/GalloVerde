// Parti comuni a tutte le pagine.
// ctx.t() restituisce i testi nella lingua della pagina; ctx.radice ('' o '../')
// porta dalla cartella della lingua alla radice del sito, dove stanno gli asset.
import { esc, jsonLD, indirizzoRiga, linkMappe, orariRaggruppati, giorniChiusura, GIORNI } from './dati.mjs';

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

// Versione di stili e script ricavata dal contenuto: cambia solo quando cambia il file
const versione = (path) => createHash('sha256')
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

// Il numero come lo compone chi chiama: fuori dalle pagine italiane, con +39 davanti
export const numero = (ctx, tel) =>
  (ctx.lingua.codice !== 'it' && tel.tel.startsWith('+39') ? `+39 ${tel.numero}` : tel.numero);

// Indirizzo di una pagina in un'altra lingua, relativo alla pagina corrente
export const hrefLingua = (ctx, l, pagina) =>
  `${ctx.radice}${l.cartella}${pagina === 'index' ? '' : `${pagina}.html`}` || './';

// Indirizzo assoluto (canonical, hreflang, sitemap)
export const urlAssoluto = (sito, l, pagina) =>
  `${sito.url.replace(/\/$/, '')}/${l.cartella}${pagina === 'index' ? '' : `${pagina}.html`}`;

// Fotografia con didascalia. Se manca il file, un segnaposto disegnato.
export const foto = (ctx, chiave, { classe = '', sizes = '100vw', priorita = false, didascalia = true } = {}) => {
  const { t, radice } = ctx;
  const f = ctx.sito.foto[chiave];
  if (!f) return '';
  const img = f.src ? ctx.immagini[f.src] : null;
  const cap = didascalia && f.didascalia ? `<figcaption>${esc(f.didascalia)}</figcaption>` : '';
  if (img) {
    const srcset = img.varianti.map((v) => `${radice}assets/img/foto/${v.file} ${v.w}w`).join(', ');
    const esempio = ctx.sito.anteprima && f.esempio ? `<span class="foto__esempio">${esc(t('fotoEsempio'))}</span>` : '';
    return `<figure class="foto ${classe}"><div class="foto__cornice"><img src="${radice}assets/img/foto/${img.predefinita}" srcset="${srcset}" sizes="${sizes}" width="${img.w}" height="${img.h}" alt="${esc(f.alt)}" ${priorita ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" style="--fuoco:${esc(f.fuoco || '50% 50%')}">${esempio}</div>${cap}</figure>`;
  }
  // A sito pubblicato non si mostrano riquadri vuoti
  if (!ctx.sito.anteprima) return '';
  // La descrizione dello scatto da fare è una nota per chi cura il sito: solo in italiano
  const scatto = ctx.lingua.codice === 'it' ? esc(f.scatto || '') : '';
  const nota = ctx.sito.anteprima ? `<span class="foto__nota"><b>${esc(t('fotoDaRealizzare'))}</b>${scatto}</span>` : '';
  return `<figure class="foto foto--vuota ${classe}"><div class="foto__cornice" role="img" aria-label="${esc(f.alt)}">${gallo(ctx.galloSVG, { classe: 'foto__gallo' })}${nota}</div>${cap}</figure>`;
};

export const head = (ctx, { titolo, descrizione, pagina }) => {
  const { sito, lingua, lingue, t, radice } = ctx;
  const url = urlAssoluto(sito, lingua, pagina);
  const tradotta = pagina !== '404';
  // La 404 può essere servita a qualsiasi profondità: <base> tiene validi i percorsi relativi
  const base = `${new URL(sito.url).pathname.replace(/\/?$/, '/')}`;
  const alternative = tradotta ? [
    ...lingue.map((l) => `<link rel="alternate" hreflang="${l.hreflang}" href="${urlAssoluto(sito, l, pagina)}">`),
    `<link rel="alternate" hreflang="x-default" href="${urlAssoluto(sito, lingue[0], pagina)}">`,
  ].join('\n') : '';
  return `<!DOCTYPE html>
<html lang="${lingua.hreflang}" data-momento="giorno">
<head>
<meta charset="utf-8">
${pagina === '404' ? `<base href="${esc(base)}">\n` : ''}${sito.anteprima ? '<meta name="robots" content="noindex">\n' : ''}<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(titolo)}</title>
<meta name="description" content="${esc(descrizione)}">
${tradotta ? `<link rel="canonical" href="${url}">\n${alternative}\n` : ''}<meta name="theme-color" content="#0E5C36">
<meta property="og:type" content="restaurant">
<meta property="og:locale" content="${lingua.og}">
${tradotta ? lingue.filter((l) => l !== lingua).map((l) => `<meta property="og:locale:alternate" content="${l.og}">`).join('\n') + '\n' : ''}<meta property="og:site_name" content="${esc(sito.nomeCompleto)}">
<meta property="og:title" content="${esc(titolo)}">
<meta property="og:description" content="${esc(descrizione)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${sito.url.replace(/\/$/, '')}/assets/img/condivisione.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${radice}assets/img/favicon.svg" type="image/svg+xml">
<link rel="manifest" href="${radice}site.webmanifest">
<link rel="preload" href="${radice}assets/fonts/sofia-sans-extra-condensed.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${radice}assets/fonts/sofia-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${radice}assets/css/sito.css?v=${CSS_V}">
<script type="application/ld+json">${jsonLD(sito, {
    url: urlAssoluto(sito, lingua, 'index'),
    menu: urlAssoluto(sito, lingua, 'menu'),
    cucine: t.voce('cucine'),
    lingua: lingua.hreflang,
  })}</script>
<script>document.documentElement.classList.add('js')</script>
</head>`;
};

const json = (dati) => JSON.stringify(dati).replace(/</g, '\\u003c');

// Dati per lo stato "aperto ora", letti da assets/js/sito.js
const datiOrari = (sito) => `<script type="application/json" id="dati-orari">${json({
  fuso: sito.orari.fusoOrario,
  settimana: sito.orari.settimana,
  chiusure: (sito.orari.chiusure || []).map(({ dal, al, nota }) => ({ dal, al, nota })),
})}</script>`;

// I testi che servono allo script, nella lingua della pagina
const PER_LO_SCRIPT = /^(stato|quando|oraItalia|verso|canta|esito|indice$|chiudi$|giorniFrase$|piatti$|vuotoTitolo$)/;
const testiScript = (ctx) => {
  const testi = Object.fromEntries(Object.keys(ctx.it.testi).filter((k) => PER_LO_SCRIPT.test(k)).map((k) => [k, ctx.t.voce(k)]));
  return `<script type="application/json" id="testi-js">${json({ locale: ctx.lingua.locale, ...testi })}</script>`;
};

// Per l'invito a cambiare lingua: ogni lingua si presenta con le sue parole
const datiLingue = (ctx, pagina) => `<script type="application/json" id="dati-lingue">${json({
  attuale: ctx.lingua.codice,
  lingue: ctx.lingue.map((l) => ({
    codice: l.codice,
    hreflang: l.hreflang,
    href: hrefLingua(ctx, l, pagina === '404' ? 'index' : pagina),
    invito: ctx.tutte[l.codice]('invito'),
    vai: ctx.tutte[l.codice]('invitoVai'),
    chiudi: ctx.tutte[l.codice]('invitoChiudi'),
  })),
})}</script>`;

// Scelta della lingua: sigle nella striscia e nell'indice, nomi interi nel piè di pagina
// Nella striscia è un semplice elenco (la navigazione delle lingue vera e propria è nel piè di pagina)
export const lingueNav = (ctx, pagina, { classe, nomi = false, tag = 'nav' } = {}) => `<${tag} class="lingue ${classe}"${tag === 'nav' ? ` aria-label="${esc(ctx.t('lingua'))}"` : ''}>
  <ul>${ctx.lingue.map((l) => `<li><a href="${hrefLingua(ctx, l, pagina === '404' ? 'index' : pagina)}" hreflang="${l.hreflang}" lang="${l.hreflang}" data-lingua="${l.codice}"${l === ctx.lingua ? ' aria-current="true"' : ''}${nomi ? '' : ` title="${esc(l.nome)}"`}>${nomi ? esc(l.nome) : `<span aria-hidden="true">${esc(l.sigla)}</span><span class="visivamente-nascosto">${esc(l.nome)}</span>`}</a></li>`).join('')}</ul>
</${tag}>`;

export const striscia = (ctx, pagina) => {
  const { sito, t } = ctx;
  const tel = sito.telefoni[0];
  const chiusi = giorniChiusura(sito.orari.settimana, t.voce('giorni'));
  const statico = `${t('strisciaPranzoCena')}${chiusi.length ? ` · ${t('strisciaChiuso', { giorni: t.elenco(chiusi) })}` : ''}`;
  return `<div class="striscia" role="region" aria-label="${esc(t('azioniRapide'))}">
  <div class="striscia__in">
    <p class="striscia__stato" role="status" aria-live="polite"><span class="spia" aria-hidden="true"></span><span data-stato="breve">${esc(statico)}</span></p>
    ${lingueNav(ctx, pagina, { classe: 'lingue--striscia', tag: 'div' })}
    <p class="striscia__tel"><a href="tel:${tel.tel}"><span class="solo-largo">${esc(t('strisciaPrenota'))} </span>${esc(numero(ctx, tel))}</a></p>
  </div>
</div>`;
};

const voci = (t) => [
  ['menu', 'menu.html', t('navMenu')],
  ['pizze', 'menu.html#pizzeria', t('navPizze')],
  ['storia', 'index.html#storia', t('navStoria')],
  ['orari', 'index.html#orari', t('navOrari')],
  ['dove', 'index.html#dove', t('navDove')],
];

export const testata = (ctx, attiva, pagina) => {
  const { t } = ctx;
  return `<a class="salta" href="#contenuto">${esc(t('salta'))}</a>
${striscia(ctx, pagina)}
<header class="testata">
  <div class="testata__in">
    <a class="marchio" href="index.html" aria-label="${esc(t('marchioEtichetta', { nome: ctx.sito.nome }))}">${testaGallo('marchio__testa')}<span class="marchio__nome">Gallo Verde</span></a>
    <nav class="nav" aria-label="${esc(t('navPrincipale'))}">
      <ul>
        ${voci(t).map(([k, href, label]) => `<li><a href="${href}"${k === attiva ? ' aria-current="page"' : ''}>${esc(label)}</a></li>`).join('')}
        <li><a class="nav__prenota" href="index.html#prenota">${esc(t('navPrenota'))}</a></li>
      </ul>
    </nav>
    <button class="apri-indice" type="button" aria-expanded="false" aria-controls="indice"><span>${esc(t('indice'))}</span><i aria-hidden="true"></i></button>
  </div>
</header>
${indice(ctx, pagina)}`;
};

// Pannello di navigazione per schermi piccoli
const indice = (ctx, pagina) => {
  const { sito, t } = ctx;
  return `<div class="indice" id="indice" hidden>
  <div class="indice__in">
    <nav aria-label="${esc(t('indice'))}">
      <ul>
        <li><a href="index.html">${esc(t('navInizio'))}</a></li>
        ${voci(t).map(([, href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join('')}
        <li><a href="index.html#prenota">${esc(t('navPrenota'))}</a></li>
      </ul>
    </nav>
    ${lingueNav(ctx, pagina, { classe: 'lingue--indice' })}
    <div class="indice__piede">
      ${sito.telefoni.map((tel) => `<a href="tel:${tel.tel}">${esc(numero(ctx, tel))}</a>`).join('')}
      <span>${esc(sito.indirizzo.via)}<br>${esc(sito.indirizzo.comune)} (${esc(sito.indirizzo.provincia)})</span>
    </div>
    ${gallo(ctx.galloSVG, { classe: 'indice__gallo' })}
  </div>
</div>`;
};

// Barra fissa in basso, solo su telefono
const barra = (ctx, attiva) => {
  const { sito, t } = ctx;
  const m = linkMappe(sito);
  return `<nav class="barra" aria-label="${esc(t('azioniRapide'))}">
  <a href="tel:${sito.telefoni[0].tel}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.5h3l1.5 4-2 1.3a9 9 0 0 0 4.7 4.7l1.3-2 4 1.5v3c0 .8-.7 1.5-1.5 1.5C9 16.5 3.5 11 3.5 4c0-.8.7-1.5 1.5-1.5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>${esc(t('chiama'))}</a>
  <a href="${attiva === 'menu' ? 'index.html#orari' : 'menu.html'}">${attiva === 'menu'
    ? `<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 5.5V10l3 2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>${esc(t('navOrari'))}`
    : `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4.5h12M4 10h12M4 15.5h8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>${esc(t('navMenu'))}`}</a>
  <a href="${m.indicazioni}" rel="noopener"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 18s5.5-5.2 5.5-9.5a5.5 5.5 0 0 0-11 0C4.5 12.8 10 18 10 18z" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="10" cy="8.5" r="2" fill="currentColor"/></svg>${esc(t('indicazioni'))}</a>
</nav>`;
};

export const piede = (ctx, pagina) => {
  const { sito, anno, t } = ctx;
  const gruppi = orariRaggruppati(sito.orari.settimana, t.voce('giorni'), t.voce('giorniBrevi'));
  const social = Object.entries(sito.social || {}).filter(([, v]) => v);
  const autore = sito.autore;
  return `<footer class="piede">
  <div class="piede__in">
    <div class="piede__insegna">
      ${gallo(ctx.galloSVG, { classe: 'piede__gallo' })}
      <p class="piede__nome">Gallo Verde</p>
      <p class="piede__sotto">${esc(sito.storia.annoApertura ? t('piedeDal', { anno: sito.storia.annoApertura }) : t('piedeSotto'))}</p>
    </div>
    <div class="piede__col">
      <h2>${esc(t('piedeIndirizzo'))}</h2>
      <p>${esc(sito.indirizzo.via)}<br>${esc(sito.indirizzo.cap || '')} ${esc(sito.indirizzo.comune)} (${esc(sito.indirizzo.provincia)})<br>${esc(sito.indirizzo.zona)}${ctx.lingua.codice !== 'it' ? `, ${esc(t('paese'))}` : ''}</p>
    </div>
    <div class="piede__col">
      <h2>${esc(t('piedeTelefono'))}</h2>
      <p>${sito.telefoni.map((tel) => `<a href="tel:${tel.tel}">${esc(numero(ctx, tel))}</a>`).join('<br>')}<br><a href="mailto:${esc(sito.email)}">${esc(sito.email)}</a></p>
    </div>
    <div class="piede__col">
      <h2>${esc(t('piedeOrari'))}</h2>
      <dl class="piede__orari">${gruppi.map((g) => `<dt>${esc(g.etichetta)}</dt><dd>${g.chiuso ? esc(t('chiusoMinuscolo')) : g.testo.split(' · ').map(esc).join('<br>')}</dd>`).join('')}</dl>
    </div>
  </div>
  <div class="piede__fondo">
    ${lingueNav(ctx, pagina, { classe: 'lingue--piede', nomi: true })}
    <div class="piede__legale">
      <p>© ${anno} ${esc(sito.ragioneSociale || sito.nomeCompleto)}${sito.partitaIva ? ` · ${esc(t('partitaIva'))} ${esc(sito.partitaIva)}` : ''}</p>
      ${social.length ? `<p>${social.map(([k, v]) => `<a href="${esc(v)}" rel="noopener">${k === 'facebook' ? 'Facebook' : 'Instagram'}</a>`).join(' · ')}</p>` : ''}
      <p class="piede__note"><span>${esc(t('piedeCookie'))}</span><a href="privacy.html">${esc(t('privacyTitolo'))}</a>${autore?.nome ? `<span class="piede__autore" lang="en">${esc(autore.testo || 'Created by')} <a href="${esc(autore.url)}" rel="author noopener">${esc(autore.nome)}</a></span>` : ''}</p>
    </div>
  </div>
</footer>`;
};

const etichettaAnteprima = (ctx) => ctx.sito.anteprima
  ? `<aside class="anteprima" aria-label="${esc(ctx.t('anteprima'))}"><b>${esc(ctx.t('anteprima'))}</b> ${esc(ctx.t('anteprimaTesto'))}</aside>` : '';

export const coda = (ctx, attiva, pagina) => `${barra(ctx, attiva)}
${etichettaAnteprima(ctx)}
${datiOrari(ctx.sito)}
${testiScript(ctx)}
${datiLingue(ctx, pagina)}
<script src="${ctx.radice}assets/js/sito.js?v=${JS_V}" defer></script>
</body>
</html>
`;

export { GIORNI };
