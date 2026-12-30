import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { odds } from '../client/taming.js'
import { species, sight } from '../client/depths.js'
import { gameGestures } from '../client/gestures.js'

function setup(roll = 0, z = -25) {
  const g = new Game({ spawns: [] })
  g.events.data.enabled = false
  g.tameRoll = () => roll
  function join(name) {
    g.create(name, name)
    const s = g.login(name, () => {})
    Object.assign(s.p, { x: 1, z, bag: { fish: 12 } })
    return s
  }
  const a = join('Mara'),
    p = a.p
  const fox = { type: 'fox', id: 'fox', hp: 20, max: 20, x: 0, z, base: { x: 0, z }, seconds: 180, a: 0 }
  g.mobs = [fox]
  const act = (s = a) => g.handle(s, { op: 'act', key: 7 })
  const choose = (item, op = 'adopt', s = a) => g.handle(s, { op, item })
  const wait = (ms) => g.tick(0.05, g.now + ms)
  return { g, a, p, fox, act, choose, wait, join }
}
test('Five uninterrupted seconds buy one roll and two exercises, even with repeated taps and a second handler', () => {
  const { g, a, p, fox, act, wait, join } = setup()
  const b = join('Erik')
  const start = g.now
  let rolls = 0
  g.tameRoll = () => { rolls++; return 0.379 }
  act()
  const attempt = { id: fox.id, type: fox.type, start, until: start + 5000 }
  assert.deepEqual(g.snapshot(a).taming, attempt)
  assert.equal(a.activity.kind, 'tame')
  assert.equal(a.activity.food, 'fish')
  assert.equal(p.bag.fish, 11)
  wait(1500)
  act()
  act(b)
  assert.deepEqual(g.snapshot(a).taming, attempt)
  assert.equal(g.snapshot(b).taming, undefined)
  assert.equal(b.p.bag.fish, 12)
  wait(3499)
  assert.equal(rolls, 0)
  assert.ok(!p.practice?.tame)
  assert.equal(g.snapshot(a).animal, undefined)
  wait(1)
  assert.equal(g.snapshot(a).taming, undefined)
  assert.equal(g.snapshot(a).animal.until, g.now + 20000)
  wait(500)
  assert.equal(rolls, 1)
  assert.equal(p.practice.tame, 20)
  assert.equal(p.bag.fish, 11)
  assert.ok(!b.p.practice?.tame)
})

test('Interruptions before the roll cancel taming without practice, adoption or a lingering reservation', () => {
  for (const why of ['distance', 'sight', 'damage', 'cast', 'logout']) {
    const { g, a, p, fox, act, wait, join } = setup()
    const b = join('Erik')
    if (why === 'sight') {
      // Both positions are walkable in the crypt, with a corner between them.
      Object.assign(fox, { x: 500, z: 13 })
      Object.assign(p, { x: 501, z: 13 })
    }
    if (why === 'cast') {
      p.weapon = 'magic'
      p.bag.emberSalt = 1
    }
    g.tameRoll = () => assert.fail(why)
    act()
    assert.ok(g.snapshot(a).taming, why)
    wait(2500)
    if (why === 'distance') p.x = 4.1
    if (why === 'sight') {
      Object.assign(p, { x: 503.5, z: 11.5 })
      assert.ok(!sight(p, fox))
    }
    if (why === 'damage') g.hit(b.p, fox, 1)
    if (why === 'cast') {
      g.handle(a, { op: 'cast', spell: 'fire' })
      assert.ok(p.cooldowns.fire > g.now)
    }
    if (why === 'logout') g.leave(a)
    wait(50)
    if (why !== 'logout') assert.equal(g.snapshot(a).taming, undefined, why)
    wait(2500)
    assert.equal(p.bag.fish, 11, why)
    assert.ok(!p.practice?.tame && !fox.trust, why)
    Object.assign(b.p, { x: fox.x, z: fox.z })
    act(b)
    assert.equal(g.snapshot(b).taming?.id, fox.id, why)
  }
})

