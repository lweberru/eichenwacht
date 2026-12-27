import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { arts, starterSupplies, availableSupply } from '../client/martial.js'
import { instructors, practiceTargets } from '../client/martialGrounds.js'
import { teacherFor } from '../client/academy.js'
import { arrowTravel, thresholdWear, weaponKey } from '../client/combat.js'
import { paySupplies } from '../server/academy.js'
import { safe } from '../client/world.js'

const move = (p, o, gap = 0) => Object.assign(p, { a: o.a + Math.PI, x: o.x + Math.sin(o.a) * gap, z: o.z + Math.cos(o.a) * gap })
function setup(group = 'melee', data = { spawns: [] }) {
  const g = new Game(data, { martial: true })
  g.attackRoll = () => 0
  g.now += 720000 - g.now % 1440000
  const p = g.db.players.a || g.create('a', 'Alva')
  const messages = []
  const s = g.login('a', packet => messages.push(packet))
  const send = (op, args) => g.handle(s, { op, ...args })
  const tick = ms => g.tick(Math.min(ms / 1000, 0.05), g.now + ms)
  const target = practiceTargets.find(o => o.group === group)
  const teacher = teacherFor(group)
  const mode = group === 'melee' ? 'blade' : 'archery'
  if (group === 'ranged') p.bag.bow = 1
  send('weapon', { item: mode })
  const strike = art => send('art', { id: target.id, art })
  return { g, p, s, send, tick, messages, teacher, target, strike, mode }
}

test('Both new and returning characters receive exactly one bound grant. An empty pouch survives reload', () => {
  const normal = new Game({ spawns: [] })
  const old = normal.create('a', 'Alva')
  assert.equal(old.artSupplies, undefined)
  assert.ok(!normal.snapshot(normal.login('a', () => true)).entities.some(o => o.instructor || o.type === 'dummy'))
  old.quick = ['sword', 'act8']
  old.bag.arrow = 6
  old.skills.blade = 25
  const { p, g } = setup('melee', structuredClone(normal.db))
  const other = g.create('b', 'Bero')
  assert.deepEqual(p.bag, old.bag)
  assert.deepEqual(p.quick, old.quick)
  assert.equal(p.skills.blade, 25)
  assert.deepEqual(p.arts, ['N01', 'N02', 'F01', 'F02'])
  assert.deepEqual(p.artSupplies, starterSupplies)
  assert.equal(availableSupply(p, 'arrow'), 46)
  assert.ok(paySupplies(p, starterSupplies, () => true))
  assert.deepEqual(p.artSupplies, {})
  assert.deepEqual(other.artSupplies, starterSupplies)
  const loaded = setup('melee', JSON.parse(JSON.stringify(g.db)))
  assert.deepEqual(loaded.p.artSupplies, {})
  assert.equal(loaded.p.bag.arrow, 6)
})

test('Bound charges precede tradeable items, and a failed multi-item payment consumes neither', () => {
  const { p } = setup()
  p.bag.arrow = 15
  const pay = (q, cost) => {
    if (!Object.entries(cost).every(([k, n]) => q.bag[k] >= n)) return false
    for (const [k, n] of Object.entries(cost)) q.bag[k] -= n
    return true
  }
  assert.equal(paySupplies(p, { arrow: 41, masterTip: 1 }, pay), false)
  assert.deepEqual(p.artSupplies, starterSupplies)
  assert.equal(p.bag.arrow, 15)
  assert.ok(paySupplies(p, { arrow: 42, fireTip: 2 }, pay))
  assert.equal(p.bag.arrow, 13)
  assert.equal(p.artSupplies.fireTip, 3)
  assert.ok(!p.artSupplies.arrow)
})

