import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { dist } from '../client/world.js'
import { interruptWindUp } from '../server/techniques.js'
import { zoneHits } from '../server/dungeons.js'

function field(type = 'bear', elite = 'boss', martial = true) {
  const g = new Game({ spawns: [] }, { weather: 'sun', martial })
  g.events.data.enabled = false
  g.now += 720000 - g.now % 1440000
  const p = g.create('probe', 'Probe')
  const s = g.login('probe', () => {})
  const base = { x: 142, z: -306 }
  Object.assign(p, base, { x: base.x - 16 })
  const m = { id: 'enemy', type, elite, level: 4, base, ...base, a: 0, strike: 15, hp: 3000, max: 3000 }
  g.mobs = [m]
  const tick = (ms = 50) => g.tick(Math.min(0.05, ms / 1000), g.now + ms)
  const hit = (periodic = false) => g.hit(p, m, 1, true, false, periodic)
  function start() {
    hit()
    tick(500)
    hit()
    tick()
    return g.hazards.zones[0]
  }
  return { g, p, m, s, tick, hit, start }
}

for (const [type, action] of Object.entries({
  dragon: 'flame', golem: 'rock', troll: 'charge', wyrm: 'burrow',
  orcChief: 'leap', drake: 'frost', bear: 'pounce', treant: 'roots',
})) test('Gegenmanöver · ' + action + ' ist angekündigt, festgelegt und vermeidbar', () => {
  const { g, p, m, s, start, tick } = field(type)
  const z = start()
  assert.equal(z?.counter, action)
  assert.ok(zoneHits(z, p))
  assert.ok(z.delay >= 1200 && z.damage <= m.strike)
  const state = g.snapshot(s)
  assert.equal(state.entities.find(e => e.id === m.id).windup.maneuver, action)
  assert.ok(state.warnings.some(w => w.counter === action))
  assert.equal(interruptWindUp(g, m, p), false)
  const aim = { x: z.x, z: z.z, a: z.a }
  const health = p.hp
  p.z += 11
  tick(z.delay - 1)
  assert.deepEqual({ x: z.x, z: z.z, a: z.a }, aim)
  assert.equal(p.hp, health)
  tick(1)
  assert.ok(!p.lastHit && m.exposedUntil > g.now)
  if (['pounce','leap','burrow'].includes(action)) assert.ok(dist(m, z) < 0.1)
  tick(1250)
  assert.ok(!p.lastHit)
  assert.equal(g.hazards.zones.length, 0)
})

test('Einschläge · Schützen und überlappende Wurzeln treffen nur einmal je Welle', () => {
  for (const type of ['orcChief', 'treant']) {
    const { m, start, g, p, tick } = field(type)
    m.counterTurns = 1
    const z = start()
    const zones = g.hazards.zones
    assert.equal(z.counter, type === 'orcChief' ? 'volley' : 'roots')
    assert.ok(zones.filter(o => zoneHits(o, p)).length >= 2)
    let hits = 0
    const hurt = g.hurt.bind(g)
    g.hurt = (...args) => { hits++; hurt(...args) }
    const before = { x: m.x, z: m.z }
    tick(z.delay)
    assert.equal(hits, 1)
    if (type === 'orcChief') assert.ok(dist(before, m) < 1)
    else {
      assert.equal(p.rootUntil, g.now + 850)
      p.willUntil = g.now + 2500
      tick(1250)
      assert.equal(hits, 2)
      assert.ok(p.rootUntil <= g.now)
    }
  }
})

test('Ansturm endet vor einem nachträglichen Hindernis. Kein Treffer dahinter.', () => {
  const { g, m, p, start, tick } = field('troll')
  const z = start()
  g.db.homes.push({ x: m.x - 5, z: m.z, r: 1.5 })
  tick(z.delay)
  assert.ok(m.x > m.base.x - 4)
  assert.ok(!p.lastHit)
})

test('Nur wiederholte direkte Treffer lösen Konter aus. Startgebiet und alte Welt bleiben ausgenommen.', () => {
  const { m, g, hit, tick } = field()
  hit()
  hit()
  tick(500)
  hit(true)
  tick()
  assert.equal(m.chase.shots, 1)
  assert.equal(g.hazards.zones.length, 0)
  const old = field('bear', 'boss', false)
  assert.equal(old.start(), undefined)
  assert.ok(!old.m.chase)
  const starter = field('bear', null)
  starter.m.level = 1
  assert.equal(starter.start(), undefined)
  assert.ok(!starter.m.chase.tier)
  const medium = field('skeleton', null)
  medium.start()
  assert.equal(medium.m.chase.tier, 1)
  const large = field('troll', null)
  assert.equal(large.start().counter, 'charge')
  assert.equal(large.m.chase.tier, 2)
  const champ = field('troll', 'champion')
  champ.start()
  assert.equal(champ.m.chase.tier, 3)
  assert.ok(interruptWindUp(champ.g, champ.m, champ.p))
  assert.equal(champ.g.hazards.zones.length, 0)
})

