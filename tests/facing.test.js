import test from 'node:test'
import assert from 'node:assert/strict'
import { advanceArt } from '../server/martial.js'
import { finishFlights } from './flights.js'
import { bosses } from '../client/finds.js'
import { Game } from '../server/game.js'
import { inFront, combatStride, travelYaw, turnsToAim } from '../client/facing.js'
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
  foe.target = p.id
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
  const ready = s.next
  tick(ready - g.now)
  assert.equal(foe.hp, left)
  move()
  tick(Math.ceil(s.autoPace.left / 0.9))
  assert.ok(foe.hp < left)
  assert.equal(back.hp, back.max)
  assert.equal(far.hp, far.max)
})

test('Heilung wird während eines automatischen Stabangriffs einmalig vorgemerkt', () => {
  const { g, p, s, mob, move, tick } = scene('magic')
  const foe = mob(60, 66)
  foe.target = p.id
  p.hp = 50
  p.lastHit = g.now
  move({ focus: foe.id })
  tick()
  assert.ok(s.autoLock > g.now)
  g.handle(s, { op: 'cast', spell: 'heal' })
  g.handle(s, { op: 'act', key: 1, id: foe.id })
  assert.equal(s.pendingCast?.message.spell, 'heal')
  tick(s.next - g.now)
  assert.ok(!s.pendingCast && s.art?.id === 'heal')
  assert.equal(p.hp, 50)
  tick(s.art.release - g.now)
  assert.ok(!s.art && p.hp > 50)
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
  foe.target = p.id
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
  near.target = chosen.target = p.id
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
  foe.target = p.id
  g.now += 720000
  p.lastHit = g.now
  move({ focus: foe.id })
  tick()
  assert.equal(s.next, 0)
  assert.ok(!g.enemy(p, foe.id, 18))
  p.litUntil = g.now + 4000
  assert.equal(g.enemy(p, foe.id, 18), foe)
})

// Controlled time, independent of movement, AI retargeting and network jitter.
function duel(weapon, distance) {
  const match = scene(weapon)
  const { g, p, s, mob } = match
  if (weapon === 'crossbow') {
    p.bag.crossbow = 1
    p.equipment.ranged = 'crossbow'
    p.skills.crossbow = 75
  }
  const m = mob(60, 60 + distance)
  m.target = p.id
  p.lastHit = g.now
  const check = (ms, moving = false) => {
    g.now += ms
    s.autoUntil = g.now + 950
    if (moving) s.movedAt = g.now
    g.autoAttack(s)
  }
  return { ...match, m, check }
}

for (const [mode, range, half, speed] of [
  ['magic', 15, 45, 0.75], ['archery', 16.5, 45, 0.75],
  ['crossbow', 18, 45, 0.75], ['blade', 2.8, 80, 0.9],
]) {
  test(mode + ' · automatische Reichweite und Winkel begrenzen nur die Automatik', () => {
    const { p, s, g, m, check } = duel(mode, range + 0.01)
    s.autoFocus = m.id
    check(0)
    assert.equal(s.next, 0)
    if (mode !== 'blade') assert.equal(g.enemy(p, m.id, range / 0.75), m)
    m.z = p.z + range
    p.a = (half + 0.1) * Math.PI / 180
    check(200)
    assert.equal(s.next, 0)
    assert.equal(g.enemy(p, m.id, range), m)
    p.a = -half * Math.PI / 180
    check(200)
    assert.ok(s.autoLock > g.now)
  })
  for (const moving of [false, true]) {
    const rate = moving && mode !== 'blade' ? 0.5 : speed
    test(mode + ' · automatisches Tempo ' + rate + (moving ? ' in Bewegung' : ' im Stand'), () => {
      const { g, s, check } = duel(mode, 2)
      check(0, moving)
      const normal = s.next - g.now
      const first = s.next
      assert.ok(normal > 0)
      check(Math.ceil(normal / rate) - 1, moving)
      assert.equal(s.next, first)
      check(1, moving)
      assert.ok(s.next > g.now)
    })
  }
}

test('Bewegungswechsel kurz vor dem Schuss macht die gelaufene Zeit nicht zum Stehen', () => {
  const { g, s, check } = duel('archery', 6)
  check(0)
  const normal = s.next - g.now
  check(normal, true)
  check(Math.ceil(normal * 0.5 / 0.75) - 1)
  assert.ok(s.next < g.now)
  check(1)
  assert.ok(s.next > g.now)
})

