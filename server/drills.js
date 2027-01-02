import { randomUUID } from 'node:crypto'
import { drills, challenges, weaponIds } from '../client/drills.js'
import { paths, validPlan, pathForAction } from '../client/masteries.js'
import { spells, dist } from '../client/world.js'
import { maxima, catalog, weapons } from '../client/progression.js'
import { arts } from '../client/martial.js'
import { gear, prepare } from '../client/gear.js'
import { words, runeKinds, stoneId } from '../client/runeLore.js'
import { syncMyth } from './mythicCombat.js'
import { blocked } from './masteries.js'
import { duelWeights } from './duelWeights.js'
import { duelTurn } from './agentDuel.js'
import { rooms, yardRoom } from '../client/arenaRooms.js'

const owns = (table, k) => typeof k === 'string' && Object.hasOwn(table, k)
const choice = (i, fallback = 1) => ([0, 1, 2].includes(i) ? i : fallback)
const pathWeapon = (id) => ({ magic: 'magic', melee: 'blade', ranged: 'archery' })[paths[id][1]]
function kit(p, mode, kind, loan, plan, suffix = kind === 2 ? '4' : '') {
  if (loan) {
    for (const key of Object.keys(catalog)) p.skills[key] = 100
    p.arts = Object.keys(arts)
    p.book = Object.keys(spells)
    p.stats = { str: 100, dex: 100, int: 100 }
  }
  if (mode) p.weapon = mode
  const give = (id) => {
    p.bag[id] = 1
    prepare(p, gear[id], true)
  }
  if (kind !== 1) {
    p.equipment = {}
    delete p.runeTrial
    for (const piece of ['armor', 'helm', 'bracers', 'boots', 'amulet', 'shield']) give(piece + suffix)
  }
  if (
    weaponIds[p.weapon] &&
    (kind !== 1 || (gear[p.equipment?.[weapons[p.weapon].group]]?.slot !== p.weapon && mode))
  )
    give(weaponIds[p.weapon] + suffix)
  if (mode === 'wrestle' && p.equipment) {
    delete p.equipment.melee
    p.weapon = mode
  }
  if (plan) p.mastery = { plan }
  syncMyth(p)
  Object.assign(p, maxima(p))
}
// Construct only in the isolated match. Keep the opaque lobby id for target selection.
export function createDuelGuest(arena, slot, { path, level, index }) {
  const p = arena.create(slot.id, slot.name, index % 5, {
    gender: (index + 1) % 2,
    race: index % 4,
    cut: (index + 1) % 4,
    hair: index % 6,
    skin: index % 4,
  })
  arena.teams.characters.delete(p.id)
  p.id = slot.id
  p.automated = true
  const power = [40, 75, 100][level]
  kit(p, pathWeapon(path), 0, true, { [path]: power }, ['1', '3', '4'][level])
  for (const key of Object.keys(p.skills)) p.skills[key] = power
  p.stats = { str: power, dex: power, int: power }
  return p
}
function visitor(s, name) {
  return { p: { ...s.p, id: 'drill-' + randomUUID(), name, automated: true }, send() {} }
}
export function beginDrill(duels, s, msg, available) {
  const g = duels.g
  if (!g.martial || s.p.automated || s.drillAfter > g.now) return
  const why = blocked(g, s)
  if (why || !available(g, s)) return g.note(s.p, why || 'Nur kampffrei, zu Fuß und im Freien.', 'bad')
  const quest = owns(challenges, msg.task) ? msg.task : null
  const type = quest ? challenges[quest][3] : msg.type
  if (!owns(drills, type)) return
  const spar = type === 'spar'
  const room = (spar && Number.isInteger(msg.court) && rooms[msg.court]) || yardRoom
  const config = {
    type,
    quest,
    slot: msg.slot === 'B' ? 'B' : 'A',
    loan: msg.loan === true || msg.kit === 2,
    mana: !quest && msg.mana === true,
    fast: !quest && msg.fast === true,
    level: choice(msg.level),
    style: choice(msg.style),
    room: room.id,
    action: owns(arts, msg.key) || owns(spells, msg.key) ? msg.key : null,
  }
  const plan = msg.plan
  if (
    plan &&
    !validPlan(
      config.loan ? { skills: Object.fromEntries(Object.keys(catalog).map((k) => [k, 100])) } : s.p,
      plan,
    )
  )
    return g.note(s.p, 'Verteilung prüfen oder mit einer Leihfigur üben.', 'bad')
  const foePath = owns(paths, msg.enemy) ? msg.enemy : 'assault'
  const foeMix =
    owns(paths, msg.mix) && msg.mix !== foePath && pathWeapon(msg.mix) === pathWeapon(foePath)
      ? msg.mix
      : null
  const n = type === 'crowd' ? 5 : type === 'trio' ? 3 : type === 'pack' ? 2 : 1
  const guests = Array.from({ length: n }, (_, i) =>
    visitor(
      s,
      quest === 'stop'
        ? 'Heiler'
        : spar
          ? paths[foePath][0] + ' · Sparring'
          : type === 'pack'
            ? 'Wolf ' + (i + 1)
            : drills[type] + (n > 1 ? ' ' + (i + 1) : ''),
    ),
  )
  const friends = Array.from({ length: quest === 'save' ? 2 : type === 'aid' ? 1 : 0 }, (_, i) =>
    visitor(s, 'Wache ' + (i + 1)),
  )
  s.drillAfter = g.now + 1500
  duels.start({ mode: 'sides', id: randomUUID(), practiceRoom: room, drill: true }, [
    [s, { side: 0 }],
    ...friends.map((q) => [q, { side: 0 }]),
    ...guests.map((q) => [q, { side: 1 }]),
  ])
  const m = s.match,
    a = m.arena
  const actor = m.players.get(s).fighter.p
  const mode = owns(weaponIds, msg.weapon) || msg.weapon === 'wrestle' ? msg.weapon : null
  kit(actor, mode, choice(msg.kit), config.loan, plan)
  const word = words.find((w) => w.id === msg.word)
  if (g.runecraft) {
    const trial = {}
    for (const kind of word?.kinds || []) trial[runeKinds[kind].slot] = stoneId(kind, 4)
    if (owns(runeKinds, msg.rune) && runeKinds[msg.rune].slot === 0) trial[0] = stoneId(msg.rune, 4)
    if (Object.keys(trial).length) {
      actor.runeTrial = trial
      actor.trialWord = word?.id
      syncMyth(actor)
      Object.assign(actor, maxima(actor))
    }
  }
  const foes = guests.map((q) => m.players.get(q)),
    allies = friends.map((q) => m.players.get(q).fighter.p)
  const gap =
    quest === 'shot'
      ? 22
      : type === 'rush'
        ? 12
        : config.action === 'N03'
          ? 8
          : weapons[actor.weapon].group === 'melee'
            ? 2
            : 9
  if (room === yardRoom) Object.assign(actor, { x: room.x - gap / 2, z: room.z })
  allies.forEach((p, i) => {
    Object.assign(p, { x: actor.x + 1, z: actor.z + (i ? 2 : -2), hp: Math.ceil(maxima(p).hp * 0.4) })
  })
  for (const [
    i,
    {
      fighter: { p },
    },
  ] of foes.entries()) {
    if (room === yardRoom)
      Object.assign(p, { x: room.x + gap / 2 + (i > 2 ? 1.5 : 0), z: room.z + [0, 1.6, -1.6, 0.8, -0.8][i] })
    const path = spar ? foePath : quest === 'stop' ? 'light' : 'assault'
    const power = spar ? [40, 75, 100][config.level] : 100
    const mix = foeMix && spar ? Math.floor(power / 10) * 5 : 0
    kit(
      p,
      pathWeapon(path),
      spar ? choice(msg.enemyKit) : ['armor', 'boss'].includes(type) ? 2 : 0,
      true,
      mix ? { [path]: power - mix, [foeMix]: mix } : { [path]: power },
    )
    if (spar) {
      const base = duelWeights[weapons[p.weapon].group]
      const bias = [20, 0, -18][config.style]
      foes[i].agent.weights = { guard: base.guard + bias, control: base.control + bias * 0.5 }
    }
    if (spar && config.level < 2) {
      for (const key of Object.keys(p.skills))
        p.skills[key] = Math.max(power, choice(msg.enemyKit) === 2 ? 70 : 0)
      p.stats = { str: power, dex: power, int: power }
      Object.assign(p, maxima(p))
    }
    if (!spar) {
      p.hp = type === 'boss' ? 8000 : quest === 'flame' ? 55 : type === 'pack' ? 90 : quest ? 1000 : 2500
      if (quest === 'save') {
        p.skills.blade = 20
        p.stats.str = 35
      }
      if (quest === 'stop') p.hp = 230
    }
  }
  for (const foe of foes) foe.ceiling = foe.fighter.p.hp
  const data = (m.drill = {
    request: msg,
    owner: s,
    actor,
    foes,
    allies,
    config,
    progress: 0,
    combo: new Set(),
    helped: new Set(),
    kills: new Set(),
    next: m.start,
    damage: 0,
    heal: 0,
    peak: 0,
    burst: 0,
    stops: 0,
    broken: 0,
    uses: {},
    last: 'basic',
  })
  a.recordTrial = (p, key) => {
    if (p !== actor) return
    data.last = key
    data.uses[key] = (data.uses[key] || 0) + 1
  }
  a.drillHit = (target, source, n) => {
    if (source !== actor || target === actor || n <= 0) return
    data.damage += n
    data.peak = Math.max(n, data.peak)
    if (a.now - m.start <= 5000) data.burst += n
    const action = a.drillSource || data.last
    if (quest === 'shot' && action === 'F12' && dist(actor, target) >= 18) data.progress = 1
    if (quest === 'mix') {
      const path = pathForAction(action)
      if (path) data.combo.add(path)
      data.progress = data.combo.size
    }
    if (
      quest === 'flame' &&
      n >= target.hp &&
      ['firewall', 'burst', 'meteors', 'meteor', 'hail', 'blizzard', 'frostfield', 'vortex'].includes(action)
    ) {
      data.kills.add(target.id)
      data.progress = data.kills.size
    }
  }
  a.drillAction = (p) => p === actor && data.last
  a.drillImpact = (source, key, apply) => {
    const prior = a.drillSource
    if (source === actor) a.drillSource = key
    try {
      return apply()
    } finally {
      a.drillSource = prior
    }
  }
  a.drillHeal = (source, target, n) => {
    if (source !== actor) return
    data.heal += n
    if (allies.includes(target)) data.helped.add(target)
  }
  a.drillBreak = (p, id) => {
    if (p === actor) data.broken++
    else if (!allies.includes(p)) {
      data.stops++
      if (quest === 'stop' && id === 'heal') data.progress++
    }
  }
  a.drillWill = (p) => {
    if (quest === 'will' && p === actor && p.stunnedUntil > a.now) data.progress = 1
  }
  m.end = m.start + 300000
  g.note(s.p, 'Kampfakademie · ' + (quest ? challenges[quest][1] : drills[type]))
}

