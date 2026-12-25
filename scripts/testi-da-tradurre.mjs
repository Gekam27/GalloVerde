// Elenca i testi da tradurre per una lingua, nel formato dei file content/lingue/*.json.
// Uso:
//   node scripts/testi-da-tradurre.mjs            → tutti i testi, in italiano (modello completo)
//   node scripts/testi-da-tradurre.mjs en         → solo ciò che manca in content/lingue/en.json
// L'uscita è JSON: si traduce e si unisce al file della lingua.

import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { modello, mancanti } from '../src/lingue.mjs';

const root = new URL('..', import.meta.url).pathname;
const leggi = async (p) => JSON.parse(await readFile(join(root, p), 'utf8'));

const sito = await leggi('content/sito.json');
const menu = await leggi('content/menu.json');
const it = await leggi('content/lingue/it.json');
const m = modello(sito, menu, it);

const codice = process.argv[2];
if (!codice) {
  console.log(JSON.stringify(m, null, 2));
} else {
  const file = join(root, `content/lingue/${codice}.json`);
  const tradotto = existsSync(file) ? JSON.parse(await readFile(file, 'utf8')) : {};
  const resto = mancanti(m, tradotto) || {};
  console.log(JSON.stringify(resto, null, 2));
  if (!Object.keys(resto).length) console.error(`${codice}: niente da tradurre.`);
}
