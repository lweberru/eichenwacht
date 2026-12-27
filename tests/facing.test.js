import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { inFront, combatStride } from '../client/facing.js'
import { rigLeg } from '../client/locomotion.js'
import { spells, dist } from '../client/world.js'
import { combatStep } from '../server/agentEvasion.js'

function scene(weapon = 'blade') {
  const g = new Game({ spawns: [] }, { martial: true })
  g.events.data.enabled = false
  g.now += 720000 - g.now % 1440000
  g.attackRoll = () => 0
  const p = g.create('one', 'Alva')
  const s = g.login('one', () => {})
  Object.assign(p, { x: 60, z: 60, a: 0, weapon, book: Object.keys(spells) })
  Object.assign(p.skills, { blade: 75, magic: 75, archery: 75 })
  Object.assign(p.bag, { bow: 1, wand: 1, arrow: 20 })
  Object.assign(p.equipment, { ranged: 'bow', magic: 'wand' })
  for (const spell of Object.values(spells)) for (const key in spell.cost) p.bag[key] = 10
  const mob = (x, z) => {
    const m = { id: 'm' + g.mobs.length, type: 'bear', x, z, base: { x, z }, hp: 1000, max: 1000,
      a: 0, attackAt: g.now + 60000, windupUntil: g.now + 60000 }
    g.mobs.push(m)
    return m
  }
  const move = (extra = {}) => g.handle(s, { op: 'move', dx: 0, dz: 0, facing: 0, auto: true, ...extra })
  const tick = (ms = 50, dt = 0) => g.tick(dt, g.now + ms)
  return { g, p, s, mob, move, tick }
}

test('Beide Seiten sind erreichbar. Zielwahl und Schussrichtung umgehen den Rücken nicht.', () => {
  const { g, p, s, mob } = scene()
  const back = mob(60, 59)
  assert.ok(inFront(p, { x: 59, z: 60 }) && inFront(p, { x: 61, z: 60 }))
  assert.ok(!g.enemy(p, back.id, 4))
  g.handle(s, { op: 'act', key: 1, id: back.id, heading: Math.PI })
  assert.equal(back.hp, back.max)
  assert.ok(p.sp < 100)
  assert.equal(p.a, 0)
  const side = mob(61, 60)
  g.now = s.next
  g.handle(s, { op: 'act', key: 1, id: back.id })
  assert.ok(side.hp < side.max)
  assert.equal(p.a, 0)
})

test('Wirbel trifft auch hinter der Figur und ändert die Blickrichtung nicht', () => {
  const { g, p, s, mob } = scene()
  const back = mob(60, 59)
  g.handle(s, { op: 'act', key: 1, special: 2, id: back.id })
  assert.ok(back.hp < back.max)
  assert.equal(p.a, 0)
})

test('Feuerwand vor der Figur, bestehendes Feld bleibt beim Umdrehen liegen', () => {
  const { g, s, p, mob, move } = scene('magic')
  const back = mob(60, 56)
  g.handle(s, { op: 'cast', spell: 'firewall', id: back.id, heading: Math.PI })
  const area = g.fields.active[0].area
  assert.ok(area.z > p.z && area.x === p.x)
  move({ facing: Math.PI })
  assert.ok(!inFront(p, area))
  assert.equal(g.fields.active[0].area, area)
})

test('Bogenschütze verliert ein Ziel während der Vorbereitung. Kein Treffer durch den Rücken.', () => {
  const { g, s, p, mob, move, tick } = scene('archery')
  const foe = mob(60, 67)
  p.arts.push('F10')
  g.handle(s, { op: 'art', art: 'F10', id: foe.id })
  assert.equal(s.art?.target, foe)
  move({ facing: Math.PI, auto: false })
  tick()
  assert.ok(!s.art)
  assert.equal(foe.hp, foe.max)
})

test('Kampfbewegung und Sprint folgen der Blickrichtung, freie Bewegung bleibt erhalten', () => {
  const step = (dx, dz, combat) => {
    const { p, s, g, move, tick } = scene()
    if (combat) p.lastHit = g.now
    move({ dx, dz, run: true })
    tick(50, 0.05)
    assert.equal(!!s.sprinting, !combat || dz > 0)
    if (combat) assert.equal(p.a, 0)
    return dist(p, { x: 60, z: 60 })
  }
  assert.equal(combatStride(0, 0, -1), 0.7)
  assert.equal(combatStride(0, 1, 0), 0.85)
  assert.ok(step(0, 1, true) > step(1, 0, true))
  assert.ok(step(0, -1, false) > step(0, -1, true))
})

test('Autoangriff braucht Kampf, frische Eingaben, Reichweite, Ressourcen und Sicht', () => {
  const { g, p, s, mob, move, tick } = scene()
  const back = mob(60, 59), far = mob(60, 70)
  move()
  tick()
  p.lastHit = g.now
  tick(200)
  assert.equal(s.next, 0)
  const foe = mob(60, 61)
  move({ auto: false })
  tick(200)
  move()
  tick(1000)
  assert.equal(foe.hp, foe.max)
  move()
  p.sp = 0
  tick(200)
  assert.equal(s.next, 0)
  p.sp = 100
  tick(200)
  assert.ok(foe.hp < foe.max && p.sp < 100)
  const left = foe.hp
  assert.ok(s.next > g.now)
  tick(50)
  assert.equal(foe.hp, left)
  move()
  tick(s.next - g.now)
  assert.ok(foe.hp < left)
  assert.equal(back.hp, back.max)
  assert.equal(far.hp, far.max)
})