test('Weltboss löst Phasen bei 65 und 30 Prozent auch aus der Entfernung einmal aus', () => {
  const { g, m, hit, tick } = field('golem')
  for (const [hp, phase] of [[1951, 2], [901, 3]]) {
    m.hp = hp
    hit()
    tick()
    assert.equal(m.phase, phase)
    assert.ok(g.hazards.zones.some(z => z.phase === phase))
    tick(6500)
    assert.equal(g.hazards.zones.length, 0)
  }
})

test('Weltboss verfolgt einen Treffer aus 21 m, löst sich bei Flucht und kehrt zurück', () => {
  const { p, m, hit, tick, g, s } = field('bear')
  p.x = m.x - 21
  hit()
  tick()
  assert.equal(m.target, p.id)
  for (let i = 0; i < 250; i++) {
    if (i % 15 === 0) g.handle(s, { op: 'move', dx: -1, dz: 0, run: true })
    tick()
    assert.ok(dist(m, m.base) <= 42.5)
  }
  assert.ok(!p.lastHit && !m.target && !m.chase && !m.homeward)
  assert.ok(dist(m, m.base) <= 4)
})

test('Tod, Verbergen und ein Verlassen des Reviers beenden die Verfolgung', () => {
  for (const leave of ['hidden', 'death', 'away', 'outside']) {
    const { g, m, p, hit, tick, s } = field()
    hit()
    tick()
    if (leave === 'away') s.away = true
    if (leave === 'outside') p.x = m.base.x - 43
    if (leave === 'hidden') p.hidden = g.now + 4000
    if (leave === 'death') p.death = { at: g.now }
    tick()
    assert.ok(!m.target && !m.chase, leave)
  }
})

test('Das Ziel der Abfangbewegung entsteht aus zwei sichtbaren Strecken und bleibt nach der Warnung fest', () => {
  const { g, p, m, hit, tick } = field('golem')
  hit()
  for (let i = 0; i < 10; i++) {
    p.z += 0.25
    tick()
  }
  hit()
  p.z += 0.25
  tick()
  const z = g.hazards.zones[0]
  assert.equal(z.counter, 'rock')
  assert.ok(z.z > p.z + 5)
  const target = z.z
  for (let i = 0; i < 31; i++) {
    p.z -= 0.25
    tick()
  }
  assert.equal(z.z, target)
  assert.ok(!p.lastHit && m.exposedUntil > g.now)
})

test('Ein Tod vor dem Einschlag löscht auch den zweiten Bodeneffekt', () => {
  const { g, p, m, start, tick } = field('dragon')
  const z = start()
  assert.ok(g.hazards.zones.some(o => o.linger))
  m.hp = 0
  tick()
  assert.equal(g.hazards.zones.length, 0)
  tick(z.delay + 1250)
  assert.ok(!p.lastHit)
})

test('Nacht · für den Spieler gefährliche Warnflächen bleiben auch bei verdeckter Quelle sichtbar', () => {
  const { g, p, m, s, start } = field('golem')
  g.now -= 720000
  start()
  const state = g.snapshot(s)
  assert.ok(dist(p,m) > g.viewRange(p))
  assert.ok(!state.entities.some(e => e.id === m.id))
  assert.ok(state.warnings.some(o => o.counter === 'rock' && zoneHits(o,p)))
})

test('Nach erfolgloser Verfolgung beginnt ein vollständig erholter Weltboss wieder mit Phase eins', () => {
  const { g, m, p, tick } = field('golem')
  p.x += 100
  Object.assign(m, { phase: 3, hp: m.max - 1, counterTurns: 3, hurtAt: g.now - 60000 })
  tick() // 3,000 HP at 0.5% per second adds only 0.75 HP in 50 ms.
  assert.equal(m.hp, m.max - 1)
  assert.equal(m.phase, 3)
  tick()
  assert.equal(m.hp, m.max)
  assert.equal(m.recoveryFraction, 0)
  assert.equal(m.phase, 1)
  assert.equal(m.counterTurns, 0)
})

test('Torbrecher lässt Bewegung und Zaubern nach einem Treffer zu', () => {
  const { g, s, p, start, tick } = field('troll')
  const health = p.hp, z = start()
  tick(z.delay)
  assert.ok(p.hp < health)
  assert.ok(!p.stunnedUntil && !p.rootUntil && !p.silencedUntil)
  p.weapon = 'magic'
  p.skills.magic = 85
  p.book = ['fire']
  p.artSupplies = {}
  p.bag.emberSalt = 5
  g.handle(s, { op: 'move', dx: 0, dz: 1, run: true })
  g.handle(s, { op: 'cast', spell: 'fire' })
  const before = p.z
  tick()
  assert.notEqual(p.z, before)
  assert.equal(p.bag.emberSalt, 4)
})
