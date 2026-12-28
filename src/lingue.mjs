// Lingue del sito.
// Ogni lingua ha un file content/lingue/<codice>.json con:
//   _lingua  nome, locale, og, minuscoleElenco, sigla (facoltativa: il testo nel selettore)
//   testi    i testi fissi del sito (stesse chiavi di it.json)
//   sito     traduzioni dei dati del ristorante (descrizione, didascalie…)
//   menu     traduzioni del menù (sezioni, categorie, piatti per nome italiano)
// Ciò che manca in una lingua viene preso dall'italiano, e il build lo segnala.

import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const oggetto = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const vuoto = (v) => v === undefined || v === null || v === '';

// Unisce una traduzione ai dati originali. Solo le chiavi che esistono già vengono
// sostituite (una traduzione non può aggiungere telefoni o foto); gli elenchi di
// oggetti si uniscono per posizione; un testo vuoto lascia l'originale.
export const unisci = (a, b) => {
  if (vuoto(b)) return a;
  if (Array.isArray(a)) return a.every(oggetto) && Array.isArray(b) ? a.map((x, i) => unisci(x, b[i])) : a;
  if (oggetto(a)) {
    if (!oggetto(b)) return a;
    const r = { ...a };
    for (const k of Object.keys(a)) if (k in b) r[k] = unisci(a[k], b[k]);
    return r;
  }
  return typeof b === typeof a ? b : a;
};

// Tutto ciò che va tradotto, con il testo italiano di partenza
export const modello = (sito, menu, it) => ({
  testi: it.testi,
  sito: {
    descrizione: sito.descrizione,
    storia: { anni: sito.storia.anni },
    indirizzo: { regione: sito.indirizzo.regione, zona: sito.indirizzo.zona },
    telefoni: sito.telefoni.map((t) => ({ etichetta: t.etichetta })),
    orari: {
      nota: sito.orari.nota,
      ...(sito.orari.chiusure?.length ? { chiusure: sito.orari.chiusure.map((c) => ({ nota: c.nota || '' })) } : {}),
    },
    foto: Object.fromEntries(Object.entries(sito.foto).filter(([k]) => !k.startsWith('_'))
      .map(([k, f]) => [k, { alt: f.alt, didascalia: f.didascalia }])),
  },
  menu: {
    notaPrezzi: menu.notaPrezzi,
    allergeni: menu.allergeni,
    sezioni: Object.fromEntries(menu.sezioni.map((s) => [s.id, { titolo: s.titolo, sottotitolo: s.sottotitolo, ...(s.nota ? { nota: s.nota } : {}) }])),
    categorie: Object.fromEntries(menu.sezioni.flatMap((s) => s.categorie).map((c) => [c.id, { titolo: c.titolo }])),
    piatti: Object.fromEntries(menu.sezioni.flatMap((s) => s.categorie).flatMap((c) => c.piatti)
      .map((p) => [p.nome, { nome: p.nome, descrizione: p.descrizione }])),
  },
});

// Ciò che del modello manca nella traduzione (undefined se non manca niente).
// Un testo italiano vuoto non chiede traduzione; un nome di piatto vuoto è voluto
// (il nome italiano basta), quindi conta come tradotto se la chiave c'è.
export const mancanti = (m, t) => {
  if (Array.isArray(m)) {
    if (m.every((x) => typeof x === 'string')) return Array.isArray(t) && t.length === m.length ? undefined : m;
    return m.some((x, i) => mancanti(x, t?.[i]) !== undefined) ? m : undefined;
  }
  if (oggetto(m)) {
    const r = {};
    for (const [k, v] of Object.entries(m)) {
      const x = mancanti(v, t?.[k]);
      if (x !== undefined) r[k] = x;
    }
    return Object.keys(r).length ? r : undefined;
  }
  if (m === '') return undefined;
  return t === undefined || t === null ? m : undefined;
};

const conta = (x) => (x === undefined ? 0 : oggetto(x) ? Object.values(x).reduce((n, v) => n + conta(v), 0) : 1);

