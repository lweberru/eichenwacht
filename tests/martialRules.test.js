import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { pointsFor } from '../client/progression.js'
import { Game } from '../server/game.js'
import { arts, starterSupplies } from '../client/martial.js'
import { arrowTravel, castBufferMs } from '../client/combat.js'

test('T01 · Zwei echte 1.1.9-Figuren aus der synthetischen Testwelt migrieren ohne Verlust oder Nachschub', () => {
  // Created offline by tools/martialLegacyFixture.mjs in an empty 1.1.9 game.
  const source = readFileSync(new URL('./fixtures/martial119.json', import.meta.url), 'utf8')
  const old = JSON.parse(source).players
  const ordinary = new Game(JSON.parse(source))
  const trial = new Game(JSON.parse(source), { martial: true })
  for (const [key, record] of Object.entries(old)) {
    assert.equal(ordinary.db.players[key].arts, undefined)
    const s = trial.login(key, () => {})
    const { p } = s
    for (const k of Object.keys(record)) assert.deepEqual(p[k], k === 'vitalsVersion' ? 3 : k === 'mp' ? 125 : record[k], key + ' · ' + k)
    assert.deepEqual(p.artSupplies, starterSupplies)
    assert.deepEqual(p.arts, ['N01', 'N02', 'F01', 'F02'])
    p.artSupplies.arrow--
    trial.leave(s, true)
  }
  const reloaded = new Game(JSON.parse(JSON.stringify(trial.db)), { martial: true })
  for (const key of Object.keys(old)) {
    const { p } = reloaded.login(key, () => {})
    assert.equal(p.artSupplies.arrow, starterSupplies.arrow - 1)
    assert.deepEqual(p.arts, ['N01', 'N02', 'F01', 'F02'])
    for (const k of ['book', 'spellRack', 'quick', 'skills', 'practice', 'equipment', 'bag'])
      assert.deepEqual(p[k], old[key][k])
  }
})

function fixture(id) {
  const g = new Game({ spawns: [] }, { martial: true })
  g.events.data.enabled = false
  g.now += 720000 - g.now % 1440000
  g.attackRoll = g.statusRoll = () => 0
  g.damageRoll = () => 0.5
  g.critRoll = () => 1
  const a = arts[id], mode = a.group === 'melee' ? 'blade' : 'archery'
  const p = g.create('one', 'Alva')
  let s = g.login('one', () => {})
  p.artSupplies = {}
  p.bag.bow = 1
  for (const [k, n] of Object.entries(a.cost)) p.bag[k] = n + 4
  p.skills[mode] = a.rank
  if (!p.arts.includes(id)) p.arts.push(id)
  const draw = item => g.handle(s, { op: 'weapon', item })
  draw(mode)
  Object.assign(p, { x: 60, z: 60, sp: 70, a: 0 })
  const pos = { x: 60, z: id === 'F04' ? 60.5 : a.travel || mode === 'archery' ? 68 : 62 }
  const m = { id: 'bear', type: 'bear', ...pos, base: pos, hp: 1000, max: 1000, a: 0,
    attackAt: g.now + 60000, windupUntil: g.now + 60000 }
  g.mobs.push(m)
  let target = m
  if (a.target === 'ally') {
    target = g.create('two', 'Dora')
    const ally = g.login('two', () => {})
    Object.assign(target, { x: 60, z: 66 })
    g.handle(s, { op: 'team', action: 'invite', id: target.id })
    g.handle(ally, { op: 'team', action: 'accept', id: ally.invite.id })
  }
  const message = { op: 'art', art: id }
  if (a.target === 'ground') message.point = { ...pos }
  else if (a.target !== 'self') message.id = target.id
  const cast = () => g.handle(s, message)
  // Advance deadlines without adding unrelated regen, movement or training.
  const tick = ms => g.tick(0, g.now + ms)
  function resolve() {
    if (a.windup) tick(a.windup)
    if (a.travel) tick(a.travel)
    for (let n = 1; n < a.hits; n++) {
      if (mode === 'archery') tick(arrowTravel)
      tick(a.interval - (mode === 'archery' ? arrowTravel : 0))
    }
    tick(arrowTravel)
  }
  function reconnect() {
    g.leave(s, true)
    s = g.login('one', () => {})
    return s
  }
  return { g, p, s, m, target, mode, a, draw, cast, tick, resolve, reconnect }
}

