import { gearSlot, deskHead, displayStone, inventory, bindInventory, changes, wordHint } from './runeDesk.js'
import { practicePanel, practiceNear } from './runePractice.js'
import { myths, byBase, ritual as recipe } from './mythic.js'
import { wordPlan } from './wordPlan.js'
import { introView, bookView } from './runeBook.js'
import { gear, activeMyth, activeStone } from './gear.js'
import { betaTier, socketKey, socketPlan } from './runeSockets.js'
import { language } from './i18n.js'
import { art } from './itemArt.js'
import { dist } from './world.js'
import {
  fee,
  forgePlan,
  smiths,
  runeKinds,
  runeItems,
  runeNames,
  stoneId,
  sockets,
  socketEN,
  grades,
  gradeEN,
} from './runeLore.js'

export function smithNear(p) {
  return !p.room && !p.instance && !p.boat && smiths.find((o) => dist(o, p) <= 2.45)
}

function socketOptions(p, shop, selected, button, lock, slot, insert = true, target) {
  const en = language() === 'en'
  const owned = target ? [target] : Object.keys(p.bag).filter((k) => p.bag[k] > 0)
  const equipped = (id) => (p.equipment?.[gear[id].place] === id ? (en ? ' · Equipped' : ' · Angelegt') : '')
  const row = (id, stone, action, label) => {
    const piece = gear[id],
      gem = runeItems[stone]
    const tooHigh = shop && gem.tier > shop.limit
    const plan = socketPlan(p, shop || smiths[0], action, piece.plain || id, stone)
    return (
      '<div class="rune-summary">' +
      art(id) +
      '<div><strong>' +
      piece.name +
      equipped(id) +
      '</strong><small>' +
      (tooHigh ? 'Tharion · Goldhain' : action === 'extract' ? gem.effect : '') +
      '</small>' +
      (plan ? '<small>' + plan.gold + ' Gold · ' + plan.dust + ' Runenstaub</small>' : '') +
      '</div><button data-look="' +
      id +
      '" data-stone="' +
      stone +
      '">3D</button>' +
      button(
        action,
        id,
        action === 'insert' ? 'Einsetzen prüfen' : label,
        !shop || tooHigh || (action === 'insert' && lock(stone)),
      ) +
      '</div>'
    )
  }
  let html = ''
  const bound = owned
    .filter((id) => gear[id]?.stone && runeItems[gear[id].stone].slot === slot)
    .sort((a, b) => Number(!!equipped(b)) - Number(!!equipped(a)))
  if (bound.length)
    html +=
      '<details class="socket-stock"' +
      (activeStone(p, slot) || !selected ? ' open' : '') +
      '><summary>' +
      (en ? 'Extract rune' : 'Rune entnehmen') +
      ' (' +
      bound.length +
      ')</summary>' +
      bound.map((id) => row(id, gear[id].stone, 'extract', en ? 'Extract' : 'Entnehmen')).join('') +
      '</details>'
  if (selected && insert) {
    const matches = owned
      .filter((id) => socketKey(id, selected))
      .sort((a, b) => Number(!!equipped(b)) - Number(!!equipped(a)))
    html +=
      '<details class="socket-targets"' +
      (matches.length <= 4 ? ' open' : '') +
      '><summary>' +
      (en ? 'Insert rune' : 'Rune einsetzen') +
      ' (' +
      matches.length +
      ')</summary>'
    html += matches.length
      ? matches.map((id) => row(id, selected, 'insert', en ? 'Insert' : 'Einsetzen')).join('')
      : '<p>' +
        (en
          ? 'No matching empty socket. The rune can be at most one grade higher.'
          : 'Kein passender freier Platz. Die Rune darf höchstens eine Stufe höher sein.') +
        '</p>'
    html += '</details>'
  }
  return html
}

