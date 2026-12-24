import { art } from './itemArt.js'
import { burning } from './exploration.js'
import { actions } from './world.js'

// The keyboard and the named action menu open exactly the same pages.
export const pageKeys = {
  f1: 'armory',
  j: 'quests',
  0: 'shortcuts',
  9: 'team',
  f2: 'ranking',
  f3: 'guilds',
  b: 'magic',
  i: 'bag',
  k: 'skills',
  c: 'craft',
  m: 'map',
  o: 'settings',
  h: 'home',
}
export const actionIcons = {
  armory: 'M12 3a4 4 0 1 0 .1 0M3 21v-2q0-6 9-6t9 6v2Z',
  actions: 'M2 7 7 2 12 7 7 12Z M12 7 17 2 22 7 17 12Z M2 17 7 12 12 17 7 22Z M12 17 17 12 22 17 17 22Z',
  torch: 'M10 13Q3 10 11 2Q10 7 14 7L16 4Q20 11 14 13ZM9 13H15L13 22H11Z',
  ride: 'M6 22Q14 20 13 12L9 16 3 14 9 5 8 2 13 4Q22 5 21 22ZM11 8H12',
  tame: 'M6 16Q12 6 18 16C23 24 15 21 12 20C9 21 1 24 6 16ZM4 8a2 3 0 1 0 .1 0M9 2a2 3 0 1 0 .1 0M15 2a2 3 0 1 0 .1 0M20 8a2 3 0 1 0 .1 0',
  potion: 'M9 2H15M10 2V8A7 7 0 1 0 14 8V2M6 14H18M12 12V17',
  shortcuts: 'M2 3H22V21H2Z M2 12H22M8 3V21M16 3V21',
  use: 'M4 13 9 17V4Q11 1 12 4V11L20 12V18L17 22H10L2 15Z',
}
export function actionMenu(state, icon, titles) {
  const p = state.me
  const tile = (key, text, attr) =>
    '<button ' + attr + '>' + icon(key) + '<span>' + text + '</span></button>'
  const page = (name) => tile(name, titles[name], 'data-go="' + name + '"')
  const direct = (key, label) => tile(key, label, 'data-direct="' + key + '"')
  const act = (n, key) => tile(key, n === 1 ? 'Angreifen' : actions[n], 'data-act="' + n + '"')
  const group = (...tiles) => '<div class="action-grid">' + tiles.join('') + '</div>'
  return (
    group(
      page('team'),
      page('guilds'),
      page('ranking'),
      direct('chat', 'Weltchat'),
      ...(p.guild ? [direct('guilds', 'Gildenchat')] : []),
    ) +
    '<h3>Unterwegs</h3>' +
    group(
      direct('torch', burning(p, state.now) ? 'Fackel aus' : 'Fackel an'),
      direct('ride', p.mount ? 'Absteigen' : 'Aufsteigen'),
      act(8, 'potion'),
      act(4, 'axe'),
      act(5, 'pick'),
      act(6, 'fish'),
      act(7, 'tame'),
      act(0, 'use'),
      act(1, 'bad'),
      ...(state.artActions ? ['<button data-direct="will">' + art('will') + '<span>Willenskraft</span></button>'] : []),
    ) +
    '<h3>Figur & Welt</h3>' +
    group(
      ...[
        'armory',
        'bag',
        'magic',
        'skills',
        'craft',
        'home',
        'quests',
        'map',
        'shortcuts',
        'settings',
      ].map(page),
    )
  )
}
