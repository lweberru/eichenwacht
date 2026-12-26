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

// A practice order borrows three stones from the workshop. Its recipe is
// the real one, but neither a balance nor an inventory ever goes to the server.
const lessons = Object.keys(runeKinds).map((kind) => stoneId(kind, 0))

function lessonView(p, shop, loan, finished, button) {
  const borrowed = { bag: { [loan]: 3 }, skills: p.skills }
  const plan = forgePlan(borrowed, shop, 'merge', [loan, loan, loan])
  const result = runeItems[plan.result]
  const stone = finished ? plan.result : loan
  return (
    '<div class="rune-shop"><h3>' +
    shop.name +
    ' · Übung</h3>' +
    '<p>Die Steine sind geliehen. Dein Gold, dein Staub und deine Runen bleiben erhalten.</p>' +
    '<div class="rune-bill"><div class="rune-summary">' +
    art(stone) +
    '<div><strong>' +
    (finished ? '1' : '3') +
    ' × ' +
    runeNames[stone] +
    '</strong><small>' +
    runeItems[stone].effect +
    '</small></div>' +
    '<button data-loan="' +
    stone +
    '">3D</button></div>' +
    (finished
      ? '<p>Geschafft! Die drei Steine ergeben eine stärkere Rune. Die Leihgabe bleibt in der Werkstatt.</p>' +
        button('lesson', loan, 'Noch einmal üben')
      : '<strong>→ ' +
        runeNames[plan.result] +
        '</strong><small>' +
        result.effect +
        '</small><p>Mit eigenen Runen kostet das ' +
        plan.gold +
        ' Gold · ' +
        plan.dust +
        ' Runenstaub</p>' +
        button('practice', '', 'Kostenlos verschmelzen')) +
    button('back', '', 'Zur Werkstatt') +
    '</div>' +
    '<h3>Andere Rune ausprobieren</h3><div class="rune-list">' +
    lessons
      .map((id) =>
        button('lesson', id, art(id) + '<span>' + runeItems[id].name + '</span>', false, id === loan),
      )
      .join('') +
    '</div></div>'
  )
}

export function workshop() {
  let selected,
    action = 'merge',
    inputs = [],
    output,
    loan,
    teacher,
    finished,
    confirm
  function reset() {
    loan = teacher = finished = selected = output = confirm = undefined
    action = 'merge'
    inputs = []
  }
  function click(op, item, p, send) {
    const revision = p.forgeRevision || 0
    const shop = smithNear(p)
    if (op === 'lesson' && shop) {
      confirm = undefined
      loan = lessons.includes(item) ? item : lessons[0]
      teacher = shop.id
      finished = false
      return
    }
    if (loan) {
      if (op === 'practice') finished = true
      if (op === 'back') loan = undefined
      return
    }
    const plan = shop && forgePlan(p, shop, action, inputs, output)
    if (op === 'select' && runeItems[item]) {
      reset()
      selected = item
      inputs = action === 'merge' ? [item, item, item] : [item]
    }
    if (op === 'mode') {
      action = item
      inputs = action === 'merge' ? [selected, selected, selected] : [selected]
      output = undefined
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
  function render(p, fighting = false) {
    const keys = Object.keys(p.bag)
      .filter((k) => runeItems[k] && p.bag[k] > 0)
      .sort((a, b) => runeItems[b].tier - runeItems[a].tier)
    const shop = smithNear(p)
    if (teacher !== shop?.id) loan = undefined
    if (!shop || fighting || confirm?.shop !== shop.id) confirm = undefined
    if (!keys.includes(selected) && !loan) {
      reset()
      const ready = keys.find((id) => forgePlan(p, shop || smiths[0], 'merge', [id, id, id])?.affordable)
      if (keys.length)
        click(
          'select',
          ready ||
            keys.find((id) => !p.lockedRunes?.includes(id) && runeItems[id].tier <= (shop?.limit ?? 4)) ||
            keys[0],
          p,
        )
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
    if (loan && shop) return lessonView(p, shop, loan, finished, button)
    const guides = smiths
      .filter((s) => s !== shop)
      .map(
        (s) =>
          '<button data-smith="' +
          s.id +
          '">↗ ' +
          s.name +
          ' · ' +
          s.city +
          ' · ' +
          (s.limit === 2 ? 'bis Selten' : 'bis Legendär') +
          '</button>',
      )
      .join('')
    let html =
      '<div class="rune-shop"><h3>' +
      (shop ? shop.name + ' · ' + shop.job : 'Runenwerkstatt') +
      '</h3>' +
      '<p>' +
      (p.bag.gold || 0) +
      ' Gold · ' +
      (p.runeDust || 0) +
      ' Runenstaub</p>'
    if (shop) {
      html += button('lesson', '', 'Mit Leihsteinen üben')
      if (fighting) html += '<p>Besuche die Runenwerkstatt außerhalb des Kampfes.</p>'
    } else
      html += '<p>Wähle einen Weg zur Werkstatt. Dort kannst du auch ohne eigene Runen üben.</p>' + guides
    const footer =
      '<details><summary>Runen finden</summary>' +
      '<p>Besiege Monster oder öffne den Kronenschatz. Im Bestiarium findest du die bevorzugten Runen.</p>' +
      '<button data-go="guidebook">Bestiarium</button></details>' +
      (shop ? guides : '') +
      '<small>Einsetzen und Entnehmen sind Vorschauen. Deine bisherigen Gravuren wirken weiter.</small></div>'
    if (!current)
      return (
        html +
        '<h3>Noch keine losen Runen</h3><p>Eine Rune kannst du zu Staub zerlegen. Drei gleiche ergeben eine stärkere. Drei vom selben Platz und derselben Güte kannst du umformen.</p>' +
        '<p>Reiserunen und Gravuren zählen hier nicht.</p><button data-loot-guide="true">Beutechancen ›</button>' +
        footer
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
          ['grind', 'Zerlegen · +' + -fee('grind', current.tier, p.skills)[1] + ' Runenstaub'],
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
        if (!shop || fighting) html += '<small>Besuche die Runenwerkstatt außerhalb des Kampfes.</small>'
        else if (!plan.affordable) {
          const missing = [
            [plan.gold - (p.bag.gold || 0), 'Gold'],
            [plan.dust - (p.runeDust || 0), 'Runenstaub'],
          ]
          html +=
            '<small>Es fehlen ' +
            missing
              .filter(([value]) => value > 0)
              .map(([value, label]) => value + ' ' + label)
              .join(' · ') +
            '</small>'
        } else if (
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
      else if (action === 'merge' && current.tier < 4) {
        const [gold, dust] = fee('merge', current.tier, p.skills)
        html += '<small>' + p.bag[selected] + ' / 3 · ' + gold + ' Gold · ' + dust + ' Runenstaub</small>'
      } else if (action === 'reshape') {
        html +=
          '<small>' +
          inputs.length +
          ' / 3 · ' +
          (inputs.length === 3 ? 'Wähle die gewünschte Rune.' : 'Weitere passende Runen auswählen.') +
          '</small>'
      }
    }
    return (
      html +
      '<h3>Runen</h3><div class="rune-list">' +
      keys.map((id) => tile('select', id, p.bag[id])).join('') +
      '</div>' +
      footer
    )
  }
  return { render, click, reset }
}
