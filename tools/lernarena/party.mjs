// Developer-only. Runs real Game instances with synthetic characters and no persistence.
import { decide } from '../../server/decisions.js'
import { disposition } from '../../server/personality.js'
import { followRoute } from '../../server/navigation.js'
import { biases, traits } from '../../client/agents.js'
import { bosses } from '../../client/finds.js'
import { Game } from '../../server/game.js'
import { strength } from '../../server/frontier.js'
import { random, spells, dist } from '../../client/world.js'
import { maxima, weapons } from '../../client/progression.js'
import { arts } from '../../client/martial.js'
import { gear, prepare, usable } from '../../client/gear.js'
import { drinks, books, inputs, outputs, modes, observeBattle } from '../../server/battleObservation.js'
import { network } from './net.mjs'
import { withField } from '../../server/fieldObservation.js'
import { withMeditation, meditate } from './mana.mjs'
import { triage } from './triage.mjs'
import { seeded } from './arena.mjs'

export const battleNet = network(inputs, 24, outputs, 'lernarena-2')
export function setup(
  seed,
  roster = ['blade', 'archery', 'magic', 'magic'],
  level = 100,
  stock = 40,
  champion = null,
  profiles = null,
  worldBoss = false,
) {
  const base = { x: 60, z: 66 }
  const rosterMobs = champion
    ? [
        {
          ...base,
          base,
          id: 'chief',
          type: champion,
          elite: worldBoss ? 'boss' : 'champion',
          ...(worldBoss ? { title: bosses[champion] } : {}),
          hp: 1,
          max: 1,
          until: Number.MAX_SAFE_INTEGER,
        },
      ]
    : []
  const g = new Game(
    { spawns: [], hunts: { roster: rosterMobs } },
    { martial: true, runecraft: true, weather: 'sun' },
  )
  g.now = 1800000720000
  g.events.data.enabled = false
  for (const [i, key] of ['attackRoll', 'damageRoll', 'critRoll', 'statusRoll'].entries())
    g[key] = random(seed ^ Math.imul(i + 1, 0x73eddef))
  const sessions = roster.map((mode, i) => {
    const id = 'seat' + i
    g.create(id, ['Bruno', 'Freya', 'Leona', 'Mira','Arne','Greta','Kuno','Tala'][i])
    const s = g.login(id, () => {}),
      { p } = s
    const profile = profiles?.[i]
    const levelHere = profile?.rank ?? level
    const primary = mode === 'magic' ? 'int' : weapons[mode].group === 'melee' ? 'str' : 'dex'
    if (profile) {
      for (const stat of ['str', 'dex', 'int', 'agi'])
        p.stats[stat] = 25 + Math.round(levelHere * (stat === primary ? 0.68 : 0.27))
      p.skills.armoring = levelHere
      p.skills.anatomy = Math.floor(levelHere * 0.7)
    }
    p.skills[mode] = levelHere
    p.skills.tactics = Math.floor(levelHere / 2)
    p.skills.evaluate = Math.floor(levelHere / 2)
    const known = (k, n) =>
      n <= levelHere && (!profile || n < 10 || profile.complete || profile.roll() > 0.25)
    p.book = books.magic.filter((k) => known(k, spells[k].level))
    p.arts = Object.keys(arts).filter((k) => known(k, arts[k].rank))
    p.artSupplies = {}
    p.bag = { arrow: stock, herb: stock }
    for (const rule of [...Object.values(spells), ...Object.values(arts)])
      for (const k of Object.keys(rule.cost)) p.bag[k] = stock
    if (profile) {
      for (const k of Object.keys(p.bag)) p.bag[k] = Math.floor((stock + 1) * profile.roll())
      for (const k of drinks) p.bag[k] = profile.roll() < 0.6 ? 1 : 0
    }
    const select = (slot) =>
      Object.values(gear)
        .filter((v) => v.slot === slot && !v.stone && v.tier <= (profile?.tier ?? 0) && usable(p, v))
        .sort((a, b) => b.tier - a.tier)[0]
    if (profile)
      for (const key of i === 0 ? ['armor', 'shield'] : ['armor']) {
        const piece = select(key)
        if (piece) {
          p.bag[piece.id] = 1
          prepare(p, piece)
        }
      }
    const item = select(mode)
    if (item) {
      p.bag[item.id] = 1
      if (!prepare(p, item, true)) throw Error('Ausrüstung ' + mode)
    } else p.weapon = mode
    const full = maxima(p)
    Object.assign(p, {
      x: 60 + [0, 2, -2, 0][i%4] + (i>=4 ? 6 : 0),
      z: 60 - [0, 6, 6, 7][i%4],
      a: 0,
      hp: Math.floor(full.hp * (profile?.health ?? (i === 0 ? 0.68 : 1))),
      mp: Math.floor(full.mp * (profile?.mana ?? 1)),
      sp: full.sp - 10,
    })
    if (roster.length > 1) {
      p.team = i < 4 ? 'party' : 'second'
      s.teamRole = { team: p.team, key: ['tank', 'damage', 'damage', 'heal'][i%4] }
    }
    return s
  })
  if (roster.length > 1) g.teams.groups.party = sessions.slice(0,4).map((s) => s.p.id)
  if (roster.length > 4) g.teams.groups.second = sessions.slice(4).map((s) => s.p.id)
  const add = (x, z, type = 'bear') => {
    const base = { x, z },
      stats = strength({ ...base, type })
    const m = {
      ...base,
      base,
      id: type + g.mobs.length,
      type,
      rangeId: 'pack',
      ...stats,
      hp: stats.max,
      target: sessions[0].p.id,
    }
    g.mobs.push(m)
    return m
  }
  g.mobs = rosterMobs.slice()
  for (const m of g.mobs) m.target = sessions[0].p.id
  return { g, sessions, add }
}

