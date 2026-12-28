// Le pagine del sito. Ogni funzione riceve ctx con i dati già nella lingua della pagina.
import { esc, GIORNI, fasceTesto, indirizzoRiga, linkMappe, prezzo, litri, allergeni, giorniChiusura } from './dati.mjs';
import { head, testata, piede, coda, gallo, foto, freccia, numero, linkSocial } from './parti.mjs';

const SEGNI = { vegetariano: 'segnoVegetariano', pesce: 'segnoPesce', piccante: 'segnoPiccante' };

const notaAnteprima = (ctx, testo, classe = '') => ctx.sito.anteprima ? `<p class="nota-anteprima ${classe}">${esc(testo)}</p>` : '';

// Data AAAA-MM-GG scritta nella lingua della pagina
const data = (ctx, iso) => new Intl.DateTimeFormat(ctx.lingua.locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
  .format(new Date(`${iso}T12:00:00Z`));

/* ------------------------------------------------------------------ */
/* Inizio                                                              */
/* ------------------------------------------------------------------ */
const index = (ctx) => {
  const { sito, menu, t, lingua } = ctx;
  const t0 = sito.telefoni[0];
  const mappe = linkMappe(sito);
  const nomiGiorni = t.voce('giorni');
  const chiusi = giorniChiusura(sito.orari.settimana, nomiGiorni);
  const cucina = menu.sezioni.find((s) => s.id === 'cucina');
  const pizzeria = menu.sezioni.find((s) => s.id === 'pizzeria');
  const nomiPizze = pizzeria.categorie.map((c, i) => (i && lingua.minuscoleElenco ? c.titolo.toLocaleLowerCase(lingua.locale) : c.titolo));
  const totPizze = pizzeria.categorie.reduce((n, c) => n + c.piatti.length, 0);
  const anni = sito.storia.anni;
  const estero = lingua.codice !== 'it';

  return `${head(ctx, {
    titolo: t('metaTitoloInizio', { nome: sito.nomeCompleto }),
    descrizione: sito.descrizione,
    pagina: 'index',
  })}
<body class="p-inizio">
${testata(ctx, 'inizio', 'index')}
<main id="contenuto">

  <section class="insegna" aria-labelledby="insegna-titolo">
    <div class="insegna__in">
      <h1 id="insegna-titolo" class="insegna__nome" lang="it"><span class="insegna__gallo-parola">Gallo</span> <span class="insegna__verde-parola">Verde</span></h1>
      <div class="insegna__gallo"><img class="gallo" src="${ctx.radice}assets/img/gallo-crema.svg" width="760" height="842" alt=""></div>
      ${foto(ctx, 'sala', { classe: 'insegna__foto', priorita: true, didascalia: false, sizes: '(max-width: 760px) 100vw, 46vw' })}
      <div class="insegna__testo">
        <p class="insegna__lede">${esc(t('inizioLede', { anni }))}</p>
        <div class="insegna__azioni">
          <a class="bottone" href="tel:${t0.tel}"><span>${esc(t('prenotaTavolo'))}</span></a>
          <a class="link-freccia link-freccia--chiaro" href="menu.html">${esc(t('sfogliaMenu'))} ${freccia}</a>
          ${linkSocial(ctx, { classe: 'insegna__social' })}
        </div>
      </div>
    </div>
  </section>

  <section class="cucina" id="cucina" aria-labelledby="cucina-titolo">
    <div class="cucina__in griglia">
      ${foto(ctx, 'pesce', { classe: 'cucina__foto', sizes: '(min-width: 900px) 45vw, 100vw' })}
      <div class="cucina__testo">
        <h2 id="cucina-titolo" class="titolo-insegna">${esc(t('cucinaTitolo'))}</h2>
        <p class="lede">${esc(cucina.sottotitolo)}.</p>
        <p>${esc(t('cucinaTesto'))}</p>
        <ul class="elenco-righe">
          ${cucina.categorie.map((c) => `<li><a href="menu.html#${c.id}"><span>${esc(c.titolo)}</span>${freccia}</a></li>`).join('')}
        </ul>
      </div>
    </div>
  </section>

  <section class="pizzeria" id="pizzeria" aria-labelledby="pizzeria-titolo">
    ${foto(ctx, 'pizza', { classe: 'pizzeria__foto', sizes: '100vw' })}
    <div class="pizzeria__tavola">
      <h2 id="pizzeria-titolo" class="titolo-insegna">${esc(t('pizzeriaTitolo'))}</h2>
      <p class="lede">${esc(pizzeria.sottotitolo)}.</p>
      <p>${esc(t('pizzeriaTesto', { categorie: t.elenco(nomiPizze), pizze: t.n('pizze', totPizze) }))}</p>
      <a class="link-freccia" href="menu.html#pizzeria">${esc(t('tuttePizze'))} ${freccia}</a>
    </div>
  </section>

  <section class="storia" id="storia" aria-labelledby="storia-titolo">
    <div class="storia__in griglia">
      <div class="storia__margine">
        <p class="storia__anni">${esc(sito.storia.annoApertura ? t('storiaDal', { anno: sito.storia.annoApertura }) : t('storiaDa', { anni }))}</p>
        ${gallo(ctx.galloSVG, { classe: 'storia__gallo' })}
      </div>
      <div class="storia__testo">
        <h2 id="storia-titolo" class="titolo-sezione">${esc(t('storiaTitolo'))}</h2>
        <p class="storia__grande">${esc(t('storiaTesto', { anni }))}</p>
        <p class="storia__corpo">${esc(t('storiaCorpo'))}</p>
        ${notaAnteprima(ctx, t('storiaNotaAnteprima'))}
      </div>
      ${['famiglia', 'archivio1', 'archivio2'].some((k) => sito.anteprima || sito.foto[k]?.src) ? `<div class="storia__album">
        ${foto(ctx, 'famiglia', { classe: 'storia__foto storia__foto--a', sizes: '(min-width: 900px) 46vw, 90vw' })}
        ${foto(ctx, 'archivio1', { classe: 'storia__foto storia__foto--b', sizes: '(min-width: 900px) 20vw, 60vw' })}
        ${foto(ctx, 'archivio2', { classe: 'storia__foto storia__foto--c', sizes: '(min-width: 900px) 20vw, 60vw' })}
      </div>` : ''}
    </div>
  </section>

  <section class="orari" id="orari" aria-labelledby="orari-titolo">
    <div class="orari__in griglia">
      <div class="orari__ora">
        <h2 id="orari-titolo" class="titolo-sezione">${esc(t('orariTitolo'))}</h2>
        <p class="orari__adesso" data-stato="titolo">${esc(t('orariPranzoCena'))}</p>
        <p class="orari__dettaglio" data-stato="dettaglio">${chiusi.length ? esc(t('orariChiusi', { giorni: t.elenco(chiusi) })) : ''}</p>
        <p class="orari__fuso" data-stato="ora" hidden></p>
      </div>
      <div class="orari__tabella">
        <table>
          <caption class="visivamente-nascosto">${esc(t('orariDidascalia'))}</caption>
          <thead><tr><th scope="col">${esc(t('orariGiorno'))}</th><th scope="col">${esc(t('orariPranzo'))}</th><th scope="col">${esc(t('orariCena'))}</th></tr></thead>
          <tbody>
            ${GIORNI.map(([k], i) => {
              const f = sito.orari.settimana[k] || [];
              const pranzo = f.filter(([a]) => a < '17:00');
              const cena = f.filter(([a]) => a >= '17:00');
              return `<tr data-giorno="${k}"${f.length ? '' : ' class="chiuso"'}><th scope="row" data-oggi="${esc(t('oggi'))}">${esc(nomiGiorni[i])}</th>${f.length
                ? `<td>${pranzo.length ? esc(fasceTesto(pranzo)) : '—'}</td><td>${cena.length ? esc(fasceTesto(cena)) : '—'}</td>`
                : `<td colspan="2">${esc(t('chiuso'))}</td>`}</tr>`;
            }).join('')}
          </tbody>
        </table>
        <ul class="orari__chiusure" data-chiusure>${(sito.orari.chiusure || []).map((c) => `<li>${esc(t('chiusuraPeriodo', { nota: c.nota || t('chiusura'), dal: data(ctx, c.dal), al: data(ctx, c.al) }))}</li>`).join('')}</ul>
        <p class="orari__nota">${esc(sito.orari.nota)}</p>
        ${notaAnteprima(ctx, t('orariNotaAnteprima'))}
      </div>
    </div>
  </section>

  <section class="dove" id="dove" aria-labelledby="dove-titolo">
    <div class="dove__in griglia">
      <div class="dove__indirizzo">
        <h2 id="dove-titolo" class="titolo-sezione">${esc(t('doveTitolo'))}</h2>
        <address>
          <span class="dove__via">${esc(sito.indirizzo.via)}</span>
          <span class="dove__comune">${esc(sito.indirizzo.cap || '')} ${esc(sito.indirizzo.comune)} (${esc(sito.indirizzo.provincia)})${estero ? `, ${esc(t('paese'))}` : ''}</span>
        </address>
        <p class="dove__zona">${esc(t('doveZona', { regione: sito.indirizzo.regione, zona: sito.indirizzo.zona }))}</p>
        <p class="dove__azioni">
          <a class="bottone bottone--verde" href="${mappe.indicazioni}" rel="noopener"><span>${esc(t('indicazioniStradali'))}</span>${freccia}</a>
          <a class="link-sottile" href="${mappe.apple}" rel="noopener">${esc(t('mappeApple'))}</a>
          <button class="link-sottile copia" type="button" data-copia="${esc(`${sito.nomeCompleto}, ${indirizzoRiga(sito.indirizzo)}${estero ? `, ${t('paese')}` : ''}`)}" data-copiato="${esc(t('copiato'))}">${esc(t('copiaIndirizzo'))}</button>
        </p>
      </div>
      ${foto(ctx, 'lago', { classe: 'dove__foto', sizes: '(min-width: 900px) 34vw, 100vw' })}
      <div class="prenota" id="prenota" aria-labelledby="prenota-titolo">
        <h2 id="prenota-titolo" class="titolo-sezione">${esc(t('prenotaTitolo'))}</h2>
        <p>${esc(t('prenotaTesto'))}</p>
        <ul class="prenota__numeri">
          ${sito.telefoni.map((tel) => `<li><span class="prenota__etichetta">${esc(tel.etichetta)}</span><a href="tel:${tel.tel}">${esc(numero(ctx, tel))}</a></li>`).join('')}
          ${sito.whatsapp ? `<li><span class="prenota__etichetta">WhatsApp</span><a href="https://wa.me/${esc(sito.whatsapp)}" rel="noopener">${esc(t('whatsappScrivici'))}</a></li>` : ''}
        </ul>
        ${sito.prenotazioneOnline ? `<p><a class="link-freccia" href="${esc(sito.prenotazioneOnline.url)}" rel="noopener">${esc(t('prenotaSu', { nome: sito.prenotazioneOnline.nome }))} ${freccia}</a></p>` : ''}
        <p class="prenota__mail">${esc(t('prenotaMail'))} <a href="mailto:${esc(sito.email)}">${esc(sito.email)}</a></p>
      </div>
    </div>
  </section>

</main>
${piede(ctx, 'index')}
${coda(ctx, 'inizio', 'index')}`;
};

/* ------------------------------------------------------------------ */
/* Menù                                                                */
/* ------------------------------------------------------------------ */
const piatto = (ctx, p, demo) => {
  const { t, lingua } = ctx;
  const valore = demo ? p.prezzoDemo : p.prezzo;
  const nomiAllergeni = allergeni(p).map((n) => t.voce('allergeniNomi')[n - 1]);
  const segni = (p.segni || []).filter((s) => SEGNI[s]);
  const etichette = segni.map((s) => t(SEGNI[s]));
  // Si trova un piatto anche scrivendo in italiano, dalla pagina di un'altra lingua
  const testoRicerca = [p.nome, p.nomeTrad, p.descrizione, p.descrizioneIt !== p.descrizione ? p.descrizioneIt : '', ...etichette]
    .filter(Boolean).join(' ').toLocaleLowerCase(lingua.locale);
  const it = lingua.codice !== 'it' ? ' lang="it"' : '';
  return `<li class="piatto" data-cerca="${esc(testoRicerca)}" data-segni="${segni.join(' ')}">
    <div class="piatto__riga">
      <h4 class="piatto__nome"${it}>${esc(p.nome)}${p.surgelato ? '*' : ''}</h4>
      ${valore != null ? `<span class="piatto__prezzo"><span class="visivamente-nascosto">${esc(t('prezzo'))} </span>${prezzo(valore, lingua.locale)}&nbsp;€${demo ? `<small>${esc(t('prezzoEsempio'))}</small>` : ''}</span>` : ''}
      ${p.prezzi ? `<span class="piatto__prezzo piatto__formati"><span class="visivamente-nascosto">${esc(t('prezzo'))} </span>${p.prezzi.map((f) => `<span><small>${esc(litri(f.litri, lingua.locale))}</small> ${prezzo(f.prezzo, lingua.locale)}&nbsp;€</span>`).join(' ')}</span>` : ''}
    </div>
    ${p.nomeTrad ? `<p class="piatto__trad">${esc(p.nomeTrad)}</p>` : ''}
    ${p.descrizione ? `<p class="piatto__desc">${esc(p.descrizione)}</p>` : ''}
    ${segni.length ? `<p class="piatto__segni">${segni.map((s, i) => `<span class="segno segno--${s}">${esc(etichette[i])}</span>`).join('')}</p>` : ''}
    ${nomiAllergeni.length ? `<p class="piatto__allergeni">${esc(t('allergeniPiatto', { elenco: t.elenco(nomiAllergeni) }))}</p>` : ''}
  </li>`;
};

const menuPagina = (ctx) => {
  const { sito, menu, t, lingua } = ctx;
  const t0 = sito.telefoni[0];
  const demo = menu.esempio && sito.anteprima;
  const tutte = menu.sezioni.flatMap((s) => s.categorie.map((c) => ({ ...c, sezione: s.id })));
  const extra = Object.fromEntries(Object.entries(menu.extra || {}).map(([k, v]) => [k, prezzo(v, lingua.locale)]));
  return `${head(ctx, {
    titolo: t('metaTitoloMenu', { nome: sito.nomeCompleto }),
    descrizione: t('metaDescrizioneMenu', { nome: sito.nomeCompleto }),
    pagina: 'menu',
  })}
<body class="p-menu">
${testata(ctx, 'menu', 'menu')}
<main id="contenuto">
  <header class="menu-testa">
    <div class="menu-testa__in griglia">
      <h1 class="menu-testa__titolo">${esc(t('menuTitolo'))}</h1>
      <div class="menu-testa__testo">
        <p class="lede">${esc(t('menuLede'))}</p>
        ${demo ? `<p class="nota-anteprima nota-anteprima--scura">${esc(t('menuEsempio'))}</p>` : ''}
      </div>
      ${gallo(ctx.galloSVG, { classe: 'menu-testa__gallo' })}
    </div>
  </header>

  <div class="menu-strumenti">
    <div class="cerca">
      <label for="cerca-piatto" class="visivamente-nascosto">${esc(t('cercaEtichetta'))}</label>
      <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M13 13l4.5 4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
      <input id="cerca-piatto" type="search" placeholder="${esc(t('cercaSegnaposto'))}" autocomplete="off" enterkeyhint="search">
    </div>
    <div class="filtri" role="group" aria-label="${esc(t('filtriEtichetta'))}">
      <button type="button" class="filtro" aria-pressed="false" data-filtro="vegetariano">${esc(t('filtroVegetariano'))}</button>
      <button type="button" class="filtro" aria-pressed="false" data-filtro="pesce">${esc(t('filtroPesce'))}</button>
    </div>
  </div>

  <div class="menu-barra" data-menu-barra>
    <div class="menu-barra__in">
      <div class="interruttore" style="--voci: ${menu.sezioni.length}" role="group" aria-label="${esc(t('sezioneMenu'))}">
        ${menu.sezioni.map((s, i) => `<a href="#${s.id}" class="interruttore__voce" data-sezione-link="${s.id}"${i === 0 ? ' aria-current="true"' : ''}>${esc(s.titolo)}</a>`).join('')}
        <span class="interruttore__cursore" aria-hidden="true"></span>
      </div>
      <nav class="categorie" aria-label="${esc(t('categorie'))}">
        <ul>
          ${tutte.map((c) => `<li><a href="#${c.id}" data-categoria-link="${c.id}">${esc(c.titolo)}</a></li>`).join('')}
        </ul>
      </nav>
    </div>
  </div>

  <div class="menu-corpo">
    <p class="menu-esito" data-esito aria-live="polite"></p>
    ${menu.sezioni.map((s) => `
    <section class="menu-sezione menu-sezione--${s.id}" id="${s.id}" aria-labelledby="t-${s.id}" data-sezione="${s.id}">
      <header class="menu-sezione__testa griglia">
        <h2 id="t-${s.id}" class="menu-sezione__titolo">${esc(s.titolo)}</h2>
        <p class="menu-sezione__sotto">${esc(s.sottotitolo)}</p>
        ${s.nota ? `<p class="menu-sezione__nota">${esc(t.riempi(s.nota, extra))}</p>` : ''}
      </header>
      ${s.categorie.map((c) => `
      <section class="categoria griglia" id="${c.id}" aria-labelledby="t-${c.id}" data-categoria="${c.id}">
        <div class="categoria__testa">
          <h3 id="t-${c.id}" class="categoria__titolo">${esc(c.titolo)}</h3>
          ${s.id === 'bevande' ? '' : `<p class="categoria__conta">${esc(t.n(s.id === 'pizzeria' ? 'pizze' : 'piatti', c.piatti.length))}</p>`}
        </div>
        <ul class="piatti">
          ${c.piatti.map((p) => piatto(ctx, p, demo)).join('')}
        </ul>
      </section>`).join('')}
    </section>`).join('')}

    <div class="menu-vuoto" data-vuoto hidden>
      ${gallo(ctx.galloSVG, { classe: 'menu-vuoto__gallo' })}
      <p class="menu-vuoto__titolo">${esc(t('vuotoTitolo'))}</p>
      <p>${esc(t('vuotoTesto', { telefono: '\u0000' })).replace('\u0000', `<a href="tel:${t0.tel}">${esc(numero(ctx, t0))}</a>`)}</p>
      <button type="button" class="link-sottile" data-azzera>${esc(t('vuotoAzzera'))}</button>
    </div>

    <aside class="menu-note griglia" aria-label="${esc(t('note'))}">
      <div>
        <h2 class="titolo-piccolo">${esc(t('allergeniTitolo'))}</h2>
        <p>${esc(menu.allergeni)}</p>
        ${tutte.some((c) => c.piatti.some((p) => p.surgelato)) ? `<p>${esc(t('surgelatoNota'))}</p>` : ''}
      </div>
      <div>
        <h2 class="titolo-piccolo">${esc(t('prezziTitolo'))}</h2>
        <p>${menu.coperto != null ? `${esc(t('coperto', { prezzo: prezzo(menu.coperto, lingua.locale) }))} ` : ''}${menu.tortaCliente != null ? `${esc(t('tortaCliente', { prezzo: prezzo(menu.tortaCliente, lingua.locale) }))} ` : ''}${esc(demo ? t('prezziDemo') : menu.notaPrezzi)}${menu.aggiornato ? ` ${esc(t('aggiornato', { data: data(ctx, menu.aggiornato) }))}` : ''}</p>
      </div>
      <div>
        <h2 class="titolo-piccolo">${esc(t('prenotaTitolo'))}</h2>
        <p>${sito.telefoni.map((tel) => `<a href="tel:${tel.tel}">${esc(numero(ctx, tel))}</a>`).join(' · ')}</p>
      </div>
    </aside>
  </div>
</main>
${piede(ctx, 'menu')}
${coda(ctx, 'menu', 'menu')}`;
};

/* ------------------------------------------------------------------ */
/* Privacy                                                             */
/* ------------------------------------------------------------------ */
// Descrive il sito com'è davvero: niente cookie, niente statistiche, niente moduli,
// hosting su GitHub Pages. Se uno di questi punti cambia, va aggiornata.
const privacy = (ctx) => {
  const { sito, t } = ctx;
  const mail = `<a href="mailto:${esc(sito.email)}">${esc(sito.email)}</a>`;
  const conMail = (k) => esc(t(k, { email: '\u0000' })).replace('\u0000', mail);
  return `${head(ctx, {
    titolo: t('metaTitoloPrivacy', { nome: sito.nomeCompleto }),
    descrizione: t('privacyLede'),
    pagina: 'privacy',
  })}
<body class="p-privacy">
${testata(ctx, '', 'privacy')}
<main id="contenuto" class="legale">
  <h1 class="titolo-sezione">${esc(t('privacyTitolo'))}</h1>
  <p class="lede">${esc(t('privacyLede'))}</p>
  <h2>${esc(t('privacyChiTitolo'))}</h2>
  <p>${esc(sito.ragioneSociale || sito.nomeCompleto)}<br>${esc(indirizzoRiga(sito.indirizzo))}${sito.partitaIva ? `<br>${esc(t('partitaIva'))} ${esc(sito.partitaIva)}` : ''}<br>${mail}</p>
  <h2>${esc(t('privacyVisitaTitolo'))}</h2>
  <p>${esc(t('privacyVisita'))} <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener" hreflang="en">GitHub Privacy Statement</a></p>
  <p>${esc(t('privacyLingua'))}</p>
  <p>${esc(t('privacyMappe'))}</p>
  <h2>${esc(t('privacyContattiTitolo'))}</h2>
  <p>${esc(t('privacyContatti'))}</p>
  <h2>${esc(t('privacyDirittiTitolo'))}</h2>
  <p>${conMail('privacyDiritti')} <a href="https://www.garanteprivacy.it" rel="noopener" hreflang="it">garanteprivacy.it</a></p>
</main>
${piede(ctx, 'privacy')}
${coda(ctx, '', 'privacy')}`;
};

/* ------------------------------------------------------------------ */
/* 404 (una sola, nella lingua principale)                             */
/* ------------------------------------------------------------------ */
const nonTrovata = (ctx) => {
  const { t, sito } = ctx;
  return `${head(ctx, {
    titolo: t('metaTitolo404', { nome: sito.nomeCompleto }),
    descrizione: t('metaDescrizione404'),
    pagina: '404',
  })}
<body class="p-404">
${testata(ctx, '', '404')}
<main id="contenuto" class="nonc">
  <div class="nonc__in">
    ${gallo(ctx.galloSVG, { classe: 'nonc__gallo' })}
    <h1 class="nonc__titolo">${esc(t('nonTrovataTitolo'))}</h1>
    <p class="lede">${esc(t('nonTrovataTesto'))}</p>
    <p class="nonc__azioni"><a class="bottone" href="index.html"><span>${esc(t('tornaInizio'))}</span>${freccia}</a> <a class="link-freccia link-freccia--chiaro" href="menu.html">${esc(t('vaiMenu'))} ${freccia}</a></p>
  </div>
</main>
${piede(ctx, '404')}
${coda(ctx, '', '404')}`;
};

// Pagine di ogni lingua; la 404 si genera solo nella radice
export const pagine = {
  'index.html': index,
  'menu.html': menuPagina,
  'privacy.html': privacy,
};
export const paginaNonTrovata = nonTrovata;
