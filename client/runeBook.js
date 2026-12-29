import { runeWords } from './runeWords.js'
import {
  grades,
  gradeEN,
  runeKinds,
  runeItems,
  sockets,
  socketEN,
  stoneId,
  wordDetail,
  words,
  tharionLessons,
} from './runeLore.js'
import { language } from './i18n.js'
import { art } from './itemArt.js'
import { gear } from './gear.js'

export function introView(step, button, read) {
  const en = language() === 'en'
  const lesson = tharionLessons[step]
  const last = step === tharionLessons.length - 1
  const icons = lesson.kinds.map((k) => art(stoneId(k, 2))).join('')
  return (
    '<div class="rune-shop rune-book"><h3>Tharion · ' +
    (step + 1) +
    ' / ' +
    tharionLessons.length +
    '</h3>' +
    '<article><div class="word-glyphs">' +
    icons +
    '</div><h3>' +
    (en ? lesson.titleEN : lesson.title) +
    '</h3><p>' +
    (en ? lesson.en : lesson.de) +
    '</p>' +
    read('tharion', lesson.de, true) +
    '</article>' +
    '<div class="options">' +
    (step ? button('intro', step - 1, en ? 'Back' : 'Zurück') : '') +
    (last
      ? button('book', 'winter', en ? 'Show me Winter hunter' : 'Zeig mir Winterjäger')
      : button('intro', step + 1, en ? 'Next' : 'Weiter', false, true)) +
    '</div>' +
    (last ? button('dummy', 'winter', 'Runen ausprobieren') : '') +
    button('forgeHome', '', 'Zur Werkstatt') +
    '</div>'
  )
}

export function wordLink(p) {
  const en = language() === 'en'
  const { active } = runeWords(p)
  return active
    ? (en ? 'Rune book' : 'Runenbuch') +
        ' · ✦ ' +
        (en ? active.en : active.name) +
        ' · ' +
        (en ? gradeEN : grades)[active.tier]
    : (en ? 'Rune book' : 'Runenbuch') + ' · ' + (p.knownWords?.length || 0) + ' / ' + words.length
}

function component(p, ids, kind, en, button) {
  const r = runeKinds[kind]
  const equipped = runeItems[ids[r.slot]]
  const ok = equipped?.kind === kind && equipped.tier >= 2
  const names = en ? gradeEN : grades
  let loose
  let hint
  if (ok) hint = names[equipped.tier]
  else {
    const usable = (key) => runeItems[key]?.kind === kind && runeItems[key].tier >= 2
    const keys = Object.keys(p.bag).filter((id) => p.bag[id] > 0)
    loose = keys.find(usable)
    if (keys.some((id) => usable(gear[id]?.stone)))
      hint = en ? 'Equip or draw the item' : 'Stück anlegen oder Waffe ziehen'
    else if (keys.some(usable)) hint = en ? 'Ready to socket' : 'Lose im Rucksack'
    else if (equipped?.kind === kind) hint = names[equipped.tier] + ' → ' + names[2]
    else hint = en ? 'Missing · Rare or better' : 'Fehlt · ab Selten'
  }
  return (
    '<div class="word-part' +
    (ok ? ' complete' : '') +
    '">' +
    art(ok ? equipped.id : stoneId(kind, 2)) +
    '<div><b>' +
    (ok ? '✓ ' : '') +
    (en ? r.en : r.name) +
    '</b><small>' +
    (en ? socketEN : sockets)[r.slot] +
    ' · ' +
    hint +
    '</small></div>' +
    (loose
      ? button('component', loose, 'Einsetzen')
      : !ok
        ? '<button data-go="guidebook">Bestiarium</button>'
        : '') +
    '</div>'
  )
}

export function bookView(p, focus, tier, fighting, button, canPractice = false) {
  const en = language() === 'en'
  const { active, matches, ids, ready } = runeWords(p)
  const known = p.knownWords || []
  const names = en ? gradeEN : grades
  const title = (w) => (en ? w.en : w.name)
  const ranked = [...matches].sort((a, b) => a.missing.length - b.missing.length || b.tier - a.tier)
  const current = matches.find((w) => w.id === focus) || active || ranked[0]
  const tierShown = current.tier < 2 ? (p.runeTrial ? tier : 2) : current.tier
  let html =
    '<div class="rune-shop rune-book">' +
    '<h3>' +
    (en ? 'Rune book' : 'Runenbuch') +
    ' · ' +
    known.length +
    ' / ' +
    words.length +
    ' ' +
    (en ? 'discovered' : 'entdeckt') +
    '</h3>' +
    '<p>' +
    (en
      ? 'Equip three matching runes of rare grade or better. The weakest sets the grade. Only one word can be active.'
      : 'Lege drei passende Runen ab Selten an. Die schwächste bestimmt die Güte. Nur ein Wort wirkt.') +
    '</p>'
  if (active)
    html +=
      '<strong class="word-active">' +
      (en ? 'Active' : 'Aktiv') +
      ' · ' +
      title(active) +
      ' · ' +
      names[active.tier] +
      '</strong>'
  if (ready.length > 1)
    html +=
      '<div class="options">' +
      ready.map((w) => button('word', w.id, title(w), fighting || w === active, w === active)).join('') +
      '</div>'
  if (fighting)
    html += '<small>' + (en ? 'Change words after combat.' : 'Wechsel nach Kampfende.') + '</small>'
  html +=
    '<div class="rd-grid"><article class="rd-right"><h3>' +
    title(current) +
    ' · ' +
    names[tierShown] +
    '</h3>' +
    current.kinds.map((k) => component(p, ids, k, en, button)).join('') +
    '<p>' +
    wordDetail(current, tierShown, en) +
    '</p>'
  if (canPractice) html += button('dummy', current.id, 'An der Puppe testen', fighting)
  if (current.id === 'rock')
    html +=
      '<small>' +
      (en
        ? 'Armoured foes include golems, knights, orc chiefs, crabs, beetles, wardens, colossi and elites.'
        : 'Als gepanzert zählen Golems, Ritter, Orkhäuptlinge, Krabben, Käfer, Wächter, Kolosse und Eliten.') +
      '</small>'
  if (current.id === 'tempest' && active === current)
    html +=
      '<small>' + (en ? 'Manoeuvres' : 'Waffenmanöver') + ' · ' + (p.wordState?.count || 0) + ' / 5</small>'
  if (p.runeTrial)
    html +=
      '<small>' +
      (en
        ? 'Replaces your test runes. Discoveries stay unchanged.'
        : 'Ersetzt die Test-Runen. Das Buch behält deinen echten Fortschritt.') +
      '</small><div class="options">' +
      [2, 3, 4].map((t) => button('bookTier', t, names[t], false, tier === t)).join('') +
      '</div>' +
      button('tryWord', current.id, en ? 'Test this word' : 'Dieses Wort testen', fighting)
  html +=
    '</article><section class="rd-left"><h3>' + (en ? 'All combinations' : 'Alle Kombinationen') + '</h3>'
  for (const w of ranked)
    html += button(
      'book',
      w.id,
      '<span>' +
        (active === w ? '✦ ' : known.includes(w.id) ? '✓ ' : '') +
        title(w) +
        '</span><span>' +
        (3 - w.missing.length) +
        ' / 3</span>',
      false,
      w === current,
    )
  return html + '</section></div></div>'
}