test('Automatik zieht weder unbeteiligte noch fremde Gegner in den Kampf', () => {
  const { g, s, p, m, mob, check } = duel('magic', 6)
  const untouched = mob(60, 61)
  s.autoFocus = untouched.id
  m.target = 'someoneElse'
  check(0)
  assert.equal(s.next, 0)
  g.hit(p, m, 1)
  m.target = 'someoneElse'
  check(200)
  assert.equal(s.autoLast, m)
  assert.ok(s.autoLock > g.now)
  check(12001)
  assert.ok(s.next < g.now)
})

test('Ein eigener Fehlschuss zählt, ein neues Monster mit derselben ID nicht', () => {
  const { g, s, m, check } = duel('archery', 6)
  delete m.target
  g.attackRoll = () => 1
  g.handle(s, { op: 'act', key: 1, id: m.id })
  assert.ok(s.next > g.now)
  check(2000)
  assert.ok(s.autoLock > g.now)
  g.mobs = [{ ...m }]
  check(2000)
  check(701)
  assert.ok(s.next < g.now)
})

test('Fernkampf braucht beim Zielwechsel 700 ms und prüft beim Auslösen erneut', () => {
  const { s, g, m, mob, check, p } = duel('magic', 5)
  check(0)
  m.hp = 0
  const second = mob(60, 66)
  second.target = p.id
  check(2000)
  assert.ok(s.next < g.now)
  check(699)
  assert.ok(s.next < g.now)
  check(1)
  assert.equal(s.autoLast, second)
  assert.ok(s.next > g.now)
  second.hp = 0
  const third = mob(60, 65)
  third.target = p.id
  check(2000)
  third.z = 59
  check(700)
  assert.equal(s.autoLast, second)
  assert.ok(s.next < g.now)
})

test('Zielwechsel überlappt die Waffenpause. Nahkämpfer brauchen keine Zielerfassung.', () => {
  for (const mode of ['blade', 'archery']) {
    const { s, g, m, mob, check, p } = duel(mode, 2)
    check(0)
    const normal = s.next - g.now
    m.hp = 0
    const next = mob(60, 62)
    next.target = p.id
    if (mode === 'archery') check(200)
    check(Math.ceil(normal / (mode === 'blade' ? 0.9 : 0.75)) - (mode === 'blade' ? 0 : 200))
    assert.equal(s.autoLast, next)
    assert.ok(s.next > g.now)
  }
})

test('Manueller Standardangriff geht bei normaler Waffenbereitschaft vor und nutzt volle Reichweite', () => {
  const { g, p, s, m, mob, check, tick } = duel('archery', 6)
  check(0)
  const normal = s.next - g.now
  const far = mob(60, 78)
  g.handle(s, { op: 'act', key: 1, id: far.id })
  assert.equal(s.pendingCast?.message.id, far.id)
  tick(normal)
  assert.equal(s.autoLast, far)
  assert.equal(s.next, g.now + normal)
  assert.equal(s.pendingCast, undefined)
  assert.ok(m.target === p.id)
})

test('Eine Arena oder eine markierte fremde Figur allein startet keinen Autoangriff', () => {
  const { p, s, g, check } = duel('magic', 6)
  g.mobs = []
  const q = g.create('two', 'Bero')
  const other = g.login('two', () => {})
  Object.assign(q, { x: 60, z: 62 })
  s.autoFocus = q.id
  g.arena = true
  check(0)
  assert.equal(s.next, 0)
  g.incoming(q, p)
  check(200)
  assert.ok(s.next > g.now)
  g.leave(other, true)
  g.login('two', () => {})
  check(2000)
  assert.ok(s.next < g.now)
})

test('Tatsächliche Seitenschritte halbieren das automatische Bogentempo im laufenden Spiel', () => {
  const { g, p, s, m, tick, move } = duel('archery', 6)
  move({ focus: m.id })
  tick()
  const at = g.now, delay = s.next - at
  assert.ok(delay > 0)
  for (let elapsed = 50; elapsed < 2 * delay + 50; elapsed += 50) {
    move({ focus: m.id, dx: elapsed % 400 < 200 ? 1 : -1 })
    tick(50, 0.05)
    assert.equal(s.movedAt, g.now)
    if (elapsed < 2 * delay) assert.equal(s.autoLock, at + delay)
  }
  assert.equal(s.autoLock, g.now + delay)
  assert.ok(p.hp > 0)
})

