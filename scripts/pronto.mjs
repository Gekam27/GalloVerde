// Che cosa manca per mettere il sito online?  Uso: npm run pronto
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { controlla, stampa } from '../src/pronto.mjs';
import { caricaLingue, rapportoMancanti } from '../src/lingue.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const leggi = async (p) => JSON.parse(await readFile(`${root}content/${p}`, 'utf8'));
const [sito, menu] = await Promise.all([leggi('sito.json'), leggi('menu.json')]);
const { it, lingue } = await caricaLingue(root, sito.lingue?.length ? sito.lingue : ['it']);
const esito = controlla(sito, menu, rapportoMancanti(lingue, sito, menu, it));
stampa(esito);
process.exitCode = esito.bloccanti.length ? 1 : 0;