// These are scenario constraints, never applied to the recorded human mask.
// Travelling out of the arena ends a drill, and there is no darkness or town here.
function tactical(row, group) {
  const { x } = row
  const mask = row.mask.slice()
  if (group === 'magic') {
    if (!x[86]) mask[5 + books.magic.indexOf('light')] = false
    for (const k of ['recall', 'portal', 'disguise']) mask[5 + books.magic.indexOf(k)] = false
    if (x[0] >= 0.96) mask[6] = mask[12] = false
    if (x[11] >= 0.96) mask[30] = mask[31] = false
    if (x[13]) mask[31] = false
  }
  if (!x[15]) mask[33] = false
  if (x[0] > 0.7) mask[35] = false
  if (x[1] > 0.55) mask[36] = false
  if (x[2] > 0.5) mask[37] = false
  return { ...row, mask }
}

// Distance to the tank is not part of v2. Keep formation outside the net.
export function formationMove(p, tank, facing, move) {
  if (!tank || tank.death || tank.hp <= 0 || dist(p, tank) <= 7) return move
  const angle = Math.atan2(tank.x - p.x, tank.z - p.z) - facing
  return [4, 2, 1, 3][(Math.round(angle / (Math.PI / 2)) + 4) % 4]
}

// Synthetic teacher for imitation. Explore affordable moves on training seeds only.
function teacher({ x, mask }, group, role, rng, explore, rescue) {
  const melee = group === 'melee',
    healer = role === 'heal',
    d = x[4] * 34
  const move = melee ? (d > 1.8 ? 4 : 0) : d > (healer ? 8 : 10) ? 4 : d < 5 ? 1 : 0
  const cast = (...ids) =>
    ids.map((id) => (typeof id === 'string' ? 5 + books[group].indexOf(id) : id)).find((i) => mask[i])
  let action = cast(33)
  if (rescue) {
    if (x[0] < 0.62) action ??= cast(35, 41)
    if (group === 'magic' && x[11] < (healer ? 0.78 : 0.49)) action ??= cast(30, 'chorus', 31, 32, 'spring')
    if (healer && x[11] < 0.89) action ??= cast(31, 32)
    if (healer && x[1] > 0.5) action ??= cast('aegis')
    if (x[84]) action ??= cast(39)
    if (role === 'tank' && x[0] < 0.8) action ??= cast('N20', 'N02', 39, 'N21')
  }
  if (x[0] < 0.35) action ??= cast(35)
  if (group === 'magic' && x[1] < 0.28) action ??= cast(36)
  if (group !== 'magic' && x[2] < 0.25) action ??= cast(37)
  if (group === 'magic' && x[86]) action ??= cast('light')
  if (!rescue && healer && x[11] < 0.84) action ??= cast('chorus', 30, 31, 32, 'aegis')
  if (group === 'magic' && x[0] < 0.53) action ??= cast('heal', 'ward', 'lifeflow', 'drain')
  if (role === 'tank' && x[0] < 0.72) action ??= cast('N02', 'N20', 'N21')
  if (
    mask[meditate] &&
    x[1] < 0.28 &&
    x[0] > 0.42 &&
    (!x[84] || d > 7) &&
    (!healer || x[11] > 0.66 || x[1] < 0.1)
  )
    action ??= cast(meditate)
  if (!action && explore && rng() < 0.24) {
    const choices = mask.flatMap((ok, i) => (ok && i > 0 ? [i] : []))
    action = choices[Math.floor(rng() * choices.length)]
  }
  if (melee) action ??= cast('N03', 'N16', 'N22', 'N10', 'N01', 'N06', 2, 3, 4, 1)
  else if (group === 'ranged') action ??= cast('F24', 'F08', 'F16', 'F07', 'F06', 'F01', 2, 3, 4, 1)
  else {
    if (healer && rescue) {
      if (x[1] > 0.48) action ??= cast('chain', 'blizzard', 'bolt', 'ice', 'fire')
      action ??= cast(1)
      return { move, action: action || 0 }
    }
    if (healer) action ??= cast(32, 'aegis')
    if (!healer || x[1] > 0.45) action ??= cast('chain', 'blizzard', 'bolt', 'ice', 'fire', 2, 3, 4, 1)
  }
  return { move, action: action || 0 }
}

