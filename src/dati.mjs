// Funzioni di supporto per trasformare i dati in testo.

export const esc = (s = '') => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

// Ordine della settimana a partire dal lunedì: [chiave nei dati, giorno per schema.org].
// I nomi dei giorni da mostrare stanno nei file delle lingue (giorni, giorniBrevi).
export const GIORNI = [
  ['lunedi', 'Monday'],
  ['martedi', 'Tuesday'],
  ['mercoledi', 'Wednesday'],
  ['giovedi', 'Thursday'],
  ['venerdi', 'Friday'],
  ['sabato', 'Saturday'],
  ['domenica', 'Sunday'],
];

export const fasceTesto = (fasce, sep = ' · ', chiuso = '') =>
  fasce.length ? fasce.map(([a, b]) => `${a}–${b}`).join(sep) : chiuso;

// Raggruppa giorni consecutivi con gli stessi orari: [{ etichetta, testo, chiuso }]
export const orariRaggruppati = (settimana, nomi, brevi) => {
  const gruppi = [];
  for (const [i, [chiave]] of GIORNI.entries()) {
    const nome = nomi[i];
    const breve = brevi[i];
    const fasce = settimana[chiave] || [];
    const testo = fasceTesto(fasce);
    const ultimo = gruppi[gruppi.length - 1];
    if (ultimo && ultimo.testo === testo) { ultimo.fine = breve; ultimo.fineNome = nome; }
    else gruppi.push({ inizio: breve, inizioNome: nome, fine: null, testo, chiuso: !fasce.length });
  }
  return gruppi.map((g) => ({
    etichetta: g.fine ? `${g.inizio}–${g.fine}` : g.inizioNome,
    testo: g.testo,
    chiuso: g.chiuso,
  }));
};

export const giorniChiusura = (settimana, nomi) =>
  GIORNI.map(([k], i) => [k, nomi[i]]).filter(([k]) => !(settimana[k] || []).length).map(([, nome]) => nome);

export const indirizzoRiga = (i) => `${i.via}, ${i.cap ? i.cap + ' ' : ''}${i.comune} (${i.provincia})`;

export const linkMappe = (sito) => {
  const q = sito.coordinate
    ? `${sito.coordinate.lat},${sito.coordinate.lng}`
    : `${sito.nomeCompleto}, ${indirizzoRiga(sito.indirizzo)}`;
  const e = encodeURIComponent(q);
  return {
    google: `https://www.google.com/maps/search/?api=1&query=${e}`,
    apple: `https://maps.apple.com/?q=${encodeURIComponent(sito.nomeCompleto)}&address=${encodeURIComponent(indirizzoRiga(sito.indirizzo))}`,
    indicazioni: `https://www.google.com/maps/dir/?api=1&destination=${e}`,
  };
};

export const prezzo = (p, locale = 'it-IT') => (p == null ? '' : new Intl.NumberFormat(locale, {
  minimumFractionDigits: 2, maximumFractionDigits: 2,
}).format(p));

// I formati delle bevande: 0.25 → "0,25 l", 1 → "1 l"
export const litri = (l, locale = 'it-IT') => new Intl.NumberFormat(locale, {
  style: 'unit', unit: 'liter', minimumFractionDigits: Number.isInteger(l) ? 0 : 2,
}).format(l);

// Gli allergeni da mostrare: quelli del menù stampato più quelli evidenti ancora da confermare
export const allergeni = (p) => [...new Set([...(p.allergeni || []), ...(p.allergeniDaConfermare || [])])].sort((a, b) => a - b);

export const conteggioPiatti = (cat) => cat.piatti.length;

// Dati strutturati schema.org per i motori di ricerca
export const jsonLD = (sito, { url = sito.url, menu, cucine, lingua } = {}) => {
  const spec = [];
  for (const [k, en] of GIORNI) {
    for (const [a, b] of sito.orari.settimana[k] || []) {
      spec.push({ '@type': 'OpeningHoursSpecification', dayOfWeek: `https://schema.org/${en}`, opens: a, closes: b });
    }
  }
  const i = sito.indirizzo;
  const dati = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: sito.nomeCompleto,
    description: sito.descrizione,
    url,
    telephone: sito.telefoni[0]?.tel,
    email: sito.email,
    servesCuisine: cucine,
    acceptsReservations: true,
    menu,
    inLanguage: lingua,
    address: {
      '@type': 'PostalAddress', streetAddress: i.via, postalCode: i.cap || undefined,
      addressLocality: i.comune, addressRegion: i.provincia, addressCountry: i.nazione,
    },
    openingHoursSpecification: spec,
  };
  if (sito.coordinate) dati.geo = { '@type': 'GeoCoordinates', latitude: sito.coordinate.lat, longitude: sito.coordinate.lng };
  if (sito.storia.annoApertura) dati.foundingDate = String(sito.storia.annoApertura);
  const social = Object.values(sito.social || {}).filter(Boolean);
  if (social.length) dati.sameAs = social;
  return JSON.stringify(dati).replace(/</g, '\\u003c');
};
