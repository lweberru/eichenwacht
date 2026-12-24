import { activeSchool, artCooldown, currentArt } from './martialRack.js'
import { slotKey } from './keyboard.js'
import { remaining, techniques, cooldownDial } from './combat.js'
import { spellStatus } from './spellRack.js'
import { catalog } from './martialEconomy.js'
import { arts, availableSupply, martialItems } from './martial.js'
import { spells, names, skills } from './world.js'
import { gear, craftingQuantity, equipped } from './equipment.js'
import { rank, weapons } from './progression.js'
import { art } from './itemArt.js'
import { fieldMagic } from './elements.js'
import { binding, categories, entries, shortcut } from './bindings.js'
import { signs } from './strikepad.js'

export { binding, defaults, assign, shortcut } from './bindings.js'
const slots = [1, 2, 3, 4, 5, 6, 7, 8]
const assigned = (p, k) => slots.filter((i) => binding(p, i) === k)
export function spellKeys(p, k) {
  const keys = []
  if (/^[A-Z]$/.test(spells[k].shortcut)) keys.push(spells[k].shortcut)
  keys.push(...assigned(p, k).map(slotKey))
  return keys.length ? ' · ' + keys.join(' / ') : ''
}

export function pin(p, key) {
  const k = key === 'potion' ? 'act8' : key
  const used = slots.filter((i) => [k, 'field.' + k].includes(binding(p, i)))
  return (
    '<button class="pin" data-pin="' +
    k +
    '" title="Auf Schnelltaste legen">' +
    (used.length ? 'Taste ' + used.map(slotKey).join(', ') : 'Belegen') +
    '</button>'
  )
}

function itemRune(p, v) {
  if (!p?.enchants || !v) return
  if (p.enchants[v.image]) return p.enchants[v.image]
  if (p.enchants[v.key]) return p.enchants[v.key]
  const mode = v.switchTo || (weapons[v.key] ? v.key : null)
  if (mode) {
    const id = equipped(p, mode)?.id
    if (id && p.enchants[id]) return p.enchants[id]
  }
}
function symbol(v, icon, p) {
  if (v.special !== undefined) {
    const t = techniques[v.mode][v.special]
    return (
      '<span class="art command"><svg viewBox="0 0 24 24"><path d="' +
      signs[t.effect] +
      '"/></svg></span>'
    )
  }
  if (v.page && !v.image)
    return '<span class="art command">' + icon(v.page === 'chronicle' ? 'quests' : v.page) + '</span>'
  const badge = v.field ? '◎' : v.craft ? '⚒' : v.action === 1 ? '⚔' : ''
  return art(v.image, itemRune(p, v)) + (badge ? '<i class="action-badge">' + badge + '</i>' : '')
}

function slotButtons(p, icon, selected, pick) {
  return (
    '<div class="key-slots">' +
    slots
      .map((i) => {
        const v = shortcut(p, binding(p, i))
        return (
          '<button data-slot="' +
          i +
          '" aria-pressed="' +
          (pick ? v.key === pick : i === selected) +
          '" aria-label="Taste ' +
          i +
          ' · ' +
          v.title +
          '" title="' +
          v.title +
          '">' +
          symbol(v, icon, p) +
          '<b>' +
          i +
          '</b></button>'
        )
      })
      .join('') +
    '</div>'
  )
}

export function picker(p, key, icon) {
  const v = shortcut(p, key)
  return (
    '<div class="pick-title">' +
    symbol(v, icon) +
    '<div><small>Schnelltaste wählen</small><h3 id="pick-title">' +
    v.title +
    '</h3></div><button data-dismiss aria-label="Abbrechen">×</button></div>' +
    (v.spell && fieldMagic[v.spell]
      ? '<div class="options">' +
        [v.spell, 'field.' + v.spell]
          .map(
            (k) =>
              '<button data-pin="' +
              k +
              '" class="' +
              (k === key ? 'on' : '') +
              '">' +
              (k === v.spell ? 'Direkt wirken' : 'Gelände wählen') +
              '</button>',
          )
          .join('') +
        '</div>'
      : '') +
    slotButtons(p, icon, 0, key) +
    '<p>' +
    (v.reason ? v.reason + ' · ' : '') +
    'Tippe auf den Platz, den du ersetzen möchtest.</p>'
  )
}

