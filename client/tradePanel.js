import { names } from './world.js'
import { tradeableItems } from './tradeRules.js'

const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

function offerList(offer, editable) {
  const rows = []
  if (offer.gold > 0) rows.push(`<div class="row"><div><strong>${offer.gold} Gold</strong></div></div>`)
  for (const [k, n] of Object.entries(offer.items || {})) {
    if (n <= 0) continue
    rows.push(
      `<div class="row"><div><strong>${esc(names[k] || k)}</strong><small>${n} ×</small></div>${
        editable
          ? `<button data-trade="item" data-item="${esc(k)}" data-amount="${Math.max(0, n - 1)}">−1</button><button data-trade="item" data-item="${esc(k)}" data-amount="0">×</button>`
          : ''
      }</div>`,
    )
  }
  return rows.length ? rows.join('') : '<p><small>Noch nichts angeboten.</small></p>'
}

export function tradePanel(state, trade) {
  if (!trade) return '<p>Kein aktiver Handel.</p>'
  const bag = state?.me?.bag || {}
  const mine = trade.mine || { gold: 0, items: {}, ready: false }
  const theirs = trade.theirs || { gold: 0, items: {}, ready: false }
  const items = tradeableItems(bag)

  let html = `<section class="loadout">
    <strong>Handel mit ${esc(trade.partnerName)}</strong>
    <p>Änderungen setzen beide Bestätigungen zurück. Erst wenn beide zustimmen, wird getauscht.</p>
    <div class="options">
      <button data-trade="confirm" data-ready="${mine.ready ? '0' : '1'}" class="${mine.ready ? 'on' : 'primary'}">${mine.ready ? 'Bestätigt ✓ (zurücknehmen)' : 'Angebot bestätigen'}</button>
      <button data-trade="cancel" class="danger">Abbrechen</button>
    </div>
  </section>`

  html += `<h3>Angebot von ${esc(trade.partnerName)} ${theirs.ready ? '· ✓ Bereit' : '· Prüft …'}</h3>`
  html += offerList(theirs, false)

  html += `<h3>Dein Angebot ${mine.ready ? '· ✓ Bereit' : ''}</h3>`
  html += `<div class="options"><label>Gold (vorhanden: ${bag.gold || 0})<input id="trade-gold" type="number" min="0" max="${bag.gold || 0}" value="${mine.gold || 0}"></label><button data-trade="gold">Gold setzen</button></div>`
  html += offerList(mine, true)

  html += '<h3>Aus deinem Rucksack hinzufügen</h3>'
  if (!items.length) html += '<p><small>Keine handelbaren Gegenstände im Rucksack.</small></p>'
  for (const [k, owned] of items) {
    const offered = mine.items?.[k] || 0
    const left = owned - offered
    if (left <= 0) continue
    html += `<div class="row"><div><strong>${esc(names[k] || k)}</strong><small>${left} verfügbar</small></div><button data-trade="item" data-item="${esc(k)}" data-amount="${offered + 1}">+1</button>${left > 1 ? `<button data-trade="item" data-item="${esc(k)}" data-amount="${owned}">Alle</button>` : ''}</div>`
  }
  return html
}
