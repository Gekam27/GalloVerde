# Dal sito di anteprima al sito vero

Per sapere in ogni momento che cosa manca:

```bash
npm run pronto
```

Finché l'elenco "Da completare" non è vuoto, il sito non può uscire dall'anteprima: con `"anteprima": false` il build si ferma e online resta la versione precedente.

## 1. Raccogliere i dati dal proprietario

Ragione sociale, P. IVA, civico e CAP, telefoni, orari, menù con prezzi, foto, storia. Serve anche sapere **chi gestisce il dominio e l'email** (Aruba, Register.it…).

## 2. Inserirli nel progetto

- `content/sito.json`: dati e orari. Ogni gruppo confermato dal proprietario si segna `true` in `confermato`.
- `content/menu.json`: piatti e prezzi veri, poi `"esempio": false`.
- `content/foto/`: foto originali, poi `npm run immagini`; in `sito.json` si toglie `"esempio": true` da ogni foto sostituita.
- Traduzioni dei testi nuovi: `node scripts/testi-da-tradurre.mjs en` (e de, fr, nl, es, zh, ko).

## 3. Approvazione

Il proprietario guarda l'anteprima sul telefono e dà l'ok scritto (basta WhatsApp) su testi, prezzi, orari, pagina Privacy e firma nel piè di pagina.

## 4. Uscire dall'anteprima

`"anteprima": false` in `content/sito.json`, commit e push. Da qui il sito può comparire su Google.

## 5. Collegare il dominio

Si cambiano **solo i record del sito**. L'email usa altri record: vanno lasciati come sono.

1. **Copia di sicurezza.** Screenshot di tutti i record DNS attuali e delle pagine del vecchio sito.
2. **Verifica della proprietà.** GitHub → foto profilo → Settings → Pages → *Add a domain* → `ristorantegalloverde.it`. GitHub dà un record TXT da aggiungere nel DNS. Impedisce ad altri di usare il dominio su GitHub Pages; il record va lasciato anche dopo.
3. **Dominio nel repository.** Repository → Settings → Pages → *Custom domain* → `www.ristorantegalloverde.it` → Save. Va fatto **prima** del punto 4. Da questo momento l'indirizzo github.io rimanda al dominio, quindi conviene fare subito il punto 4.
4. **Record DNS** dal fornitore del dominio, al posto dei record A, AAAA e CNAME esistenti per `@` e `www`:

   | Tipo | Nome | Valore |
   | --- | --- | --- |
   | CNAME | www | `gekam27.github.io` |
   | A | @ | `185.199.108.153` |
   | A | @ | `185.199.109.153` |
   | A | @ | `185.199.110.153` |
   | A | @ | `185.199.111.153` |

   **Non toccare:** MX, TXT (SPF, DKIM, DMARC) e i nomi come `mail`, `webmail`, `smtp`, `imap`, `pop`, `autodiscover`. Se uno di questi è un CNAME verso `@` o `www`, prima va cambiato: altrimenti l'email smette di funzionare.
5. **Attendere** fino a 24 ore. Poi in Settings → Pages spuntare *Enforce HTTPS*.
6. **Ripubblicare**: Actions → Pubblica su GitHub Pages → *Run workflow*. Così link, sitemap e dati per Google usano il dominio nuovo.
7. **Controllare**: il sito con e senza `www`, una lingua, il menù, e un'email di prova **in entrata e in uscita** da `info@`.

Per tornare indietro basta rimettere i record DNS salvati al punto 1. Non disdire il vecchio hosting prima di sapere se comprende anche l'email e il rinnovo del dominio.

## 6. Consegna al proprietario

- Il dominio resta **intestato al ristorante**, con le sue credenziali e il rinnovo a suo carico.
- Scheda Google (Business Profile): il ristorante resta proprietario, chi cura il sito è gestore. Si aggiornano link, orari e foto.
- Google Search Console: aggiungere il dominio e inviare `https://www.ristorantegalloverde.it/sitemap.xml`.
- Un messaggio che resta scritto: indirizzo del sito, chi è il fornitore del dominio e quando scade, a chi mandare le modifiche.
- Se un giorno il sito passa ad altri, il repository si può trasferire (Settings → Transfer ownership) o scaricare: `dist/` funziona su qualsiasi hosting. In quel caso va aggiornata la pagina Privacy, che nomina GitHub.

## Da sapere sull'hosting

GitHub Pages è gratuito, ma [non è pensato per siti il cui scopo principale sono le transazioni commerciali](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). Questo è un sito informativo senza vendite, un caso che la regola non chiarisce del tutto. Se GitHub avesse da ridire, o se si aggiungessero ordini online, `dist/` si sposta su un altro hosting cambiando i record del punto 5.