test('Taming practices without recruitment or a free slot, even if the player repeats after release', () => {
  const { g, a, p, fox, act, choose, wait } = setup()
  p.pets = Array(6).fill('fox')
  act()
  wait(5000)
  const offer = g.snapshot(a).animal
  assert.equal(offer.available, false)
  assert.equal(p.practice.tame, 20)
  assert.equal(p.bag.fish, 11)
  choose(offer.token)
  assert.equal(fox.hp, 20)
  assert.equal(p.pets.length, 6)
  choose(offer.token, 'letGo')
  assert.equal(g.snapshot(a).animal, undefined)
  wait(500)
  act()
  assert.equal(p.practice.tame, 20)
  assert.equal(p.bag.fish, 11)
  wait(2000)
  act()
  wait(5000)
  assert.equal(p.skills.tame, 1)
  assert.equal(p.practice.tame, 1)
  assert.equal(p.bag.fish, 10)
  assert.equal(p.pets.length, 6)
  assert.equal(fox.hp, 20)
})
test('An offer belongs to one player and one attempt, is consumed once and schedules the usual respawn', () => {
  const { g, a, join, act, p, fox, choose, wait } = setup()
  const b = join('Erik')
  act()
  wait(5000)
  const { token } = g.snapshot(a).animal
  assert.ok(token)
  assert.equal(g.snapshot(b).animal, undefined)
  act(b)
  choose(token, 'adopt', b)
  assert.equal(b.p.bag.fish, 12)
  assert.deepEqual(b.p.pets, [])
  choose(token, 'letGo')
  wait(2600)
  act()
  wait(5000)
  const next = g.snapshot(a).animal
  assert.notEqual(next.token, token)
  choose(token)
  assert.deepEqual(p.pets, [])
  choose(next.token)
  choose(next.token)
  assert.deepEqual(p.pets, ['fox'])
  assert.equal(fox.hp, 0)
  assert.equal(fox.returnAt, g.now + 180000)
  wait(180000)
  assert.equal(fox.hp, 20)
  assert.equal(g.snapshot(a).animal, undefined)
})
test('Walking away, a strike, logout and expiration each revoke adoption', () => {
  for (const why of ['distance', 'damage', 'logout', 'timeout']) {
    const { g, a, p, fox, act, choose, wait } = setup()
    act()
    wait(5000)
    const { token, until } = g.snapshot(a).animal
    assert.equal(until - g.now, 20000)
    if (why === 'distance') p.x = 6
    if (why === 'damage') g.hit(p, fox, 1)
    if (why === 'logout') g.leave(a)
    wait(why === 'timeout' ? 20001 : 50)
    p.x = 1
    choose(token)
    assert.deepEqual(p.pets, [], why)
    assert.ok(!fox.trust, why)
  }
})
test('An ordinary failure moves the animal away and gives full practice', () => {
  const { g, a, p, fox, act, wait } = setup(0.38)
  act()
  assert.equal(a.activity.kind, 'tame')
  assert.equal(a.activity.food, 'fish')
  wait(5000)
  assert.equal(p.practice.tame, 20)
  assert.equal(p.bag.fish, 11)
  assert.equal(g.snapshot(a).animal, undefined)
  assert.ok(fox.flight)
  for (let i = 0; i < 15; i++) wait(50)
  assert.ok(fox.x < -1)
  act()
  assert.equal(p.practice.tame, 20)
  assert.equal(p.hp, 100)
})
test('A severe failure can turn a peaceful fox against its handler briefly but leaves bystanders alone', () => {
  const { g, a, p, fox, act, wait, join } = setup(0.99)
  const b = join('Ida')
  act()
  wait(5000)
  assert.equal(p.practice.tame, 20)
  assert.equal(fox.anger.owner, p.id)
  p.a = Math.atan2(fox.x - p.x, fox.z - p.z)
  assert.equal(g.enemy(p, fox.id, 3), fox)
  assert.equal(g.enemy(b.p, fox.id, 3), undefined)
  assert.equal(g.snapshot(a).entities.find((m) => m.id === fox.id).hostile, true)
  wait(900)
  assert.equal(p.hp, 100)
  wait(100)
  assert.ok(p.hp < 100)
  assert.equal(b.p.hp, 100)
  assert.equal(fox.target, p.id)
  wait(7100)
  assert.ok(!fox.anger && !fox.target)
})
test('Sternhirsch · selbst mit aktiver Zielwahl warten Autoangriff und Begleiter bis zum nächsten Versuch', () => {
  const { g, a, p, fox: stag, act, wait } = setup(0.999)
  Object.assign(stag, { type: 'starstag', hp: species.starstag.hp, max: species.starstag.hp })
  Object.assign(p, { a: -Math.PI / 2, weapon: 'blade', pets: ['wolf'] })
  p.skills.tame = 100
  p.bag.herb = 2
  g.attackRoll = () => 0
  act()
  wait(5000)
  assert.equal(stag.anger.owner, p.id)
  for (let i = 0; i < 160; i++) {
    g.handle(a, { op: 'move', dx: 0, dz: 0, facing: p.a, auto: true, focus: stag.id })
    wait(50)
  }
  assert.ok(p.hp < 100 && a.pet && a.autoUntil > g.now)
  assert.equal(stag.hp, stag.max)
  assert.ok(!a.autoLock && !a.petAt && !stag.anger)
  g.tameRoll = () => 0
  act()
  wait(5000)
  assert.ok(g.snapshot(a).animal)
})

