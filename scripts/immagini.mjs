// Prepara le fotografie per il sito.
// Legge gli originali in content/foto/*.jpg e genera in assets/img/foto/
// le versioni ridimensionate (WebP + un JPEG di riserva) e manifest.json.
// Uso: npm install && npm run immagini

import sharp from 'sharp';
import { readdir, mkdir, writeFile, rm } from 'node:fs/promises';
import { join, parse } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const sorgente = join(root, 'content/foto');
const dest = join(root, 'assets/img/foto');
const LARGHEZZE = [480, 800, 1200, 1800, 2400];

await rm(dest, { recursive: true, force: true });
await mkdir(dest, { recursive: true });

const manifest = {};
for (const file of (await readdir(sorgente)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort()) {
  const { name } = parse(file);
  const base = sharp(join(sorgente, file)).rotate();
  const meta = await base.metadata();
  const larghezze = LARGHEZZE.filter((w) => w <= meta.width);
  if (!larghezze.length) larghezze.push(meta.width);

  // Solo gli scatti di repertorio richiedono la correzione colore.
  const trattata = () => ['legna', 'lago'].includes(name) ? base.clone().modulate({ saturation: 0.9 }).linear(0.97, 4) : base.clone();

  const varianti = [];
  for (const w of larghezze) {
    const out = `${name}-${w}.webp`;
    await trattata().resize({ width: w }).webp({ quality: 72, effort: 5 }).toFile(join(dest, out));
    varianti.push({ file: out, w });
  }
  const wJpg = Math.min(1200, meta.width);
  const predefinita = `${name}-${wJpg}.jpg`;
  await trattata().resize({ width: wJpg }).jpeg({ quality: 76, mozjpeg: true }).toFile(join(dest, predefinita));

  manifest[file] = { w: meta.width, h: meta.height, predefinita, varianti };
  console.log(`${file}: ${larghezze.join(', ')}`);
}
await writeFile(join(dest, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log(`Manifest scritto: ${Object.keys(manifest).length} foto.`);
