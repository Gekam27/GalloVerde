# Gallo Verde: website

Static website for Ristorante Pizzeria Gallo Verde, Gattico-Veruno (NO).
The art direction is "Insegna Verde": a field of the gallo's green, a wordmark set at sign scale, and one drawn rooster.

- No framework, no runtime dependencies, no cookies, no third-party requests: fonts are self-hosted.
- Italian first, in eight languages: Italian (site root), English, German, French, Dutch, Spanish, Simplified Chinese and Korean (in `en/`, `de/`, `fr/`, `nl/`, `es/`, `zh/`, `ko/`).
- The pages work without JavaScript. JS adds the live open/closed status, the menu search and filters, the mobile index, the crowing rooster and a small invitation to switch to the visitor's browser language (never an automatic redirect).

## Structure

```
content/sito.json     Business facts: address, phones, hours, closures, photos  ← edit here
content/menu.json     The menu: sections, categories, dishes, prices             ← edit here
content/lingue/       Interface text and translations, one file per language     ← edit here
src/                  Page templates (index, menu, privacy, 404), shared parts, language system
scripts/              Photo pipeline, translation helper
assets/css/sito.css   All styles
assets/js/sito.js     Status, mobile index, menu search/filters
assets/img/gallo-crema.svg  Animated official logo for the homepage (static version in gallo-ufficiale.png)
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
- **Menu:** edit `content/menu.json`. A `prezzo` of `9.5` renders as `9,50`; drinks sold by size use `prezzi` with litres. `allergeni` holds the numbers 1–14 of EU Reg. 1169/2011, shown by name in every language. `allergeniDaConfermare` holds allergens the printed menu leaves out but the ingredients point to: the site shows them, and they block the launch until the owner confirms. `segni` can contain `vegetariano`, `pesce` and `piccante`, which drive the badges and the filters. Cover charge, cake charge and pizza extras are `coperto`, `tortaCliente` and `extra`.
- **Photos:** see below.
- **Preview mode:** `"anteprima": true` shows a small "Anteprima" label and the notes about content to confirm. Set it to `false` before going live.

## Languages

The list and the order of the language switcher are in `content/sito.json → lingue`. The first language is built in the site root; every other one in a folder named after its code. Each page links its translations with `hreflang`, and the sitemap lists them all.

- `content/lingue/it.json` holds every interface text in Italian (`testi`). It is the reference: the other languages translate the same keys.
- `content/lingue/<code>.json` holds three parts: `testi` (the interface), `sito` (translated business texts: description, notes, phone labels, photo captions and alt text) and `menu` (section and category titles, dish descriptions, notes). Dish names stay in Italian on every page, with the translation shown underneath (`menu → …piatti → nome`).
- Anything missing falls back to Italian, and `node build.mjs` says how many texts each language is missing.
- To see exactly what still needs translating (for example after the real menu arrives):

  ```bash
  node scripts/testi-da-tradurre.mjs en
  ```

  It prints a JSON skeleton with only the missing parts, in Italian, ready to be translated and merged into `content/lingue/en.json`. With no code it prints the whole Italian template.
- To add a language: add its code to `sito.json → lingue`, create `content/lingue/<code>.json` with `_lingua` (`nome`, `locale`, `og`) and fill it using the command above.
- Text in `{braces}` is filled in by the site (times, days, numbers): keep the braces as they are. Plural forms (`piatti`, `pizze`) follow the language's rules (`one`, `other`, …).

The translations were written carefully but not by native speakers: have them read by someone who speaks each language, especially the Chinese and Korean dish names, before launch.

## Photos

Each photo slot is declared in `content/sito.json → foto` with its `alt` text, its caption (`didascalia`), the focal point for cropping (`fuoco`, a CSS `object-position`) and a brief for the shot (`scatto`).

- `src: null` shows a drawn placeholder that describes the photo to take. The family and archive slots use this on purpose: stock photos never stand in for real people or the restaurant's history.
- `esempio: true` marks a stock placeholder. In preview mode it carries a small "Foto di esempio" label.

The current placeholders come from Unsplash (Unsplash License). They are listed in `content/foto/CREDITI.md`. Replace them with the restaurant's own photos before launch.

To add or replace a photo:

1. Put the original (JPEG, PNG or WebP, ideally 2400 px wide or more) in `content/foto/`, for example `content/foto/forno.jpg`.
2. Run `npm install` once (it installs `sharp`, used only for this step), then `npm run immagini`. This regenerates the responsive WebP and JPEG sizes in `assets/img/foto/` and `assets/img/foto/manifest.json`.
3. In `content/sito.json`, set the slot's `src` to the file name (`"forno.jpg"`), remove `esempio`, adjust `fuoco` if the crop needs it, then run `node build.mjs`.

## To confirm before launch

`npm run pronto` lists what is still missing. With `"anteprima": false` the build refuses to run until every blocking item is done, so sample dishes and stock photos can't go live by mistake. The full launch, domain and handover steps (in Italian) are in [`LANCIO.md`](LANCIO.md).

The privacy page (`privacy.html`, every language) describes the site as it is: no cookies, no analytics, no forms, hosted on GitHub Pages. Update its texts (`privacy…` keys in `content/lingue/`) if any of that changes.

Public sources disagree on some facts, so every item below is marked in the content files.

- [ ] Opening hours. The configured hours are 12:00–14:00 and 19:00–00:00, closed Wednesday. Pagine Gialle says 12–15 and 19–02.
- [ ] Street number and CAP: Via Mazzini 66, 28013 on every page of the current site; some directories list 10.
- [ ] Family story for the "Storia" section. The year (opened 25 June 1975) comes from the current site.
- [ ] Reservation channels: phone only, or also WhatsApp or an online service?
- [ ] Menu: dishes, prices, allergens and frozen products come from the printed menu supplied on 28 December 2026. Still to confirm: the allergens listed under `allergeniDaConfermare`, and whether tuna carpaccio, prawn cocktail, octopus and mixed grill are frozen (the old site says so, the printed menu does not).
- [ ] Legal name (ragione sociale). The VAT number, 02276630031, comes from the current site.
- [x] Social profiles: Instagram and Facebook confirmed by the owner (28 December 2026).
- [ ] Real photography to replace the stock placeholders: dishes, pizza, the dining room, the wood-fired oven, the family, archive photos, the sign.
- [ ] Map coordinates (optional, for more precise directions).