test('Alle neun Flächen bevorzugen eine Auswahl, dann den Gegner im Blick und zuletzt den Boden.', () => {
  for (const spell of ['firewall', 'frostfield', 'hail', 'meteors', 'vortex', 'trap', 'burst', 'blizzard', 'meteor']) {
    for (const mode of ['empty', 'ahead', 'lock']) {
      const { g, p, s, mob, tick } = scene('magic')
      g.mobs = []
      const q = mode === 'empty' ? null : mob(p.x, p.z + 13)
      if (mode === 'lock') mob(p.x, p.z + 7)
      const events = []
      s.send = m => events.push(m)
      g.handle(s, { op: 'cast', spell, heading: 0, id: mode === 'lock' ? q.id : undefined })
      if (s.art) tick(s.art.release - g.now)
      const impact = events.find(m => m.fx === spell)
      assert.ok(impact, spell + ' ' + mode)
      assert.equal(impact.x, p.x)
      const distance = mode !== 'empty' ? 13 : spell === 'firewall' ? 3.2 : 3.8
      assert.equal(impact.z, p.z + distance, spell + ' ' + mode)
      if (g.fields.active.length) assert.equal(g.fields.active[0].area.z, impact.z)
    }
  }
})

test('Eisregen übernimmt beim Auslösen die Blickrichtung und kein neues Ziel', () => {
  const { g, p, s, mob, tick } = scene('magic')
  g.mobs = []
  g.handle(s, { op: 'cast', spell: 'hail', heading: 0 })
  assert.ok(s.art)
  mob(p.x, p.z + 13)
  mob(p.x + 13, p.z)
  p.a = Math.PI / 2
  tick(s.art.release - g.now)
  const { area } = g.fields.active[0]
  assert.equal(area.x, p.x + 3.8)
  assert.equal(area.z, p.z)
})

test('Freie Einschläge wirken am sichtbaren Bodenpunkt. Einzelgeschosse behalten die Zielhilfe.', () => {
  for (const spell of ['blizzard', 'meteor', 'burst', 'ice', 'chain']) {
    const { g, p, s, mob, tick } = scene('magic')
    g.mobs = []
    const direct = spell === 'chain' || spell === 'ice'
    const far = mob(p.x + (direct ? 0 : 6), p.z + 13)
    const near = mob(p.x + 2.5, p.z + 3.8)
    g.handle(s, { op: 'cast', spell, heading: 0 })
    if (s.art) tick(s.art.release - g.now)
    assert.equal(g.projectiles.pending.length, 1, spell)
    g.now = g.projectiles.pending[0].at
    g.projectiles.tick()
    assert.equal(near.hp < near.max, !direct, spell)
    assert.equal(far.hp < far.max, direct, spell)
    if (spell === 'blizzard') assert.ok(near.slow > g.now)
  }
})

test('Flächenwahl · manuell vor letztem Treffer, vor automatischem Angriff, vor Blickrichtung', () => {
  for (const mode of ['selected', 'hit', 'back', 'auto', 'expired', 'spared', 'no-auto']) {
    const { g, p, s, mob, move } = scene('magic')
    g.mobs = []
    const straight = mob(60, 67)
    const auto = mob(63, 66)
    auto.target = p.id
    move()
    g.autoAttack(s)
    assert.equal(s.autoLast, auto)
    g.now = s.next
    move({auto: mode !== 'no-auto'})
    const first = mob(52, 61), last = mob(69, 61), selected = mob(60, 73)
    if (['selected', 'hit', 'back', 'expired', 'spared'].includes(mode)) {
      g.receive(p, 1, first, [])
      g.receive(p, 1, last, [])
    }
    if (mode === 'back') last.z = 55
    if (mode === 'expired') g.now += 12001
    if (mode === 'spared') last.tameGrace = new Map([[p, g.now + 5000]])
    const expected = { selected, hit: last, back: first, auto, expired: straight, spared: first, 'no-auto': straight }[mode]
    g.handle(s, { op:'cast', spell:'frostfield', id:mode === 'selected' ? selected.id : undefined })
    const area = g.fields.active[0]?.area
    assert.deepEqual([area?.x, area?.z], [expected.x, expected.z], mode)
  }
})

test('Unbrauchbare Auswahl meldet den Grund und das Ersatzziel. Ein gesetzter Bodenpunkt bleibt unverändert.', () => {
  for (const [z, reason] of [[55, 'Ziel außerhalb des Blickwinkels'], [99, 'Außer Reichweite'], [null, 'Ziel nicht verfügbar']]) {
    const { g, s, mob } = scene('magic')
    g.mobs = []
    const bad = z ? mob(60, z).id : 'lost'
    const valid = mob(60, 69)
    const notes = []
    s.send = m => { if (m.areaAim) notes.push(m.log) }
    g.handle(s, { op:'cast', spell:'frostfield', id:bad })
    assert.deepEqual(notes, [reason + ' · Gegner in Blickrichtung'])
    assert.equal(g.fields.active[0].area.z, valid.z)
  }
  const { g, s, p, mob } = scene('magic')
  const q = mob(60, 69)
  g.receive(p, 2, q, [])
  g.handle(s, { op:'cast', spell:'frostfield', point:{ x:62, z:65 } })
  assert.equal(g.fields.active[0].area.x, 62)
})