function choices(op, tier, slot, button, disabled, current) {
  return (
    '<div class="rune-list rune-effects">' +
    lessons
      .filter(
        (id) => runeItems[stoneId(runeItems[id].kind, tier)] && (slot == null || runeItems[id].slot === slot),
      )
      .map((id) => {
        const key = stoneId(runeItems[id].kind, tier)
        return button(
          op,
          key,
          art(key) +
            '<span>' +
            (key === current ? '✓ ' : '') +
            runeNames[key] +
            '<small>' +
            runeItems[key].effect +
            '</small></span>',
          disabled,
          key === current,
        )
      })
      .join('') +
    '</div>'
  )
}

function betaPanel(p, shop, button) {
  const tier = betaTier(p)
  if (tier == null) return ''
  const en = language() === 'en'
  const available = sockets
    .map((_, slot) => slot)
    .filter((slot) => (p.betaRuneClaims?.[slot] || 0) < p.betaLevel)
  if (!available.length) return ''
  const title = 'Beta ' + p.betaLevel + ' · ' + (en ? gradeEN : grades)[tier]
  return (
    '<div class="rune-bill rune-letter"><h3>' +
    title +
    '</h3><p>' +
    (en
      ? 'Choose one rune per slot. Each comes with gold and dust for one insertion and extraction.'
      : 'Wähle pro Platz eine Rune. Dazu bekommst du Gold und Staub für einmal Einsetzen und Entnehmen.') +
    '</p>' +
    (!shop || shop.limit < tier
      ? '<strong>' + (tier === 2 ? 'Sivra · Lichtfurt / ' : '') + 'Tharion · Goldhain</strong>'
      : available
          .map(
            (slot) =>
              '<details><summary>' +
              (en ? socketEN : sockets)[slot] +
              '</summary>' +
              choices('beta', tier, slot, button, false) +
              '</details>',
          )
          .join('')) +
    '</div>'
  )
}

function trialPanel(p, tier, slot, fighting, button) {
  const en = language() === 'en'
  const tabs = (op, labels, selected) =>
    '<div class="options">' +
    labels.map((label, i) => button(op, i, label, false, i === selected)).join('') +
    '</div>'
  return (
    '<div class="rune-shop"><h3>' +
    (en ? 'Test runes' : 'Test-Runen') +
    '</h3><p>' +
    (en
      ? 'A test rune temporarily replaces the bonus in its slot. Tap again to remove it. Your items stay intact.'
      : 'Eine Test-Rune ersetzt vorübergehend den Bonus ihres Platzes. Erneut antippen zum Entfernen. Deine Gegenstände bleiben erhalten.') +
    '</p>' +
    (fighting ? '<p>Besuche die Runenwerkstatt außerhalb des Kampfes.</p>' : '') +
    button('book', '', en ? 'Test rune words' : 'Runenwörter testen') +
    tabs(
      'trialSlot',
      (en ? socketEN : sockets).map((name, i) => (p.runeTrial[i] ? '✓ ' : '') + name),
      slot,
    ) +
    tabs('trialTier', en ? gradeEN : grades, tier) +
    choices('trial', tier, slot, button, fighting, p.runeTrial[slot]) +
    '<p>' +
    Object.values(p.runeTrial)
      .map((id) => runeNames[id])
      .join('<br>') +
    '</p>' +
    button(
      'trial',
      '',
      en ? 'Clear all test runes' : 'Alle Test-Runen entfernen',
      fighting || !Object.keys(p.runeTrial).length,
    ) +
    button('trialClose', '', 'Zur Werkstatt') +
    '</div>'
  )
}