for (const group of ['melee', 'ranged']) {
  const melee = group === 'melee'
  const first = melee ? 'N01' : 'F01', stance = melee ? 'N02' : 'F02', third = melee ? 'N03' : 'F03'
  test(group + ' · only this instructor accepts tuition in range. No free or duplicate unlocks', () => {
    const { p, g, s, send, tick, teacher, messages, mode } = setup(group)
    const lessons = Object.entries(arts).filter(([, a]) => a.group === group && a.learn.gold)
    assert.equal(lessons.length, 13)
    p.bag.gold = 638
    p.skills[mode] = 65
    move(p, instructors.find(t => t !== teacher))
    send('act', { key: 0, id: teacher.id })
    assert.ok(!messages.some(m => m.instructor))
    for (const [art] of lessons) send('learnArt', { art, teacher: teacher.id })
    assert.equal(p.bag.gold, 638)
    move(p, teacher, 2.5)
    send('learnArt', { art: third })
    assert.equal(p.bag.gold, 638)
    move(p, teacher, 1)
    tick(200)
    send('act', { key: 0, id: teacher.id })
    assert.ok(messages.some(m => m.instructor === teacher.id))
    assert.ok(g.snapshot(s).entities.some(o => o.id === teacher.id && o.instructor))
    p.skills[mode] = 3
    send('learnArt', { art: third })
    assert.equal(p.bag.gold, 638)
    p.skills[mode] = 65
    for (const [art] of lessons) {
      send('learnArt', { art })
      send('learnArt', { art })
      assert.ok(p.arts.includes(art))
    }
    assert.equal(p.bag.gold || 0, 0)
    assert.equal(p.arts.length, 17)
  })

  test(group + ' · unlimited attempts, at most five training awards, no loot, private persistent results', () => {
    const { p, s, g, send, tick, mode, target } = setup(group)
    move(p, target, melee ? 2 : 8)
    assert.ok(safe(p))
    const attack = () => {
      send('act', { key: 1, id: target.id })
      tick(1600)
    }
    g.attackRoll = () => 1
    attack()
    g.attackRoll = () => 0
    for (let i = 0; i < 5; i++) attack()
    const earned = JSON.stringify([p.skills, p.practice, p.training])
    assert.ok(p.practice?.[mode] || p.skills[mode])
    for (let i = 0; i < 3; i++) attack()
    assert.equal(JSON.stringify([p.skills, p.practice, p.training]), earned)
    const result = g.snapshot(s).entities.find(o => o.id === target.id)
    assert.equal(result.tries, 9)
    assert.equal(result.hits, 8)
    assert.ok(result.total > result.damage && result.damage > 0)
    assert.equal(g.db.loot.length, 0)
    assert.deepEqual(p.artSupplies, starterSupplies)
    const other = g.create('b', 'Bero')
    move(other, target)
    const session = g.login('b', () => true)
    assert.ok(!g.snapshot(session).entities.find(o => o.id === target.id).hits)
    const restored = setup(group, JSON.parse(JSON.stringify(g.db)))
    assert.equal(restored.p.artPractice[target.id].hits, 8)
  })

  test(group + ' · full introduction uses real cooldowns and costs. Travel and projectile timing are respected', () => {
    const { p, s, g, mode, teacher, target, strike, send, tick } = setup(group)
    move(p, teacher)
    p.skills[mode] = 4
    p.bag.gold = 12
    send('learnArt', { art: third })
    move(p, target, melee ? 2 : 8)
    strike(stance)
    tick(100)
    assert.ok(p.artPractice[target.id][stance])
    tick(600)
    strike(first)
    tick(arts[first].windup)
    if (!melee) {
      assert.ok(!p.artPractice[target.id].hits)
      tick(arrowTravel)
    }
    assert.equal(p.artPractice[target.id].hits, 1)
    assert.ok(p.artPractice[target.id][first])
    tick(600)
    move(p, target, 6)
    strike(third)
    assert.equal(s.art?.id, third)
    tick(arts[third].windup)
    tick(melee ? 300 : arrowTravel)
    assert.ok(p.artPractice[target.id][third])
    assert.equal(p.artPractice[target.id].hits, 2)
    assert.equal(p.artSupplies[melee ? 'powerBalm' : 'fireTip'], melee ? 9 : 4)
    assert.equal(p.artSupplies[melee ? 'weaponOil' : 'arrow'], melee ? 14 : 39)
    assert.ok(p.cooldowns[third] > g.now)
    assert.ok(!g.mobs.some(o => o.type === 'dummy'))
  })
}

