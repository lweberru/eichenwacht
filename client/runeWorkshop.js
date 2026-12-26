import { gear } from './gear.js'
import { socketKey, simulateSocket } from './runeSockets.js'
import { language } from './i18n.js'
import { art } from './itemArt.js'
import { dist } from './world.js'
import { fee, forgePlan, smiths, runeKinds, runeItems, runeNames, stoneId, sockets } from './runeLore.js'

export function smithNear(p) {
  return !p.room && !p.instance && !p.boat && smiths.find((o) => dist(o, p) <= 2.45)
}

function socketPreview(p, stone) {
  const en = language() === 'en'
  const matches = Object.keys(p.bag).filter(
    (id) => Number.isSafeInteger(p.bag[id]) && p.bag[id] > 0 && socketKey(id, stone),
  )
  const heading = en ? 'Socket preview' : 'Sockelvorschau'
  const label = en
    ? 'Only a preview. No items or currency are spent.'
    : 'Nur Vorschau. Gegenstände und Guthaben bleiben erhalten.'
  let body = en
    ? 'No matching equipment. The rune can be at most one grade higher.'
    : 'Keine passende Ausrüstung. Die Rune darf höchstens eine Stufe höher sein.'
  if (matches.length) {
    const plan = simulateSocket(p, matches[0], stone)
    const [gold, dust] = fee('extract', runeItems[stone].tier, p.skills)
    const costs = (g, d) => g + ' Gold + ' + d + (en ? ' dust' : ' Staub')
    body =
      '<p>' +
      label +
      '</p><small>' +
      (en ? 'Insert' : 'Einsetzen') +
      ' · ' +
      costs(plan.gold, plan.dust) +
      '<br>' +
      (en ? 'Extract' : 'Entnehmen') +
      ' · ' +
      costs(gold, dust) +
      '</small><div class="rune-list">' +
      matches
        .map(
          (id) =>
            '<button data-look="' +
            id +
            '" data-stone="' +
            stone +
            '">' +
            art(id) +
            '<span>' +
            gear[id].name +
            ' · 3D</span></button>',
        )
        .join('') +
      '</div>'
  }
  return '<details><summary>' + heading + ' (' + matches.length + ')</summary>' + body + '</details>'
}

