// This file runs only as server/preview.js in the isolated copy.
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { randomUUID } from 'node:crypto'
import { isIPv4 } from 'node:net'
import { clear, nearby, dist, safe } from '../client/world.js'
import { depthAt, species } from '../client/depths.js'
import { weapons, maxima } from '../client/progression.js'
import { arts } from '../client/martial.js'
import { strength } from './frontier.js'
import { teamRole } from './teamRoles.js'
import { retaliate } from './pursuit.js'
import { halt } from './navigation.js'
import { observeBattle } from './battleObservation.js'
import { withField } from './fieldObservation.js'
import { chaseMove } from './chase.js'
import { pursuit } from './previewChase.js'
import { snapshots } from '../tools/lernarena/shadow.mjs'
import { tactical, formationMove } from '../tools/lernarena/party.mjs'

const local = (ip) => isIPv4(ip) && /^(127\.0\.0\.1$|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip)
export const ingress = (req, host, port) =>
  req.headers.host === host + ':' + port && local(req.socket.remoteAddress)
export function install(g, file, host, port) {
  const localFile = (name) => fileURLToPath(new URL('../../' + name, import.meta.url))
  const load = (name) => JSON.parse(fs.readFileSync(localFile(name), 'utf8'))
  if (
    !local(host) ||
    file !== localFile('world.json') ||
    !Number.isInteger(port) ||
    port < 1024 ||
    Object.keys(g.db.accounts).length !== 1 ||
    g.rules.registration
  )
    throw Error('Testwelt nicht isoliert')
  // Keep the copied cast available even hours after preparing the world.
  for (const a of Object.values(g.db.agents))
    if (a.enabled) {
      a.awake = true
      a.until = Number.MAX_SAFE_INTEGER
    }
  // One repeatable sparring partner, independent of the teams in the copied world.
  const key = 'preview-actor'
  const seed = load('start.json')
  const template = Object.keys(seed.agents).find((k) => seed.players[k]?.karma >= 0)
  if (!template) throw Error('Übungsfigur fehlt')
  function trainee() {
    const q = g.create(key, 'Jorin')
    Object.assign(q, structuredClone(seed.players[template]), { id: q.id, name: 'Jorin', mount: null })
    delete q.onboarding
    g.db.agents[key] = { ...structuredClone(seed.agents[template]), enabled: true }
    g.agents.phase(key, true, g.now)
    return g.agents.active.get(q.id)
  }
  const pool = snapshots()
  pool.stage({ version: 7, format: 'lernarena-3', weights: load('7.json') })
  const net = pool.pin(),
    model = load('memory.json')
  let result = ''
  let enabled = true,
    calls = 0,
    leads = 0,
    errors = 0,
    trial,
    home,
    last = 0
  let predict = pursuit(g, model, () => leads++)
  function fallback() {
    enabled = false
    errors++
    console.error('Laborfehler, Regelsteuerung aktiv')
  }
  function stop(done = false) {
    if (!trial) return
    const { foes, fighter } = trial
    if (done) {
      const seconds = Math.round((g.now - trial.start) / 100) / 10
      const verdict = fighter.death
        ? 'Jorin ist gefallen'
        : foes.some((m) => m.hp > 0)
          ? 'Zeit abgelaufen'
          : 'Alle drei besiegt'
      result = trial.mode + (trial.endurance ? ' · 4× LP' : '') + ' · ' + verdict + ' · ' + seconds + ' s'
    }
    g.agents.phase(key, false, g.now)
    g.teams.characters.delete(fighter.id)
    delete g.db.players[key]
    delete g.db.agents[key]
    for (const m of foes) g.teams.contributions.reset(m)
    g.mobs = g.mobs.filter((m) => !foes.includes(m))
    trial = null
  }
  const mode = () => (enabled ? 'Lernmodell' : 'Bisherige KI')
  function place(s, pt) {
    g.handle(s, { op: 'move', dx: 0, dz: 0, facing: 0 })
    Object.assign(s.p, pt)
  }
  function clearing() {
    // Use empty land, away from regular spawns, so the trial has just three foes.
    const areas = []
    for (let x = -216; x <= 216; x += 18)
      for (let z = -216; z <= 216; z += 18) {
        const d = Math.hypot(x, z)
        if (d > 110 && d < 240) areas.push({ x, z })
      }
    return areas.find(
      (o) =>
        !safe(o) &&
        !depthAt(o) &&
        !g.mobs.some((m) => dist(o, m) < 26) &&
        Array.from({ length: 11 }, (_, i) => i * 2 - 10).every((x) => {
          for (let z = -10; z <= 10; z += 2) {
            const pt = { x: o.x + x, z: o.z + z }
            if (safe(pt) || !clear(pt, nearby(pt, g.db.homes), 1.42)) return false
          }
          return true
        }),
    )
  }
  function drill(s, facing, endurance) {
    const { p } = s
    const base = trial?.base || clearing()
    if (!base) return g.note(p, 'Keine freie Lichtung gefunden.')
    stop()
    const r = trainee(),
      q = r.s.p
    home ??= { x: p.x, z: p.z }
    const { x, z } = base
    const sin = Math.sin(facing),
      cos = Math.cos(facing)
    const at = (d, side = 0) => ({ x: x + d * sin + side * cos, z: z + d * cos - side * sin })
    place(s, { ...at(-8), a: facing })
    halt(g, r)
    const full = maxima(q)
    place(r.s, { ...at(-3), a: facing, hp: full.hp, mp: full.mp, sp: full.sp })
    const foes = ['bear', 'wolf', 'orc'].map((type, i) => {
      const point = at(7, (i - 1) * 3)
      const stats = strength({ ...point, type })
      if (endurance) stats.max *= 4
      return {
        ...point,
        ...stats,
        type,
        base: point,
        id: randomUUID(),
        hp: stats.max,
        seconds: 3600,
        target: q.id,
        preview: true,
        a: facing + Math.PI,
      }
    })
    g.mobs.push(...foes)
    const start = g.now + 4000
    for (const m of foes) m.peace = start
    trial = { foes, base, fighter: q, start, endurance, mode: mode(), until: start + 90000 }
    r.detour = r.crossingUntil = 0
    r.next = start + 300
    g.note(p, 'Übung mit ' + q.name + ' · Du kannst zusehen oder eingreifen.')
  }
  g.lab = {
    command(s, action, facing) {
      if (g.now - last < 400) return
      last = g.now
      if (action === 'switch') {
        enabled = !enabled
        if (trial) trial.mode = trial.started ? 'Gemischt' : mode()
        calls = leads = 0
        predict = pursuit(g, model, () => leads++)
        return
      }
      const p = s.p
      if (p.death || p.trip || p.jail || p.room || p.boat || depthAt(p))
        return g.note(p, 'Nur lebend an der Oberfläche möglich.')
      if (action === 'trial' || action === 'long')
        drill(s, Number.isFinite(facing) ? facing : Math.PI, action === 'long')
      if (action === 'return' && home) {
        stop()
        place(s, home)
        home = null
      }
    },
    save() {
      const db = { ...g.db, players: { ...g.db.players }, agents: { ...g.db.agents } }
      delete db.players[key]
      delete db.agents[key]
      return db
    },
    tick() {
      if (!trial) return
      if (trial.until < g.now || trial.fighter.death || !trial.foes.some((m) => m.hp > 0)) return stop(true)
      if (!trial.started && g.now >= trial.start) {
        trial.started = true
        // Start at the pursuit phase, without inflicting free opening damage.
        for (const m of trial.foes) if (m.hp > 0) retaliate(g, m, trial.fighter)
      }
    },
    status(s) {
      if (s.p.automated) return
      const countdown = trial && Math.max(0, Math.ceil((trial.start - g.now) / 1000))
      return {
        enabled,
        calls,
        leads,
        errors,
        countdown,
        result,
        endurance: trial?.endurance,
        back: !!home,
        actor: trial?.fighter.name,
        enemies: trial?.foes.filter((m) => m.hp > 0).length,
      }
    },
    opponent(p) {
      if (trial?.fighter === p && g.now < trial.until)
        return trial.foes
          .filter((m) => m.hp > 0 && dist(m, p) < 23)
          .sort((a, b) => dist(p, a) - dist(p, b))[0]
    },
    chase(m, q, d, now) {
      if (enabled && !m.elite && !m.eventId && q && g.online.has(q.id)) {
        try {
          return predict(m, q, d, now)
        } catch {
          fallback()
        }
      }
      return chaseMove(m, q, d, now)
    },
    fight(r, m, foes, party) {
      const { s } = r,
        { p } = s
      if (
        !enabled ||
        !p.automated ||
        !species[m.type]?.dmg ||
        m.name ||
        m.practice ||
        !g.mobs.includes(m) ||
        dist(p, m) > 18 ||
        p.boat ||
        p.mount ||
        s.art ||
        s.match ||
        safe(p)
      )
        return false
      try {
        const row = withField(observeBattle(g, s, foes, m), g, s, m)
        const proposal = net.observe(tactical(row, weapons[p.weapon].group))
        if (!proposal) return false
        const { action } = proposal
        const cmd = row.commands[action]
        if (action && (!cmd || !row.mask[action])) return false
        const facing = Math.atan2(m.x - p.x, m.z - p.z)
        let move = proposal.move
        if (s.teamRole?.key === 'heal')
          move = formationMove(
            p,
            party.find((q) => teamRole(g, q) === 'tank'),
            facing,
            move,
          )
        if (cmd?.art && (arts[cmd.art].stationary || arts[cmd.art].travel)) move = 0
        const angle = facing + [0, Math.PI, Math.PI / 2, -Math.PI / 2, 0][move]
        halt(g, r)
        g.handle(s, { op: 'move', dx: move ? Math.sin(angle) : 0, dz: move ? Math.cos(angle) : 0, facing })
        if (action) g.handle(s, cmd)
        calls++
        return true
      } catch {
        fallback()
        return false
      }
    },
  }
}
