// ------------------------------------------------------------------
// Carica data/prices.json e disegna la pagina.
// Questo file NON va modificato per aggiungere prodotti: quelli si
// aggiungono in config/catalogo.json (usato dallo script Python) e
// finiranno automaticamente in data/prices.json una volta collegato
// lo scraper reale.
// ------------------------------------------------------------------

const GIORNI_PRIMA_DI_SEGNALARE_COME_VECCHIO = 3;

let datiCompleti = null;

async function avvia() {
  try {
    const risposta = await fetch('data/prices.json', { cache: 'no-store' });
    datiCompleti = await risposta.json();
  } catch (errore) {
    document.getElementById('lista-prodotti').innerHTML =
      '<p class="nessun-risultato">Impossibile caricare i dati dei prezzi.</p>';
    console.error('Errore nel caricamento di data/prices.json', errore);
    return;
  }

  if (datiCompleti.demo) {
    document.getElementById('demo-banner').hidden = false;
  }

  document.getElementById('ultimo-aggiornamento').textContent =
    formattaDataOra(datiCompleti.generato_il);

  popolaFiltroCategorie(datiCompleti.prodotti);

  document.getElementById('ricerca').addEventListener('input', disegna);
  document.getElementById('filtro-categoria').addEventListener('change', disegna);

  disegna();
}

function popolaFiltroCategorie(prodotti) {
  const select = document.getElementById('filtro-categoria');
  const categorie = [...new Set(prodotti.map(p => p.categoria))].sort();
  for (const categoria of categorie) {
    const opzione = document.createElement('option');
    opzione.value = categoria;
    opzione.textContent = categoria;
    select.appendChild(opzione);
  }
}

function disegna() {
  const testoRicerca = document.getElementById('ricerca').value.trim().toLowerCase();
  const categoriaScelta = document.getElementById('filtro-categoria').value;

  const prodottiFiltrati = datiCompleti.prodotti.filter(p => {
    const corrispondeTesto =
      !testoRicerca ||
      p.nome.toLowerCase().includes(testoRicerca) ||
      p.marca.toLowerCase().includes(testoRicerca) ||
      p.sottocategoria.toLowerCase().includes(testoRicerca);
    const corrispondeCategoria = !categoriaScelta || p.categoria === categoriaScelta;
    return corrispondeTesto && corrispondeCategoria && p.offerte && p.offerte.length > 0;
  });

  document.getElementById('conteggio-risultati').textContent =
    `${prodottiFiltrati.length} prodotti trovati`;

  const contenitore = document.getElementById('lista-prodotti');
  const messaggioVuoto = document.getElementById('nessun-risultato');

  if (prodottiFiltrati.length === 0) {
    contenitore.innerHTML = '';
    messaggioVuoto.hidden = false;
    return;
  }
  messaggioVuoto.hidden = true;

  // Raggruppa per categoria mantenendo l'ordine alfabetico
  const gruppi = {};
  for (const prodotto of prodottiFiltrati) {
    if (!gruppi[prodotto.categoria]) gruppi[prodotto.categoria] = [];
    gruppi[prodotto.categoria].push(prodotto);
  }

  contenitore.innerHTML = Object.keys(gruppi)
    .sort()
    .map(categoria => disegnaGruppo(categoria, gruppi[categoria]))
    .join('');
}

function disegnaGruppo(categoria, prodotti) {
  const righeProdotto = prodotti.map(disegnaProdotto).join('');
  return `
    <div class="gruppo-categoria">
      <h2 class="gruppo-categoria__titolo">${escapeHtml(categoria)}</h2>
      ${righeProdotto}
    </div>
  `;
}

function disegnaProdotto(prodotto) {
  const offerteOrdinate = [...prodotto.offerte].sort((a, b) => a.prezzo - b.prezzo);
  const prezzoMinimo = offerteOrdinate[0].prezzo;

  const righeOfferta = offerteOrdinate
    .map(offerta => disegnaOfferta(offerta, offerta.prezzo === prezzoMinimo))
    .join('');

  return `
    <article class="prodotto">
      <div class="prodotto__intestazione">
        <span class="prodotto__nome">${escapeHtml(prodotto.nome)}</span>
        <span class="prodotto__dots" aria-hidden="true"></span>
        <span class="prodotto__meta">${escapeHtml(prodotto.marca)} &middot; ${escapeHtml(prodotto.quantita)}</span>
      </div>
      <div class="offerte">
        ${righeOfferta}
      </div>
    </article>
  `;
}

function disegnaOfferta(offerta, èLaMigliore) {
  const vecchia = èDataVecchia(offerta.rilevato_il);
  return `
    <div class="offerta ${èLaMigliore ? 'offerta--migliore' : ''}">
      <span class="offerta__negozio">
        ${escapeHtml(offerta.supermercato)}
        ${èLaMigliore ? '<span class="tag-migliore">più conveniente</span>' : ''}
      </span>
      <span class="offerta__dati">
        <span class="offerta__prezzo">${formattaPrezzo(offerta.prezzo)}</span>
        <span class="offerta__rilevato ${vecchia ? 'offerta__rilevato--vecchio' : ''}">
          rilevato il ${formattaData(offerta.rilevato_il)}
        </span>
      </span>
    </div>
  `;
}

function formattaPrezzo(numero) {
  return numero.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' });
}

function formattaData(isoString) {
  const data = new Date(isoString);
  return data.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formattaDataOra(isoString) {
  const data = new Date(isoString);
  const dataParte = data.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const oraParte = data.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  return `${dataParte} alle ${oraParte}`;
}

function èDataVecchia(isoString) {
  const millisecondiInUnGiorno = 1000 * 60 * 60 * 24;
  const differenzaGiorni = (Date.now() - new Date(isoString).getTime()) / millisecondiInUnGiorno;
  return differenzaGiorni > GIORNI_PRIMA_DI_SEGNALARE_COME_VECCHIO;
}

function escapeHtml(testo) {
  const div = document.createElement('div');
  div.textContent = testo;
  return div.innerHTML;
}

avvia();