export function drillReport(m, now) {
  const d = m.drill
  const seconds = Math.max(0, Math.floor((now - m.start) / 1000))
  return {
    ...d.config,
    seconds,
    progress: d.progress,
    damage: Math.round(d.damage),
    heal: Math.round(d.heal),
    peak: Math.round(d.peak),
    burst: Math.round(d.burst),
    mp: Math.round(d.actor.mp),
    weapon: d.actor.weapon,
    plan: d.actor.mastery?.plan,
    stops: d.stops,
    broken: d.broken,
    uses: d.uses,
  }
}
export function endDrill(duels, m, reason) {
  const d = m.drill,
    { owner: s } = d
  const result = drillReport(m, duels.g.now)
  if (reason === 'Erfolg') {
    s.p.academyMedals ??= []
    if (!s.p.academyMedals.includes(result.quest)) s.p.academyMedals.push(result.quest)
  }
  duels.active.delete(m)
  delete s.match
  delete s.chart
  m.players.clear()
  s.send({ reset: true, log: 'Kampfakademie · ' + reason, drillResult: { ...result, reason } })
}

export function tickDrill(duels, m, dt) {
  const a = m.arena,
    now = duels.g.now,
    d = m.drill
  const { actor: p, allies, foes, config: c } = d,
    { type, quest } = c
  a.tick(dt, now)
  if (now < m.start) return
  if (c.fast) p.cooldowns = {}
  if (c.mana) p.mp = maxima(p).mp
  const live = foes.filter((e) => e.fighter.p.hp > 0)
  if (p.hp <= 0 || allies.some((q) => q.hp <= 0)) return endDrill(duels, m, 'Niederlage')
  if (quest === 'space') {
    if (dist(p, foes[0].fighter.p) < 4) d.since = null
    else if (d.damage) d.since ??= now
    d.progress = d.since ? Math.floor((now - d.since) / 1000) : 0
  }
  if (quest === 'save') d.progress = d.helped.size
  if (quest && d.progress >= challenges[quest][2] && (quest !== 'save' || !live.length))
    return endDrill(duels, m, 'Erfolg')
  if (!live.length || now >= m.end)
    return endDrill(duels, m, quest ? 'Aufgabe offen' : live.length ? 'Zeit abgelaufen' : 'Ziel besiegt')
  if (now < d.next) return
  d.next = now + (type === 'spar' ? [650, 340, 240][c.level] : 200)
  for (const entry of live) {
    const { fighter: s, agent } = entry,
      q = s.p
    if (quest === 'stop') {
      q.hp = 230
      q.mp = maxima(q).mp
      if (!s.art) a.handle(s, { op: 'cast', spell: 'heal', id: q.id })
    } else if (type === 'moving') {
      const dz = Math.cos((now - m.start) / 1600)
      a.handle(s, { op: 'move', dz, dx: 0, facing: Math.PI })
    } else if (type === 'rush' || type === 'pack') {
      const target = type === 'pack' && allies.length ? allies[foes.indexOf(entry) % allies.length] : p
      const angle = Math.atan2(target.x - q.x, target.z - q.z),
        run = dist(q, target) > 1.65 ? 1 : 0
      a.handle(s, { op: 'move', dx: run * Math.sin(angle), dz: run * Math.cos(angle), facing: angle })
      if (!run && s.next <= now && !(entry.swing > now)) {
        if (quest === 'save') entry.swing = now + 1900
        if (quest === 'will') a.handle(s, { op: 'art', art: 'N10', id: p.id })
        else a.handle(s, { op: 'act', key: 1, id: target.id })
      }
    } else if (type === 'spar') {
      if (
        c.style === 0 &&
        q.hp < maxima(q).hp * 0.72 &&
        q.weapon === 'magic' &&
        !s.art &&
        s.next <= now &&
        !(q.cooldowns?.heal > now)
      )
        a.handle(s, { op: 'cast', spell: 'heal', id: q.id })
      else if (
        c.style === 2 &&
        !s.art &&
        dist(q, p) > weapons[q.weapon].range * 0.82 &&
        a.leagueRoom === yardRoom
      ) {
        const angle = Math.atan2(p.x - q.x, p.z - q.z)
        a.handle(s, { op: 'move', dx: Math.sin(angle), dz: Math.cos(angle), run: true, facing: angle })
      } else duelTurn(a, agent)
    }
  }
  if (type === 'aid') allies[0].hp = Math.max(10, allies[0].hp - 2)
}
