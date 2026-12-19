import { dist, safe } from '../client/world.js'
import { sight, depthAt } from '../client/depths.js'
import { activated, complete } from '../client/labyrinth.js'
import { allied } from './teams.js'

export function awaken(game, p, o) {
  const d = depthAt(p)
  if (!d) return
  const group = game.players.filter((q) => q === p || (allied(q, p) && depthAt(q) === d))
  if (group.every((q) => activated(q, d.x, o.index)))
    return game.note(p, 'Dieses Siegel leuchtet bereits.')
  for (const q of group) {
    q.seals ??= {}
    q.seals[d.x] = (q.seals[d.x] || 0) | (1 << o.index)
    const remaining = d.seals.filter((_, i) => !activated(q, d.x, i)).length
    game.note(
      q,
      o.title +
        ' erweckt. ' +
        (remaining
          ? 'Noch ' + remaining + ' offen.'
          : d.stair
            ? 'Der Abstieg ist offen!'
            : 'Alle Siegel leuchten. Suche den Kronenschatz.'),
    )
  }
  game.event(p, 'learn', o, undefined, { activity: 'offering' })
}
export function lock(game, p, o) {
  if (!o.down && !o.vault) return
  const d = depthAt(p)
  if (!d || !complete(p, d)) return 'Erwecke zuerst die Siegel dieser Ebene. M zeigt Hinweise.'
  if (o.vault && game.mobs.some((m) => m.hp > 0 && m.type === 'warden' && depthAt(m) === d))
    return 'Der Kronenwächter dieser Ebene lebt noch.'
}

// Fixed pressure plates and targeted boss attacks use the same timed preview.
// The server checks positions again at impact. A wall or a retreat can save you.
export class Hazards {
  constructor(game) {
    this.game = game
    this.zones = []
    this.recharge = new Map()
  }
  begin(d, point, r, delay, damage, boss = false) {
    const { x, z } = point
    this.zones.push({ x, z, r, ice: d.ice, boss, delay, until: this.game.now + delay, damage })
  }
  challenge(m, p) {
    const d = depthAt(m),
      now = this.game.now
    if (!d || m.type !== 'warden' || m.nextBlast > now) return
    const hard = d.grade >= 3
    this.begin(d, p, hard ? 3.6 : 2.9, hard ? 1450 : 1950, 14 + d.grade * 6, true)
    this.game.cry(m, 'special')
    m.nextBlast = now + (hard ? 4800 : 6500)
  }
  tick() {
    const { game } = this
    const now = game.now
    const players = game.players
    this.zones = this.zones.filter((z) => {
      const attacker = z.source ? game.mobs.find((m) => m.id === z.source && m.hp > 0) : null
      if (z.source && !attacker) return false
      if (z.until > now) return true
      if (z.tech === 'fire' || z.tech === 'ice') game.elements.plan(z.tech, z)?.(attacker)
      for (const p of players) {
        if (p.death || safe(p) || dist(z, p) > z.r || !sight(z, p)) continue
        if (attacker && !sight(attacker, p)) continue
        if (z.tech === 'roar') p.sp = Math.max(0, p.sp - 16)
        const source = attacker || {
          type: z.boss ? 'warden' : z.ice ? 'frostTrap' : 'fireTrap',
          x: z.x,
          z: z.z,
        }
        game.event(
          p,
          z.ice ? 'blizzard' : z.tech && z.tech !== 'fire' ? 'splash' : 'burst',
          p,
          game.damage(p, z.damage, true, 0.5),
        )
        if (z.ice) p.slow = now + 1700
        game.hurt(p, z.damage, source, true, 0.5)
      }
      return false
    })
    for (const p of players) {
      const d = depthAt(p)
      if (!d || p.death) continue
      for (const plate of d.traps) {
        const target = { x: d.x + plate[0], z: plate[1] }
        if (this.recharge.get(plate) > now || dist(p, target) > 1.65 || !sight(p, target)) continue
        this.recharge.set(plate, now + 7000)
        this.begin(d, target, 2.4, 1800 - d.grade * 100, 9 + d.grade * 5)
        game.note(p, d.ice ? 'Frostfalle! Verlasse den Kreis.' : 'Glutfalle! Verlasse den Kreis.', 'bad')
      }
    }
  }
}