function letter(p, shop, button) {
  const gift = p.runeGift
  if (!gift?.freeInsert) return ''
  const en = language() === 'en'
  const amount = gift.letterDust
  return (
    '<div class="rune-bill rune-letter"><h3>' +
    (en ? 'Letter from Tharion' : 'Brief von Tharion') +
    '</h3><p>' +
    (en
      ? 'I have credited you ' +
        amount +
        ' dust for your old engravings. Choose one rare rune. I will set it once for free.'
      : 'Für deine alten Gravuren habe ich dir ' +
        amount +
        ' Staub gutgeschrieben. Wähle eine seltene Rune. Ich setze sie dir einmal kostenlos ein.') +
    '</p>' +
    (gift.rare
      ? '<details><summary>' +
        (en ? 'Choose your rune' : 'Wahlrune auswählen') +
        '</summary>' +
        choices('gift', 2, null, button, !shop) +
        '</details>'
      : '<strong>' + runeNames[gift.choice] + '</strong>') +
    '</div>'
  )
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

export function workshop(celebrate) {
  const practice = practicePanel()
  let chapter,
    book,
    focus,
    wordChoices = {},
    wordOrder,
    bookTier = 4
  let trialOpen = false,
    trialTier = 4,
    trialSlot = 0,
    pending
  let selected,
    action = 'merge',
    inputs = [],
    output,
    loan,
    teacher,
    finished,
    order,
    confirm
  let slot, ritual, remoteDummy, target
  const filter = { query: '', filter: 0, quality: '', scroll: 0 }
  function reset(keepFilter = false) {
    if (!keepFilter) Object.assign(filter, { query: '', filter: 0, quality: '', scroll: 0 })
    target = slot = ritual = remoteDummy = undefined
    practice.reset()
    chapter = book = focus = wordOrder = undefined
    wordChoices = {}
    trialOpen = false
    pending = undefined
    order = loan = teacher = finished = selected = output = confirm = undefined
    action = 'merge'
    inputs = []
  }
  function click(op, item, p, send) {
    const revision = p.forgeRevision || 0
    const shop = smithNear(p)
    if (op === 'pick' && p.bag[item] > 0 && gearSlot(item) >= 0) {
      reset()
      target = item
      slot = gearSlot(item)
      action = 'socket'
      return
    }
    if (book && ['wordSource', 'wordReview', 'wordCancel', 'wordCommit'].includes(op)) {
      if (op === 'wordSource') {
        const stone = runeItems[gear[item]?.stone || item]
        if (stone) wordChoices[stone.kind] = item
      }
      const previous = wordOrder
      wordOrder = undefined
      if (op === 'wordReview' || op === 'wordCommit') {
        const plan = wordPlan(p, item, wordChoices, shop)
        if (!plan?.order) return
        focus = item
        if (op === 'wordReview') wordOrder = plan.order
        else if (plan.canApply && previous && JSON.stringify(previous) === JSON.stringify(plan.order))
          send({ ...previous, confirmed: true })
      }
      return
    }
    if (['inventory', 'slot', 'book', 'myths', 'dummy', 'forgeHome'].includes(op)) {
      target = undefined
      wordOrder = undefined
      wordChoices = {}
      practice.reset()
      order = confirm = chapter = focus = book = remoteDummy = ritual = undefined
      trialOpen = false
      if (op === 'inventory' || op === 'forgeHome') {
        if (!selected) slot = undefined
        else if (action === 'ritual') click('pick', selected, p)
        return
      }
      if (op === 'slot') {
        reset()
        slot = +item
        const first = Object.keys(p.bag)
          .filter((id) => p.bag[id] > 0 && runeItems[id]?.slot === slot)
          .sort((a, b) => runeItems[b].tier - runeItems[a].tier)[0]
        if (first) click('pick', first, p)
        return
      }
      if (op === 'myths') {
        const m =
          myths.find((m) => m.id === item) ||
          myths.find((m) => m.base === selected) ||
          myths.find((m) => p.bag[m.base]) ||
          myths[0]
        reset()
        ritual = m
        if (p.bag[m.base]) {
          selected = m.base
          action = 'ritual'
          output = m.id
          inputs = [selected]
        }
        return
      }
      if (op === 'dummy' && !practiceNear(p)) {
        remoteDummy = true
        return
      }
    }
    if (op === 'dummy' && practiceNear(p)) {
      reset()
      return practice.open(item)
    }
    if (practice.active) return practice.click(op, item, send)
    if (op === 'intro' && shop?.id === 'tharion') {
      chapter = +item
      return
    }
    if (op === 'book') {
      chapter = undefined
      book = true
      focus = item
      return
    }
    if (op === 'bookTier') {
      bookTier = +item
      return
    }
    if (op === 'word' || op === 'tryWord') {
      focus = item
      send({ op: 'forge', action: op, word: item, tier: bookTier, revision })
      return
    }
    if (p.runeTrial && op.startsWith('trial')) {
      if (op === 'trialOpen') trialOpen = true
      if (op === 'trialClose') trialOpen = false
      if (op === 'trialTier') trialTier = +item
      if (op === 'trialSlot') trialSlot = +item
      if (op === 'trial') send({ op: 'forge', action: 'trial', stone: item, revision })
      return
    }
    if (op === 'lesson' && shop) {
      chapter = undefined
      confirm = undefined
      loan = lessons.includes(item) ? item : lessons[0]
      teacher = shop.id
      finished = false
      return
    }
    if (loan) {
      if (op === 'practice' && !finished && shop?.id === teacher) {
        finished = true
        celebrate?.(stoneId(runeItems[loan].kind, 1), [loan, loan, loan])
      }
      if (op === 'back') loan = undefined
      return
    }
    if (op === 'cancel') order = undefined
    if (shop && ['gift', 'beta', 'insert', 'extract'].includes(op)) {
      const stone = op === 'gift' || op === 'beta' ? item : op === 'extract' ? gear[item]?.stone : selected
      const base = op === 'extract' ? gear[item]?.plain : op === 'insert' ? item : undefined
      const quote = socketPlan(p, shop, op, base, stone)
      confirm = undefined
      if (quote)
        order = {
          op: 'forge',
          action: op,
          item: base,
          stone,
          shop: shop.id,
          revision,
          gold: quote.gold,
          dust: quote.dust,
        }
      return
    }
    if (op === 'accept' && order) {
      const plan = shop && socketPlan(p, shop, order.action, order.item, order.stone)
      if (
        plan?.affordable &&
        order.shop === shop.id &&
        order.revision === revision &&
        order.gold === plan.gold &&
        order.dust === plan.dust
      ) {
        const next = order.action === 'insert' ? null : order.stone
        send({ ...order, confirmed: true })
        reset()
        if (next) pending = { id: next, revision }
        return
      }
      reset()
      return
    }
    const plan = shop && forgePlan(p, shop, action, inputs, output)
    if (['select', 'pick', 'component'].includes(op) && runeItems[item]) {
      const keep = op === 'pick' && socketKey(target,item) ? target : undefined
      reset(op === 'pick')
      target = keep
      selected = item
      slot = runeItems[item].slot
      if (
        op !== 'select' ||
        runeItems[item].boss ||
        (!byBase.has(item) && (p.bag[item] < 3 || runeItems[item].tier === 4))
      )
        action = 'socket'
      else if (byBase.has(item)) {
        ritual = byBase.get(item)
        action = 'ritual'
        output = byBase.get(item).id
      }
      inputs = action === 'merge' ? [item, item, item] : [item]
    }
    if (op === 'mode') {
      action = item
      inputs = action === 'merge' ? [selected, selected, selected] : [selected]
      output = action === 'ritual' ? byBase.get(selected)?.id : undefined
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
      if (plan.result) pending = { id: plan.result, revision }
    }
    confirm =
      op === 'review' && plan?.affordable
        ? { revision, shop: shop.id, gold: plan.gold, dust: plan.dust }
        : undefined
  }
  function render(p, fighting = false, read = () => '') {
    const keys = Object.keys(p.bag)
      .filter((k) => runeItems[k] && p.bag[k] > 0)
      .sort((a, b) => runeItems[b].tier - runeItems[a].tier)
    const shop = smithNear(p)
    if (target && !p.bag[target]) reset()
    if (target && !gear[target].stone && !keys.includes(selected))
      selected = keys.find(k => socketKey(target,k) && !p.lockedRunes?.includes(k) && (!shop || runeItems[k].tier<=shop.limit))
        || keys.find(k => socketKey(target,k))
    if (teacher !== shop?.id) loan = undefined
    if (!shop || fighting || confirm?.shop !== shop.id) confirm = undefined
    if (order && (order.revision !== (p.forgeRevision || 0) || order.shop !== shop?.id || fighting))
      order = undefined
    if (pending && pending.revision !== (p.forgeRevision || 0)) {
      if (keys.includes(pending.id)) click('pick', pending.id, p)
      pending = undefined
    }
    if (!p.runeTrial) trialOpen = false
    if (shop?.id !== 'tharion') chapter = undefined
    if (practice.active && (!practiceNear(p) || fighting)) practice.reset()
    if (
      !practice.active &&
      !trialOpen &&
      !target &&
      chapter == null &&
      !book &&
      !remoteDummy &&
      !ritual &&
      !keys.includes(selected) &&
      !loan &&
      !order &&
      (selected || slot == null)
    ) {
      const queued = pending
      reset()
      const ready = keys.find((id) => forgePlan(p, shop || smiths[0], 'merge', [id, id, id])?.affordable)
      if (keys.length)
        click(
          'select',
          (keys.includes(p.runeGift?.choice) && p.runeGift.freeInsert && p.runeGift.choice) ||
            ready ||
            keys.find((id) => !p.lockedRunes?.includes(id) && runeItems[id].tier <= (shop?.limit ?? 4)) ||
            keys[0],
          p,
        )
      if (!keys.length) slot = sockets.findIndex((_, i) => activeStone(p, i))
      if (slot === -1) slot = 0
      if (
        selected &&
        (action === 'ritual' ||
          (action === 'merge' &&
            (selected !== ready || Object.keys(p.bag).some((k) => p.bag[k] && socketKey(k, selected)))))
      )
        click('pick', selected, p)
      pending = queued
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
    const head = (tab) => deskHead(p, shop, slot ?? 0, tab, button, fighting)
    if (practice.active) return head('dummy') + practice.render(button) + '</div>'
    if (chapter != null) return introView(chapter, button, read)
    if (book) {
      if (wordOrder) {
        const plan = wordPlan(p, focus, wordChoices, shop)
        if (fighting || !plan?.order || JSON.stringify(plan.order) !== JSON.stringify(wordOrder)) wordOrder = undefined
      }
      return (
        head('book') +
        bookView(p, focus, bookTier, fighting, button, !!practiceNear(p), shop, wordChoices, wordOrder) +
        '</div>'
      )
    }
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
          (s.limit === 2 ? 'bis Selten' : 'bis Mythisch') +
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
    if (order) {
      const { action, item, stone, gold, dust } = order
      const plan = socketPlan(p, shop, action, item, stone)
      const en = language() === 'en'
      if (plan && plan.gold === gold && plan.dust === dust) {
        const product =
          action === 'gift' || action === 'beta'
            ? runeNames[stone]
            : action === 'insert'
              ? gear[plan.to].name
              : gear[item].name + ' + ' + runeNames[stone]
        const title =
          action === 'gift' || action === 'beta'
            ? en
              ? 'Claim once'
              : 'Einmalig wählen'
            : action === 'insert'
              ? en
                ? 'Insert rune'
                : 'Rune einsetzen'
              : en
                ? 'Extract rune'
                : 'Rune entnehmen'
        return (
          html +
          '<div class="rune-bill"><h3>' +
          title +
          '</h3>' +
          displayStone(runeItems[stone]) +
          (plan.from ? gear[plan.from].name + (action === 'insert' ? ' + ' + runeNames[stone] : '') : '') +
          '<h3>→ ' +
          product +
          '</h3>' +
          (plan.from ? changes(p, plan, stone, action === 'insert') : '') +
          '<strong>' +
          (plan.credit ? '+' + plan.credit.gold : gold) +
          ' Gold · ' +
          (plan.credit ? '+' + plan.credit.dust : dust) +
          ' Runenstaub</strong>' +
          (plan.affordable
            ? ''
            : '<p>' +
              (en ? 'Missing ' : 'Es fehlen ') +
              [
                [gold - (p.bag.gold || 0), 'Gold'],
                [dust - (p.runeDust || 0), en ? 'dust' : 'Runenstaub'],
              ]
                .filter(([n]) => n > 0)
                .map(([n, k]) => n + ' ' + k)
                .join(' · ') +
              '</p>') +
          '<div class="options">' +
          button('cancel', '', 'Abbrechen') +
          button('accept', '', 'Verbindlich bestätigen', !plan.affordable) +
          '</div></div></div>'
        )
      }
      order = undefined
    }
    const english = language() === 'en'
    if (remoteDummy)
      return (
        head('dummy') +
        '<h3>Magische Übungspuppe</h3><p>Kostenlos mit Leihsteinen. Ausrüstung und Fortschritt bleiben unverändert.</p>' +
        (practiceNear(p) ? button('dummy', '', 'Runen ausprobieren', fighting) : guides) +
        '</div>'
      )
    if (trialOpen) return trialPanel(p, trialTier, trialSlot, fighting, button)
    const extras =
      (shop?.id === 'tharion'
        ? button('intro', 0, english ? 'Tharion, teach me about runes' : 'Tharion, erklär mir die Runen')
        : '') +
      (shop ? button('lesson', '', 'Aufwerten üben') : '') +
      (p.runeTrial
        ? button(
            'trialOpen',
            '',
            (english ? 'Test runes' : 'Test-Runen') + ' · ' + Object.keys(p.runeTrial).length + '/5',
          )
        : '')
    const grants = letter(p, shop, button) + (p.runeTrial ? '' : betaPanel(p, fighting ? null : shop, button))
    const footer =
      '</section></div><div class="rd-links">' +
      extras +
      '<details><summary>Runen finden</summary><p>Besiege Monster oder öffne den Kronenschatz. Im Bestiarium findest du die bevorzugten Runen.</p><button data-go="guidebook">Bestiarium</button><button data-loot-guide="true">Beutechancen ›</button>' +
      guides +
      '</details></div></div>'
    const occupied = activeStone(p, slot ?? 0)
    html = head(ritual ? 'myths' : 'inventory')
    if (fighting) html += '<p>Besuche die Runenwerkstatt außerhalb des Kampfes.</p>'
    if (!shop)
      html +=
        '<details><summary>Wähle einen Weg zur Werkstatt. Dort kannst du auch ohne eigene Runen üben.</summary>' +
        guides +
        '</details>'
    if (target) {
      const bound = gear[target].stone
      const stone = bound || selected
      const fitting = bound ? [] : keys.filter(k => socketKey(target,k))
      html += '<div class="rd-target">'+art(target)+'<strong>'+gear[target].name+'</strong>'+
        button('slot',slot,english?'All items':'Alle Gegenstände')+'</div><div class="rd-grid">'
      html += bound ? '<section class="rd-left">'+displayStone(runeItems[bound])+'</section>' :
        inventory(p,fitting,selected,button,slot)
      html += '<section class="rd-right">'
      if (!shop) html += '<p>'+(english?'Visit a runesmith to make changes.':'Zum Ändern brauchst du einen Runenschmied.')+'</p>'
      if (!stone) html += '<p>'+(english?'No matching loose rune.':'Keine passende lose Rune im Rucksack. Die Rune darf höchstens eine Stufe höher sein.')+'</p>'
      else {
        if (!bound) html += displayStone(current,p.bag[selected])
        html += socketOptions(p,fighting ? null : shop,selected,button,lock,slot,!bound,target)
        if (!bound && lock(selected)) html += button('lock',selected,english?'Unlock':'Schutz aufheben')
      }
      return html + footer
    }
    if (grants)
      html +=
        '<details class="rd-gifts" ' +
        (!keys.length ? 'open' : '') +
        '><summary>Startgeschenke</summary>' +
        grants +
        '</details>'
    html += '<div class="rd-grid">'
    if (ritual) {
      const active = activeMyth(p)
      html +=
        '<section class="rd-left"><div class="rd-list">' +
        myths
          .map((m) =>
            button(
              'myths',
              m.id,
              art(m.id) +
                '<span><b>' +
                (english ? m.en : m.name) +
                '</b><small>' +
                (english ? m.bossEN : m.bossName) +
                '</small></span><b>' +
                (p.fragments?.[m.boss] || 0) +
                '/5</b>',
              false,
              m === ritual,
            ),
          )
          .join('') +
        '</div></section><section class="rd-right">' +
        displayStone(runeItems[ritual.id]) +
        '<div class="rd-base">' +
        art(ritual.base) +
        '<span>' +
        runeNames[ritual.base] +
        ' × ' +
        (p.bag[ritual.base] || 0) +
        '</span></div><p>' +
        (english ? ritual.bossEN : ritual.bossName) +
        ' · ' +
        (p.fragments?.[ritual.boss] || 0) +
        '/5 <span>Fragmente</span> · <span>Fehlversuche</span> ' +
        (p.fragmentMisses?.[ritual.boss] || 0) +
        '/8</p>' +
        (active ? '<strong>✦ ' + (english ? active.en : active.name) + '</strong>' : '') +
        '<details><summary>Ritual und Bosskraft</summary><p>' +
        (english
          ? 'Tharion needs a matching loose legendary rune, 5 fragments, 2,500 gold and 500 dust. Taron sells fragments for 10 tokens each. One boss power at a time, in slot order. Other stones retain legendary bonuses.'
          : 'Tharion braucht eine passende lose legendäre Rune, 5 Fragmente, 2.500 Gold und 500 Staub. Taron verkauft Fragmente für je 10 Marken. Eine Bosskraft wirkt, in der Reihenfolge der Plätze. Weitere Steine behalten ihre legendären Boni.') +
        '</p></details>'
      if (!p.bag[ritual.base] || lock(ritual.base) || shop?.id !== 'tharion')
        html += '<strong>' + recipe.gold + ' Gold · ' + recipe.dust + ' Runenstaub</strong>'
      if (shop?.id !== 'tharion') html += '<button data-smith="tharion">↗ Tharion · Goldhain</button>'
      if (!p.bag[ritual.base] || selected !== ritual.base)
        return (
          html +
          (!p.bag[ritual.base]
            ? '<p><span>Benötigt</span> · 1 × ' + runeNames[ritual.base] + '</p>'
            : button('myths', ritual.id, 'Ritual')) +
          footer
        )
    } else {
      html += inventory(p, keys, selected, button, slot ?? 0) + '<section class="rd-right">'
      if (!current) {
        if (occupied) html += displayStone(occupied)
        return (
          html +
          socketOptions(p, fighting ? null : shop, null, button, lock, slot ?? 0) +
          '<h3>' +
          (keys.length ? 'Keine passenden Runen' : 'Noch keine losen Runen') +
          '</h3><p>Eine Rune kannst du zu Staub zerlegen. Drei gleiche ergeben eine stärkere. Drei vom selben Platz und derselben Güte kannst du umformen.</p><p>Reiserunen und Gravuren zählen hier nicht.</p>' +
          footer
        )
      }
      html += displayStone(current, p.bag[selected])
      if (!lock(selected)) {
        const modes = [['socket', 'Einsetzen']]
        if (!current.boss) {
          if (current.tier < 4) modes.push(['merge', 'Aufwerten'])
          if (byBase.has(selected)) modes.push(['myths', 'Ritual'])
          modes.push(['reshape', 'Umformen'], ['grind', 'Zerlegen'])
        }
        html +=
          '<div class="rd-modes">' +
          modes
            .map(([key, title]) =>
              key === 'myths'
                ? button('myths', byBase.get(selected).id, title, false, action === 'ritual')
                : button('mode', key, title, false, key === action),
            )
            .join('') +
          '</div>'
      }
      if (action === 'socket' || lock(selected)) {
        html +=
          socketOptions(p, fighting ? null : shop, selected, button, lock, current.slot, !lock(selected)) +
          wordHint(p, current, button)
      }
    }
    const protect =
      '<div class="rd-protect">' +
      button('lock', selected, lock(selected) ? 'Schutz aufheben' : 'Vor Verarbeitung schützen') +
      '</div>'
    if (lock(selected))
      return (
        html +
        '<p>Der ganze Stapel ist vor Einsetzen und Verarbeitung geschützt. Bei Tod und Handel gilt der Schutz nicht.</p>' +
        protect +
        footer
      )
    if (current.boss) html += '<p>Nur Tharion kann diesen Stein einsetzen oder entnehmen.</p>'
    if (action === 'socket' || current.boss) return html + protect + footer
    const siblings = Object.values(runeKinds)
      .filter((k) => k.slot === current.slot)
      .map((k) => stoneId(k.kind, current.tier))

    if (action === 'merge')
      html +=
        '<p>' +
        (current.tier === 4
          ? 'Höchste reguläre Stufe erreicht.'
          : 'Drei gleiche Runen ergeben eine höhere Güte.') +
        '</p>'
    if (action === 'reshape') {
      html +=
        '<p>Wähle drei Runen desselben Platzes und derselben Güte. Du erhältst eine andere Runenart deiner Wahl in gleicher Güte.</p>' +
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
        (plan.boss && !confirm
          ? ''
          : Object.entries(plan.spent)
              .map(([id, n]) => n + ' × ' + runeNames[id])
              .join('<br>') +
            '<h3>→ ' +
            (plan.result ? runeNames[plan.result] : '+' + -plan.dust + ' Runenstaub') +
            '</h3>')
      if (plan.result && !plan.boss) html += '<p>' + runeItems[plan.result].effect + '</p>'
      if (plan.boss && confirm)
        html +=
          '<p>−5 ' +
          (english ? 'fragments' : 'Fragmente') +
          ' · ' +
          (english ? byBase.get(selected).bossEN : byBase.get(selected).bossName) +
          '</p>'
      if (plan.result) html += '<p>−' + plan.gold + ' Gold · −' + plan.dust + ' Runenstaub</p>'
      if (plan.boss && p.runeTrial) html += '<small>Beende zuerst das Testprofil.</small>'
      else if (!shop || fighting) html += '<small>Besuche die Runenwerkstatt außerhalb des Kampfes.</small>'
      else if (!plan.affordable) {
        const missing = [
          ...(plan.boss ? [[5 - (p.fragments?.[plan.boss] || 0), english ? 'fragments' : 'Fragmente']] : []),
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
      html +=
        '<p>→ ' +
        runeItems[stoneId(current.kind, current.tier + 1)].effect +
        '</p><small>' +
        p.bag[selected] +
        ' / 3 · ' +
        gold +
        ' Gold · ' +
        dust +
        ' Runenstaub</small>'
    } else if (action === 'reshape') {
      html +=
        '<small>' +
        inputs.length +
        ' / 3 · ' +
        (inputs.length === 3 ? 'Wähle die gewünschte Rune.' : 'Weitere passende Runen auswählen.') +
        '</small>'
    }
    return html + protect + footer
  }
  return {
    render,
    click,
    reset,
    mount: (root) => bindInventory(root, filter),
    result: practice.result,
    teaching: () => chapter != null,
  }
}