export function workshop() {
  let selected,
    action = 'merge',
    inputs = [],
    output,
    confirm
  function reset() {
    selected = output = confirm = undefined
    inputs = []
  }
  function click(op, item, p, send) {
    const revision = p.forgeRevision || 0
    const shop = smithNear(p)
    const plan = shop && forgePlan(p, shop, action, inputs, output)
    if (op === 'select' && runeItems[item]) {
      if (selected !== item) action = 'merge'
      reset()
      selected = item
      inputs = action === 'merge' ? [item, item, item] : [item]
    }
    if (op === 'mode') {
      action = item
      if (selected) click('select', selected, p, send)
    }
    if (op === 'add' && inputs.length < 3) inputs.push(item)
    if (op === 'undo') {
      inputs = [selected]
      output = undefined
    }
    if (op === 'result') output = item
    if (op === 'lock') send({ op: 'forge', action: 'lock', item: selected, revision })
    if (
      op === 'commit' &&
      plan?.affordable &&
      confirm?.revision === revision &&
      confirm.shop === shop.id &&
      confirm.gold === plan.gold &&
      confirm.dust === plan.dust &&
      !p.lockedRunes?.includes(selected)
    ) {
      send({
        op: 'forge',
        revision,
        shop: shop.id,
        action,
        inputs: [...inputs],
        output,
        gold: plan.gold,
        dust: plan.dust,
        confirmed: true,
      })
      reset()
    }
    confirm =
      op === 'review' && plan?.affordable
        ? { revision, shop: shop.id, gold: plan.gold, dust: plan.dust }
        : undefined
  }
  function render(p) {
    const keys = Object.keys(p.bag)
      .filter((k) => runeItems[k] && p.bag[k] > 0)
      .sort((a, b) => runeItems[b].tier - runeItems[a].tier)
    const shop = smithNear(p)
    if (!keys.includes(selected)) {
      reset()
      if (keys.length) click('select', keys[0], p)
    }
    const current = runeItems[selected]
    const lock = (id) => p.lockedRunes?.includes(id)
    const button = (op, id, text, disabled = false, active = false) =>
      '<button data-forge="' +
      op +
      '" data-item="' +
      id +
      '"' +
      (disabled ? ' disabled' : '') +
      (active ? ' class="on"' : '') +
      '>' +
      text +
      '</button>'
    const tile = (op, id, n) =>
      button(
        op,
        id,
        art(id) + '<span>' + runeNames[id] + (n ? ' × ' + n : '') + '</span>' + (lock(id) ? ' 🔒' : ''),
        false,
        op === 'result' ? id === output : id === selected,
      )
    let html =
      '<div class="rune-shop"><h3>' +
      (shop ? shop.name + ' · ' + shop.job : 'Runenwerkstatt') +
      '</h3>' +
      '<p>' +
      (p.bag.gold || 0) +
      ' Gold · ' +
      (p.runeDust || 0) +
      ' Runenstaub</p>' +
      '<small>Sivra · Lichtfurt · X 7 / Z −9 · bis Selten</small><small>Tharion · Goldhain · X −144 / Z 206 · bis Legendär</small>' +
      '<p>Du kannst Runen sammeln, tauschen und veredeln. Die Kampfeffekte sind eine Vorschau. Deine bisherigen Gravuren wirken weiter.</p>'
    if (!current)
      return (
        html +
        '<p>Besiege Monster oder öffne den Kronenschatz. Im Bestiarium findest du die bevorzugten Runen.</p><button data-go="guidebook">Bestiarium</button></div>'
      )
    const siblings = Object.values(runeKinds)
      .filter((k) => k.slot === current.slot)
      .map((k) => stoneId(k.kind, current.tier))
    html +=
      '<div class="rune-summary">' +
      art(selected) +
      '<div><strong>' +
      runeNames[selected] +
      ' × ' +
      p.bag[selected] +
      '</strong>' +
      '<small>' +
      sockets[current.slot] +
      ' · Vorschau · ' +
      current.effect +
      '</small></div>' +
      button('lock', selected, lock(selected) ? 'Freigeben' : 'Sperren') +
      '</div>' +
      socketPreview(p, selected)
    if (lock(selected)) html += '<p>Dieser Stapel ist gegen Verarbeitung gesperrt.</p>'
    else {
      html +=
        '<div class="options">' +
        [
          ['merge', 'Verschmelzen'],
          ['reshape', 'Umformen'],
          ['grind', 'Zerlegen'],
        ]
          .map(([key, title]) => button('mode', key, title, false, key === action))
          .join('') +
        '</div>'
      if (action === 'merge')
        html +=
          '<p>' +
          (current.tier === 4
            ? 'Höchste reguläre Stufe erreicht.'
            : 'Drei gleiche Runen ergeben eine höhere Güte.') +
          '</p>'
      if (action === 'reshape') {
        html +=
          '<p>Wähle drei Runen desselben Platzes und derselben Güte.</p>' +
          '<div class="options">' +
          inputs.map((id) => art(id)).join('') +
          button('undo', '', 'Zurücksetzen') +
          '</div><div class="rune-list">'
        for (const id of siblings) {
          const left = (p.bag[id] || 0) - inputs.filter((q) => q === id).length
          if (inputs.length < 3 && left > 0 && !lock(id)) html += tile('add', id, left)
          if (inputs.length === 3 && !inputs.includes(id)) html += tile('result', id)
        }
        html += '</div>'
      }
      const plan = forgePlan(p, shop || smiths[0], action, inputs, output)
      if (plan) {
        html +=
          '<div class="rune-bill">' +
          Object.entries(plan.spent)
            .map(([id, n]) => n + ' × ' + runeNames[id])
            .join('<br>') +
          '<h3>→ ' +
          (plan.result ? runeNames[plan.result] : '+' + -plan.dust + ' Runenstaub') +
          '</h3>'
        if (plan.result) html += '<p>−' + plan.gold + ' Gold · −' + plan.dust + ' Runenstaub</p>'
        if (!shop) html += '<small>Besuche die Runenwerkstatt außerhalb des Kampfes.</small>'
        else if (!plan.affordable) html += '<small>Gold oder Runenstaub fehlt.</small>'
        else if (
          confirm &&
          confirm.revision === (p.forgeRevision || 0) &&
          confirm.shop === shop.id &&
          confirm.gold === plan.gold &&
          confirm.dust === plan.dust
        )
          html +=
            '<p>Die gewählten Runen werden verbraucht.</p>' +
            button('cancel', '', 'Abbrechen') +
            button('commit', '', 'Verbindlich bestätigen')
        else html += button('review', '', 'Auftrag prüfen')
        html += '</div>'
      } else if (shop?.limit === 2 && (current.tier > 2 || (action === 'merge' && current.tier === 2)))
        html += '<p>Für höhere Güten besuche Tharion in Goldhain.</p>'
      else if (action === 'merge' && current.tier < 4) html += '<small>' + p.bag[selected] + ' / 3</small>'
    }
    return (
      html +
      '<h3>Runen</h3><div class="rune-list">' +
      keys.map((id) => tile('select', id, p.bag[id])).join('') +
      '</div></div>'
    )
  }
  return { render, click, reset }
}
