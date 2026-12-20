import { accuracy, recoverySeconds, remaining } from './combat.js'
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
export function spellBook(state, button, touch = false) {
  const p = state.me,
    level = rank(p, 'magic'),
    teacher = atMaster(state)
  let html =
    '<div class="loadout"><div class="options"><strong>Magie ' +
    decimal(skillValue(p, 'magic')) +
    ' / 100</strong><span>' +
    p.book.length +
    ' / ' +
    Object.keys(spells).length +
    ' gelernt</span></div>' +
    (p.weapon === 'magic'
      ? '<p>Zauberstab angelegt · Der Grundangriff kostet 5 Mana.</p>'
      : '<p>Zum Wirken brauchst du einen Zauberstab.</p>' +
        button('Zauberstab anlegen', 'weapon', 'magic')) +
    '<p>Angriffszauber · ' +
    accuracy(p, 'magic') +
    ' % Grundchance für direkte Treffer. Von oben sind bis zu fünf Prozentpunkte zusätzlich möglich. Ohne Gegner fliegt der Zauber geradeaus. ' +
    (p.freeCombat
      ? 'Im Test brauchst du nur Mana. Die Abklingzeit bleibt gleich.'
      : 'Auch dabei verbrauchst du Mana und Zutaten.') +
    '</p>' +
    '<p>PvP · Direkte Zauber und Stabangriffe verlieren zwischen 5 und 11 m bis zu 9 % Schaden. Ein Treffer verursacht vor Abwehr höchstens 35 % des maximalen Lebens. Direkte Buchzauber geben dir beim Treffer Mana zurück.</p>' +
    '<p>Gelände wählen, dann Wasser, Baum oder freien Boden antippen. Anhaltende Zauber treffen die Monster im Feld und im PvP nur die direkt anvisierte Figur. Feuer entzündet Bäume und schmilzt Eis. Frost löscht Brände und lässt Wasser gefrieren.</p>' +
    (teacher
      ? 'Alriks Unterricht · ' + (p.bag.gold || 0) + ' Gold'
      : 'Zaubermeister Alrik steht südlich des Brunnens in Lichtfurt. Lerne bei ihm mit Gold oder einer passenden Schriftrolle.') +
    '</div>'
  const rackSet = new Set(orderedSpells(p))
  const catNames = Object.fromEntries(rackCategories)
  const inFight = state.combat > 0
  html +=
    '<p>Zauberleiste · <strong>' +
    rackSet.size +
    ' / ' +
    maxRackTotal +
    '</strong> Plätze belegt (je Kategorie 2 × 3). Ziehe Sprüche außerhalb des Kampfes in die Zauberleiste rechts oder nutze <b>+ Leiste / − Leiste</b>.</p>'
  const ordered = Object.entries(spells).sort((a, b) => a[1].level - b[1].level)
  for (const known of [true, false]) {
    const list = ordered.filter(([k]) => p.book.includes(k) === known)
    if (list.length) html += '<h3>' + (known ? 'Deine Sprüche' : 'Bei Alrik lernen') + '</h3>'
    for (const [k, v] of list) {
      const trained = level >= v.level
      const wait = Math.ceil(remaining(p, k, state.now))
      const inRack = rackSet.has(k)
      const enough =
        p.weapon === 'magic' &&
        !wait &&
        trained &&
        (p.freeCombat || Object.entries(v.cost).every(([i, n]) => p.bag[i] >= n)) &&
        p.mp >= v.mana
      const lesson = v.scroll
        ? p.bag[v.scroll]
          ? 'Schriftrolle im Gepäck'
          : 'Schriftrolle · ' + v.source
        : v.fee + ' Gold'
      const study = trained && teacher && (v.scroll ? p.bag[v.scroll] : p.bag.gold >= v.fee)
      html +=
        '<div class="row" data-drag="' +
        k +
        '" data-spell-id="' +
        k +
        '">' +
        art(k) +
        '<div><strong>' +
        v.name +
        '</strong> · ' +
        v.mana +
        ' MP' +
        (v.range ? ' · ' + v.range + ' m' : '') +
        '<small class="' +
        (trained ? 'sys' : 'gold') +
        '">' +
        catNames[spellCategory(k)] +
        ' · Magie ' +
        v.level +
        ' · ' +
        recoverySeconds[k] +
        ' s Abklingzeit' +
        (known ? '' : ' · ' + lesson) +
        '</small><small>' +
        spellText(p, k, v, state.now) +
        '</small><small>' +
        (p.freeCombat
          ? 'Test · Keine Zutaten nötig'
          : Object.entries(v.cost)
              .map(([i, n]) => names[i] + ' ' + (p.bag[i] || 0) + '/' + n)
              .join(' · ')) +
        '</small></div>' +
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
  return (
    html +
    '<p>Halte zum Anvisieren einen Gegner gedrückt. <span class="key-hint">Am Rechner geht auch Umschalt + Klick. Im Stand öffnet Umschalt + Zaubertaste die Geländewahl. </span>Mit „Gelände“ zielst du auch unterwegs auf einen Ort. Mit × brichst du ab.</p><h3>Zutaten finden</h3><p>Bäume liefern Glutharz.<br>Eisenadern liefern Mondsplitter.<br>Angeln liefert Flusstau.</p>' +
    herbList()
  )
}
