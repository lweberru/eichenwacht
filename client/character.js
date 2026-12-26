import { wordLink } from './runeBook.js'
import { runeItems } from './runeLore.js'
import { language, t as displayName } from './i18n.js'
import {
  armament,
  equipmentView,
  gear,
  places,
  qualities,
  worn,
  usable,
  requirements,
  statText,
  bonusText,
  setCount,
  prepare,
  required,
  numberText,
} from './equipment.js'
import { bosses } from './finds.js'
import { names, price, recipes, skills } from './world.js'
import { weapons, rank } from './progression.js'
import { outfits } from './appearance.js'
import { art } from './itemArt.js'
import { wears, thresholdWear, repairCost, damageRange, critChance } from './combat.js'
import { modelPreview } from './wardrobe.js'
import { avatarRevision, isRealisticReady } from './realisticHero.js'
import { slotKey } from './keyboard.js'
import { binding } from './bindings.js'
import { combatTime } from './survival.js'

const clothing = (i) => 'outfit.' + i
const cloth = (k) => k?.startsWith('outfit.') && outfits[+k.slice(7)]
const stockName = (k) => gear[k]?.name || cloth(k)?.name
const placeOf = (k) => gear[k]?.place || (cloth(k) ? 'outfit' : undefined)
const current = (p, place) => (place === 'outfit' ? clothing(p.outfit) : worn(p, place)?.id)
const quality = (k) => qualities[gear[k]?.tier || 0]
const fallback = { melee: 'sword', ranged: 'bow', magic: 'wand' }
const starter = { melee: 'Übungsklinge', magic: 'Übungsstab' }
const keys = { melee: 'blade', ranged: 'ranged', magic: 'magic' }
const seconds = (n) => (n / 1000).toFixed(2).replace('.', ',') + ' s'
function image(k, runeId) {
  const o = cloth(k)
  if (!o) return art(k, runeId)
  return (
    '<span class="art garment" style="--dye:#' +
    o.cloth.toString(16).padStart(6, '0') +
    '"><svg viewBox="0 0 32 32"><path d="M10 3L2 8 4 16 8 14 7 28Q16 31 25 28L24 14 28 16 30 8 22 3Q16 12 10 3Z"/><path d="M9 5 16 11 23 5M8 20H24M8 22H24M16 11V20" fill="none"/></svg></span>'
  )
}
export function equipmentAction(p, k, place) {
  if (!place || placeOf(k) !== place)
    return { error: 'Dieses Stück passt nur auf den Platz „' + places[placeOf(k)] + '“.' }
  if (cloth(k)) {
    const item = +k.slice(7)
    return p.clothes.includes(item) ? { op: 'wear', item } : { error: 'Dieses Gewand fehlt.' }
  }
  const v = gear[k]
  if (!(p.bag[k] > 0)) return { error: 'Dieses Stück fehlt im Rucksack.' }
  if (!usable(p, v)) return { error: requirements(v, p) + ' benötigt.' }
  return { op: 'equip', place, item: k }
}
function socket(p, place, selected) {
  const k = current(p, place),
    label = places[place],
    title = k ? stockName(k) : starter[place] || 'Frei'
  const active = keys[place] && weapons[p.weapon].group === place && p.weapon !== 'wrestle'
  const key = keys[place] && [1, 2, 3, 4, 5, 6, 7, 8].find((i) => binding(p, i) === keys[place])
  return (
    '<button class="socket' +
    (!k ? ' empty' : '') +
    (active ? ' drawn' : '') +
    '" data-place="' +
    place +
    '" aria-pressed="' +
    (place === selected) +
    '" title="' +
    label +
    ' · ' +
    title +
    '" aria-label="' +
    label +
    ' · ' +
    title +
    '" style="--edge:' +
    quality(k).color +
    '">' +
    image(k || fallback[place] || place, k && p.enchants?.[k]) +
    '<span>' +
    label +
    '</span>' +
    (key ? '<kbd>' + slotKey(key) + '</kbd>' : '') +
    '</button>'
  )
}
function stockButton(p, k, selected) {
  const v = gear[k],
    on = current(p, placeOf(k)) === k,
    locked = v && !usable(p, v)
  return (
    '<button data-kit="' +
    k +
    '" title="' +
    stockName(k) +
    (locked ? ' · ' + requirements(v, p) : '') +
    '" aria-pressed="' +
    (selected === k) +
    '" style="--edge:' +
    quality(k).color +
    '">' +
    image(k, p.enchants?.[k]) +
    '<span>' +
    stockName(k) +
    '</span>' +
    (on
      ? '<b>✓</b>'
      : locked
        ? '<i>R ' + required(v) + '</i>'
        : p.bag[k] > 1
          ? '<i>×' + p.bag[k] + '</i>'
          : '') +
    '</button>'
  )
}
function setInfo(p, set) {
  const has = (id) => {
    const key = current(p, placeOf(id))
    return (gear[key]?.plain || key) === id
  }
  const count = setCount(p, set),
    ready = count === set.ids.length
  return (
    '<div class="set-info ' +
    (ready ? 'complete' : '') +
    '"><b>' +
    set.name +
    ' · ' +
    count +
    '/' +
    set.ids.length +
    '</b> ' +
    bonusText(set.stat, set.value) +
    (ready ? ' aktiv' : ' bei vollständigem Set') +
    '<div>' +
    set.ids
      .map(
        (id) =>
          '<span class="' +
          (has(id) ? 'owned' : '') +
          '">' +
          (has(id) ? '✓ ' : '') +
          gear[id].name +
          '</span>',
      )
      .join(' · ') +
    '</div></div>'
  )
}
function comparison(p, v, now) {
  const before = { ...p, equipment: { ...p.equipment } }
  if (v.damage)
    before.weapon = worn(p, v.place)?.slot || { melee: 'blade', magic: 'magic' }[v.place] || v.slot
  const after = { ...before, equipment: { ...before.equipment } }
  if (!prepare(after, v, true)) return ''
  const a = armament(before, now),
    b = armament(after, now)
  const delta = (name, old, n) =>
    old === n
      ? ''
      : '<span class="' +
        (n > old ? 'gain' : 'loss') +
        '">' +
        (n > old ? '+' : '') +
        (n - old) +
        ' ' +
        name +
        '</span>'
  const changes = [
    delta('Schutz', a.guard, b.guard),
    delta('% Mana-Erholung', a.extra.regen, b.extra.regen),
    delta('% Waffen', a.extra.attack, b.extra.attack),
    delta('% Zauber', a.extra.spell, b.extra.spell),
  ]
  if (v.damage) {
    if (v.place === 'ranged' && !worn(p, 'ranged')) return ''
    changes.push(
      delta('Schaden', a.damage, b.damage),
      delta(
        'Schaden/s',
        Math.round((a.damage * 1000) / a.delay),
        Math.round((b.damage * 1000) / b.delay),
      ),
    )
  }
  return (
    '<div class="diff">Mit Wechsel · ' +
    (changes.filter(Boolean).join(' · ') || 'Werte unverändert') +
    '</div>'
  )
}
function detail(p, k, now) {
  const v = gear[k],
    place = placeOf(k),
    old = current(p, place),
    on = old === k
  const inCombat = v?.damage && now && combatTime(p, now) > 0
  const locked = v && !usable(p, v)
  const cmd = on ? (v ? 'data-remove="' + k + '"' : 'disabled') : 'data-put="' + k + '"'
  let html =
    '<div class="inspect"><div class="item-head">' +
    image(k) +
    '<div><strong style="color:' +
    quality(k).color +
    '">' +
    stockName(k) +
    '</strong><div>' +
    places[place] +
    (v ? ' · ' + quality(k).name : '') +
    '</div></div>' +
    (v ? '<button data-look="' + k + '">3D</button>' : '') +
    '<button ' +
    cmd +
    (locked || inCombat ? ' disabled' : '') +
    '>' +
    (inCombat ? 'Im Kampf gesperrt' : on ? (v ? 'Ablegen' : 'Angelegt') : locked ? 'Gesperrt' : 'Anlegen') +
    '</button></div>'
  if (!v)
    return (
      html +
      'Kleidung · Keine Kampfwerte. Bleibt beim Tod erhalten.<br><button data-go="wardrobe">Garderobe öffnen</button></div>'
    )
  const w = weapons[v.slot]
  html +=
    '<div class="item-stat">' +
    statText(v) +
    (w
      ? ' · ' +
        numberText(w.range) +
        ' m · ' +
        seconds(w.delay) +
        ' Basiszeit' +
        (v.tier ? ' · −' + v.tier * 2 + ' % Basiszeit' : '')
      : '') +
    '</div>'
  if (w) {
    const actual = armament({ ...p, weapon: v.slot, equipment: { ...p.equipment, [v.place]: k } }, now)
    if (!locked)
      html +=
        '<div>Mit deinen Werten · ' + actual.damage + ' Schaden alle ' + seconds(actual.delay) + '</div>'
    if (wears(v.slot)) {
      const wear = p.wear?.[k] || 0
      html +=
        '<div>Schärfe ' +
        (thresholdWear - wear) +
        '/' +
        thresholdWear +
        (wear ? ' · Reparatur ' + repairCost(wear) + ' Gold' : '') +
        '</div>'
    }
  }
  if (v.stone) html += '<div>✦ ' + runeItems[v.stone].effect + '</div>'
  if (v.guard && v.guard < 1) html += '<div>Der gesamte Schutz wird auf ganze Punkte gerundet.</div>'
  if (place === 'shield')
    html += '<div>Zusätzlich +' + Math.floor(rank(p, 'parry') / 15) + ' Schutz durch Parieren</div>'
  html += '<div class="' + (locked ? 'loss' : '') + '">' + requirements(v, p) + '</div>'
  if (!on && old) html += '<div>Getragen · ' + stockName(old) + ' (' + statText(gear[old]) + ')</div>'
  if (!on && !locked) html += comparison(p, v, now)
  if (v.set) html += setInfo(p, v.set)
  const recipe = recipes[k]
  const source = recipe
    ? skills[recipe.skill] +
      ' ' +
      (recipe.level || 0) +
      ' · ' +
      Object.entries(recipe.cost)
        .map(([id, n]) => n + ' × ' + names[id])
        .join(', ')
    : v.boss
      ? 'Nur von ' + bosses[v.boss] + ' · Weltboss'
      : 'Legendäre Beute von Weltbossen und Kronenwächtern'
  return (
    html +
    '<div class="item-source">' +
    (price[k] ? 'Markt · ' + price[k] + ' Gold · ' : '') +
    source +
    '</div></div>'
  )
}
function emptyDetail(p, place, now) {
  const mode = { melee: 'blade', magic: 'magic' }[place]
  let message =
    '<strong>' +
    places[place] +
    '</strong><p>Besuche den Markt, stelle Ausrüstung her oder suche nach Beute.</p>'
  if (mode) {
    const w = weapons[mode],
      kit = armament({ ...p, weapon: mode }, now)
    message =
      '<strong>' +
      starter[place] +
      '</strong> · Immer verfügbar' +
      '<div class="item-stat">' +
      w.d +
      ' Grundschaden · ' +
      numberText(w.range) +
      ' m · ' +
      seconds(w.delay) +
      ' Basiszeit</div>' +
      '<div>Mit deinen Werten · ' +
      kit.damage +
      ' Schaden alle ' +
      seconds(kit.delay) +
      '</div>'
    if (wears(mode)) {
      const wear = p.wear?.starter || 0
      message +=
        '<div>Schärfe ' +
        (thresholdWear - wear) +
        '/' +
        thresholdWear +
        (wear ? ' · Reparatur ' + repairCost(wear) + ' Gold' : '') +
        '</div>'
    }
  }
  return '<div class="inspect">' + message + '<button data-go="craft">Handwerk</button></div>'
}
export function characterSheet(p, now, view) {
  const kit = armament(p, now)
  const all = Object.keys(p.bag)
    .filter((k) => gear[k] && p.bag[k] > 0)
    .sort((a, b) => gear[b].tier - gear[a].tier || displayName(stockName(a)).localeCompare(displayName(stockName(b)), language()))
    .concat(p.clothes.map(clothing))
  const items = all.filter((k) => !view.filter || placeOf(k) === view.filter)
  const k = items.includes(view.item)
    ? view.item
    : items.find((id) => current(p, placeOf(id)) === id) || items[0]
  const selected = view.filter || placeOf(k)
  const slots = Object.keys(places)
  const side = (keys) =>
    '<div class="kit-side">' + keys.map((key) => socket(p, key, selected)).join('') + '</div>'
  const total = (label, n) => '<div><b>' + n + '</b>' + label + '</div>'
  const names = kit.extra.sets.map((s) => s.name + ' ' + bonusText(s.stat, s.value)).join(' · ')
  const hand = kit.weapon?.name || starter[weapons[p.weapon].group] || kit.name
  const range = damageRange(kit.damage)
  const critPct = Math.round(critChance(p, p.weapon) * 100)
  return (
    '<div class="sheet"><section class="figure"><div class="kit-totals">' +
    total('Schaden', range.min + '–' + range.max) +
    total('Krit', critPct + ' %') +
    total('Schutz', kit.guard) +
    total('Mana/s', '+' + kit.extra.regen + ' %') +
    total('Waffen', '+' + kit.extra.attack + ' %') +
    total('Zauber', '+' + kit.extra.spell + ' %') +
    '</div>' +
    '<div class="kit-body">' +
    side(slots.slice(0, 6)) +
    '<div class="kit-stage"><div class="kit-title"><strong data-hero-name></strong><span>' +
    (p.weapon === 'wrestle' ? kit.name : hand) +
    ' · aktiv</span></div><div class="kit-model"></div><div class="kit-turn"><button data-turn="-1" aria-label="Nach links drehen">↶</button><span>Rüstungskunde ' +
    rank(p, 'armoring') +
    '</span><button data-turn="1" aria-label="Nach rechts drehen">↷</button></div></div>' +
    side(slots.slice(6, 12)) +
    '</div>' +
    '<div class="kit-weapons">' +
    slots
      .slice(12)
      .map((k) => socket(p, k, selected))
      .join('') +
    '</div>' +
    '<div class="kit-sets">' +
    (names ? '◆ ' + names : 'Waffen ziehst du über die untere Schnellleiste.') +
    '</div></section>' +
    '<section class="stock"><div class="stock-head"><h3>Vorrat</h3><select id="kit-filter" aria-label="Platz filtern"><option value="">Alles (' +
    all.length +
    ')</option>' +
    slots
      .map(
        (place) =>
          '<option value="' +
          place +
          '" ' +
          (view.filter === place ? 'selected' : '') +
          '>' +
          places[place] +
          '</option>',
      )
      .join('') +
    '</select><button data-go="bag">Rucksack</button></div>' +
    '<div class="stock-grid" data-scroll>' +
    (items.map((id) => stockButton(p, id, k)).join('') ||
      '<span>Kein passendes Stück im Vorrat.</span>') +
    '</div>' +
    '<div class="stock-tip">Auf einen Platz ziehen oder antippen und anlegen.</div>' +
    (p.runeVersion ? '<button data-go="runeForge" data-stone="wordBook">'+wordLink(p)+'</button>' : '')+
    (k ? detail(p, k, now) : emptyDetail(p, view.filter, now)) +
    '<div class="kit-nav"><button data-go="wardrobe">Garderobe</button><button data-go="skills">Fertigkeiten</button><button data-go="settings">Einstellungen</button></div></section></div>'
  )
}
export function showFigure(main, p, view) {
  main.querySelector('[data-hero-name]').textContent = p.name
  const el = main.querySelector('.kit-model')
  const kind = p.look?.gender === 1 ? 'female' : 'male'
  const kit = equipmentView(p)
  const key = JSON.stringify([
    avatarRevision({ ...kit, look: p.look, outfit: p.outfit, weapon: p.weapon }),
    isRealisticReady(kind, { look: p.look, outfit: p.outfit, ...kit }, p.weapon),
    p.color,
    p.look,
    p.outfit,
    kit,
    p.weapon,
    view.angle,
  ])
  if (key !== view.key) {
    modelPreview(el, p, view.angle, kit)
    view.canvas = el.firstChild
    view.key = key
  } else el.replaceChildren(view.canvas)
}