test('Heilung wird während eines automatischen Stabangriffs einmalig vorgemerkt', () => {
  const { g, p, s, mob, move, tick } = scene('magic')
  const foe = mob(60, 66)
  p.hp = 50
  p.lastHit = g.now
  move({ focus: foe.id })
  tick()
  assert.ok(s.autoLock > g.now)
  g.handle(s, { op: 'cast', spell: 'heal' })
  assert.equal(s.pendingCast?.message.spell, 'heal')
  tick(s.next - g.now)
  assert.ok(!s.pendingCast && p.hp > 50)
})

test('Autoangriff beginnt kein PvP, wahrt Teams, Tarnung und Flucht', () => {
  const { g, p, s, move, tick } = scene()
  const q = g.create('two', 'Dora')
  g.login('two', () => {})
  Object.assign(q, { automated: true, x: 60, z: 61, karma: -100 })
  p.lastHit = g.now
  move({ focus: q.id })
  tick()
  assert.equal(s.next, 0)
  g.incoming(q, p)
  p.team = q.team = 'duo'
  tick(200)
  assert.equal(s.next, 0)
  delete p.team
  delete q.team
  p.hidden = g.now + 300
  tick(200)
  assert.equal(s.next, 0)
  move({ run: true, dz: 1 })
  tick(200)
  assert.equal(s.next, 0)
  move()
  tick(200)
  assert.ok(q.hp < 100)
})

test('KI weicht mit Blick zum Gegner zurück und dreht sich für die Flucht um', () => {
  const { g, p, s, mob, tick } = scene('archery')
  p.automated = true
  p.lastHit = g.now
  const foe = mob(60, 63)
  assert.ok(combatStep(g, { s }, foe))
  tick(50, 0.05)
  assert.ok(p.z < 60 && inFront(p, foe))
  g.handle(s, { op: 'move', dx: 0, dz: -1, run: true })
  tick(50, 0.05)
  assert.ok(s.sprinting && !g.enemy(p, foe.id, 12))
})

test('Beinbewegung kehrt beim Zurückweichen die Schrittweite um und führt seitlich', () => {
  const leg = rigLeg({ y: 1, z: 0 }, { y: 0.5, z: 0.03 }, { y: 0, z: 0 })
  const pose = (along, across) => leg(1, 0.3, 0, -0.07, false, along, across)
  assert.ok(pose(1, 0).thigh > pose(-1, 0).thigh)
  assert.ok(pose(0, -1).lateral > 0 && pose(0, 1).lateral < 0)
})

test('Ein Hügel blockiert auch die automatische Zielwahl und die KI-Gegenwehr', () => {
  const { g, p, s, mob, move, tick } = scene('archery')
  Object.assign(p, { x: -76, z: -65, a: Math.PI, lastHit: g.now })
  const foe = mob(-76, -80)
  const q = g.create('two', 'Dora')
  g.login('two', () => {})
  Object.assign(q, { x: foe.x, z: foe.z, automated: true })
  g.incoming(q, p)
  move({ facing: Math.PI, focus: foe.id })
  tick()
  assert.equal(s.next, 0)
  assert.equal(g.projectiles.pending.length, 0)
})

test('Der gewählte Gegner geht vor. Ein vorgemerkter Wirbel löst genau einmal aus.', () => {
  const { g, p, s, mob, move, tick } = scene()
  const near = mob(60, 61), chosen = mob(60, 62)
  p.lastHit = g.now
  move({ focus: chosen.id })
  tick()
  assert.ok(chosen.hp < chosen.max && near.hp === near.max)
  const hp = chosen.hp
  g.handle(s, { op: 'act', key: 1, special: 2, id: chosen.id })
  assert.equal(s.pendingCast?.message.special, 2)
  tick(s.next - g.now)
  assert.ok(!s.pendingCast && near.hp < near.max && chosen.hp < hp)
  const after = chosen.hp
  tick()
  assert.equal(chosen.hp, after)
})

test('Nach dem Abmelden schlägt eine neue Sitzung bis zur Freigabe nicht automatisch zu', () => {
  const { g, p, s, mob, move, tick } = scene()
  const foe = mob(60, 61)
  p.lastHit = g.now
  move()
  g.leave(s, true)
  const next = g.login('one', () => {})
  tick()
  assert.equal(foe.hp, foe.max)
  assert.ok(!next.autoUntil)
})

test('Nachts bleibt ein Gegner jenseits der Sichtweite auch bei direkter Auswahl geschützt', () => {
  const { g, p, s, mob, move, tick } = scene('archery')
  const foe = mob(60, 75)
  g.now += 720000
  p.lastHit = g.now
  move({ focus: foe.id })
  tick()
  assert.equal(s.next, 0)
  assert.ok(!g.enemy(p, foe.id, 18))
  p.litUntil = g.now + 4000
  assert.equal(g.enemy(p, foe.id, 18), foe)
})
