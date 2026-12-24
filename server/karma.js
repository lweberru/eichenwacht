import { dist } from '../client/world.js'
import { samePlane } from './instances.js'
import { sight, species } from '../client/depths.js'

export const startingKarma = 10
export const invisible = (p, now) => p?.invisibleUntil > now || p?.cloakUntil > now

export function concealed(g, q) {
  return invisible(q, g.now) || (g.martial && q?.hidden > g.now)
}

export function detects(g, p, q) {
  if (!g.martial || !samePlane(p, q)) return false
  const magic = q.invisibleUntil > g.now
  const range = p.scoutUntil > g.now ? (magic ? 5 : q.cloakUntil > g.now ? 10 : 14) : magic ? 0 : 2
  return range > 0 && dist(p, q) <= range && sight(p, q)
}

export function reveal(g, p) {
  const opening = p.cloakUntil > g.now
  if (g.martial && invisible(p, g.now)) p.hideBlockedUntil = g.now + 8000
  delete p.cloakUntil
  delete p.invisibleUntil
  p.hidden = 0
  return opening
}

export const shownKarma = (p, now) =>
  p.disguiseUntil > now ? Math.max(startingKarma, p.karma) : p.karma
export function changeKarma(game, p, delta, reason) {
  if (!delta) return
  const old = p.karma ?? startingKarma
  p.karma = old + delta
  game.rankedAt = 0
  game.note(
    p,
    (delta > 0 ? '+' : '') + delta + ' Karma · ' + reason + ' · Stand ' + p.karma,
    delta < 0 ? 'bad' : 'gold',
  )
  if (old >= 0 && p.karma < 0) game.note(p, 'Geächtet! Stadtwachen verfolgen dich jetzt.', 'bad')
  if (old < 0 && p.karma >= 0)
    game.note(p, 'Dein Ruf ist wiederhergestellt. Die Wachen lassen dich passieren.')
}
export function monsterKarma(m) {
  const kind = species[m.type]
  if (!kind) return 0
  if (!kind.dmg) return kind.tame && !m.anger ? -6 : 0
  if (m.elite === 'boss') return 20
  if (m.elite === 'champion') return 10
  if (kind.dungeonBoss) return 15
  // Positive karma grows deliberately slower: weak wildlife gives 0, tough foes +1 to +5.
  const power = (m.max ?? kind.hp) + 4 * (m.strike ?? kind.dmg)
  return power < 85 ? 0 : power < 155 ? 1 : power < 240 ? 2 : power < 340 ? 3 : 5
}
export function returnedGear(game, p, pack) {
  if (!Object.values(pack.bag).some((n) => n > 0)) return
  const credits = (p.rescueCredit ??= {})
  for (const [id, until] of Object.entries(credits)) if (until <= game.now) delete credits[id]
  if (credits[pack.ownerId]) return
  credits[pack.ownerId] = game.now + 1800000
  changeKarma(game, p, 4, 'Gepäck zurückgegeben')
}