const state = p => structuredClone([p.bag, p.sp, p.practice, p.skills, p.cooldowns])
for (const [id, a] of Object.entries(arts)) {
  test('T01 · ' + id + ' · Rang, Waffe, Vorrat, Wirkung, Kosten, Pause und erneute Anmeldung', () => {
    const { g, p, s, m, mode, draw, cast, resolve, reconnect } = fixture(id)
    function rejects() {
      const before = state(p)
      cast()
      assert.equal(s.art, undefined)
      assert.equal(s.pendingCast, undefined)
      assert.deepEqual(state(p), before)
    }
    draw('magic')
    assert.equal(p.weapon, 'magic')
    rejects()
    draw(mode)
    if (a.rank) {
      p.skills[mode]--
      rejects()
      p.skills[mode]++
    }
    for (const [k, n] of Object.entries(a.cost)) {
      p.bag[k] = n - 1
      rejects()
      p.bag[k] = n + 4
    }
    if (a.sp) {
      p.sp = a.sp - 1
      rejects()
      p.sp = 70
    }
    const start = g.now, gold = p.bag.gold
    cast()
    cast()
    resolve()
    assert.equal(s.art, undefined)
    assert.equal(p.cooldowns[id], start + a.windup + a.cooldown * 1000)
    assert.equal(p.sp, id === 'N04' ? 100 : 70 - a.sp)
    for (const k of Object.keys(a.cost)) assert.equal(p.bag[k], 4)
    if (a.factor || ['F18', 'F21', 'F24'].includes(id)) assert.ok(m.hp < m.max)
    assert.equal(p.bag.gold, gold)
    assert.equal(g.db.loot.length, 0)
    const training = Object.entries(p.practice || {})
    assert.ok(training.length && training.every(([key,n]) => n === pointsFor(key,p.skills[key] || 0)), id + ' ' + JSON.stringify(p.practice))
    const before = state(p)
    const next = reconnect()
    assert.ok(!next.art && !next.pendingCast)
    assert.equal(next.p.cooldowns[id], start + a.windup + a.cooldown * 1000)
    assert.ok(next.p.arts.includes(id))
    g.now = Math.max(g.now, next.next) + 1
    cast()
    assert.ok(!next.art && !next.pendingCast)
    assert.deepEqual(state(p), before)
  })

  test('Freie Ausführung · ' + id + ' · ohne Gegner oder Teamziel, mit regulären Kosten', () => {
    const { g, p, s, m, target, resolve } = fixture(id)
    g.mobs = []
    if (a.target === 'ally') g.leave(g.online.get(target.id), true)
    const effects = []
    s.send = msg => { if (msg.fx) effects.push(msg) }
    const before = structuredClone(p.practice)
    const msg = { op: 'art', art: id, heading: Math.PI / 2 }
    if (a.target === 'ground') msg.point = { x: 60, z: 68 }
    g.handle(s, msg)
    g.handle(s, msg)
    resolve()
    assert.equal(s.art, undefined)
    assert.ok(p.cooldowns?.[id] > g.now)
    assert.equal(p.sp, id === 'N04' ? 100 : 70 - a.sp)
    for (const k of Object.keys(a.cost)) assert.equal(p.bag[k], 4)
    if (a.target === 'self' || a.target === 'ground') return
    assert.deepEqual(p.practice, before)
    assert.equal(m.hp, m.max)
    assert.equal(g.war.comboView(p).length, 0)
    assert.equal(g.hunterFields.active.length, 0)
    assert.deepEqual([p.x, p.z], [60, 60])
    if (a.target === 'enemy' && id !== 'F05') {
      const shots = effects.filter(e => e.fx === (a.group === 'ranged' ? 'arrow' : 'swing'))
      assert.equal(shots.length, a.hits || 1)
      for (const shot of shots) {
        assert.equal(shot.to, undefined)
        assert.ok(shot.x > p.x && Math.abs(shot.z - p.z) < 0.001)
      }
    }
    if (id === 'F05' || a.target === 'ally') {
      assert.equal(s.freeCue?.id, id)
      assert.ok(!g.war.get(id, p))
    }
  })

  test('T01 · ' + id + ' · Unterbrechung, Zielverlust, Tod und Abmelden vor Auslösung', () => {
    for (const reason of ['stun', 'lost', 'logout', 'death']) {
      const { g, s, p, m, target, cast, tick, reconnect } = fixture(id)
      // Instant actions have no interruptible wind-up. Exercise a real buffered input.
      if (!a.windup) s.next = g.now + castBufferMs
      const supplies = { ...p.bag }
      cast()
      assert.ok(a.windup ? s.art : s.pendingCast, reason)
      if (reason === 'stun') p.stunnedUntil = g.now + 5000
      if (reason === 'lost') {
        if (['ally', 'enemy'].includes(a.target)) target.z += 60
        else p.instance = 'other' // Self, ground and area actions have no live target to lose.
      }
      if (reason === 'logout') reconnect()
      if (reason === 'death') {
        g.die(p, m)
        assert.ok(p.death)
      }
      const before = state(p)
      tick(a.windup || castBufferMs)
      tick(3000)
      assert.ok(!s.art)
      assert.equal(p.cooldowns?.[id], undefined, reason)
      assert.deepEqual(state(p), before, reason)
      assert.deepEqual(p.death?.bag || p.bag, supplies, reason)
      assert.equal(m.hp, m.max)
      assert.equal(g.war.comboView(p).length, 0)
    }
  })

  if (a.factor || id === 'F21') test('T01 · ' + id + ' · Verfehlen kostet Material und gibt keine Trefferübung oder Beute', () => {
    const { g, p, m, cast, resolve } = fixture(id)
    g.attackRoll = () => 1
    const gold = p.bag.gold
    cast()
    resolve()
    assert.equal(m.hp, m.max)
    assert.equal(p.bag.gold, gold)
    assert.equal(p.practice?.tactics || 0, 0)
    assert.equal(g.war.comboView(p).length, 0)
    for (const k of Object.keys(a.cost)) assert.equal(p.bag[k], 4)
  })
}

