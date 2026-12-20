// Le pagine del sito.
import { esc, GIORNI, fasceTesto, indirizzoRiga, linkMappe, prezzo, orariRaggruppati, giorniChiusura } from './dati.mjs';
import { head, testata, piede, coda, gallo, foto, freccia } from './parti.mjs';

const SEGNI = {
  vegetariano: 'vegetariano',
  pesce: 'pesce',
  piccante: 'piccante',
};

const elenco = (v) => (v.length > 1 ? `${v.slice(0, -1).join(', ')} e ${v[v.length - 1]}` : v[0] || '');

const notaAnteprima = (ctx, testo) => ctx.sito.anteprima ? `<p class="nota-anteprima">${esc(testo)}</p>` : '';

/* ------------------------------------------------------------------ */
/* Inizio                                                              */
/* ------------------------------------------------------------------ */
const index = (ctx) => {
  const { sito, menu } = ctx;
  const t0 = sito.telefoni[0];
  const mappe = linkMappe(sito);
  const chiusi = giorniChiusura(sito.orari.settimana);
  const cucina = menu.sezioni.find((s) => s.id === 'cucina');
  const pizzeria = menu.sezioni.find((s) => s.id === 'pizzeria');

  return `${head(ctx, {
    titolo: `${sito.nomeCompleto} · Gattico-Veruno, Lago Maggiore`,
    descrizione: sito.descrizione,
    pagina: 'index',
  })}
<body class="p-inizio">
${testata(ctx, 'inizio')}
<main id="contenuto">

  <section class="insegna" aria-labelledby="insegna-titolo">
    <div class="insegna__in">
      <h1 id="insegna-titolo" class="insegna__nome"><span class="insegna__gallo-parola">Gallo</span> <span class="insegna__verde-parola">Verde</span></h1>
      <div class="insegna__gallo">${gallo(ctx.galloSVG, { disegna: true })}</div>
      <div class="insegna__testo">
        <p class="insegna__lede">Ristorante e pizzeria a Gattico, vicino al Lago&nbsp;Maggiore. Cucina mediterranea, pesce e pizze dal forno a&nbsp;legna, in famiglia da ${esc(sito.storia.anni)}.</p>
        <p class="insegna__azioni">
          <a class="bottone" href="tel:${t0.tel}"><span>Prenota un tavolo</span><span class="bottone__num">${esc(t0.numero)}</span></a>
          <a class="link-freccia link-freccia--chiaro" href="menu.html">Sfoglia il menù ${freccia}</a>
        </p>
      </div>
    </div>
  </section>

  <section class="cucina" id="cucina" aria-labelledby="cucina-titolo">
    <div class="cucina__in griglia">
      ${foto(ctx, 'pesce', { classe: 'cucina__foto', sizes: '(min-width: 900px) 45vw, 100vw' })}
      <div class="cucina__testo">
        <h2 id="cucina-titolo" class="titolo-insegna">La cucina</h2>
        <p class="lede">${esc(cucina.sottotitolo)}.</p>
        <p>Antipasti, primi e secondi, di mare e di terra, e i dolci per finire. Il menù completo si può consultare qui e in sala.</p>
        <ul class="elenco-righe">
          ${cucina.categorie.map((c) => `<li><a href="menu.html#${c.id}"><span>${esc(c.titolo)}</span>${freccia}</a></li>`).join('')}
        </ul>
      </div>
      ${foto(ctx, 'sala', { classe: 'cucina__foto2', sizes: '(min-width: 900px) 25vw, 60vw' })}
    </div>
  </section>

  <section class="pizzeria" id="pizzeria" aria-labelledby="pizzeria-titolo">
    ${foto(ctx, 'pizza', { classe: 'pizzeria__foto', sizes: '100vw' })}
    <div class="pizzeria__tavola">
      <h2 id="pizzeria-titolo" class="titolo-insegna">La pizzeria</h2>
      <p class="lede">${esc(pizzeria.sottotitolo)}.</p>
      <p>${esc(elenco(pizzeria.categorie.map((c, i) => (i ? c.titolo.toLowerCase() : c.titolo))))}: ${pizzeria.categorie.reduce((n, c) => n + c.piatti.length, 0)} pizze da scegliere, da mangiare al tavolo in compagnia.</p>
      <a class="link-freccia" href="menu.html#pizzeria">Tutte le pizze ${freccia}</a>
    </div>
  </section>

  <section class="storia" id="storia" aria-labelledby="storia-titolo">
    <div class="storia__in griglia">
      <div class="storia__margine">
        <p class="storia__anni">${sito.storia.annoApertura ? `Dal ${esc(sito.storia.annoApertura)}` : 'Da oltre quarant’anni'}</p>
        ${gallo(ctx.galloSVG, { classe: 'storia__gallo' })}
      </div>
      <div class="storia__testo">
        <h2 id="storia-titolo" class="titolo-sezione">Una famiglia, una sala, un forno</h2>
        <p class="storia__grande">Il Gallo Verde è un ristorante a conduzione familiare. Da ${esc(sito.storia.anni)} apparecchia la tavola a Gattico, per chi abita qui e per chi passa dal Lago&nbsp;Maggiore.</p>
        <p class="storia__corpo">Un posto dove venire per una pizza tra amici, una cena di pesce o un pranzo della domenica in famiglia.</p>
        ${notaAnteprima(ctx, 'Qui andrà la storia raccontata dalla famiglia: l’anno di apertura, chi c’è in sala e in cucina, le foto d’archivio.')}
      </div>
      <div class="storia__album">
        ${foto(ctx, 'famiglia', { classe: 'storia__foto storia__foto--a', sizes: '(min-width: 900px) 30vw, 90vw' })}
        ${foto(ctx, 'archivio1', { classe: 'storia__foto storia__foto--b', sizes: '(min-width: 900px) 20vw, 60vw' })}
        ${foto(ctx, 'archivio2', { classe: 'storia__foto storia__foto--c', sizes: '(min-width: 900px) 20vw, 60vw' })}
      </div>
    </div>
  </section>

  <section class="sommario" aria-labelledby="sommario-titolo">
    <div class="sommario__in griglia">
      <div class="sommario__testa">
        <h2 id="sommario-titolo" class="titolo-insegna">Il menù</h2>
        <p class="lede">Dalla cucina e dal forno a legna.</p>
        <a class="bottone bottone--calce" href="menu.html"><span>Apri il menù completo</span>${freccia}</a>
      </div>
      <div class="sommario__elenco">
        ${menu.sezioni.map((s) => `
        <div class="sommario__sezione">
          <h3>${esc(s.titolo)}</h3>
          <ul>
            ${s.categorie.map((c) => `<li><a href="menu.html#${c.id}"><span class="sommario__voce">${esc(c.titolo)}</span><span class="sommario__conta">${c.piatti.length} ${s.id === 'pizzeria' ? (c.piatti.length === 1 ? 'pizza' : 'pizze') : (c.piatti.length === 1 ? 'piatto' : 'piatti')}</span>${freccia}</a></li>`).join('')}
          </ul>
        </div>`).join('')}
      </div>
    </div>
  </section>

  <section class="orari" id="orari" aria-labelledby="orari-titolo">
    <div class="orari__in griglia">
      <div class="orari__ora">
        <h2 id="orari-titolo" class="titolo-sezione">Orari</h2>
        <p class="orari__adesso" data-stato="titolo">Pranzo e cena.</p>
        <p class="orari__dettaglio" data-stato="dettaglio">${chiusi.length ? `${esc(chiusi.join(', '))} chiuso.` : ''}</p>
        <p class="orari__fuso" data-stato="ora" hidden></p>
      </div>
      <div class="orari__tabella">
        <table>
          <caption class="visivamente-nascosto">Orari di apertura settimanali</caption>
          <thead><tr><th scope="col">Giorno</th><th scope="col">Pranzo</th><th scope="col">Cena</th></tr></thead>
          <tbody>
            ${GIORNI.map(([k, nome]) => {
              const f = sito.orari.settimana[k] || [];
              const pranzo = f.filter(([a]) => a < '17:00');
              const cena = f.filter(([a]) => a >= '17:00');
              return `<tr data-giorno="${k}"${f.length ? '' : ' class="chiuso"'}><th scope="row">${nome}</th>${f.length
                ? `<td>${pranzo.length ? esc(fasceTesto(pranzo)) : '—'}</td><td>${cena.length ? esc(fasceTesto(cena)) : '—'}</td>`
                : '<td colspan="2">Chiuso</td>'}</tr>`;
            }).join('')}
          </tbody>
        </table>
        <ul class="orari__chiusure" data-chiusure>${(sito.orari.chiusure || []).map((c) => `<li>${esc(c.nota || 'Chiusura')}: dal ${esc(c.dal)} al ${esc(c.al)}</li>`).join('')}</ul>
        <p class="orari__nota">${esc(sito.orari.nota)}</p>
        ${notaAnteprima(ctx, 'Orari dal sito attuale, da confermare: alcuni portali riportano orari diversi.')}
      </div>
    </div>
  </section>

  <section class="dove" id="dove" aria-labelledby="dove-titolo">
    <div class="dove__in griglia">
      <div class="dove__indirizzo">
        <h2 id="dove-titolo" class="titolo-sezione">Dove siamo</h2>
        <address>
          <span class="dove__via">${esc(sito.indirizzo.via)}</span>
          <span class="dove__comune">${esc(sito.indirizzo.cap || '')} ${esc(sito.indirizzo.comune)} (${esc(sito.indirizzo.provincia)})</span>
        </address>
        <p class="dove__zona">${esc(sito.indirizzo.regione)}, vicino al ${esc(sito.indirizzo.zona)}.</p>
        <p class="dove__azioni">
          <a class="bottone bottone--verde" href="${mappe.indicazioni}" rel="noopener"><span>Indicazioni stradali</span>${freccia}</a>
          <a class="link-sottile" href="${mappe.apple}" rel="noopener">Apri in Mappe di Apple</a>
          <button class="link-sottile copia" type="button" data-copia="${esc(sito.nomeCompleto + ', ' + indirizzoRiga(sito.indirizzo))}">Copia indirizzo</button>
        </p>
      </div>
      ${foto(ctx, 'lago', { classe: 'dove__foto', sizes: '(min-width: 900px) 34vw, 100vw' })}
      <div class="prenota" id="prenota" aria-labelledby="prenota-titolo">
        <h2 id="prenota-titolo" class="titolo-sezione">Prenota</h2>
        <p>Per prenotare un tavolo chiama il ristorante.</p>
        <ul class="prenota__numeri">
          ${sito.telefoni.map((t) => `<li><span class="prenota__etichetta">${esc(t.etichetta)}</span><a href="tel:${t.tel}">${esc(t.numero)}</a></li>`).join('')}
          ${sito.whatsapp ? `<li><span class="prenota__etichetta">WhatsApp</span><a href="https://wa.me/${esc(sito.whatsapp)}" rel="noopener">Scrivici</a></li>` : ''}
        </ul>
        ${sito.prenotazioneOnline ? `<p><a class="link-freccia" href="${esc(sito.prenotazioneOnline.url)}" rel="noopener">Prenota su ${esc(sito.prenotazioneOnline.nome)} ${freccia}</a></p>` : ''}
        <p class="prenota__mail">Puoi anche scriverci: <a href="mailto:${esc(sito.email)}">${esc(sito.email)}</a></p>
      </div>
    </div>
  </section>

</main>
${piede(ctx)}
${coda(ctx, 'inizio')}`;
};

