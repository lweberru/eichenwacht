import { tuned } from './spellBalance.js'
import { addPhrases, t } from './i18n.js'
import { accuracy, castTime, damageBreaksSpell, recoverySeconds, critChance } from './combat.js'
import { availableSupply, usesLeft } from './martial.js'
import { spellText } from './vitalText.js'
import { art } from './itemArt.js'
import { spellKeys } from './shortcuts.js'
import { spellStatus } from './spellRack.js'
import { herbs, master } from './arcana.js'
import { rank, decimal, skillValue } from './progression.js'
import { dist, names, spells } from './world.js'

const castHints = [
  ['Durch Schaden unterbrechbar', 'Interrupted by damage', 'Interrompu par les dégâts', 'Se interrumpe al recibir daño'],
  ['Wirkt trotz Schaden', 'Continues through damage', 'Continue malgré les dégâts', 'Continúa al recibir daño'],
]
for (const [i, lang] of ['en', 'fr', 'es'].entries())
  addPhrases(Object.fromEntries(castHints.map((w) => [w[0], w[i + 1]])), lang)

export const atMaster = state => state.entities.some(o => o.id === master && dist(state.me, o) <= 2.6)
export const herbList = () =>
  '<h3>Kräuter sammeln</h3>' +
  Object.entries(herbs)
    .map(([id, [name, , region]]) => '<div class="flora">' + art(id) + name + '<span>' + region + '</span></div>')
    .join('')

export const mageStats = p =>
  'Magie ' + decimal(skillValue(p, 'magic')) + ' / 100 · Treffer ' + accuracy(p, 'magic') +
  ' % · Krit ' + Math.round(critChance(p, 'magic') * 100) + ' %'

export function lessonCost(p, spell) {
  return spell.scroll
    ? p.bag[spell.scroll] ? 'Schriftrolle im Gepäck' : 'Schriftrolle · ' + spell.source
    : spell.fee + ' Gold'
}

// Casting uses the rack's exact equipment-adjusted mana and reagent checks.
// Lessons have their own cost and do not require a wand or casting supplies.
export function spellEntry(state, id, touch = false) {
  const { me: p, now } = state
  const spell = tuned(p,id), known = p.book.includes(id)
  const { mana, reason } = spellStatus(p, id, now)
  const duration = state.artActions && castTime(p,id,spell.windup==null?undefined:{[id]:spell.windup})
  const price = lessonCost(p, spell)
  const supplies = p.leagueFighter ? 'Arena · ∞' : p.freeCombat ? 'Test · frei' : Object.entries(spell.cost)
    .map(([key, count]) => names[key] + ' ' + availableSupply(p,key) + '/' + count).join(' · ') + ' · ' + usesLeft(p,spell.cost) + ' ×'
  let lock = ''
  if (known) lock = p.weapon === 'magic' ? reason : 'Zauberstab anlegen'
  else if (rank(p, 'magic') < spell.level) lock = 'Magie ' + spell.level + ' benötigt'
  else if (!atMaster(state)) lock = 'Bei Alrik in Lichtfurt lernen'
  else if (spell.scroll ? !p.bag[spell.scroll] : spell.fee !== 0 && (!spell.fee || !(p.bag.gold >= spell.fee)))
    lock = 'Schriftrolle oder Unterrichtsgeld fehlt.'
  return {
    title: spell.name + ' · Rang ' + spell.level,
    description: spellText(p, id, spell, now),
    timing: mana + ' MP' + (spell.range ? ' · ' + spell.range + ' m' : '') +
      (duration ? ' · ' + duration + ' ms Zauberzeit · ' + t(damageBreaksSpell(id) ? 'Durch Schaden unterbrechbar' : 'Wirkt trotz Schaden') : state.artActions ? ' · Sofort' : '') +
      ' · ' + (spell.cooldown??recoverySeconds[id]) + ' s Pause' +
      (state.duel && spell.selfHeal!=null ? ' · Selbstheilung × '+spell.selfHeal+' %' : ''),
    supplies, source: known ? '' : 'Alriks Unterricht · ' + price,
    action: known ? 'Wirken · ' + spell.name + (touch ? '' : spellKeys(p, id)) : 'Lernen · ' + spell.name,
    hint: lock || (known ? mana + ' MP' : price),
    disabled: !!lock,
  }
}
