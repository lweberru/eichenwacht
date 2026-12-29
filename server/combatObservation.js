// Feature order and action indices are shared with the offline arena. No policy here.
import { spells, dist } from '../client/world.js'
import { attackCost, techniqueRange, techniques, thresholds } from '../client/combat.js'
import { rank } from '../client/progression.js'
import { availableSupply } from '../client/martial.js'

export const magic = ['fire', 'ice', 'heal']
export function observe({ g, p, s, full }, foes, m) {
  const d = dist(p, m),
    ready = s.next <= g.now
  const mask = [true]
  const available = (key) => !(p.cooldowns?.[key] > g.now)
  const attack = (i) => {
    const t = techniques.magic[i]
    return (
      ready &&
      d <= techniqueRange('magic', t) &&
      p.mp >= attackCost(p, 'magic', t) &&
      (i === undefined || (available('maneuver' + i) && availableSupply(p, 'herb') > 0 && rank(p, 'magic') >= thresholds[i]))
    )
  }
  mask.push(attack())
  for (const key of magic) {
    const spell = spells[key]
    mask.push(
      ready &&
        available(key) && p.book.includes(key) && rank(p, 'magic') >= spell.level &&
        p.mp >= spell.mana &&
        (key === 'heal' ? p.hp < full.hp : d <= spell.range) &&
        Object.entries(spell.cost).every(([k, n]) => availableSupply(p, k) >= n),
    )
  }
  for (let i = 0; i < 3; i++) mask.push(attack(i))
  const x = [
    p.hp / full.hp,
    p.mp / full.mp,
    m.hp / m.max,
    Math.min(1, d / 20),
    Math.min(1, foes.length / 3),
    Number(m.slow > g.now),
    Math.min(1, Math.max(0, (s.next - g.now) / 1600)),
    ...mask.slice(1).map(Number),
  ]
  return { x, mask }
}
