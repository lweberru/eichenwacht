import { t } from './i18n.js'
import { byBoss } from './mythic.js'
import { runeTints } from './runeMotifs.js'
import {
  runeItems,
  stoneId,
  grades,
  gradeEN,
  words,
  wordDetail,
  wordMatches,
  runeKinds,
  fee,
} from './runeLore.js'

export function runeLab(root, en) {
  const stage = root.querySelector('.rune-stage')
  const box = root.querySelector('.rune-controls')
  const pulse = root.querySelector('#rune-pulse')
  const lang = document.documentElement.lang
  const text = (de, english) => (en ? english : t(de,lang))
  const label = (o) => (en ? o.en : t(o.name,lang))
  const effect = (o) => (en ? o.effectEN : t(o.effect,lang))
  const names = en ? gradeEN : grades.map(g=>t(g,lang))
  const select = (title, id, list, index = 0) =>
    '<label>' +
    title +
    '<select id="' +
    id +
    '">' +
    list
      .map(
        (name, i) =>
          '<option value="' + i + '"' + (i === index ? ' selected' : '') + '>' + name + '</option>',
      )
      .join('') +
    '</select></label>'
  const stones = Object.values(runeKinds)
  box.innerHTML =
    '<div class="pair">' +
    select(
      text('Ausrüstung', 'Equipment'),
      'rune-weapon',
      en
        ? ['Sword', 'Bow', 'Staff', 'Chest', 'Bracers', 'Boots', 'Amulet']
        : ['Schwert', 'Bogen', 'Zauberstab', 'Brustschutz', 'Armschienen', 'Stiefel', 'Amulett'],
    ) +
    select(text('Güte', 'Quality'), 'rune-grade', names, 4) +
    '</div>' +
    '<div class="inscription"><h3>' +
    text('Gravur', 'Engraving') +
    '</h3>' +
    stones
      .map(
        ({ kind: id }) =>
          '<button type="button" class="btn btn-sm" data-stone="' +
          id +
          '">' +
          label(runeKinds[id]) +
          '</button>',
      )
      .join('') +
    '</div>' +
    '<p aria-live="polite"></p>' +
    select(text('Runenwort ansehen', 'Inspect rune word'), 'rune-word', words.map(label), 5) +
    '<div class="inscription" aria-live="polite"></div><a href="/handbuch?lang=' +
    lang +
    '#kampfprobe">' +
    text('Zur Werkstatt im Handbuch →', 'Workshop guide →') +
    '</a>'
  const weapon = box.querySelector('#rune-weapon'),
    grade = box.querySelector('#rune-grade'),
    word = box.querySelector('#rune-word')
  let kind = 'ember',
    viewer
  const buttons = box.querySelectorAll('[data-stone]')
  function display() {
    const tier = +grade.value
    const stone = runeItems[stoneId(kind, tier)]
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.stone === kind))
    const dust = fee('grind', tier)?.[1]
    box.querySelector('p').textContent =
      effect(stone) +
      (stone.boss
        ? ' · ' + (en ? byBoss.get(stone.boss).bossEN : byBoss.get(stone.boss).bossName)
        : ' · ' + text('Zerlegen', 'Salvage') + ' +' + -dust + text(' Staub', ' dust'))
    const entry = words[+word.value]
    const combo = wordMatches(entry.kinds.map((k) => stoneId(k, Math.min(4, tier))))[+word.value]
    box.querySelector('div:last-of-type').innerHTML =
      '<strong>' +
      entry.kinds.map((k) => label(runeKinds[k])).join(' · ') +
      '</strong><p>' +
      (combo.tier < 2
        ? text('Alle drei Runen müssen mindestens selten sein.', 'All three runes must be rare or better.')
        : text(wordDetail(entry, combo.tier), wordDetail(entry, combo.tier,true))) +
      '</p>'
    stage.querySelector('span').innerHTML =
      '<svg width="20" height="25" viewBox="-3 -2 18 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="' +
      stone.path +
      '"/></svg>' +
      label(stone) +
      ' · ' +
      names[tier]
    stage.style.setProperty(
      '--ember',
      stone.boss ? '#ff244a42' : '#' + runeTints[kind].toString(16).padStart(6, '0') + '42',
    )
    pulse.disabled = tier < 2 || !viewer
    viewer?.show(+weapon.value, kind, tier)
  }
  for (const b of buttons)
    b.onclick = () => {
      kind = b.dataset.stone
      selectWord()
      display()
    }
  function selectWord() {
    const index = words.findIndex((entry) => entry.kinds.includes(kind))
    if (index >= 0) word.value = index
  }
  function changeItem() {
    const slot = Math.max(0, +weapon.value - 2)
    for (const b of buttons) {
      const r = runeItems[stoneId(b.dataset.stone, +grade.value)]
      b.hidden = r?.slot !== slot
      if (!b.hidden) b.textContent = label(r)
    }
    if (runeItems[stoneId(kind, +grade.value)]?.slot !== slot) {
      kind = [...buttons].find((b) => !b.hidden).dataset.stone
      selectWord()
    }
    display()
  }
  box.onchange = (e) => (e.target === word ? display() : changeItem())
  changeItem()
  const fail = () => {
    pulse.hidden = true
    stage.querySelector('span').textContent = text('3D-Vorschau nicht verfügbar', '3D preview unavailable')
  }
  import('./runeViewer.js')
    .then(({ runeViewer }) => {
      viewer = runeViewer(stage.querySelector('canvas'), fail)
      pulse.onclick = viewer.trigger
      display()
    })
    .catch(fail)
}