/* ------------------------------------------------------------------ */
/* Menù                                                                */
/* ------------------------------------------------------------------ */
const piatto = (p, sezione) => {
  const segni = (p.segni || []).filter((s) => SEGNI[s]);
  const testoRicerca = [p.nome, p.descrizione, ...segni].join(' ').toLowerCase();
  return `<li class="piatto" data-cerca="${esc(testoRicerca)}" data-segni="${segni.join(' ')}">
    <div class="piatto__riga">
      <h4 class="piatto__nome">${esc(p.nome)}</h4>
      ${p.prezzo != null ? `<span class="piatto__prezzo"><span class="visivamente-nascosto">Prezzo: </span>${prezzo(p.prezzo)}</span>` : ''}
    </div>
    ${p.descrizione ? `<p class="piatto__desc">${esc(p.descrizione)}</p>` : ''}
    ${segni.length ? `<p class="piatto__segni">${segni.map((s) => `<span class="segno segno--${s}">${SEGNI[s]}</span>`).join('')}</p>` : ''}
  </li>`;
};

const menuPagina = (ctx) => {
  const { sito, menu } = ctx;
  const t0 = sito.telefoni[0];
  const tutte = menu.sezioni.flatMap((s) => s.categorie.map((c) => ({ ...c, sezione: s.id })));
  return `${head(ctx, {
    titolo: `Menù · ${sito.nomeCompleto}`,
    descrizione: `Il menù del ${sito.nomeCompleto} a Gattico-Veruno: cucina mediterranea, specialità di pesce e pizze cotte nel forno a legna.`,
    pagina: 'menu',
  })}
<body class="p-menu">
${testata(ctx, 'menu')}
<main id="contenuto">
  <header class="menu-testa">
    <div class="menu-testa__in griglia">
      <h1 class="menu-testa__titolo">Il menù</h1>
      <div class="menu-testa__testo">
        <p class="lede">Cucina mediterranea, specialità di pesce e pizze cotte nel forno a&nbsp;legna.</p>
        ${menu.esempio && sito.anteprima ? '<p class="nota-anteprima nota-anteprima--scura">Menù di esempio: piatti indicativi in attesa del menù reale.</p>' : ''}
      </div>
      ${gallo(ctx.galloSVG, { classe: 'menu-testa__gallo' })}
    </div>
  </header>

  <div class="menu-strumenti">
    <div class="cerca">
      <label for="cerca-piatto" class="visivamente-nascosto">Cerca un piatto o un ingrediente</label>
      <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M13 13l4.5 4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
      <input id="cerca-piatto" type="search" placeholder="Cerca: mozzarella, gamberi…" autocomplete="off" enterkeyhint="search">
    </div>
    <div class="filtri" role="group" aria-label="Filtra i piatti">
      <button type="button" class="filtro" aria-pressed="false" data-filtro="vegetariano">Vegetariani</button>
      <button type="button" class="filtro" aria-pressed="false" data-filtro="pesce">Pesce</button>
    </div>
  </div>

  <div class="menu-barra" data-menu-barra>
    <div class="menu-barra__in">
      <div class="interruttore" role="group" aria-label="Sezione del menù">
        ${menu.sezioni.map((s, i) => `<a href="#${s.id}" class="interruttore__voce" data-sezione-link="${s.id}"${i === 0 ? ' aria-current="true"' : ''}>${esc(s.titolo)}</a>`).join('')}
        <span class="interruttore__cursore" aria-hidden="true"></span>
      </div>
      <nav class="categorie" aria-label="Categorie">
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
      ${s.id === 'pizzeria' ? foto(ctx, 'legna', { classe: 'menu-sezione__foto', sizes: '100vw', didascalia: false }) : ''}
      <header class="menu-sezione__testa griglia">
        <h2 id="t-${s.id}" class="menu-sezione__titolo">${esc(s.titolo)}</h2>
        <p class="menu-sezione__sotto">${esc(s.sottotitolo)}</p>
      </header>
      ${s.categorie.map((c) => `
      <section class="categoria griglia" id="${c.id}" aria-labelledby="t-${c.id}" data-categoria="${c.id}">
        <div class="categoria__testa">
          <h3 id="t-${c.id}" class="categoria__titolo">${esc(c.titolo)}</h3>
          <p class="categoria__conta">${c.piatti.length} ${s.id === 'pizzeria' ? 'pizze' : 'piatti'}</p>
        </div>
        <ul class="piatti">
          ${c.piatti.map((p) => piatto(p, s.id)).join('')}
        </ul>
      </section>`).join('')}
    </section>`).join('')}

    <div class="menu-vuoto" data-vuoto hidden>
      ${gallo(ctx.galloSVG, { classe: 'menu-vuoto__gallo' })}
      <p class="menu-vuoto__titolo">Nessun piatto trovato.</p>
      <p>Prova con un’altra parola, oppure chiedi a noi: <a href="tel:${t0.tel}">${esc(t0.numero)}</a>.</p>
      <button type="button" class="link-sottile" data-azzera>Mostra tutto il menù</button>
    </div>

    <aside class="menu-note griglia" aria-label="Note">
      <div>
        <h2 class="titolo-piccolo">Allergeni</h2>
        <p>${esc(menu.allergeni)}</p>
      </div>
      <div>
        <h2 class="titolo-piccolo">Prezzi</h2>
        <p>${menu.coperto != null ? `Coperto ${prezzo(menu.coperto)} €. ` : ''}${esc(menu.notaPrezzi)}${menu.aggiornato ? ` Menù aggiornato al ${esc(menu.aggiornato)}.` : ''}</p>
      </div>
      <div>
        <h2 class="titolo-piccolo">Prenota</h2>
        <p><a href="tel:${t0.tel}">${esc(t0.numero)}</a>${sito.telefoni[1] ? ` · <a href="tel:${sito.telefoni[1].tel}">${esc(sito.telefoni[1].numero)}</a>` : ''}</p>
      </div>
    </aside>
  </div>
</main>
${piede(ctx)}
${coda(ctx, 'menu')}`;
};

/* ------------------------------------------------------------------ */
/* 404                                                                 */
/* ------------------------------------------------------------------ */
const nonTrovata = (ctx) => `${head(ctx, {
  titolo: `Pagina non trovata · ${ctx.sito.nomeCompleto}`,
  descrizione: 'La pagina cercata non esiste.',
  pagina: '404',
})}
<body class="p-404">
${testata(ctx, '')}
<main id="contenuto" class="nonc">
  <div class="nonc__in">
    ${gallo(ctx.galloSVG, { classe: 'nonc__gallo' })}
    <h1 class="nonc__titolo">Qui non c’è niente.</h1>
    <p class="lede">La pagina che cercavi non esiste o è stata spostata.</p>
    <p class="nonc__azioni"><a class="bottone" href="index.html"><span>Torna all’inizio</span>${freccia}</a> <a class="link-freccia link-freccia--chiaro" href="menu.html">Vai al menù ${freccia}</a></p>
  </div>
</main>
${piede(ctx)}
${coda(ctx, '')}`;

export const pagine = {
  'index.html': index,
  'menu.html': menuPagina,
  '404.html': nonTrovata,
};