const families = [
  ['wolf', 'bear', 'boar'],
  ['orc', 'orcChief', 'orc'],
  ['skeleton', 'wraith', 'spider'],
  ['drowBlade', 'drowScout', 'drowMage'],
  ['golem', 'drake', 'cultist'],
  ['troll', 'harpy', 'treant'],
]
export function scenario(seed, team) {
  const roll = random(Math.imul(seed ^ 0xbab81, 0x9e3779b1))
  const roster = team
    ? [
        modes[seed % 5],
        modes[5 + (seed % 2)],
        roll() < 0.6 ? 'magic' : modes[5 + Math.floor(roll() * 2)],
        'magic',
      ]
    : [modes[seed % 8]]
  const family = families[Math.floor(roll() * families.length)]
  const level = [10, 30, 50, 75, 90, 100][Math.floor(seed / 8) % 6]
  const profiles = roster.map((mode, i) => ({
    rank: Math.max(5, Math.min(100, level + Math.floor(roll() * 29) - 14)),
    complete: roll() < 0.45,
    tier: Math.floor(roll() * 5),
    roll,
    health: (i === 0 ? 0.55 : 0.75) + roll() * (i === 0 ? 0.45 : 0.25),
    mana: 0.45 + 0.55 * roll(),
  }))
  return {
    roster,
    profiles,
    level,
    family,
    night: roll() < 0.25,
    stock: roll() < 0.3 ? 2 : 18,
    champion: team && Math.floor(seed / 48) % 2 === 1,
  }
}

// Secondary maps are real open patches. A small synthetic house uses the
// normal collision and cover code. Starts and obstacles are common to all arms.
function battlefield(g, sessions, mobs, site) {
  if (!site) return
  const [x, z] = site === 1 ? [-67, 162] : [87, -77]
  for (const p of new Set([...sessions.map((s) => s.p), ...mobs, ...mobs.map((m) => m.base)])) {
    p.x += x - 60
    p.z += z - 60
  }
  g.db.homes.push({ x: x + (site === 1 ? 0.4 : -0.4), z: z + 2.15, r: 0.9 })
}

export function lateral(row, group, move) {
  const x = row.x
  const side = x[95] ? 2 : x[96] ? 3 : x[93] ? 2 : x[94] ? 3 : 0
  if (!x[92]) return side || move
  // Only strafe during recovery at mid range. Keep a firing lane.
  if (group !== 'melee' && x[84] && x[7] > 0 && x[4] * 34 >= 5 && x[4] * 34 <= 10 && (x[95] || x[96]))
    return side
  return move
}

// Run the game's actual decision function on the same synthetic loadouts.
// No account, external planner, persistent goal, social chat or respawn.
function baseline(g, sessions) {
  const members = sessions.map((s) => {
    const profile = s.p.weapon === 'magic' ? 'mage' : 'hunter'
    const a = {
      profile,
      ethic: 'good',
      weights: biases(profile),
      traits: Object.fromEntries(Object.keys(traits).map((k) => [k, 3])),
    }
    return {
      s,
      profile: a,
      style: disposition(a),
      intent: s.p.weapon,
      blocked: new Map(),
      equipAt: Infinity,
      inviteAt: Infinity,
      restAt: Infinity,
      supplyAt: Infinity,
      innAt: Infinity,
      next: 0,
      turn: 0,
      revision: 0,
    }
  })
  return () => {
    for (const r of members) {
      if (r.s.p.death || r.s.p.hp <= 0) continue
      if (g.now < r.next) {
        followRoute(g, r)
        continue
      }
      r.next = g.now + 300
      decide(g.agents, r, r.profile)
    }
  }
}

