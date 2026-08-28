"""
Script che aggiorna data/prices.json leggendo config/catalogo.json.

COME FUNZIONA
-------------
1. Legge config/catalogo.json (l'elenco dei prodotti da monitorare).
2. Per ogni prodotto, per ogni supermercato che ha un URL non vuoto nel
   campo "fonti", chiama la funzione di quel supermercato (es. scarica_esselunga)
   per andare a prendere il prezzo aggiornato.
3. Scrive tutto in data/prices.json con la data/ora di rilevazione (UTC).

Se una funzione non è ancora stata scritta per un supermercato, oppure
l'URL non è compilato nel catalogo, quel supermercato viene semplicemente
saltato per quel prodotto: lo script non si rompe mai, cresce di
copertura mano a mano che aggiungiamo pezzi.

NOTA IMPORTANTE: le funzioni scarica_<catena> qui sotto sono PLACEHOLDER.
Vanno scritte/verificate una catena alla volta, controllando davvero come
è fatta la pagina prodotto di quel sito. Finché restano placeholder,
lo script genera un file con "demo": true e nessuna offerta reale.
"""

import json
import time
from datetime import datetime, timezone
from pathlib import Path

RADICE = Path(__file__).resolve().parent.parent
FILE_CATALOGO = RADICE / "config" / "catalogo.json"
FILE_OUTPUT = RADICE / "data" / "prices.json"

# Intestazione HTTP "onesta": ci si presenta come un normale browser,
# ma senza spacciarsi per qualcun altro. Da adattare quando iniziamo
# a implementare le funzioni reali.
INTESTAZIONI = {
    "User-Agent": "Mozilla/5.0 (progetto personale di confronto prezzi)"
}

# Pausa fra una richiesta e l'altra, per non martellare i siti.
PAUSA_TRA_RICHIESTE_SECONDI = 2


def scarica_esselunga(url):
    """TODO: implementare dopo aver ispezionato una pagina prodotto reale."""
    return None


def scarica_conad(url):
    """TODO: implementare dopo aver ispezionato una pagina prodotto reale."""
    return None


def scarica_coop(url):
    """TODO: implementare dopo aver ispezionato una pagina prodotto reale."""
    return None


def scarica_carrefour(url):
    """TODO: implementare dopo aver ispezionato una pagina prodotto reale."""
    return None


def scarica_pam(url):
    """TODO: implementare dopo aver ispezionato una pagina prodotto reale."""
    return None


# Collega ogni id-catena (usato in catalogo.json) alla sua funzione.
FUNZIONI_PER_CATENA = {
    "esselunga": scarica_esselunga,
    "conad": scarica_conad,
    "coop": scarica_coop,
    "carrefour": scarica_carrefour,
    "pam": scarica_pam,
}

# Nome "ufficiale" da mostrare sul sito per ogni id-catena.
NOME_VISUALIZZATO = {
    "esselunga": "Esselunga",
    "conad": "Conad",
    "coop": "Coop",
    "carrefour": "Carrefour",
    "pam": "Pam",
}


def adesso_iso():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def carica_dati_precedenti():
    """Se esiste già un data/prices.json, lo usiamo come base: così un
    prodotto che oggi non riusciamo a controllare mantiene comunque
    l'ultimo prezzo noto (con la sua vecchia data), invece di sparire."""
    if FILE_OUTPUT.exists():
        with open(FILE_OUTPUT, "r", encoding="utf-8") as f:
            dati = json.load(f)
        return {p["id"]: p for p in dati.get("prodotti", [])}
    return {}


def costruisci_prodotti(catalogo, precedenti):
    risultati = []
    for voce in catalogo["prodotti"]:
        offerte_precedenti = {
            o["supermercato"]: o
            for o in precedenti.get(voce["id"], {}).get("offerte", [])
        }
        offerte_nuove = {}

        for id_catena, url in voce["fonti"].items():
            nome_catena = NOME_VISUALIZZATO.get(id_catena, id_catena)

            if not url:
                # Nessun URL configurato per questa catena: se avevamo
                # un dato vecchio lo teniamo, altrimenti si salta.
                if nome_catena in offerte_precedenti:
                    offerte_nuove[nome_catena] = offerte_precedenti[nome_catena]
                continue

            funzione = FUNZIONI_PER_CATENA.get(id_catena)
            prezzo = funzione(url) if funzione else None
            time.sleep(PAUSA_TRA_RICHIESTE_SECONDI)

            if prezzo is not None:
                offerte_nuove[nome_catena] = {
                    "supermercato": nome_catena,
                    "prezzo": prezzo,
                    "rilevato_il": adesso_iso(),
                    "fonte": "reale",
                }
            elif nome_catena in offerte_precedenti:
                # La rilevazione di oggi è fallita: teniamo l'ultimo
                # prezzo noto invece di far sparire la riga.
                offerte_nuove[nome_catena] = offerte_precedenti[nome_catena]

        risultati.append({
            "id": voce["id"],
            "nome": voce["nome"],
            "categoria": voce["categoria"],
            "sottocategoria": voce["sottocategoria"],
            "marca": voce["marca"],
            "quantita": voce["quantita"],
            "offerte": list(offerte_nuove.values()),
        })

    return risultati


def main():
    with open(FILE_CATALOGO, "r", encoding="utf-8") as f:
        catalogo = json.load(f)

    precedenti = carica_dati_precedenti()
    prodotti = costruisci_prodotti(catalogo, precedenti)

    almeno_una_offerta_reale = any(
        o.get("fonte") == "reale" for p in prodotti for o in p["offerte"]
    )

    output = {
        "demo": not almeno_una_offerta_reale,
        "generato_il": adesso_iso(),
        "prodotti": prodotti,
    }

    FILE_OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with open(FILE_OUTPUT, "w", encoding="utf-8") as f:
        json.dump(output, f, ensure_ascii=False, indent=2)

    print(f"Scritto {FILE_OUTPUT} con {len(prodotti)} prodotti.")


if __name__ == "__main__":
    main()
