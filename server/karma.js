import { species } from '../client/depths.js'

export const startingKarma = 10
export const invisible = (p, now) => p?.invisibleUntil > now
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
  if (!kind?.dmg) return 0
  if (m.elite === 'boss') return 40
  if (m.elite === 'champion') return 20
  // Rate the actual spawn, not the damage of the finishing blow.
  const power = (m.max ?? kind.hp) + 4 * (m.strike ?? kind.dmg)
  return power < 70 ? 1 : power < 110 ? 2 : power < 155 ? 3 : power < 220 ? 5 : power < 320 ? 8 : 12
}
export function returnedGear(game, p, pack) {
  if (!Object.values(pack.bag).some((n) => n > 0)) return
  const credits = (p.rescueCredit ??= {})
  for (const [id, until] of Object.entries(credits)) if (until <= game.now) delete credits[id]
  if (credits[pack.ownerId]) return
  credits[pack.ownerId] = game.now + 1800000
  changeKarma(game, p, 8, 'Gepäck zurückgegeben')
}