for (const weapon of ['magic', 'archery']) {
  test(weapon + ' · nach der Zähmung kein automatisches Geschoss bei erneutem Anvisieren', () => {
    const { g, a, p, fox, act, wait } = setup(0.999)
    Object.assign(p, { a: -Math.PI / 2, weapon })
    Object.assign(p.bag, { wand: 1, bow: 1, arrow: 20 })
    Object.assign(p.equipment, { magic: 'wand', ranged: 'bow' })
    Object.assign(p.skills, { magic: 75, archery: 75 })
    act()
    wait(5000)
    wait(1000)
    assert.equal(fox.target, p.id)
    assert.ok(a.autoFoes.get(fox) > g.now)
    a.autoUntil = g.now + 950
    a.autoFocus = fox.id
    g.autoAttack(a)
    assert.ok(!a.autoLock && !a.autoAim)
    assert.equal(p.bag.arrow, 20)
    const other = { id: 'bear', type: 'bear', target: p.id, hp: 100, max: 100, x: -0.5, z: p.z }
    g.mobs.push(other)
    g.now += 200
    g.autoAttack(a)
    assert.equal(a.autoLast, other)
  })
}

test('Wütendes Tier kann bewusst angegriffen werden, andere Gegner bleiben automatische Ziele', () => {
  const { g, a, p, fox, act, wait } = setup(0.999)
  Object.assign(p, { a: -Math.PI / 2, weapon: 'blade' })
  g.attackRoll = () => 0
  act()
  wait(5000)
  wait(1000)
  const wolf = { ...fox, id: 'wolf', type: 'wolf', x: -0.5, hp: 100, max: 100, anger: null, tameGrace: null }
  g.mobs.push(wolf)
  a.autoFocus = fox.id
  a.autoUntil = g.now + 950
  g.autoAttack(a)
  assert.equal(a.autoLast, wolf)
  assert.ok(wolf.hp < 100)
  assert.equal(fox.hp, fox.max)
  wait(2000)
  g.handle(a, { op: 'act', key: 1, id: fox.id })
  assert.ok(fox.hp < fox.max)
})

test('Gescheiterte Wolfszähmung · Schonfrist gilt auch bei Flucht und nur für den Tierführer', () => {
  const { g, p, fox: wolf, join, act, wait } = setup(0.7)
  const other = join('Ida')
  Object.assign(wolf, { type: 'wolf', hp: 20, max: 56 })
  p.a = other.p.a = -Math.PI / 2
  act()
  wait(5000)
  assert.ok(wolf.flight)
  const target = who => {
    wolf.target = who.id
    return g.enemy(who, wolf.id, 3, undefined, undefined, false, true)
  }
  assert.equal(target(other.p), wolf)
  assert.ok(!target(p))
  g.now += 11999
  assert.ok(!target(p))
  g.now++
  assert.equal(target(p), wolf)
})

