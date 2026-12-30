import { battleOptions } from './battleObservation.js'
import { dist } from '../client/world.js'
import { weapons, maxima } from '../client/progression.js'
import { clearShot } from '../client/cover.js'
import { brook, inBrook } from '../client/arenaRooms.js'
import { courtWaypoint } from './courtPath.js'
import { approach, halt } from './navigation.js'
import { evade, combatStep, skirt } from './agentEvasion.js'
import { canMeditate } from './fieldObservation.js'
import { possibleArt } from './martial.js'
import { duelStep } from './duelFootwork.js'
import { duelAction } from './duelTactics.js'

// No world goals, profile writes or chat. Every command uses the fighter copy.
export function duelTurn(g, r) {
  const { s } = r,
    { p } = s,
    { now } = g
  if (s.art || s.pendingCast) return
  if (g.martial && (p.stunnedUntil > now || p.rootUntil > now + 800) && !(p.cooldowns?.will > now))
    return g.handle(s, { op: 'will' })
  if (p.stunnedUntil > now) return
  if (g.leagueRoom && inBrook(p)) {
    const dx = Math.sign(p.x - g.leagueRoom.x) || 1
    return g.handle(s, { op: 'move', dx, dz: 0, x: g.leagueRoom.x + dx * (brook.half + 0.6), z: p.z, stop: 0.05 })
  }
  const escaping = evade(g, r)
  // While leaving a field, keep interrupting in reach or charge out of it.
  if (escaping && (weapons[p.weapon].group !== 'melee' || s.next > now)) return
  const players = g.players.filter((q) => q.hp > 0)
  const foes = players.filter((q) => g.canPvP(p, q) && dist(p, q) < g.viewRange(p))
  // Retain a reachable opponent unless a visibly wounded target is much closer to defeat.
  let enemy,
    best = Infinity
  for (const q of foes) {
    const visible = clearShot(g, p, q)
    const cost = dist(p, q) + (visible ? (8 * q.hp) / maxima(q).hp : 16) - (q.id === r.target ? 4 : 0)
    if (cost < best) {
      best = cost
      enemy = q
    }
  }
  if (!enemy) {
    if (escaping) return
    halt(g, r)
    if (r.target) r.lostUntil = now + 2000
    if (
      r.target &&
      g.martial &&
      s.next <= now &&
      weapons[p.weapon].group === 'ranged' &&
      !(p.scoutUntil > now) &&
      possibleArt(g, s, 'F15', p)
    )
      return g.handle(s, { op: 'art', art: 'F15' })
    if (r.target && p.weapon === 'magic' && s.next <= now && p.hp < maxima(p).hp * 0.86) {
      const { commands } = battleOptions(g, s, p, [])
      const heal = commands.find((c) => c?.spell === 'lifeflow') || commands.find((c) => c?.spell === 'heal')
      if (heal) return g.handle(s, heal)
    }
    if (r.target && canMeditate(g, s) && p.mp < 50) g.handle(s, { op: 'skill', skill: 'meditation' })
    return
  }
  r.target = enemy.id
  const d = dist(p, enemy),
    weapon = weapons[p.weapon]
  if (d) p.a = Math.atan2(enemy.x - p.x, enemy.z - p.z)
  const open = clearShot(g, p, enemy)
  const stop = open ? weapon.range * 0.87 : 0.85
  const party = players.filter((q) => q === p || (p.team && q.team === p.team))
  if (s.next <= now) {
    if (!escaping && open && (d <= stop || (weapon.group === 'ranged' && d <= 30))) halt(g, r)
    const choice = duelAction(g, r, enemy, foes, party)
    if (escaping && choice?.art === 'N03' && dist(enemy, r.avoid) > d) return
    if (choice) {
      g.handle(s, choice)
      if (s.art || s.pendingCast || p.stunnedUntil > now) return
    }
  }
  if (escaping) return
  if (duelStep(g, r, enemy, foes, party)) return
  if (skirt(g, r, enemy, stop)) return
  if (
    s.next > now &&
    open &&
    weapon.group !== 'melee' &&
    d < 7 &&
    !r.hazards?.length &&
    !(r.stepAt > now) &&
    combatStep(g, r, enemy)
  )
    return
  if (g.leagueRoom) {
    if (d > stop + 0.01 || !open) {
      const q = courtWaypoint(g.leagueRoom, p, enemy)
      return g.handle(s, {
        op: 'move',
        dx: q.x - p.x,
        dz: q.z - p.z,
        x: q.x,
        z: q.z,
        stop: q === enemy ? Math.max(0, stop - 0.08) : 0.025,
        run: p.sp > 35,
      })
    }
    halt(g, r)
  } else approach(g, r, enemy, stop)
}
