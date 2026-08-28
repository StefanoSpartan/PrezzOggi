# Confronto prezzi supermercati — progetto di partenza

Questo pacchetto contiene tutto il necessario per pubblicare online, gratis,
un sito che confronta i prezzi della spesa tra i supermercati della tua
zona, con aggiornamento automatico ogni giorno e data/ora ben visibile su
ogni prezzo.

Al momento il sito mostra **dati di esempio** (finti ma realistici) così
puoi vederlo funzionare subito. Il prossimo passo, insieme, sarà collegare
i prezzi veri catena per catena.

---

## Cosa c'è dentro

```
index.html                     -> la pagina del sito
style.css                      -> l'aspetto grafico
script.js                      -> la logica che mostra i dati
data/prices.json               -> i prezzi (oggi: di esempio, poi: reali)
config/catalogo.json           -> l'elenco dei prodotti da monitorare
scripts/update_prices.py       -> lo script che va a controllare i prezzi
.github/workflows/update-prices.yml  -> l'automazione che lo fa girare ogni giorno
```

Per aggiungere un nuovo prodotto **non serve mai scrivere codice**: si
aggiunge una voce in `config/catalogo.json`, copiando un blocco esistente.

---

## Parte 1 — Pubblicare il sito (circa 15 minuti, zero installazioni)