export const caricaLingue = async (root, codici) => {
  const leggi = async (p) => JSON.parse(await readFile(join(root, p), 'utf8'));
  const it = await leggi('content/lingue/it.json');
  const lingue = [];
  for (const [i, codice] of codici.entries()) {
    const file = `content/lingue/${codice}.json`;
    if (!existsSync(join(root, file))) { console.warn(`Lingua ${codice}: manca ${file}, saltata.`); continue; }
    const dati = codice === 'it' ? it : await leggi(file);
    const info = { ...it._lingua, ...dati._lingua };
    const script = info.locale.split('-')[1];
    const hreflang = script?.length === 4 ? info.locale : codice; // zh-Hans
    lingue.push({
      codice,
      hreflang,
      cartella: i === 0 ? '' : `${codice}/`, // la prima lingua sta nella radice del sito
      sigla: script?.length === 4 ? info.nome : codice.toUpperCase(),
      ...info,
      testi: dati.testi || {},
      sito: dati.sito || {},
      menu: dati.menu || {},
    });
  }
  return { it, lingue };
};

// Quanti testi mancano in ogni lingua, per l'avviso del build
export const rapportoMancanti = (lingue, sito, menu, it) => {
  const m = modello(sito, menu, it);
  return lingue.filter((l) => l.codice !== 'it').map((l) => ({
    codice: l.codice,
    mancanti: conta(mancanti(m, { testi: l.testi, sito: l.sito, menu: l.menu })),
  }));
};

// La funzione t() dei template: t('chiave', { segnaposto }) e t.n('piatti', 3)
export const creaTraduttore = (lingua, it) => {
  const prendi = (k) => {
    const v = lingua.testi[k];
    const base = it.testi[k];
    if (Array.isArray(base)) return Array.isArray(v) && v.length === base.length ? v : base;
    if (oggetto(base)) return oggetto(v) ? { ...base, ...v } : base;
    return vuoto(v) ? base : v;
  };
  const riempi = (s, v = {}) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
  const plurale = new Intl.PluralRules(lingua.locale);
  const numero = new Intl.NumberFormat(lingua.locale);
  const lista = new Intl.ListFormat(lingua.locale, { type: 'conjunction' });

  const t = (k, v) => {
    const s = prendi(k);
    if (s === undefined) throw new Error(`Testo mancante in it.json: ${k}`);
    return riempi(s, v);
  };
  t.n = (k, n, v = {}) => {
    const forme = prendi(k);
    const forma = forme[plurale.select(n)] ?? forme.other ?? forme.one;
    return riempi(forma, { n: numero.format(n), ...v });
  };
  t.voce = prendi;                         // valore grezzo (elenchi, plurali)
  t.elenco = (voci) => lista.format(voci); // "a, b e c" nella lingua giusta
  t.riempi = riempi;
  return t;
};

// Il menù con titoli e descrizioni tradotti. Il nome italiano del piatto resta
// (è quello scritto sul menù in sala); la traduzione va in nomeTrad.
export const traduciMenu = (menu, tr = {}) => ({
  ...menu,
  notaPrezzi: tr.notaPrezzi || menu.notaPrezzi,
  allergeni: tr.allergeni || menu.allergeni,
  sezioni: menu.sezioni.map((s) => ({
    ...s,
    titolo: tr.sezioni?.[s.id]?.titolo || s.titolo,
    sottotitolo: tr.sezioni?.[s.id]?.sottotitolo || s.sottotitolo,
    nota: tr.sezioni?.[s.id]?.nota || s.nota,
    categorie: s.categorie.map((c) => ({
      ...c,
      titolo: tr.categorie?.[c.id]?.titolo || c.titolo,
      piatti: c.piatti.map((p) => {
        const x = tr.piatti?.[p.nome];
        return {
          ...p,
          nomeTrad: x?.nome && x.nome !== p.nome ? x.nome : '',
          descrizioneIt: p.descrizione,
          descrizione: x?.descrizione || p.descrizione,
        };
      }),
    })),
  })),
});
