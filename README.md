# Gallo Verde: website

Static website for Ristorante Pizzeria Gallo Verde, Gattico-Veruno (NO).
The art direction is "Insegna Verde": a field of the gallo's green, a wordmark set at sign scale, and one drawn rooster.

- No framework, no runtime dependencies, no cookies, no third-party requests: fonts are self-hosted.
- All customer-facing text is in Italian.
- The pages work without JavaScript. JS adds the live open/closed status, the menu search and filters, the mobile index and the crowing rooster.

## Structure

```
content/sito.json     Business facts: address, phones, hours, closures, photos  ← edit here
content/menu.json     The menu: sections, categories, dishes, prices             ← edit here
src/                  Page templates (index, menu, 404) and shared parts
assets/css/sito.css   All styles
assets/js/sito.js     Status, mobile index, menu search/filters
assets/img/gallo.svg  The rooster illustration (source of every rooster on the site)
assets/fonts/         Sofia Sans, Sofia Sans Extra Condensed, Newsreader (SIL OFL)
build.mjs             Zero-dependency build → dist/
research/             Visual research and art directions
```

## Build and preview

Requires Node 18+.

```bash
node build.mjs
```

```bash
python3 -m http.server 8000 --directory dist
```

Deploy the contents of `dist/` to any static host (Netlify, Cloudflare Pages, GitHub Pages, or plain hosting).
`404.html`, `sitemap.xml`, `robots.txt` and `site.webmanifest` are generated with it.

## Editing content

Everything that changes lives in `content/`. Values set to `null` are simply not shown.

- **Hours:** `orari.settimana` takes one list of time slots per day; an empty list means closed. The live "Aperti ora / A stasera / Chiuso" status, the weekly table, the footer and the schema.org data all read from it.
- **Holidays and closures:** add `{ "dal": "2027-01-07", "al": "2027-01-21", "nota": "Ferie invernali" }` to `orari.chiusure`. The status takes them into account automatically.
- **Reservations:** set `whatsapp` or `prenotazioneOnline` to show those channels.
- **Menu:** edit `content/menu.json`. A `prezzo` of `9.5` renders as `9,50`. `segni` can contain `vegetariano`, `pesce` and `piccante`, which drive the badges and the filters.
- **Photos:** see below.
- **Preview mode:** `"anteprima": true` shows a small "Anteprima" label and the notes about content to confirm. Set it to `false` before going live.

## Photos

Each photo slot is declared in `content/sito.json → foto` with its `alt` text, its caption and a brief for the shot (`scatto`).
With `src: null`, the site shows a drawn placeholder that describes the photo to take.

To add or replace a photo:

1. Put the original JPEG in `assets/img/foto/originali/`.
2. Run the image script (see `scripts/immagini.mjs`, if present). It generates the responsive WebP/JPEG sizes and `assets/img/foto/manifest.json`.
3. Set `src` to the file name in `content/sito.json`, then run `node build.mjs`.

## To confirm before launch

Public sources disagree on some facts, so every item below is marked in the content files.

- [ ] Opening hours. The current site says 12:00–14:00 and 19:00–23:45, closed Wednesday. Pagine Gialle says 12–15 and 19–02.
- [ ] Street number: 66, as on the current site, or 10, as some directories list it. Also confirm the CAP (28013).
- [ ] Year of opening (`storia.annoApertura`) and the family's own story for the "Storia" section.
- [ ] Reservation channels: phone only, or also WhatsApp or an online service?
- [ ] The real menu, with prices. The current dishes are an example structure: some come from dishes guests mention in reviews, the rest are typical classics.
- [ ] VAT number (P. IVA) for the footer. It's a legal requirement for Italian business websites.
- [ ] Social profiles, if any.
- [ ] Real photography: the oven, the dining room, dishes, the family, archive photos, the sign.
- [ ] Map coordinates (optional, for more precise directions).
