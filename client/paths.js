import { catalog, rank } from './skillCatalog.js'
import { schoolRank, arts } from './martial.js'
import { spells, recipes, names } from './world.js'

// Suggestions only. This profile never affects training, costs or equipment.
export const paths = {
  knight: ['Ritter', 'blade', 'parry', 'armoring'],
  berserker: ['Berserker', 'axe', 'anatomy', 'tactics'],
  ranger: ['Waldläufer', 'archery', 'track', 'tame'],
  shadow: ['Assassine', 'fencing', 'hide', 'stealth'],
  mage: ['Elementarmagier', 'magic', 'meditation', 'alchemy'],
  healer: ['Heiler', 'heal', 'magic', 'spirit'],
  animals: ['Tiermeister', 'tame', 'vet', 'archery'],
  smith: ['Meisterschmied', 'smith', 'ore', 'trade'],
  traveller: ['Abenteurer', 'blade', 'map', 'herb'],
}
const milestones = [5, 10, 25, 50, 75, 90, 100]
export function pathProgress(p) {
  if (!Object.hasOwn(paths, p.trainingPath)) return
  const [title, ...keys] = paths[p.trainingPath]
  const target = milestones.find(n => keys.some(k => rank(p,k) < n))
  const next = target && keys.find(k => rank(p,k) < target)
  const group = keys.includes('magic') ? 'magic' : keys.includes('archery') ? 'ranged' : keys.includes('smith') ? 'smith' : 'melee'
  const unlocks = []
  if (group === 'magic') {
    for (const [id, spell] of Object.entries(spells))
      if (!p.book?.includes(id) && spell.level != null)
        unlocks.push([spell.level, spell.name, 'Alrik'])
  } else if (group === 'smith') {
    for (const [id, recipe] of Object.entries(recipes))
      if (recipe.skill === 'smith' && recipe.level > rank(p,'smith'))
        unlocks.push([recipe.level, names[id], 'Handwerk'])
  } else {
    for (const [id, art] of Object.entries(arts))
      if (art.group === group && !p.arts?.includes(id))
        unlocks.push([art.rank, art.name, group === 'melee' ? 'Garrik' : 'Elara'])
  }
  const current = group === 'magic' || group === 'smith' ? rank(p,group) : schoolRank(p,{ group })
  const unlock = unlocks.sort((a,b) => a[0]-b[0])[0]
  return { title, keys, target, next, unlock, current }
}

export function pathPanel(p) {
  const way = pathProgress(p)
  const button = (id, label) => '<button data-path="' + id + '" aria-pressed="' +
    (id === p.trainingPath) + '">' + label + '</button>'
  let summary = ''
  if (way) {
    const { keys, target, next, unlock, current } = way
    summary = '<strong>' + way.title + '</strong><div class="path-levels">' +
      keys.map(k => '<span>' + catalog[k][0] + ' <b>' + rank(p,k) + '</b></span>').join('') + '</div>' +
      (next ? '<p><b>' + catalog[next][0] + ' · ' + rank(p,next) + '/' + target + '</b><br>' +
        catalog[next][2] + '</p>' : '<p>Alle Ziele erreicht</p>') +
      (unlock ? '<small>' + (current >= unlock[0] ? 'Rang erreicht' : 'Nächster Lernrang') +
        ' · ' + unlock[2] + ' · ' + unlock[1] + ' · ' + current + '/' + unlock[0] + '</small>' : '')
  }
  return '<div class="training-path">' + summary + '<details class="ui-fold"><summary>' +
    (way ? 'Weg ändern' : 'Persönlichen Weg wählen') + '</summary>' +
    '<p>Freiwillige Empfehlungen. Du kannst jederzeit wechseln und behältst alle Fertigkeiten.</p>' +
    '<div class="start-actions">' + Object.entries(paths).map(([id,[label]]) => button(id,label)).join('') +
    (way ? button('','Ohne Empfehlung') : '') + '</div></details></div>'
}
