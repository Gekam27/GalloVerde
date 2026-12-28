// Controllo prima del lancio: che cosa manca perché il sito possa uscire dall'anteprima.
// Lo usa build.mjs (con "anteprima": false i punti bloccanti fermano la pubblicazione)
// e lo si può lanciare a mano: npm run pronto

// Le foto usate davvero nelle pagine
const FOTO_USATE = ['sala', 'pesce', 'pizza', 'lago'];
const FOTO_FAMIGLIA = ['famiglia', 'archivio1', 'archivio2'];

// Partita IVA italiana: 11 cifre, l'ultima è di controllo
export const partitaIvaValida = (p) => {
  const c = String(p ?? '').replace(/^IT/i, '').replace(/\s/g, '');
  if (!/^\d{11}$/.test(c) || /^0+$/.test(c)) return false;
  const somma = [...c].reduce((s, x, i) => {
    const n = Number(x) * (i % 2 ? 2 : 1);
    return s + (n > 9 ? n - 9 : n);
  }, 0);
  return somma % 10 === 0;
};

export const controlla = (sito, menu, mancantiPerLingua = []) => {
  const bloccanti = [];
  const consigli = [];
  const conferme = sito.confermato || {};
  const conferma = (chiave, testo) => {
    if (conferme[chiave] !== true) bloccanti.push(`${testo} (poi: sito.json → confermato.${chiave} = true)`);
  };

  conferma('indirizzo', `Indirizzo da confermare: ${sito.indirizzo.via}, ${sito.indirizzo.cap} ${sito.indirizzo.comune}`);
  conferma('contatti', `Telefoni ed email da confermare: ${sito.telefoni.map((t) => t.numero).join(', ')}, ${sito.email}`);
  conferma('orari', 'Orari e giorno di chiusura da confermare');
  conferma('menu', 'Piatti, prezzi, surgelati e segni (vegetariano, pesce, piccante) da confermare');
  conferma('testi', 'Testi (storia, descrizioni, privacy) da far leggere e approvare al proprietario');
  if (!sito.ragioneSociale) bloccanti.push('Ragione sociale mancante (sito.json → ragioneSociale)');
  if (!sito.partitaIva) bloccanti.push('Partita IVA mancante (sito.json → partitaIva)');
  else if (!partitaIvaValida(sito.partitaIva)) bloccanti.push(`Partita IVA non valida: ${sito.partitaIva}. Ricontrolla le 11 cifre`);

  if (menu.esempio) bloccanti.push('Il menù è ancora quello di esempio (sostituisci i piatti, poi menu.json → "esempio": false)');
  const dubbi = menu.sezioni.flatMap((s) => s.categorie).flatMap((c) => c.piatti).filter((p) => p.allergeniDaConfermare?.length);
  if (dubbi.length) bloccanti.push(`Allergeni che il menù stampato non riporta, da chiarire con il proprietario (menu.json → allergeniDaConfermare): ${dubbi.map((p) => `${p.nome} (${p.allergeniDaConfermare.join(', ')})`).join('; ')}`);
  for (const k of FOTO_USATE) {
    const f = sito.foto[k];
    if (!f?.src) bloccanti.push(`Foto "${k}" mancante`);
    else if (f.esempio) bloccanti.push(`Foto "${k}" ancora di repertorio: serve quella vera. ${f.scatto}`);
  }

  const senzaFoto = FOTO_FAMIGLIA.filter((k) => !sito.foto[k]?.src);
  if (senzaFoto.length) consigli.push(`Foto di famiglia mancanti (non verranno mostrate): ${senzaFoto.join(', ')}`);
  if (!sito.storia.annoApertura) consigli.push('Anno di apertura mancante: il sito dirà solo "da oltre cinquant’anni"');
  const piatti = menu.sezioni.flatMap((s) => s.categorie).flatMap((c) => c.piatti);
  const senzaPrezzo = piatti.filter((p) => p.prezzo == null && !p.prezzi?.length).length;
  if (senzaPrezzo) consigli.push(`${senzaPrezzo} piatti su ${piatti.length} senza prezzo (non verrà mostrato)`);
  if (conferme.traduzioni !== true) consigli.push('Traduzioni non ancora rilette da madrelingua (poi: confermato.traduzioni = true)');
  for (const { codice, mancanti } of mancantiPerLingua) {
    if (mancanti) consigli.push(`${codice}: ${mancanti} testi da tradurre, uscirebbero in italiano`);
  }
  return { bloccanti, consigli };
};

export const stampa = ({ bloccanti, consigli }) => {
  if (bloccanti.length) console.log(`\nDa completare prima del lancio (${bloccanti.length}):\n${bloccanti.map((x) => `  ✗ ${x}`).join('\n')}`);
  else console.log('\n✓ Niente blocca il lancio.');
  if (consigli.length) console.log(`\nConsigliati, non bloccanti (${consigli.length}):\n${consigli.map((x) => `  – ${x}`).join('\n')}`);
};