test('T01 · Kein gepufferter Angriff, Boden- oder Selbstzauber wechselt die Instanz', () => {
  for (const id of Object.keys(arts)) {
    const { g, s, p, tick, cast } = fixture(id)
    s.next = g.now + castBufferMs
    cast()
    assert.equal(s.pendingCast?.message.art, id)
    const before = state(p)
    p.instance = 'other'
    tick(castBufferMs)
    assert.ok(!s.pendingCast && !s.art, id)
    assert.deepEqual(state(p), before, id)
  }
})

test('T01 · Ein Sieg vergibt auch bei Doppel-Eingabe, Serie oder Flächenschaden nur eine Belohnung', () => {
  for (const [id, a] of Object.entries(arts)) {
    if (!a.factor && !['F18', 'F21', 'F22', 'F24'].includes(id)) continue
    const { g, m, p, cast, resolve, tick } = fixture(id)
    m.hp = 1
    let rewards = 0
    const reward = g.teams.reward.bind(g.teams)
    g.teams.reward = (...args) => {
      if (args[0] === m) rewards++
      return reward(...args)
    }
    const gold = p.bag.gold
    cast()
    cast()
    resolve()
    if (id === 'F22') {
      const from = { x: m.x, z: m.z }
      m.z += 1
      g.hunterFields.moved(m, from)
    }
    tick(2000)
    assert.equal(rewards, 1, id)
    assert.ok(p.bag.gold > gold, id)
    assert.ok((p.practice?.tactics || 0) <= 1.15, id)
  }
})

test('Freier Schuss behält die Richtung und erfasst beim Auslösen keinen nachträglichen Gegner', () => {
  const { g, p, s, m, tick, resolve } = fixture('F10')
  s.next = g.now + 100
  p.a = Math.PI
  g.handle(s, { op: 'art', art: 'F10', heading: Math.PI })
  assert.equal(s.pendingCast.message.empty, true)
  m.z = 55
  tick(100)
  assert.ok(s.art.empty)
  resolve()
  assert.equal(m.hp, m.max)
  assert.equal(p.bag.arrow, 4)
  assert.equal(p.volleyUntil, undefined)
})

test('Angriff in Blickrichtung trifft normal. Eine ungültige Auswahl kostet nichts.', () => {
  const { g, p, s, m, resolve } = fixture('F01')
  const before = state(p)
  g.handle(s, { op: 'art', art: 'F01', id: 'unknown', heading: 0 })
  assert.equal(s.art, undefined)
  assert.deepEqual(state(p), before)
  g.handle(s, { op: 'art', art: 'F01', heading: 0 })
  assert.equal(s.art.target, m)
  resolve()
  assert.ok(m.hp < m.max)
})

test('Klingensturm kann vor dem ersten Gegner beginnen und trifft erst im Umkreis', () => {
  const { g, p, s, m, tick } = fixture('N16')
  m.z = 70
  g.handle(s, { op: 'art', art: 'N16' })
  tick(arts.N16.windup)
  assert.equal(m.hp, m.max)
  assert.ok(p.cooldowns.N16 > g.now)
  m.z = 62
  tick(arts.N16.interval)
  assert.ok(m.hp < m.max)
})
