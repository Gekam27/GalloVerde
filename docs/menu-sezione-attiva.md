# Menù: sezione e categoria attiva nella barra

Correzione del 28 dicembre 2026, in `assets/js/sito.js` (blocco "Menù: sezione attiva, categorie, ricerca e filtri"). HTML e CSS non sono cambiati.

## Il problema

In `menu.html`, cliccando su **Pizzeria** la pagina arrivava alle pizze, ma la barra continuava a evidenziare **Cucina** e **Dolci**, anche a scorrimento finito. Succedeva in tutte le lingue e a 360×740, 390×844 e 1440×900.

## La causa

Lo script calcolava solo la **categoria** attiva (l'ultima il cui bordo superiore era entro 32 px dalla barra) e da quella ricavava la **sezione**.

Il link "Pizzeria" porta però all'inizio della sezione. Prima della sua prima categoria, "Le classiche", ci sono il titolo "Pizzeria" e la nota sugli impasti: più di 32 px. L'ultima categoria superata era quindi ancora "Dolci", che appartiene a Cucina.

Altri difetti nello stesso punto:

- una categoria finale troppo corta per arrivare sotto la barra non poteva diventare attiva;
- senza risultati di ricerca, `aria-current` restava su una categoria nascosta;
- la barra orizzontale veniva riposizionata a ogni fotogramma, anche se la categoria non era cambiata.

## Come funziona adesso

- **Sezione e categoria si calcolano separatamente.** La sezione è l'ultima che ha raggiunto la barra; la categoria è l'ultima raggiunta dentro quella sezione, altrimenti la sua prima visibile.
- **Un clic o un'ancora nell'URL vale subito** e resta valido finché la destinazione è sotto la barra, o visibile se la pagina è finita. Rotella, dito, puntatore o tastiera restituiscono il controllo alla posizione reale.
- **A fine pagina**, se l'ultima categoria non può arrivare alla barra, la soglia scende gradualmente nell'ultimo tratto, così ogni categoria diventa attiva a turno.
- **Senza risultati** nessuna categoria ha `aria-current`; l'interruttore Cucina/Pizzeria resta com'era.
- **La barra orizzontale** si riposiziona solo quando cambia la categoria, dopo ricerca e filtri, o al ridimensionamento.

## Verifiche

Fatte con Chromium (Playwright) sul sito generato. Ogni controllo richiede una sola sezione e una sola categoria con `aria-current`, coerenti tra loro e con il cursore verde, e la categoria visibile nella barra.

| Verifica | Prima | Dopo |
| --- | --- | --- |
| Batteria principale, 384 controlli | 42 falliti | 0 falliti |

La batteria principale comprende:

- in 7 lingue e 3 risoluzioni: inizio pagina, clic su Pizzeria, su Cucina e su ogni categoria; scorrimento manuale completo in giù e in su;
- in italiano, alle 3 risoluzioni: tasti Fine, Home e Invio, clic interrotto dalla rotella, pulsante Indietro, ancore URL (anche inesistenti), ricerca, filtro pesce, nessun risultato, azzeramento, rotazione dello schermo.

Controlli aggiuntivi sulla versione corretta, tutti passati:

- schermi alti 2200 e 3400 px, dove le ultime categorie non arrivano alla barra;
- tocco e scorrimento col dito su un Pixel 7 emulato;
- un solo risultato, Esc nella ricerca, ricarica della pagina con ancora;
- axe-core (WCAG A e AA, buone pratiche) su `menu.html#pizzeria` nelle 7 lingue, a 390 e 1440 px: 0 violazioni.

Non provato su Safari e Firefox, né su telefoni fisici.