test('Kein automatisches Umzielen während der Zauberzeit, kein Verbrauch bei verlorenem Ziel', () => {
  const { g, p, s, mob, tick } = scene('magic')
  g.mobs = []
  const q = mob(60, 69)
  const notes = []
  s.send = m => { if (m.areaAim) notes.push(m.log) }
  const before = structuredClone(p.bag), mp = p.mp
  g.handle(s, {op:'cast', spell:'hail'})
  assert.equal(s.art.target, q)
  mob(60, 65)
  q.z = 54
  tick(s.art.release - g.now)
  assert.equal(g.fields.active.length, 0)
  assert.equal(p.mp, mp)
  assert.deepEqual(p.bag, before)
  assert.match(notes[0], /Blickwinkels · Zauber abgebrochen/)
})

function openBoss(type, spell, x, z, manual = false) {
  const { g, p, s } = scene('magic')
  p.skills.magic = 100
  g.db.spawns = [{ x: 231, z: 225, type: 'treant' }]
  const foe = g.hunts.spawn('boss', () => 0, type)
  Object.assign(foe, { x: p.x + x, z: p.z + z })
  foe.base = { x: foe.x, z: foe.z }
  assert.ok(!foe.target)
  const hp = foe.hp, events = []
  s.send = m => events.push(m)
  g.handle(s, { op: 'cast', spell, heading: 0, id: manual ? foe.id : undefined })
  const locked = s.art?.target === foe
  g.now = s.art.release
  advanceArt(g, s)
  finishFlights(g)
  const impact = g.fields.active[0]?.area || events.find(m => m.fx === spell)
  return { locked, impact, foe, damage: hp - foe.hp, notices: events.filter(m => m.areaAim).map(m => m.log) }
}

test('Beide Eröffnungszauber erfassen auch die Flanke aller acht ruhenden Weltbosse', () => {
  for (const type of Object.keys(bosses)) for (const spell of ['meteor', 'meteors']) {
    for (const [x, z] of [[0, 10], [2, 8], [-2, 8], [0, 21]]) {
      const { locked, impact, foe, damage, notices } = openBoss(type, spell, x, z)
      assert.ok(locked, [type, spell, x, z].join(' '))
      assert.equal(dist(impact, foe), 0)
      assert.ok(damage > 0)
      assert.deepEqual(notices, [])
    }
  }
})

test('Die Bossbreite verlängert keine Reichweite und zieht keine Fläche seitlich oder nach hinten', () => {
  for (const spell of ['meteor', 'meteors']) {
    const far = openBoss('treant', spell, 0, 22)
    assert.equal(far.locked, false)
    assert.equal(far.damage, 0)
    assert.deepEqual(far.notices, ['Außer Reichweite · Fläche vor dir'])
    assert.equal(openBoss('treant', spell, 0, -8).locked, false)
    assert.equal(openBoss('treant', spell, 5, 8).locked, false)
    assert.equal(openBoss('treant', spell, 5, 8, true).locked, true)
  }
})

test('Freier Rundblick im Stand, erster Schlag sofort in Kamerarichtung', () => {
  const { g, p, s, mob, move } = scene()
  const back = mob(60, 59)
  const dir = { dx:0, dz:0 }
  const view = Math.PI
  assert.equal(travelYaw(p.a,0,0,view,false),0)
  assert.equal(travelYaw(p.a,1,0,view,false),Math.PI / 2)
  assert.equal(travelYaw(p.a,1,0,view,true),view)
  assert.equal(travelYaw(p.a,0,0,view,true),view)
  assert.equal(inFront(p,back,view),true)
  assert.equal(inFront(p,back),false)
  assert.ok(!turnsToAim({op:'act',key:0},false,dir))
  for (const op of ['cast','art','act']) {
    assert.ok(turnsToAim({op,key:1},false,dir))
    assert.ok(turnsToAim({op,key:1},true,{dx:1,dz:0}))
  }
  move({facing:view,auto:false})
  g.handle(s,{op:'act',key:1,id:back.id})
  assert.ok(back.hp < back.max)
})