### 1. Crea un account GitHub
Vai su [github.com](https://github.com) e registrati (gratis). GitHub è il
posto dove "vive" il tuo progetto: ospita i file, ospita il sito e fa
partire l'aggiornamento automatico dei prezzi.

### 2. Crea un nuovo repository
- Clicca il pulsante verde **New** (o l'icona **+** in alto a destra > *New repository*).
- Nome: scegline uno provvisorio, es. `spesa-confronto` (niente spazi, niente accenti).
- Spuntalo come **Public**.
- Non aggiungere nessun file automatico (niente README, niente .gitignore): li abbiamo già noi.
- Clicca **Create repository**.

### 3. Carica i file di questo pacchetto
- Nella pagina del repository appena creato, clicca **Add file > Upload files**.
- Trascina dentro **tutti** i file e le cartelle di questo pacchetto (compresa la cartella `.github`, che potrebbe non vedersi subito nel Finder/Esplora File perché inizia con un punto: assicurati che il tuo sistema mostri i file nascosti, oppure trascina l'intera cartella del progetto).
- Scorri in basso e clicca **Commit changes**.

### 4. Attiva GitHub Pages (il sito vero e proprio)
- Nel repository, vai su **Settings** (in alto).
- Nel menu a sinistra clicca **Pages**.
- In "Branch" scegli **main** e cartella **/ (root)**, poi **Save**.
- Aspetta un minuto, ricarica la pagina: comparirà un link tipo
  `https://tuonomeutente.github.io/spesa-confronto/`.
- Apri quel link: il sito è online, con i dati di esempio.

### 5. Attiva le GitHub Actions (l'automazione)
Di solito nei repository pubblici sono già attive. Verifica andando sulla
scheda **Actions** in alto: se vedi un banner che chiede di abilitarle,
clicca per abilitarle.

### 6. Fai una prova manuale
- Vai su **Actions > Aggiorna prezzi** (nome del workflow) **> Run workflow > Run workflow**.
- Aspetta che finisca (icona verde di spunta). Questo conferma che
  l'automazione funziona, anche se per ora — non avendo ancora le funzioni
  di scraping reali — riscriverà lo stesso file di dati com'è.

Da qui in poi il sito è **online e si aggiorna da solo** ogni giorno
all'orario impostato. Il prossimo lavoro insieme sarà rendere reali i
prezzi.

---

## Parte 2 — L'orario delle 7 del mattino

Il file `.github/workflows/update-prices.yml` è impostato per partire alle
**05:00 UTC**, perché GitHub Actions ragiona sempre in UTC (l'ora di
Greenwich), non nell'ora italiana.

- In **inverno** (ora solare, UTC+1): 05:00 UTC = **07:00** in Italia. ✅
- In **estate** (ora legale, UTC+2): 05:00 UTC = **07:00**... in realtà no,
  diventa le 07:00 solo se sommiamo 2h, quindi 05:00 UTC = **07:00** in
  inverno ma **08:00 fuso reale** già considerando l'ora legale — in pratica,
  con un solo orario fisso, l'aggiornamento "scivolerà" di un'ora due volte
  l'anno (quando cambia l'ora legale). Non è un problema grave per un sito
  del genere: se vuoi la precisione assoluta, si può aggiungere una seconda
  riga di `cron` con orario diverso e disattivarne una a mano ai cambi
  d'ora, ma per ora non ne vale la pena.
- Nota anche che GitHub Actions non garantisce il minuto esatto: nei
  momenti di forte utilizzo (es. altre aziende che usano lo stesso
  orario), può partire con qualche minuto di ritardo. È normale.

---

## Parte 3 — Come aggiungere prodotti e categorie

Apri `config/catalogo.json`. Ogni prodotto è un blocco così:

```json
{
  "id": "pasta-spaghetti-barilla-1kg",
  "nome": "Spaghetti Barilla n.5",
  "categoria": "Pasta",
  "sottocategoria": "Pasta di semola lunga",
  "marca": "Barilla",
  "quantita": "1 kg",
  "fonti": { "esselunga": "", "conad": "", "coop": "", "carrefour": "", "pam": "" }
}
```

Per aggiungerne uno nuovo: copia un blocco, cambia `id` (deve essere unico
e senza spazi), `nome`, `categoria`, `sottocategoria`, `marca`, `quantita`.
Il sito lo mostrerà automaticamente non appena avrà almeno un prezzo.

Le categorie non sono fisse: bastano nuove voci nel campo `categoria` per
farne comparire di nuove sul sito (il menu a tendina si aggiorna da solo).

---

## Parte 4 — Il vero collo di bottiglia: i prezzi reali

Le funzioni in `scripts/update_prices.py` (`scarica_esselunga`,
`scarica_conad`, ecc.) sono per ora dei segnaposto: restituiscono sempre
"nessun prezzo trovato". Vanno scritte una catena alla volta, e per
scriverle bisogna **prima ispezionare davvero** la pagina prodotto di
quel supermercato (come è strutturata, se il prezzo è nell'HTML o
arriva da una chiamata JSON, se c'è un blocco anti-bot, ecc.).

Questo è il lavoro che faremo insieme, un supermercato alla volta,
cominciando da quelli che usi di più. Prossimo passo pratico: dimmi
il primo supermercato da provare (o se preferisci partiamo da Esselunga,
Conad e Coop, che di solito hanno la spesa online più semplice da
analizzare) e verifichiamo insieme la sua pagina prodotto.

---

## Note legali/etiche da tenere a mente

- Il progetto è pensato come **uso personale/non commerciale**.
- Lo script fa una pausa di 2 secondi tra una richiesta e l'altra apposta,
  per non sovraccaricare i siti: meglio non ridurla.
- Il campo `rilevato_il` di ogni prezzo è mostrato sempre in modo visibile
  sul sito proprio per essere trasparenti sul fatto che non è un prezzo
  "live", ma l'ultima rilevazione disponibile.
- Se un giorno il progetto crescesse molto (tanti utenti, uso commerciale),
  vale la pena rivalutare la questione con più attenzione ai Termini di
  Servizio dei singoli siti.

---

## Roadmap suggerita

1. ✅ Sito online con dati di esempio (questo pacchetto).
2. Collegare 2-3 supermercati reali su 3-4 prodotti pilota (pasta, sughi).
3. Espandere alle altre categorie già presenti nel catalogo (carne,
   colazione, merendine, casa).
4. Aggiungere i discount (Eurospin, Lidl, MD) tramite i volantini
   (richiede un pezzo diverso, basato su OCR delle immagini, non
   sull'e-commerce: lo affrontiamo più avanti).
5. Eventuale dominio personalizzato (facoltativo, qualche euro/anno) al
   posto dell'indirizzo `github.io`.