export function editor(p, slot = 1, category = 'Gepäck', icon = () => '') {
  const current = shortcut(p, binding(p, slot))
  const header =
    '<div class="bind-head">' +
    slotButtons(p, icon, slot) +
    '<div class="bind-current"><strong>' +
    slot +
    ' · ' +
    current.title +
    '</strong><button data-op="resetKeys">Alle zurücksetzen</button></div>' +
    '<div class="bind-tabs">' +
    (activeSchool(p) ? ['Kampfkünste', ...categories] : categories)
      .map(
        (group) =>
          '<button data-category="' +
          group +
          '" aria-pressed="' +
          (group === category) +
          '">' +
          group +
          '</button>',
      )
      .join('') +
    '</div></div>'
  const options = category === 'Kampfkünste' ? (p.arts || []).filter(key => arts[key]?.group === activeSchool(p)).map(key => ({ key }))
    : entries(category).filter((v) => !v.field)
  const priority = (v) => (v.spell ? p.book.includes(v.spell) : !!p.bag[v.key])
  if (['Zauber', 'Ausrüstung', 'Gepäck', 'Material'].includes(category))
    options.sort((a, b) => +priority(b) - priority(a))
  const choose = (key, label) =>
    '<button data-choice-key="' +
    key +
    '" class="' +
    (current.key === key ? 'on' : '') +
    '">' +
    label +
    '</button>'
  return (
    header +
    '<p>Ziehe Symbole auf einen Platz oder wähle Platz und Eintrag nacheinander. Gesperrte Einträge werden nutzbar, sobald die Voraussetzungen erfüllt sind.</p>' +
    options
      .map(({ key }) => {
        const v = shortcut(p, key)
        const used = assigned(p, key)
        return (
          '<div class="row key-entry" data-drag="' +
          key +
          '">' +
          symbol(v, icon, p) +
          '<div><strong>' +
          v.title +
          '</strong>' +
          (used.length ? ' · ' + used.map(slotKey).join(', ') : '') +
          '<small>' +
          v.hint +
          (v.reason ? ' · <em>' + v.reason + '</em>' : '') +
          '</small></div><span class="key-options">' +
          choose(key, current.key === key ? '✓ ' + slot : 'Belegen') +
          (v.spell && fieldMagic[key] ? choose('field.' + key, 'Gelände') : '') +
          '</span></div>'
        )
      })
      .join('') +
    '<div class="options"><button data-go="magic">Zauberbuch</button><button data-go="bag">Rucksack</button></div>'
  )
}

// Materials have no "use" command. Show how to spend them and keep the
// decision to craft (and pay for) a specific recipe with the player.
export function material(p, key, row, button) {
  const trialItem = Object.hasOwn(martialItems, key)
  let html = row(key, '<strong>' + names[key] + ' × ' + (p.bag[key] || 0) + '</strong>', trialItem ? '' : pin(p, key))
  const uses = (table) => Object.entries(table).filter(([, v]) => v.cost[key])
  const products = uses(catalog(p.arts).recipes)
  if (products.length) html += '<h3>Herstellen</h3>'
  for (const [id, r] of products) {
    const enough =
      rank(p, r.skill) >= (r.level || 0) && Object.entries(r.cost).every(([k, n]) => p.bag[k] >= n)
    html += row(
      id,
      names[id] +
        ' × ' +
        craftingQuantity(p, r) +
        '<small>' +
        skills[r.skill] +
        ' ' +
        (r.level || 0) +
        ' · ' +
        Object.entries(r.cost)
          .map(([k, n]) => names[k] + ' ' + (p.bag[k] || 0) + '/' + n)
          .join(' · ') +
        '</small>',
      button('Herstellen', 'craft', id, !enough),
    )
  }
  if (p.arts) {
    const techniques = uses(arts)
    if (techniques.length) html += '<h3>Kampfkünste</h3>' + techniques.map(([id, a]) =>
      row(key, a.name + ' · ' + a.cost[key] + ' × ' + names[key], p.arts.includes(id) ? 'Erlernt' : 'Rang ' + a.rank),
    ).join('')
  }
  const magic = uses(spells)
  if (magic.length)
    html +=
      '<h3>Zauber</h3>' +
      magic
        .map(([k, s]) => row(k, s.name + ' · ' + s.cost[key] + ' × ' + names[key], pin(p, k)))
        .join('')
  const tip = {
    arrow: 'Spezialschüsse verbrauchen einen Pfeil.',
    lockpick: 'Gehe zu einer verschlossenen Truhe und interagiere mit ihr.',
    gold: 'Besuche Händler, Poststellen und Häfen, um Gold auszugeben.',
  }[key]
  return (
    html +
    (tip ? '<p>' + tip + '</p>' : '') +
    '<button data-go="bag">Rucksack</button> <button data-go="craft">Handwerk</button>'
  )
}

export function refreshBar(bar, p, icon, now, state, focus) {
  for (const i of slots) {
    const b = bar.children[i - 1],
      k = binding(p, i),
      v = shortcut(p, k, now, state && currentArt(state, k, focus))
    const ranged = weapons[v.mode || v.switchTo || gear[k]?.slot]?.group === 'ranged'
    const count = ranged ? (p.freeCombat ? '∞' : availableSupply(p, 'arrow')) : v.count
    const spellIssue = v.spell ? spellStatus(p, v.spell, now).reason : ''
    const reasonText = v.reason || spellIssue
    const rune = itemRune(p, v) || ''
    const signature = [slotKey(i), k, v.title, v.image, rune, v.hint, reasonText, v.active, count].join('/')
    const timer =
      v.special !== undefined ? 'maneuver' + v.special : v.spell || (k === 'act8' ? 'potion' : k)
    const wait = v.art ? artCooldown(p, k, now) : remaining(p, timer, now)
    cooldownDial(b, p, timer, now, arts[k]?.cooldown, wait)
    b.dataset.timer = wait ? Math.ceil(wait) + 's' : ''
    if (signature === b.dataset.signature) continue
    b.dataset.signature = signature
    const hintText = [v.hint, reasonText].filter(Boolean).join(' · ')
    b.dataset.hint = hintText
    b.title = [v.title, reasonText || v.hint].filter(Boolean).join(' · ')
    b.setAttribute('aria-label', v.title)
    b.classList.toggle('locked', !!v.locked)
    b.classList.toggle('chosen', !!v.active)
    b.innerHTML =
      symbol(v, icon) +
      '<kbd>' +
      slotKey(i) +
      '</kbd>' +
      (count != null ? '<span class="count">' + count + '</span>' : '')
  }
}