test('A severe failure in a sanctuary only makes the animal flee', () => {
  const { p, fox, act, wait } = setup(0.99, 0)
  act()
  wait(5000)
  assert.ok(fox.flight && !fox.anger)
  wait(1500)
  assert.equal(p.hp, 100)
})
test('Species and skill set the odds, requirements and food are checked before charging or training', () => {
  const { g, p, fox, act, wait } = setup()
  assert.equal(odds(p, 'fox'), 38)
  assert.equal(odds(p, 'wolf'), 21)
  assert.equal(odds({ skills: { tame: 100 } }, 'fox'), 90)
  assert.equal(odds({ skills: { tame: 100 } }, 'wolf'), 84)
  assert.equal(odds({ skills: { tame: 100 } }, 'wyrm'), 78)
  assert.ok(odds(p, 'hare') > odds(p, 'wolf'))
  assert.equal(odds(p, 'pinto'), 0)
  p.bag.fish = 0
  act()
  assert.ok(!p.practice?.tame)
  p.bag.fish = 2
  fox.type = 'wolf'
  wait(200)
  act()
  assert.equal(p.bag.fish, 2)
  assert.ok(!p.practice?.tame)
  p.skills.tame = 100
  for (const [type, kind] of Object.entries(species))
    if (kind.tame) {
      const chance = odds(p, type)
      assert.ok(chance > odds({ skills: { tame: kind.need || 0 } }, type) && chance < 100, type)
    }
  fox.type = 'fox'
  g.mobs.unshift({ ...fox, id: 'orc', type: 'orc', x: 1 })
  wait(200)
  act()
  assert.equal(p.bag.fish, 1)
  g.mobs.shift()
  wait(5000)
  assert.equal(fox.trust.owner, p.id)
})
test('Pinch and browser fullscreen gestures stay in the game but forms, scrolling and an existing browser zoom remain usable', () => {
  const callbacks = {},
    classes = new Set()
  const doc = {
    documentElement: { classList: { toggle: (k, on) => (on ? classes.add(k) : classes.delete(k)) } },
    addEventListener: (k, fn, opts) => {
      assert.equal(opts.passive, false)
      callbacks[k] = fn
    },
  }
  const viewport = { scale: 1, addEventListener: (k, fn) => (callbacks[k] = fn) }
  let stops = 0
  const mode = gameGestures(doc, viewport, () => stops++)
  function blocked(type, targets = ['#scene'], count = 1) {
    let result = false
    callbacks[type]({
      type,
      cancelable: true,
      touches: { length: count },
      target: { closest: (selectors) => targets.some((t) => selectors.split(',').includes(t)) },
      preventDefault: () => (result = true),
    })
    return result
  }
  assert.equal(blocked('gesturechange'), false)
  mode.setPlaying(true)
  assert.ok(classes.has('game-input'))
  assert.equal(blocked('touchstart'), true)
  assert.equal(blocked('touchmove', ['#stick']), true)
  assert.equal(blocked('touchmove', ['#hud', '#panel']), false)
  assert.equal(blocked('touchmove', ['#hud', '#panel'], 2), true)
  assert.equal(blocked('touchstart', ['input']), false)
  assert.equal(blocked('gesturestart', []), true)
  viewport.scale = 1.5
  callbacks.resize()
  assert.ok(mode.recovering && classes.has('page-zoom') && !classes.has('game-input'))
  assert.equal(blocked('touchmove', ['#scene'], 2), false)
  viewport.scale = 1
  callbacks.resize()
  assert.equal(stops, 2)
  assert.equal(blocked('gesturechange'), true)
  mode.setPlaying(false)
  assert.equal(classes.size, 0)
})