export function encounter(seed, team, policy, collect, options = {}) {
  const rng = random(Math.imul(seed, 0x9e3779b1)),
    choose = random(Math.imul(seed ^ 12241, 0x85ebca6b))
  return seeded(rng, () => {
    const { roster, profiles, level, family: originalFamily, night, stock, champion: randomChampion } = scenario(seed, team)
    const champion = options.champion ?? randomChampion
    const family = originalFamily.slice()
    if (options.family) family.splice(0, family.length, ...options.family)
    if (options.secondTeam && options.boss) {
      roster.push(...roster)
      profiles.push(...profiles.map(p => ({...p})))
    }
    if (options.boss) {
      if (!team || !Object.hasOwn(bosses, options.boss)) throw Error('Weltboss')
      for (const p of profiles)
        Object.assign(p, { rank: options.rank ?? 100, tier: 4, health: 1, mana: 1, complete: true })
    }
    options.lineup?.(roster, profiles)
    const { g, sessions, add } = setup(
      seed,
      roster,
      level,
      options.boss ? 150 : stock,
      options.boss ?? (champion ? family[0] : null),
      profiles,
      !!options.boss,
    )
    if (night) g.now += 720000
    const count = options.boss
      ? 0
      : champion
        ? 2
        : team
          ? 4 + Math.floor(rng() * 3)
          : 1 + Math.floor(rng() * 2)
    for (let i = 0; i < count; i++)
      add(
        60 + ((i % 3) - 1) * 1.8,
        64 + rng() * 5 + (i > 2 ? 2 : 0),
        family[Math.floor(rng() * family.length)],
      )
    const mobs = g.mobs.slice()
    battlefield(g, sessions, mobs, options.site)
    options.prepare?.(g, sessions)
    const report = {
      mage: roster[0] === 'magic',
      champion,
      level,
      family: family[0],
      won: false,
      deaths: 0,
      casts: 0,
      care: 0,
      rejected: 0,
      ticks: 0,
      used: new Set(),
    }
    const rescue = team && options.rescue
    const tanks = rescue && new Map(sessions.filter(s=>s.teamRole?.key === 'tank').map(s=>[s.p.team,s.p]))
    const mana = options.mana
    if (options.ranks) {
      for (const [i, { p }] of sessions.entries())
        if (p.weapon === 'magic') {
          p.skills.meditation = Math.floor(profiles[i].rank * (0.25 + 0.75 * random(seed + i + 719)()))
          if (options.lowMana) p.mp = Math.floor(p.mp * 0.22)
        }
    }
    const monitor = options.measure && team ? triage(g, sessions) : null
    if (monitor) {
      report.triage = monitor.counts
      monitor.tick()
    }
    const original = options.baseline ? baseline(g, sessions) : null
    const initial = sessions.map(({ p }) => ({ mp: p.mp, bag: { ...p.bag } }))
    const pending = new Map()
    for (const s of sessions)
      s.demonstrate = (_s, key) => {
        const sample = pending.get(s)
        if ((!sample && !original) || key === null) return
        return () => {
          report.casts++
          report.used.add(s.p.weapon + ':' + key)
          if (
            (sample?.action >= 30 && sample.action <= 32) ||
            ['chorus', 'aegis', 'N08', 'N15'].includes(key)
          )
            report.care++
          collect?.(sample)
        }
      }
    const alive = (s) => s.p.hp > 0 && !s.p.death
    for (let tick = 0; tick < (options.boss ? 3600 : 600); tick++) {
      const foes = mobs.filter((m) => m.hp > 0)
      if (!foes.length || !sessions.some(alive)) break
      report.ticks++
      if (original) {
        if (options.shadow && tick % 6 === 0) {
          for (const s of sessions) {
            if (!alive(s) || s.art) continue
            const foe = foes.reduce((a, b) => (dist(s.p, a) < dist(s.p, b) ? a : b))
            const { x, mask } = withField(observeBattle(g, s, foes, foe), g, s, foe)
            options.shadow({ x, mask })
          }
        }
        original()
      } else if (tick % 6 === 0)
        for (const s of sessions) {
          if (!alive(s) || s.art) continue
          const { p } = s,
            group = weapons[p.weapon].group
          const foe = foes.reduce((a, b) => (dist(p, a) < dist(p, b) ? a : b))
          const facing = Math.atan2(foe.x - p.x, foe.z - p.z)
          g.handle(s, { op: 'move', dx: 0, dz: 0, facing })
          const raw = (options.observe ?? observeBattle)(g, s, foes, foe)
          const row = options.field ? withField(raw, g, s, foe) : mana ? withMeditation(raw, g, s) : raw
          options.encode?.(row)
          if (group === 'magic' && !(s.next > g.now) && row.x[1] < 0.15)
            report.lowManaChecks = (report.lowManaChecks || 0) + 1
          monitor?.decision(s, row)
          const allowed = tactical(row, group)
          const decision = policy
            ? policy(allowed)
            : teacher(allowed, group, s.teamRole?.key, choose, !!collect, rescue)
          if (!policy) options.refine?.(decision, allowed, p, choose)
          const { action } = decision,
            cmd = row.commands[action]
          if (options.field && !policy) decision.move = lateral(allowed, group, decision.move)
          const direction =
            rescue && s.teamRole?.key === 'heal'
              ? formationMove(p, tanks.get(p.team), facing, decision.move)
              : decision.move
          const move = cmd?.art && (arts[cmd.art].stationary || arts[cmd.art].travel) ? 0 : direction
          if (move === 2 || move === 3) report.sideSteps = (report.sideSteps || 0) + 1
          if (options.site && !row.mask[1] && group !== 'melee' && !raw.x[7]) {
            report.noBasic = (report.noBasic || 0) + 1
          }
          const angle = facing + [0, Math.PI, Math.PI / 2, -Math.PI / 2, 0][move]
          if (move) g.handle(s, { op: 'move', dx: Math.sin(angle), dz: Math.cos(angle), facing })
          const sample = { x: row.x, mask: row.mask, move, action }
          if (!action) {
            if (move || allowed.mask.slice(1).some(Boolean)) collect?.(sample)
            continue
          }
          if (!allowed.mask[action]) throw Error('Gesperrte Aktion')
          pending.set(s, sample)
          const before = report.casts
          const mp = p.mp
          g.handle(s, cmd)
          if (action === meditate && p.mp > mp) {
            report.meditations = (report.meditations || 0) + 1
            report.recovered = (report.recovered || 0) + p.mp - mp
          }
          if (report.casts === before && !s.art) report.rejected++
          pending.delete(s)
        }
      g.tick(0.05, g.now + 50)
      monitor?.tick()
    }
    report.deaths = sessions.filter((s) => !alive(s)).length
    report.won = mobs.every((m) => m.hp <= 0) && sessions.some(alive)
    if (options.boss) report.remaining = Math.max(0, mobs[0].hp / mobs[0].max)
    report.school = weapons[roster[0]].group
    report.health =
      sessions.reduce((sum, { p }) => sum + Math.max(0, p.hp) / maxima(p).hp, 0) / sessions.length
    report.consumed = sessions.reduce(
      (sum, { p }, i) =>
        sum + Object.entries(initial[i].bag).reduce((n, [k, v]) => n + Math.max(0, v - (p.bag[k] || 0)), 0),
      0,
    )
    return report
  })
}

