import { accuracy, techniques, remaining, thresholds, techniqueInfo, keys } from './combat.js'
import { rank } from './progression.js'
import { skills } from './world.js'
const signs = {
  heavy: 'M4 20 17 7M10 5 19 3 21 12M4 11 8 7M13 20 17 16',
  guard: 'M12 2 21 6V12Q20 18 12 22Q4 18 3 12V6Z M12 7V17M8 11H16',
  sweep: 'M4 7C22 -6 28 20 11 20S2 6 13 9 15 16 11 14 M17 4 22 4 21 10',
  reach: 'M4 20 21 3M13 3H21V11M3 11 11 3M13 21 21 13',
  snare: 'M2 5Q12 11 22 5M3 12Q12 18 21 12M5 19Q12 23 19 19M5 7 9 20M19 7 15 20',
  execute: 'M4 10Q4 3 12 3T20 10L17 16V20H7V16ZM7 10 10 12M17 10 14 12M12 20V17',
}
export function attackDetails(p) {
  return (
    '<details><summary>Angriffe · ' +
    skills[p.weapon] +
    '</summary>' +
    techniques[p.weapon]
      .map((t, i) => '<p><kbd>' + keys[i] + '</kbd> ' + techniqueInfo(p.weapon, i) + '</p>')
      .join('') +
    '<p>Trefferchance · ' +
    accuracy(p) +
    ' %. Geschick und Waffentalent erhöhen die Chance. Ohne Gegner schlägst oder schießt du in Blickrichtung. Das kostet Ausdauer und gegebenenfalls Pfeile.</p>' +
    '<p>Ein Wirbel oder Erdbeben trifft bis zu drei weitere Monster, eine Salve bis zu zwei. Die drei Plätze behalten ihre Abklingzeit beim Waffenwechsel. Leertaste für den Standardangriff.</p></details>'
  )
}
export function strikepad(root, state, icon) {
  const p = state.me,
    mode = p.weapon,
    level = rank(p, mode)
  root.hidden = !!p.room
  if (root.hidden) return
  if (root.dataset.mode !== mode) {
    root.dataset.mode = mode
    root.innerHTML =
      '<button data-act="1" aria-label="Standardangriff" title="Standardangriff · Leertaste">' +
      icon(mode === 'archery' ? 'bow' : 'bad') +
      '</button>' +
      techniques[mode]
        .map(
          (t, i) =>
            '<button data-op="strike" data-item="' +
            i +
            '" title="' +
            techniqueInfo(mode, i) +
            '" aria-label="' +
            t.name +
            '"><svg viewBox="0 0 24 24"><path d="' +
            signs[t.effect] +
            '"/></svg><kbd>' +
            keys[i] +
            '</kbd><span>' +
            t.name +
            '</span></button>',
        )
        .join('')
  }
  for (let i = 0; i < 3; i++) {
    const b = root.children[i + 1],
      delay = remaining(p, 'maneuver' + i, state.now)
    b.disabled = level < thresholds[i] || delay > 0 || p.sp < techniques[mode][i].sp
    b.dataset.timer = level < thresholds[i] ? 'R ' + thresholds[i] : delay ? Math.ceil(delay) + 's' : ''
  }
  root.children[0].classList.toggle('busy', state.cool > 80)
}
