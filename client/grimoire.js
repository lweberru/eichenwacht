import { activeEnchants, spellMana } from './enchanting.js'
import { accuracy, recoverySeconds, remaining, critChance } from './combat.js'
import { spellText } from './vitalText.js'
import { fieldMagic } from './elements.js'
import { art } from './itemArt.js'
import { spellKeys, pin } from './shortcuts.js'
import { orderedSpells, spellCategory, rackCategories, maxRackTotal } from './bindings.js'
import { herbs, master } from './arcana.js'
import { rank, decimal, skillValue } from './progression.js'
import { dist, names, spells } from './world.js'
export const atMaster = (state) =>
  state.entities.some((o) => o.id === master && dist(state.me, o) <= 2.6)
export const herbList = () =>
  '<h3>Kräuter sammeln</h3>' +
  Object.entries(herbs)
    .map(
      ([id, [name, , region]]) =>
        '<div class="flora">' + art(id) + name + '<span>' + region + '</span></div>',
    )
    .join('')
export function spellBook(state, button, touch = false, filter = 'all') {
  const p = state.me,
    level = rank(p, 'magic'),
    teacher = atMaster(state)
  const enchants = activeEnchants(p)
  const rackSet = new Set(orderedSpells(p))
  const catNames = Object.fromEntries(rackCategories)
  const inFight = state.combat > 0
  let html =
    '<div class="loadout compact-head"><div class="options"><strong>Magie ' +
    decimal(skillValue(p, 'magic')) +
    ' / 100</strong><span>' +
    p.book.length +
    ' / ' +
    Object.keys(spells).length +
    ' gelernt</span><span>Leiste ' +
    rackSet.size +
    '/' +
    maxRackTotal +
    '</span>' +
    (p.weapon === 'magic'
      ? ''
      : button(inFight ? 'Waffenwechsel nach Kampfende' : 'Zauberstab anlegen', 'weapon', 'magic', inFight)) +
    '</div><small>' +
    (teacher
      ? 'Alriks Unterricht · ' + (p.bag.gold || 0) + ' Gold'
      : 'Alrik lehrt neue Sprüche südlich des Brunnens in Lichtfurt.') +
    ' · Treffer ' +
    accuracy(p, 'magic') +
    ' % · Krit ' +
    Math.round(critChance(p, 'magic') * 100) +
    ' %</small></div>' +
    '<details class="ui-fold"><summary>Regeln · Treffer, Gelände & Zutaten</summary>' +
    '<p>Grundangriff mit Stab kostet 5 Mana. Direkte Zauber treffen mit ' +
    accuracy(p, 'magic') +
    ' % Grundchance (von oben +5 %). ' +
    (p.freeCombat
      ? 'Im Test brauchst du nur Mana.'
      : 'Wirken verbraucht Mana und Zutaten.') +
    ' Gelände-Zauber auf Boden, Wasser oder Bäume anwenden (Feuer schmilzt Eis & entzündet Bäume, Frost löscht & friert Wasser).</p>' +
    '<p>Ziehe Sprüche außerhalb des Kampfes in die Zauberleiste rechts oder nutze <b>+ Leiste / − Leiste</b> (je Kategorie max. 6, gesamt ' +
    maxRackTotal +
    '). Bäume liefern Glutharz, Eisenadern Mondsplitter, Angeln Flusstau.</p>' +
    herbList() +
    '</details>'
  const tabs = [
    ['all', 'Alle'],
    ['combat', 'Kampf'],
    ['support', 'Heilung & Schutz'],
    ['utility', 'Rest'],
    ['learn', 'Bei Alrik'],
  ]
  html +=
    '<div class="panel-tabs">' +
    tabs
      .map(
        ([id, label]) =>
          '<button data-magic-tab="' +
          id +
          '" aria-pressed="' +
          (filter === id) +
          '">' +
          label +
          '</button>',
      )
      .join('') +
    '</div>'
  const ordered = Object.entries(spells).sort((a, b) => a[1].level - b[1].level)
  const groups = filter === 'learn' ? [false] : [true, false]
  let shownCount = 0
  for (const known of groups) {
    const list = ordered.filter(
      ([k]) =>
        p.book.includes(k) === known &&
        (filter === 'all' || filter === 'learn' || spellCategory(k) === filter),
    )
    if (!list.length) continue
    shownCount += list.length
    if (filter !== 'learn') html += '<h3>' + (known ? 'Deine Sprüche' : 'Bei Alrik lernen') + '</h3>'
    for (const [k, v] of list) {
      const mana = spellMana(v, enchants)
      const trained = level >= v.level
      const wait = Math.ceil(remaining(p, k, state.now))
      const inRack = rackSet.has(k)
      const enough =
        p.weapon === 'magic' &&
        !wait &&
        trained &&
        (p.freeCombat || Object.entries(v.cost).every(([i, n]) => p.bag[i] >= n)) &&
        p.mp >= mana
      const lesson = v.scroll
        ? p.bag[v.scroll]
          ? 'Schriftrolle im Gepäck'
          : 'Schriftrolle · ' + v.source
        : v.fee + ' Gold'
      const study = trained && teacher && (v.scroll ? p.bag[v.scroll] : p.bag.gold >= v.fee)
      const costs = p.freeCombat
        ? 'Test · frei'
        : Object.entries(v.cost)
            .map(([i, n]) => names[i] + ' ' + (p.bag[i] || 0) + '/' + n)
            .join(' · ')
      html +=
        '<div class="row compact-row" data-drag="' +
        k +
        '" data-spell-id="' +
        k +
        '">' +
        art(k) +
        '<div><strong>' +
        v.name +
        '</strong> · ' +
        mana +
        ' MP' +
        (v.range ? ' · ' + v.range + ' m' : '') +
        '<small class="' +
        (trained ? 'sys' : 'gold') +
        '">' +
        catNames[spellCategory(k)] +
        ' · ab ' +
        v.level +
        ' · ' +
        recoverySeconds[k] +
        ' s' +
        (known ? (costs ? ' · ' + costs : '') : ' · ' + lesson) +
        '</small>' +
        '<details class="ui-fold inline-fold"><summary>Erklärung</summary><small>' +
        spellText(p, k, v, state.now) +
        (known || !costs ? '' : '<br>Zutaten: ' + costs) +
        '</small></details></div>' +
        '<span class="spell-actions">' +
        (known
          ? button(wait ? 'Wirken' : 'Wirken' + (touch ? '' : spellKeys(p, k)), 'cast', k, !enough) +
            (fieldMagic[k] ? button('Gelände', 'field', k, !enough) : '')
          : button('Lernen', 'learn', k, !study)) +
        button(
          inRack ? '− Leiste' : '+ Leiste',
          inRack ? 'removeRackSpell' : 'addRackSpell',
          k,
          inFight || (!inRack && rackSet.size >= maxRackTotal),
        ) +
        pin(p, k) +
        '</span></div>'
    }
  }
  if (!shownCount) html += '<p>Keine Sprüche in dieser Kategorie.</p>'
  return html
}