test('A worn weapon blocks the new attacks. A stance and normal attack still work', () => {
  const { p, s, send, tick, strike, target } = setup()
  move(p, target, 2)
  p.wear = { [weaponKey(p)]: thresholdWear }
  strike('N01')
  assert.ok(!s.art)
  strike('N02')
  tick(600)
  assert.equal(p.artSupplies.leatherWrap, 9)
  send('act', { key: 1, id: target.id })
  assert.equal(p.artPractice[target.id].hits, 1)
})

test('Old special shots consume a bound arrow and retain the original wear exemption', () => {
  const { p, send } = setup('ranged')
  p.bag.arrow = 2
  send('act', { key: 1, special: 0 })
  assert.equal(p.bag.arrow, 2)
  assert.equal(p.artSupplies.arrow, 39)
  assert.equal(p.wear?.[weaponKey(p)] || 0, 0)
})

test('Manual study works in the wild for both schools. Failed attempts retain the exact volume', () => {
  const { p, send } = setup()
  Object.assign(p, { x: 60, z: 60 })
  for (const [id, art] of Object.entries(arts)) {
    const book = Object.keys(art.learn).find(k => k !== 'gold')
    if (!book) continue
    const skill = art.group === 'melee' ? 'axe' : 'crossbow'
    p.skills[skill] = art.rank - 1
    p.bag[book] = 2
    send('learnArt', { art: id })
    assert.equal(p.bag[book], 2)
    assert.ok(!p.arts.includes(id))
    p.skills[skill]++
    send('learnArt', { art: id })
    send('learnArt', { art: id })
    assert.equal(p.bag[book], 1)
    assert.ok(p.arts.includes(id))
  }
  assert.equal(p.arts.length, 24)
})

test('Battle cries work with a dull blade. Practising an attack does not add wear', () => {
  const { p, s, g, tick, target, strike } = setup()
  move(p, target, 2)
  p.wear = { [weaponKey(p)]: thresholdWear - 1 }
  strike('N01')
  tick(900)
  assert.equal(p.wear[weaponKey(p)], thresholdWear - 1)
  Object.assign(p, { x: 60, z: 60 })
  p.skills.blade = 30
  p.wear[weaponKey(p)] = thresholdWear
  p.arts.push('N19')
  Object.assign(p.bag, { battlePowder: 1, bloodEssence: 1 })
  g.mobs.push({ type: 'bear', id: 'bear', x: 60, z: 62, hp: 100, max: 100 })
  g.handle(s, { op: 'art', art: 'N19', id: 'bear' })
  assert.equal(s.art?.id, 'N19')
})

test('At Elara’s side the selected bullseye keeps the attack button, and both weapons record impacts', async () => {
  const { interactionIcon, primaryButton } = await import('../client/strikepad.js')
  const { p, s, g, send, tick, teacher, target } = setup('ranged')
  Object.assign(p, { x: teacher.x + 1.4, z: teacher.z + 0.5 })
  p.a = Math.atan2(target.x-p.x,target.z-p.z)
  p.skills.crossbow = 40
  p.bag.crossbow = 1
  const b = { dataset: {}, setAttribute() {} }
  for (const [i, mode] of ['archery', 'crossbow'].entries()) {
    send('weapon', { item: mode })
    tick(1500)
    const state = g.snapshot(s)
    assert.equal(state.me.weapon, mode)
    const selected = state.entities.find(o => o.id === target.id)
    assert.equal(interactionIcon(state, teacher), 'chat')
    const icon = interactionIcon(state, teacher, false, selected)
    primaryButton({ firstElementChild: b }, state, icon, teacher.name, k => k)
    assert.equal(b.dataset.act, '1')
    send('act', { key: +b.dataset.act, id: selected.id })
    assert.equal(p.artPractice?.[target.id]?.hits || 0, i)
    const shot = g.projectiles.pending.find(q => q.at > g.now)
    assert.ok(shot)
    tick(shot.at - g.now)
    assert.equal(p.artPractice[target.id].hits, i + 1)
  }
})
