// Isolated combat trials. Only the starting loadouts and positions are fixtures.
// All movement, attacks, resource consumption and deaths go through Game.
import { inFront } from '../client/facing.js'
import { Game } from '../server/game.js'
import { maxima, weapons } from '../client/progression.js'
import { slots, gear, prepare } from '../client/equipment.js'
import { dist, safe, spells } from '../client/world.js'
import { sight } from '../client/depths.js'
import { attackCost, remaining, techniques, techniqueRange, thresholds } from '../client/combat.js'
import { potionPower } from '../client/vitals.js'

const tick = 50
const start = { x: 142, z: -306 }
export const limit = 300

// Separate streams keep hit rolls independent of positioning/decision frequency.
export function stream(seed) {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

export function encounter(g, elite, type, random) {
  // Spawn through Hunts on the same flat, extreme-difficulty clearing. Standardize
  // the actual start point so a randomly sampled spawn angle cannot bias a trial.
  g.db.spawns.push({ x: 137, z: -306, type })
  const m = g.hunts.spawn(elite, random)
  if (!m || m.level !== 4) throw Error('Ungültiger Startpunkt für ' + type)
  Object.assign(m, start, { a: -Math.PI / 2, base: { ...start } })
  return m
}

export function profile(rank, role = 'blade', tier = Math.floor(rank / 25)) {
  return { rank, role, tier }
}

export function player(g, spec, seat, point, seed, pots) {
  const { rank, role, tier } = spec
  const key = 'Bot' + seat
  const p = g.create(key, key)
  const weapon = role === 'healer' ? 'magic' : role
  for (const k of Object.keys(p.stats)) p.stats[k] = spec.stats ?? rank
  for (const k of [
    weapon,
    'armoring',
    'parry',
    'resist',
    'tactics',
    'anatomy',
    'smith',
    'fletcher',
    'inscription',
    'focus',
    'meditation',
    'evaluate',
    'spirit',
    'heal',
    'alchemy',
  ])
    if (rank) p.skills[k] = rank
  p.weapon = weapon
  if (tier !== null) {
    p.bag = { potion: pots, mana: pots ? 1 : 0, arrow: 20 }
    const loadout = spec.light
      ? [weapon, 'armor', 'shield']
      : [weapon, ...Object.keys(slots).filter((k) => !weapons[k])]
    for (const slot of loadout) {
      if (slot === 'wrestle') continue
      const id = slots[slot][tier]
      p.bag[id] = 1
      if (!prepare(p, gear[id])) throw Error('Ausrüstung zu hoch für Rang ' + rank + ': ' + id)
    }
    p.book = Object.keys(spells).filter((k) => spells[k].level <= rank)
    for (const k of p.book) for (const item in spells[k].cost) p.bag[item] = spec.reagents ?? 20
  }
  Object.assign(p, point, maxima(p))
  const s = g.login(key, () => {})
  if (dist(p, point) > 0 || safe(p) || p.weapon !== weapon) throw Error('Ungültige Testfigur')
  const random = stream(seed ^ Math.imul(seat + 1, 0x9e3779b9))
  return { s, p, role, random, next: 150 + tick * Math.floor(random() * 6), dodge: new Map() }
}

export function move(g, bot, enemy, avoidance, retreat, phase, center) {
  const { s, p, random, dodge } = bot
  const facing = Math.atan2(enemy.x - p.x, enemy.z - p.z)
  let wait = false
  for (const z of g.hazards.zones) {
    if (!dodge.has(z)) dodge.set(z, random() < avoidance ? g.now + 250 + random() * 500 : Infinity)
    if (g.now < dodge.get(z)) continue
    if (dist(p, z) > z.r + 0.4) {
      // Do not immediately run back into the warning before impact.
      if (dist(p, z) < z.r + 2.5) wait = true
      continue
    }
    const dx = p.x - z.x,
      dz = p.z - z.z
    return g.handle(s, { op: 'move', dx, dz: dx || dz ? dz : 1, run: true })
  }
  if (wait) return g.handle(s, { op: 'move', facing, dx: 0, dz: 0 })
  const style = weapons[p.weapon].group
  if (retreat && style === 'ranged' && dist(p, enemy) < 8) {
    // Shuttle across the clearing instead of retreating indefinitely.
    bot.direction ??= Math.sign(p.x - enemy.x)
    if (p.x <= 128) bot.direction = 1
    if (p.x >= 146) bot.direction = -1
    // Turn away to sprint while reloading, then face the opponent to shoot.
    const flee = s.next > g.now && p.sp > 25
    return g.handle(s, { op: 'move', facing: flee ? undefined : facing, dx: bot.direction, dz: 0, run: p.sp > 25 })
  }
  const stop = style === 'melee' ? 1.8 : bot.role === 'healer' ? 7 : 10
  // Alternate a short sidestep and a firing pause. Stay on the clearing,
  // keep pursuing distant targets and give hazard avoidance priority.
  if (phase !== undefined && style !== 'melee' && dist(p, enemy) <= stop + 4) {
    const direction = phase < 1200 ? 1 : phase >= 2400 && phase < 3600 ? -1 : 0
    const dz = Math.abs(p.z - center + direction) > 7 ? Math.sign(center - p.z) : direction
    return g.handle(s, { op: 'move', facing, dx: 0, dz })
  }
  const close = dist(p, enemy) > stop + 0.2
  g.handle(s, {
    op: 'move',
    facing,
    dx: close ? enemy.x - p.x : 0,
    dz: close ? enemy.z - p.z : 0,
    x: enemy.x,
    z: enemy.z,
    stop,
    run: close && p.sp > 25,
  })
}

export function action(g, bot, enemy, team, options) {
  const { p, role } = bot
  const now = g.now,
    distance = dist(p, enemy),
    max = maxima(p)
  const ready = (k) => !remaining(p, k, now)
  const cast = (k, target = p) => {
    const spell = spells[k]
    if (
      !p.book.includes(k) ||
      !ready(k) ||
      p.mp < spell.mana ||
      (spell.range && distance > spell.range) ||
      !Object.entries(spell.cost).every(([item, n]) => p.bag[item] >= n)
    )
      return
    return { op: 'cast', spell: k, id: target.id }
  }
  if (
    p.bag.potion &&
    ready('potion') &&
    (p.hp < max.hp * 0.35 || max.hp - p.hp >= potionPower(p, 'potion'))
  )
    return { op: 'act', key: 8 }
  if (p.weapon === 'magic') {
    if (role === 'healer') {
      const hurt = team.filter(
        (q) => !q.death && dist(q, p) <= 18 && sight(p, q) && q.hp < maxima(q).hp * 0.78,
      )
      const patient = hurt
        .filter((q) => dist(q, p) <= 10)
        .sort((a, b) => a.hp / maxima(a).hp - b.hp / maxima(b).hp)[0]
      const support =
        (hurt.length >= 2 && cast('chorus')) ||
        (patient && cast('heal', patient)) ||
        (patient && dist(patient, p) <= 7 && cast('spring')) ||
        (team.length > 1 && cast('aegis'))
      if (support) return support
    }
    if (p.bag.mana && p.mp < 26) return { op: 'drink', item: 'mana' }
    if (role === 'healer' && p.mp < 40) return
    if (role === 'magic') {
      const spell =
        (p.hp < max.hp * 0.65 && cast('heal')) ||
        (!bot.staffOnly &&
          ((p.hp < max.hp * 0.85 && cast('drain', enemy)) ||
            (options.field && cast('firewall', enemy)) ||
            ((enemy.elite || options.finisher) && cast('meteor', enemy)) ||
            cast('bolt', enemy) ||
            cast('fire', enemy)))
      if (spell) return spell
    }
  }
  const energy = p.weapon === 'magic' ? p.mp : p.sp
  if (options.specials !== false && !bot.basic) {
    for (const i of p.weapon === 'blade' ? [1, 0, 2] : [0, 1, 2]) {
      const t = techniques[p.weapon][i]
      if (
        (p.skills[p.weapon] || 0) >= thresholds[i] &&
        energy >= t.sp &&
        ready('maneuver' + i) &&
        distance <= techniqueRange(p.weapon, t) &&
        (weapons[p.weapon].group !== 'ranged' || p.bag.arrow) &&
        (p.weapon !== 'magic' || p.bag.herb)
      )
        return { op: 'act', key: 1, special: i, id: enemy.id }
    }
  }
  if (distance <= weapons[p.weapon].range && energy >= attackCost(p, p.weapon)) return { op: 'act', key: 1, id: enemy.id }
}

export function fight(options, seed, mirror = false) {
  // The unmodified server also calls Math.random directly, e.g. for an
  // idle monster's next destination. Scope that stream to this synchronous
  // offline trial. Never leave it installed between trials, even on failure.
  const previous = Math.random
  try {
    Math.random = stream(seed ^ 0x85ebca6b)
    return simulate(options, seed, mirror)
  } finally {
    Math.random = previous
  }
}

function simulate(options, seed, mirror) {
  const { party, elite, type, distance = 10, pots = 2, avoidance = 0.6, seconds = limit } = options
  const normal = options.region
  if (elite || normal ? party.length > 5 || party.length < 1 : party.length !== 2)
    throw Error('Unzulässige Teamgröße')
  const origin = !normal ? start : normal === 1 ? { x: -26.17, z: -36.33 } : { x: -88, z: 9 }
  const spawns = normal ? [{ id: 'training', ...origin, type, count: 1, seconds: 180 }] : []
  const g = new Game({ spawns }, { weather: 'sun' })
  g.events.data.enabled = false
  g.attackRoll = stream(seed)
  const mob = normal ? g.mobs[0] : elite && encounter(g, elite, type)
  if (normal && (mob?.type !== type || mob.level !== normal)) throw Error('Falsches Revier')
  const lineup = mirror && !mob ? [...party].reverse() : party
  const bots = lineup.map((spec, i) =>
    player(
      g,
      spec,
      i,
      {
        x: origin.x - (!mob && i ? 0 : distance),
        z: origin.z + [0, -2.5, 2.5, -5, 5][i] * (mob ? 1 : 0),
      },
      seed,
      pots,
    ),
  )
  for (const [i, bot] of bots.entries()) bot.staffOnly = lineup[i].staffOnly
  const team = bots.map((b) => b.p)
  if (options.basicOpponent) bots[mirror ? 0 : 1].basic = true
  if (mob) {
    for (const b of bots.slice(1)) {
      g.now += 1600
      g.handle(bots[0].s, { op: 'team', action: 'invite', id: b.p.id })
      g.handle(b.s, { op: 'team', action: 'accept', id: b.s.invite?.id })
      if (!b.p.team || b.p.team !== team[0].team) throw Error('Teambildung fehlgeschlagen')
    }
    for (const p of team)
      if (!g.hunts.canHit(p, mob) || !sight(p, mob)) throw Error('Gegner nicht angreifbar')
  } else if (!g.canPvP(...team) || !sight(...team)) throw Error('Duell nicht möglich')

  const started = g.now,
    actions = {}
  const tracked = (mob ? [...team, mob] : mirror ? [...team].reverse() : team).map((p) => ({
    p,
    x: p.x,
    z: p.z,
    path: 0,
  }))
  const result = (outcome) => ({
    outcome,
    seconds: (g.now - started) / 1000,
    alive: team.filter((p) => !p.death).length,
    hp: (mirror && !mob ? [...team].reverse() : team).map((p) => Math.ceil(p.hp)),
    ...(options.mobile && { paths: tracked.map((q) => q.path) }),
    enemyHP: mob ? Math.max(0, mob.hp) : undefined,
    enemyMax: mob?.max,
    enemy: mob?.title,
    actions,
  })
  for (let elapsed = 0; elapsed <= seconds * 1000; elapsed += tick) {
    if (elapsed) g.tick(tick / 1000, started + elapsed)
    if (options.mobile)
      for (const q of tracked) {
        q.path += dist(q, q.p)
        q.x = q.p.x
        q.z = q.p.z
      }
    for (const [i, bot] of bots.entries()) {
      const enemy = mob || team[1 - i]
      if (enemy.hp <= 0 || bot.p.death) continue
      if (elapsed % 150 === 0 || (options.retreat && g.now >= bot.s.next && elapsed >= bot.next))
        move(
          g,
          bot,
          enemy,
          avoidance,
          options.retreat,
          options.mobile ? (elapsed + 2400 * i) % 4800 : undefined,
          origin.z,
        )
      if (elapsed < bot.next || g.now < bot.s.next) continue
      if (options.retreat && !inFront(bot.p, enemy)) continue
      const msg = action(g, bot, enemy, team, options)
      if (!msg) continue
      g.handle(bot.s, msg)
      if (options.retreat && bot.s.next > g.now && bot.role === 'archery')
        move(g, bot, enemy, avoidance, true, undefined, origin.z)
      // Rejected inputs only receive the server's 110 ms input lock.
      if (bot.s.next > g.now + 110) {
        const key =
          msg.spell ||
          msg.item ||
          (msg.key === 8 ? 'potion' : msg.special === undefined ? 'basic' : 'special')
        actions[key] = (actions[key] || 0) + 1
      }
      bot.next = bot.s.next - started + tick * Math.floor(bot.random() * 4)
    }
    if (!mob) {
      if (team.every((p) => p.death)) return result('draw')
      if (team.some((p) => p.death)) return result(team[mirror ? 1 : 0].death ? 'loss' : 'win')
    } else {
      if (mob.hp <= 0) return result('win')
      const alive = team.filter((p) => !p.death).length
      if (!alive) return result('loss')
    }
  }
  return result('timeout')
}
