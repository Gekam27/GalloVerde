/* Gallo Verde — comportamenti della pagina. Nessuna dipendenza. */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const riduci = matchMedia('(prefers-reduced-motion: reduce)');

  // Con <base> (pagina 404) i link "#..." punterebbero alla home: restano sulla pagina
  if ($('base')) {
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const meta = document.getElementById(a.getAttribute('href').slice(1));
      if (!meta) return;
      e.preventDefault();
      if (!meta.hasAttribute('tabindex')) meta.setAttribute('tabindex', '-1');
      meta.focus({ preventScroll: true });
      meta.scrollIntoView({ behavior: riduci.matches ? 'auto' : 'smooth' });
    }));
  }

  /* ------------------------------------------------------------------
     Testi nella lingua della pagina (vedi content/lingue/*.json)
     ------------------------------------------------------------------ */
  const leggiJSON = (id) => { try { return JSON.parse($(id)?.textContent || 'null'); } catch { return null; } };
  const T = leggiJSON('#testi-js') || {};
  const LOCALE = T.locale || document.documentElement.lang || 'it';
  const f = (chiave, v = {}) => String(T[chiave] ?? '').replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
  const regolePlurali = new Intl.PluralRules(LOCALE);
  const plurale = (chiave, n) => {
    const forme = T[chiave] || {};
    return String(forme[regolePlurali.select(n)] ?? forme.other ?? forme.one ?? n).replace('{n}', new Intl.NumberFormat(LOCALE).format(n));
  };
  const elenco = (voci) => { try { return new Intl.ListFormat(LOCALE, { type: 'conjunction' }).format(voci); } catch { return voci.join(', '); } };

  /* ------------------------------------------------------------------
     Aperto adesso? Calcolato con l'ora italiana, dai dati in pagina.
     ------------------------------------------------------------------ */
  const CHIAVI = ['domenica', 'lunedi', 'martedi', 'mercoledi', 'giovedi', 'venerdi', 'sabato'];
  // giorniFrase parte dal lunedì; qui l'indice 0 è la domenica, come in Date
  const nomeGiorno = (g) => (T.giorniFrase || [])[(g + 6) % 7] || '';
  const ING = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

  const elDati = $('#dati-orari');
  const dati = elDati ? JSON.parse(elDati.textContent) : null;

  const minuti = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
  const hhmm = (min) => { const m = ((min % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
  const oraBreve = (min) => hhmm(min).replace(/^0?(\d+):00$/, '$1'); // 12:00 → 12, 18:30 resta

  const adessoInItalia = () => {
    const parti = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
      timeZone: dati.fuso, year: 'numeric', month: '2-digit', day: '2-digit',
      weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date()).map((p) => [p.type, p.value]));
    return {
      data: `${parti.year}-${parti.month}-${parti.day}`,
      giorno: ING[parti.weekday],
      min: (Number(parti.hour) % 24) * 60 + Number(parti.minute),
    };
  };

  // Data (AAAA-MM-GG) spostata di n giorni, senza problemi di fuso
  const sposta = (data, n) => {
    const d = new Date(`${data}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  };

  const chiusura = (data) => (dati.chiusure || []).find((c) => data >= c.dal && data <= c.al);

  const fasceDel = (data, giorno) => {
    if (chiusura(data)) return [];
    return (dati.settimana[CHIAVI[giorno]] || []).map(([a, b]) => {
      const ia = minuti(a); let ib = minuti(b);
      if (ib <= ia) ib += 1440; // chiusura dopo mezzanotte
      return [ia, ib];
    });
  };

  const quando = (n, giorno, data) => {
    if (n === 1) return f('quandoDomani');
    if (n < 7) return f('quandoGiorno', { giorno: nomeGiorno(giorno) });
    const testo = new Intl.DateTimeFormat(LOCALE, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })
      .format(new Date(`${data}T12:00:00Z`));
    return f('quandoGiorno', { giorno: testo });
  };

  const calcolaStato = () => {
    const ora = adessoInItalia();
    const oggi = fasceDel(ora.data, ora.giorno);
    const ieri = fasceDel(sposta(ora.data, -1), (ora.giorno + 6) % 7);

    // Aperto adesso (anche per una fascia di ieri che supera la mezzanotte)
    const inCorso = oggi.find(([a, b]) => ora.min >= a && ora.min < b)
      || ieri.map(([a, b]) => [a - 1440, b - 1440]).find(([a, b]) => ora.min >= a && ora.min < b);
    if (inCorso) {
      const dopo = oggi.find(([a]) => a > inCorso[1]);
      const fine = hhmm(inCorso[1]);
      return {
        aperto: true, ora,
        titolo: f('statoAperto'),
        breve: f('statoApertiFino', { ora: fine }),
        dettaglio: inCorso[0] < minuti('17:00')
          ? (dopo ? f('statoPranzoPoi', { ora: fine, ora2: hhmm(dopo[0]) }) : f('statoPranzo', { ora: fine }))
          : f('statoCena', { ora: fine }),
      };
    }

    // Prossima apertura oggi
    const prossimaOggi = oggi.find(([a]) => a > ora.min);
    if (prossimaOggi) {
      const prima = !oggi.some(([, b]) => b <= ora.min);
      const sera = prossimaOggi[0] >= minuti('17:00');
      const alle = hhmm(prossimaOggi[0]);
      return {
        aperto: false, ora,
        titolo: prima ? f('statoApriamo', { ora: alle, oraBreve: oraBreve(prossimaOggi[0]) }) : f(sera ? 'statoStasera' : 'statoPiuTardi'),
        breve: f('statoOggiDalle', { ora: alle }),
        dettaglio: prima
          ? f('statoOggiFasce', { fasce: elenco(oggi.map(([a, b]) => `${hhmm(a)}–${hhmm(b)}`)) })
          : f(sera ? 'statoRiapriamoCena' : 'statoRiapriamo', { ora: alle }),
      };
    }

    // Prossima apertura nei giorni seguenti
    for (let n = 1; n <= 60; n++) {
      const data = sposta(ora.data, n);
      const giorno = (ora.giorno + n) % 7;
      const fasce = fasceDel(data, giorno);
      if (fasce.length) {
        const v = { quando: quando(n, giorno, data), ora: hhmm(fasce[0][0]) };
        const c = chiusura(ora.data);
        const riposo = !(dati.settimana[CHIAVI[ora.giorno]] || []).length;
        // La nota di una chiusura straordinaria è scritta in italiano in sito.json:
        // nelle altre lingue si usa la frase generica tradotta
        const motivo = c ? `${(LOCALE.startsWith('it') && c.nota) || f('statoChiusuraStraordinaria')}.` : f(riposo ? 'statoRiposo' : 'statoChiusoOggi');
        return {
          aperto: false, ora,
          titolo: f('statoChiuso'),
          breve: f('statoChiusoBreve', v),
          dettaglio: `${motivo} ${f('statoRiapriamoQuando', v)}`,
        };
      }
    }
    return { aperto: false, ora, titolo: f('statoChiuso'), breve: f('statoChiuso').replace(/[.。]$/, ''), dettaglio: f('statoChiamaci') };
  };

  const aggiornaStato = () => {
    if (!dati) return;
    let s;
    try { s = calcolaStato(); } catch { return; }
    $$('[data-stato="breve"]').forEach((e) => { e.textContent = s.breve; });
    $$('[data-stato="titolo"]').forEach((e) => { e.textContent = s.titolo; });
    $$('[data-stato="dettaglio"]').forEach((e) => { e.textContent = s.dettaglio; });
    $$('.striscia').forEach((e) => { e.dataset.aperto = s.aperto ? 'si' : 'no'; });

    // Ora italiana, utile a chi legge da un altro fuso
    const fusoLocale = Intl.DateTimeFormat().resolvedOptions().timeZone;
    $$('[data-stato="ora"]').forEach((e) => {
      if (fusoLocale && fusoLocale !== dati.fuso) {
        e.textContent = f('oraItalia', { ora: hhmm(s.ora.min), giorno: nomeGiorno(s.ora.giorno) });
        e.hidden = false;
      }
    });

    $$('tr[data-giorno]').forEach((tr) => {
      const oggi = tr.dataset.giorno === CHIAVI[s.ora.giorno];
      tr.classList.toggle('oggi', oggi);
      if (oggi) tr.setAttribute('aria-current', 'date'); else tr.removeAttribute('aria-current');
    });

    const sera = s.ora.min >= minuti('18:00') || s.ora.min < minuti('05:00');
    document.documentElement.dataset.momento = sera ? 'sera' : 'giorno';
  };

  aggiornaStato();
  setInterval(aggiornaStato, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) aggiornaStato(); });

  /* ------------------------------------------------------------------
     Indice (navigazione su telefono)
     ------------------------------------------------------------------ */
  const bottoneIndice = $('.apri-indice');
  const indice = $('#indice');
  if (bottoneIndice && indice) {
    const etichetta = bottoneIndice.querySelector('span');
    const apri = (stato) => {
      indice.hidden = !stato;
      bottoneIndice.setAttribute('aria-expanded', String(stato));
      etichetta.textContent = stato ? f('chiudi') : f('indice');
      document.body.classList.toggle('indice-aperto', stato);
      if (stato) indice.querySelector('a')?.focus({ preventScroll: true });
    };
    bottoneIndice.addEventListener('click', () => apri(indice.hidden));
    indice.addEventListener('click', (e) => { if (e.target.closest('a')) apri(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !indice.hidden) { apri(false); bottoneIndice.focus(); }
    });
    matchMedia('(min-width: 901px)').addEventListener('change', (e) => { if (e.matches) apri(false); });
  }

  /* ------------------------------------------------------------------
     Il gallo canta (pagina iniziale)
     ------------------------------------------------------------------ */
  const posto = $('.insegna__gallo');
  if (posto) {
    const verso = document.createElement('span');
    verso.className = 'verso';
    verso.setAttribute('aria-hidden', 'true');
    verso.textContent = f('verso');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'canta';
    b.setAttribute('aria-label', f('cantaEtichetta'));
    posto.append(verso, b);
    b.addEventListener('click', () => {
      posto.classList.remove('sta-cantando');
      void posto.offsetWidth; // riavvia l'animazione
      posto.classList.add('sta-cantando');
    });
    verso.addEventListener('animationend', () => posto.classList.remove('sta-cantando'));
  }

  /* ------------------------------------------------------------------
     Copia indirizzo
     ------------------------------------------------------------------ */
  $$('[data-copia]').forEach((b) => {
    b.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(b.dataset.copia);
        b.dataset.fatto = '';
        setTimeout(() => delete b.dataset.fatto, 2200);
      } catch { /* appunti non disponibili: nessun messaggio */ }
    });
  });

  /* ------------------------------------------------------------------
     Lingua: un invito discreto nella lingua del browser, mai un
     reindirizzamento. La scelta (o il "no grazie") viene ricordata.
     ------------------------------------------------------------------ */
  const CHIAVE_LINGUA = 'gv-lingua';
  const ricorda = (codice) => { try { localStorage.setItem(CHIAVE_LINGUA, codice); } catch { /* niente memoria: pazienza */ } };
  const ricordata = () => { try { return localStorage.getItem(CHIAVE_LINGUA); } catch { return null; } };
  $$('[data-lingua]').forEach((a) => a.addEventListener('click', () => ricorda(a.dataset.lingua)));

  const datiLingue = leggiJSON('#dati-lingue');
  if (datiLingue && !ricordata()) {
    const preferite = (navigator.languages?.length ? navigator.languages : [navigator.language]).filter(Boolean).map((l) => l.toLowerCase());
    let proposta = null;
    for (const p of preferite) {
      proposta = datiLingue.lingue.find((l) => l.hreflang.toLowerCase() === p || l.codice === p.split('-')[0]);
      if (proposta) break;
    }
    if (proposta && proposta.codice !== datiLingue.attuale) {
      const barra = document.createElement('div');
      barra.className = 'invito';
      barra.lang = proposta.hreflang;
      const dentro = document.createElement('div');
      dentro.className = 'invito__in';
      const testo = document.createElement('p');
      const link = document.createElement('a');
      link.href = proposta.href;
      link.hreflang = proposta.hreflang;
      link.textContent = proposta.vai;
      link.addEventListener('click', () => ricorda(proposta.codice));
      testo.append(`${proposta.invito} `, link);
      const chiudi = document.createElement('button');
      chiudi.type = 'button';
      chiudi.className = 'invito__chiudi';
      chiudi.setAttribute('aria-label', proposta.chiudi);
      chiudi.textContent = '×';
      chiudi.addEventListener('click', () => { ricorda(datiLingue.attuale); barra.remove(); });
      dentro.append(testo, chiudi);
      barra.append(dentro);
      ($('.salta') || document.body.firstChild)?.after(barra);
    }
  }

  /* ------------------------------------------------------------------
     Menù: sezione attiva, categorie, ricerca e filtri
     ------------------------------------------------------------------ */
  const barra = $('[data-menu-barra]');
  if (!barra) return;

  const radice = document.documentElement;
  const misura = () => radice.style.setProperty('--altezza-barra', `${barra.offsetHeight}px`);
  misura();
  new ResizeObserver(misura).observe(barra);

  const interruttore = $('.interruttore');
  const vociSezione = $$('[data-sezione-link]');
  const vociCategoria = $$('[data-categoria-link]');
  const scorriCategorie = $('.categorie');
  const categorie = $$('[data-categoria]');
  const sezioni = $$('[data-sezione]');

  const attivaCategoria = (id) => {
    vociCategoria.forEach((a) => {
      const si = a.dataset.categoriaLink === id;
      if (si) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      if (si && scorriCategorie) {
        const l = a.offsetLeft - scorriCategorie.offsetLeft;
        const dest = l - scorriCategorie.clientWidth / 2 + a.offsetWidth / 2;
        scorriCategorie.scrollTo({ left: Math.max(0, dest), behavior: riduci.matches ? 'auto' : 'smooth' });
      }
    });
    const cat = categorie.find((c) => c.id === id);
    const sez = cat?.closest('[data-sezione]')?.dataset.sezione;
    if (sez) {
      const i = vociSezione.findIndex((a) => a.dataset.sezioneLink === sez);
      interruttore.dataset.attiva = String(i);
      vociSezione.forEach((a, j) => { if (j === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    }
  };

  // La categoria attiva è l'ultima la cui intestazione ha superato la barra
  let inAttesa = false;
  const controlla = () => {
    inAttesa = false;
    const limite = barra.getBoundingClientRect().bottom + 32;
    let attiva = categorie.find((c) => !c.hidden)?.id;
    for (const c of categorie) {
      if (c.hidden) continue;
      if (c.getBoundingClientRect().top <= limite) attiva = c.id; else break;
    }
    if (attiva) attivaCategoria(attiva);
  };
  addEventListener('scroll', () => { if (!inAttesa) { inAttesa = true; requestAnimationFrame(controlla); } }, { passive: true });
  controlla();

  // Ricerca e filtri
  const campo = $('#cerca-piatto');
  const filtri = $$('[data-filtro]');
  const esito = $('[data-esito]');
  const vuoto = $('[data-vuoto]');
  const piatti = $$('.piatto');
  const norm = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'").toLocaleLowerCase(LOCALE);
  // Una parola di ricerca conta da 2 lettere; in cinese basta un carattere (虾 = gamberi)
  const valida = (t) => t.length > 1 || /\p{Script=Han}/u.test(t);

  // Testo originale per poter evidenziare in sicurezza
  piatti.forEach((p) => {
    p._campi = $$('.piatto__nome, .piatto__trad, .piatto__desc', p).map((el) => ({ el, testo: el.textContent }));
    p._cerca = norm(p.dataset.cerca);
    p._segni = (p.dataset.segni || '').split(' ').filter(Boolean);
  });

  const evidenzia = (el, testo, termini) => {
    if (!termini.length) { el.textContent = testo; return; }
    const n = norm(testo);
    const tratti = [];
    termini.forEach((t) => {
      let i = n.indexOf(t);
      while (i !== -1) { tratti.push([i, i + t.length]); i = n.indexOf(t, i + t.length); }
    });
    if (!tratti.length) { el.textContent = testo; return; }
    tratti.sort((a, b) => a[0] - b[0]);
    el.textContent = '';
    let pos = 0;
    for (const [a, b] of tratti) {
      if (a < pos) continue;
      el.append(testo.slice(pos, a));
      const m = document.createElement('mark');
      m.textContent = testo.slice(a, b);
      el.append(m);
      pos = b;
    }
    el.append(testo.slice(pos));
  };

  const applica = () => {
    const q = norm(campo.value.trim());
    const termini = q.split(/\s+/).filter(valida);
    const attivi = filtri.filter((f) => f.getAttribute('aria-pressed') === 'true').map((f) => f.dataset.filtro);
    let visibili = 0;

    piatti.forEach((p) => {
      const ok = termini.every((t) => p._cerca.includes(t)) && attivi.every((f) => p._segni.includes(f));
      p.hidden = !ok;
      if (ok) visibili++;
      p._campi.forEach(({ el, testo }) => evidenzia(el, testo, ok ? termini : []));
    });
    categorie.forEach((c) => { c.hidden = !$$('.piatto', c).some((p) => !p.hidden); });
    sezioni.forEach((s) => { s.hidden = !$$('.categoria', s).some((c) => !c.hidden); });
    vociCategoria.forEach((a) => { a.parentElement.hidden = $(`#${CSS.escape(a.dataset.categoriaLink)}`)?.hidden; });

    const filtrando = termini.length || attivi.length;
    vuoto.hidden = visibili > 0;
    if (!filtrando) esito.textContent = '';
    else if (visibili) {
      const parti = [];
      if (termini.length) parti.push(f('esitoTermine', { q: campo.value.trim() }));
      if (attivi.length) parti.push(elenco(attivi.map((a) => f(a === 'vegetariano' ? 'esitoVegetariano' : 'esitoPesce'))));
      esito.textContent = f('esito', { conta: plurale('piatti', visibili), dettagli: parti.join(', ') });
    } else esito.textContent = f('vuotoTitolo');
    controlla();
  };

  let t;
  campo?.addEventListener('input', () => { clearTimeout(t); t = setTimeout(applica, 90); });
  campo?.addEventListener('keydown', (e) => { if (e.key === 'Escape') { campo.value = ''; applica(); } });
  filtri.forEach((f) => f.addEventListener('click', () => {
    f.setAttribute('aria-pressed', String(f.getAttribute('aria-pressed') !== 'true'));
    applica();
  }));
  $('[data-azzera]')?.addEventListener('click', () => {
    campo.value = '';
    filtri.forEach((f) => f.setAttribute('aria-pressed', 'false'));
    applica();
    campo.focus();
  });
})();
