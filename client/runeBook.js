import { runeWords } from './runeWords.js'
import { runeKinds, grades, gradeEN, stoneId, wordDetail, words, tharionLessons } from './runeLore.js'
import { language, t } from './i18n.js'
import { art } from './itemArt.js'
import { wordPlan, wordStock } from './wordPlan.js'
import { reviewView, wordSummary } from './wordReview.js'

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

export function bookView(p, focus, tier, fighting, button, canPractice = false, shop, choices, review) {
  const en = language() === 'en'
  const { active, matches, ready } = runeWords(p)
  const known = p.knownWords || []
  const names = en ? gradeEN : grades
  const title = (w) => (en ? w.en : w.name)
  const stock = wordStock(p)
  const owned = (w) => 3 - w.missing.filter((k) => !stock.has(k)).length
  const ranked = [...matches].sort(
    (a, b) => a.missing.length - b.missing.length || owned(b) - owned(a) || b.tier - a.tier,
  )
  const current = matches.find((w) => w.id === focus) || active || ranked[0]
  const tierShown = current.tier < 2 ? tier : current.tier
  const plan = wordPlan(p, current.id, choices, shop, stock)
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
  if (p.runeTrial && ready.length > 1)
    html +=
      '<div class="options">' +
      ready.map((w) => button('word', w.id, title(w), fighting || w === active, w === active)).join('') +
      '</div>'
  if (fighting)
    html += '<small>' + (en ? 'Change words after combat.' : 'Wechsel nach Kampfende.') + '</small>'
  html += '<div class="rd-grid"><article class="rd-right">'
  if (p.runeTrial) {
    html +=
      '<h3>' +
      title(current) +
      ' · ' +
      names[tierShown] +
      '</h3>' +
      current.kinds
        .map(
          (k) =>
            '<div class="word-part">' +
            art(stoneId(k, tierShown)) +
            (current.missing.includes(k) ? t('Fehlt') + ' · ' : '✓ ') +
            t(runeKinds[k].name) +
            '</div>',
        )
        .join('') +
      '<p>' +
      wordDetail(current, tierShown, en) +
      '</p>'
  } else {
    html += review ? reviewView(p, plan, shop, button) : wordSummary(p, plan, shop, fighting, button)
  }
  if (canPractice && !review) html += button('dummy', current.id, 'An der Puppe testen', fighting)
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
  if (!p.runeTrial)
    html +=
      '<div class="wr-columns"><span>' + t('Vorhanden') + '</span><span>' + t('Ausgerüstet') + '</span></div>'
  for (const w of ranked)
    html += button(
      'book',
      w.id,
      '<span>' +
        (active === w ? '✦ ' : known.includes(w.id) ? '✓ ' : '') +
        title(w) +
        '</span>' +
        (p.runeTrial ? '' : '<span>' + owned(w) + '/3</span>') +
        '<span>' +
        (3 - w.missing.length) +
        '/3</span>',
      false,
      w === current,
    )
  return html + '</section></div></div>'
}