// Short orders from the tactical layer. Only the goal is given to the model.
// Success is measured in world state and all legal alternatives stay available.
export function assignment(seed, policy, mana = false, field = false) {
  const rng = random(Math.imul(seed, 0x9e3779b1))
  return seeded(rng, () => {
    const order = seed % 3
    const spell = ['recall', 'portal', 'disguise'][order]
    const {
      g,
      sessions: [s, q],
      add,
    } = setup(seed, ['magic', 'blade'], 50 + Math.floor(rng() * 51))
    const { p } = s
    q.p.z -= 40
    p.karma = -100
    p.hp = Math.floor(maxima(p).hp * (0.2 + 0.8 * rng()))
    const foe = add(60, 64 + 9 * rng(), ['orc', 'drake', 'skeleton'][Math.floor(rng() * 3)])
    const raw = observeBattle(g, s, [foe])
    const row = field ? withField(raw, g, s, foe) : mana ? withMeditation(raw, g, s) : raw
    row.x[87 + order] = 1
    const selected = policy ? policy(row).action : 5 + books.magic.indexOf(spell)
    const cmd = row.commands[selected]
    if (cmd) g.handle(s, cmd)
    const success = [p.x === 0 && p.z === 0, !!g.teams.portalFor(q.p), p.disguiseUntil > g.now][order]
    return { spell, order, success, sample: { x: row.x, mask: row.mask, move: 0, action: selected } }
  })
}
