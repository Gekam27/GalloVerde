// Funzioni di supporto per trasformare i dati in testo.

export const esc = (s = '') => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

// Ordine della settimana a partire dal lunedì
export const GIORNI = [
  ['lunedi', 'Lunedì', 'Lun', 'Monday'],
  ['martedi', 'Martedì', 'Mar', 'Tuesday'],
  ['mercoledi', 'Mercoledì', 'Mer', 'Wednesday'],
  ['giovedi', 'Giovedì', 'Gio', 'Thursday'],
  ['venerdi', 'Venerdì', 'Ven', 'Friday'],
  ['sabato', 'Sabato', 'Sab', 'Saturday'],
  ['domenica', 'Domenica', 'Dom', 'Sunday'],
];

export const fasceTesto = (fasce, sep = ' · ') =>
  fasce.length ? fasce.map(([a, b]) => `${a}–${b}`).join(sep) : 'Chiuso';

// Raggruppa giorni consecutivi con gli stessi orari: [{ etichetta, testo, chiuso }]
export const orariRaggruppati = (settimana) => {
  const gruppi = [];
  for (const [chiave, nome, breve] of GIORNI) {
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

export const giorniChiusura = (settimana) =>
  GIORNI.filter(([k]) => !(settimana[k] || []).length).map(([, nome]) => nome);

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

export const prezzo = (p) => (p == null ? '' : new Intl.NumberFormat('it-IT', {
  minimumFractionDigits: Number.isInteger(p) ? 0 : 2, maximumFractionDigits: 2,
}).format(p));

export const conteggioPiatti = (cat) => cat.piatti.length;

// Dati strutturati schema.org per i motori di ricerca
export const jsonLD = (sito) => {
  const spec = [];
  for (const [k, , , en] of GIORNI) {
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
    url: sito.url,
    telephone: sito.telefoni[0]?.tel,
    email: sito.email,
    servesCuisine: ['Italiana', 'Mediterranea', 'Pesce', 'Pizza'],
    acceptsReservations: true,
    menu: `${sito.url.replace(/\/$/, '')}/menu.html`,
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
