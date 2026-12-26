import { runeItems, stoneId, grades, gradeEN, words, wordDetail, wordMatches, runeKinds, fee } from './runeLore.js'

export function runeLab(root, en) {
  const stage = root.querySelector('.rune-stage')
  const box = root.querySelector('.rune-controls')
  const pulse = root.querySelector('#rune-pulse')
  const text = (de, english) => (en ? english : de)
  const label = (o) => (en ? o.en : o.name)
  const effect = (o) => (en ? o.effectEN : o.effect)
  const names = en ? gradeEN : grades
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
  const stones = ['ember', 'frost', 'storm']
  box.innerHTML =
    '<div class="pair">' +
    select(
      text('Waffe', 'Weapon'),
      'rune-weapon',
      en ? ['Sword', 'Bow', 'Staff'] : ['Schwert', 'Bogen', 'Zauberstab'],
    ) +
    select(text('Güte', 'Quality'), 'rune-grade', names.slice(0, 5), 4) +
    '</div>' +
    '<div class="inscription"><h3>' +
    text('Gravur', 'Engraving') +
    '</h3>' +
    stones
      .map(
        (id) =>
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
    (en ? 'en' : 'de') +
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
    const [, dust] = fee('grind', tier)
    box.querySelector('p').textContent =
      effect(stone) + ' · ' + text('Zerlegen', 'Salvage') + ' +' + -dust + text(' Staub', ' dust')
    const entry = words[+word.value]
    const combo = wordMatches(entry.kinds.map((k) => stoneId(k, tier)))[+word.value]
    box.querySelector('div:last-of-type').innerHTML =
      '<strong>' +
      entry.kinds.map((k) => label(runeKinds[k])).join(' · ') +
      '</strong><p>' +
      (combo.tier < 2
        ? text('Alle drei Runen müssen mindestens selten sein.', 'All three runes must be rare or better.')
        : wordDetail(entry,tier,en)) +
      '</p>'
    stage.querySelector('span').innerHTML =
      '<svg width="20" height="25" viewBox="-3 -2 18 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="' +
      stone.path +
      '"/></svg>' +
      label(stone) +
      ' · ' +
      names[tier]
    stage.style.setProperty('--ember', { ember: '#ad4c2047', frost: '#48bff044', storm: '#8663fe52' }[kind])
    pulse.disabled = tier < 2 || !viewer
    viewer?.show(+weapon.value, kind, tier)
  }
  for (const b of buttons)
    b.onclick = () => {
      kind = b.dataset.stone
      word.value = { ember: 5, frost: 2, storm: 3 }[kind]
      display()
    }
  box.onchange = display
  display()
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
