export function karmaText(value) {
  return value > 0 ? '+' + value : String(value)
}
export function lawStatus(p, now) {
  const timers = [
    [p.invisibleUntil, 'Unsichtbar'],
    [p.disguiseUntil, 'Verkleidet'],
    [p.pardonUntil, 'Freies Geleit'],
  ]
  return timers
    .filter(([until]) => until > now)
    .map(([until, text]) => text + ' ' + Math.ceil((until - now) / 1000) + ' s')
    .join(' · ')
}
export function reputation(p) {
  return (
    '<details class="reputation"><summary class="' +
    (p.karma < 0 ? 'outlaw' : '') +
    '">Karma ' +
    karmaText(p.karma) +
    (p.karma < 0 ? ' · Geächtet' : '') +
    '</summary>' +
    '<p>Aufträge, Siege bei Weltereignissen und die persönliche Rückgabe von Teamgepäck verbessern deinen Ruf. Stärkere Monster geben mehr Karma. Tötest du eine Figur mit positivem Karma, verlierst du 100 Punkte.</p>' +
    '<p>Unter null sehen andere dich rot. Stadtwachen verfolgen dich, wenn sie dich entdecken. Weiche ihnen aus oder lerne bei Alrik Verkleidung und Unsichtbarkeit. Freies Geleit schützt nur vor Wachen.</p></details>'
  )
}
export function prison(send) {
  const box = document.querySelector('#prison'),
    time = box.querySelector('time'),
    bail = box.querySelector('#bail')
  let id
  box.oncancel = (e) => e.preventDefault()
  bail.onclick = () => send({ op: 'bail', id })
  return function update(state) {
    const jail = state?.me.jail
    if (!jail) {
      if (box.open) box.close()
      return
    }
    const gold = state.me.bag.gold || 0
    if (id !== jail.id) {
      id = jail.id
      box.querySelector('h2').textContent = 'Kerker von ' + jail.town
      bail.textContent = 'Freikaufen · ' + jail.fee + ' Gold'
    }
    const seconds = Math.max(0, Math.ceil((jail.until - state.now) / 1000))
    time.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
    bail.disabled = gold < jail.fee || seconds === 0
    box.querySelector('small').textContent =
      'Im Beutel · ' +
      gold +
      ' Gold' +
      (gold < jail.fee ? ' · Es fehlen ' + (jail.fee - gold) + ' Gold' : '')
    if (!box.open) box.showModal()
  }
}
