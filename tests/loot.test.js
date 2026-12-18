import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { monsterSource, treasure } from '../server/rewards.js'
import { gear, slots, prepare, bonuses } from '../client/gear.js'
import { bosses, favored, rates, relicId, totalChance, crownTier } from '../client/finds.js'
import { species, floors } from '../client/depths.js'
import { recipes, price, names } from '../client/world.js'
import { chapters, palace, court } from '../client/crown.js'
import { chroniclePanel } from '../client/chronicle.js'
import { potionPower, regeneration, healingPower } from '../client/vitals.js'
import { guide } from '../client/fieldguide.js'
import { ranking } from '../server/survival.js'

function character(g, key) {
  const p = g.db.players[key] || g.create(key, key)
  const messages = []
  const s = g.login(key, (m) => messages.push(m))
  function send(op, body = {}) {
    g.now += 200
    g.handle(s, { op, ...body })
  }
  return {
    p,
    s,
    messages,
    send,
    personal: () => messages.filter((m) => m.pickup).map((m) => m.pickup),
    news: () => messages.filter((m) => m.discovery).map((m) => m.discovery),
  }
}
const sequence =
  (...values) =>
  () =>
    values.shift() ?? 0.99

test('Every ticket in every loot table pays exactly its advertised tier or nothing, never twice', () => {
  for (const [key, row] of Object.entries(rates)) {
    const counts = [0, 0, 0, 0, 0]
    assert(totalChance(key) <= 10000)
    for (let n = 0; n < 10000; n++) {
      const bag = {}
      const v = treasure(bag, key, sequence((n + 0.5) / 10000), 'dragon')
      if (v) counts[v.tier - 1]++
      assert.equal(Object.keys(bag).length, v ? 1 : 0)
    }
    assert.deepEqual(counts, row, key)
    if (key !== 'boss') assert.equal(row[4], 0)
    if (!['boss', 'warden', 'vaultGuard'].includes(key)) assert.equal(row[3], 0)
  }
  assert.deepEqual(rates.boss, [6780, 2500, 600, 100, 20])
  assert.deepEqual(rates.warden, [1450, 490, 50, 10, 0])
  assert.deepEqual(rates.vaultGuard, [2000, 880, 100, 20, 0])
  assert.equal(totalChance('series'), 10000)
  assert.equal(totalChance('order'), 500)
  assert.equal(totalChance('champion'), 1600)
})
test('Every damaging species has a themed pool, peaceful animals never roll, and dungeon grades and surface levels matter', () => {
  for (const [type, kind] of Object.entries(species)) {
    if (!kind.dmg) {
      assert.equal(monsterSource({ type }), undefined)
      continue
    }
    assert.ok(
      favored[type].every((k) => slots[k]?.length === 5),
      type,
    )
    const source = monsterSource({ type, level: 4 })
    for (const [index, slot] of favored[type].entries()) {
      const roll = sequence(0, 0.599999, (index + 0.5) / favored[type].length)
      assert.equal(treasure({}, source, roll, type).slot, slot)
    }
  }
  assert.equal(treasure({}, 'elite4', sequence(0, 0.6, 0), 'drake').slot, 'axe')
  assert.deepEqual(
    [1, 2, 3, 4].map((level) => totalChance(monsterSource({ type: 'wolf', level }))),
    [50, 150, 230, 350],
  )
  assert.deepEqual(
    [1, 2, 3, 4].map((level) => totalChance(monsterSource({ type: 'orcChief', level }))),
    [50, 500, 700, 900],
  )
  assert.equal(monsterSource({ type: 'dragon', eventId: 'flight', x: 0, z: 30 }), 'elite3')
  for (const d of floors) {
    assert.equal(totalChance(monsterSource({ type: 'bat', x: d.x, z: 0 })), 300 + 100 * d.grade)
    assert.equal(monsterSource({ type: 'warden', x: d.x, z: 0 }), d.vault ? 'vaultGuard' : 'warden')
  }
  assert.equal(monsterSource({ type: 'orc', elite: 'champion' }), 'champion')
  assert.equal(monsterSource({ type: 'wyrm', elite: 'boss' }), 'boss')
  const page = guide('finds', () => '', {})
  assert.match(page, /Beute|Weltboss/)
  assert(!page.includes('undefined'))
})
test('One personal equipment roll per nearby teammate, even a healer. Only public finds reveal a name, item and source', () => {
  const g = new Game({ spawns: [] })
  const a = character(g, 'Asta'),
    b = character(g, 'Birk'),
    c = character(g, 'Cara'),
    d = character(g, 'Dorn'),
    e = character(g, 'Ella')
  const point = { x: 148, z: -203 }
  for (const { p } of [a, b, c, d, e]) Object.assign(p, point, { team: 'one' })
  c.p.z += 19
  d.s.away = true
  delete e.p.team
  const m = { ...point, id: 'mob', type: 'wolf', level: 4, hp: 3, max: 30, seconds: 20 }
  // Killer misses, unarmed teammate gets epic boots. No further rolls on a repeated hit.
  const rolls = [0.999, 0, 0, 0]
  g.lootRoll = () => {
    assert.ok(rolls.length)
    return rolls.shift()
  }
  g.hit(a.p, m, 5)
  g.hit(a.p, m, 5)
  assert.equal(rolls.length, 0)
  assert.equal(a.p.bag.boots3, undefined)
  assert.equal(b.p.bag.boots3, 1)
  assert.equal(a.p.bag.ore, 1)
  assert.equal(b.p.bag.ore, undefined)
  assert.deepEqual(a.personal()[0].items, { gold: 5, ore: 1 })
  assert.deepEqual(b.personal()[0].items, { gold: 4, boots3: 1 })
  for (const player of [c, d, e]) assert.equal(player.personal().length, 0)
  for (const player of [a, b, c, e])
    assert.deepEqual(player.news(), [{ player: 'Birk', item: 'boots3', from: 'Waldwolf' }])
  e.send('discovery', { player: 'Ella', item: 'boots4' })
  e.send('pickup', { items: { boots4: 1 } })
  assert.equal(e.p.bag.boots4, undefined)
  assert.equal(a.news().length, 1)
})
test('Rare items stay private and equipping a legendary item or reconnecting cannot trigger a banner', () => {
  const g = new Game({ spawns: [] }),
    a = character(g, 'Fara'),
    b = character(g, 'Gerd')
  g.lootRoll = () => 0
  g.hit(a.p, { x: 2, z: 5, type: 'wolf', level: 1, hp: 1, id: 'wolf', seconds: 10 }, 5)
  assert.equal(a.p.bag.boots2, 1)
  assert.deepEqual(b.personal(), [])
  a.p.bag.helm4 = 1
  a.p.skills.blade = a.p.skills.armoring = 85
  a.send('equip', { item: 'helm4' })
  assert.deepEqual(b.news(), [])
  const copy = new Game(structuredClone(g.db))
  const again = character(copy, 'Fara')
  assert.equal(again.p.bag.boots2, 1)
  assert.deepEqual(again.personal(), [])
  assert.deepEqual(again.news(), [])
})
test('The default terrain can host every boss, whose only mythic drop is its own ring', () => {
  const g = new Game({})
  const keys = Object.keys(bosses)
  for (const [i, type] of keys.entries()) {
    const m = g.hunts.spawn(
      'boss',
      sequence(
        (i + 0.5) / keys.length,
        ...Array.from({ length: 160 }, (_, j) => ((j * 79 + 21) % 163) / 163),
      ),
    )
    assert.equal(m?.type, type)
    const v = treasure({}, monsterSource(m), () => 0, type)
    assert.equal(v.id, relicId(type))
    assert.equal(v.tier, 5)
    assert.equal(names[v.id], v.name)
    assert.ok(!recipes[v.id] && !price[v.id])
    assert.equal(treasure({}, 'boss', () => 0.002, type).tier, 4)
    g.hunts.remove(m, 'expired')
  }
})
test('Eight exclusive ring powers require 85 resistance and cannot stack or exceed the ranking budget', () => {
  const g = new Game({ spawns: [] }),
    { p } = character(g, 'Heide')
  const effects = {
    dragon: () => potionPower(p, 'mana'),
    golem: () => regeneration(p).sp,
    troll: () => potionPower(p, 'energy'),
    wyrm: () => regeneration(p).mp,
    orcChief: () => potionPower(p, 'potion'),
    drake: () => healingPower(p, 'chorus'),
    bear: () => regeneration(p).hp,
    treant: () => healingPower(p, 'heal'),
  }
  const read = () => Object.fromEntries(Object.entries(effects).map(([k, fn]) => [k, fn()]))
  const base = read()
  for (const type of Object.keys(bosses)) {
    const v = gear[relicId(type)]
    p.bag[v.id] = 1
    p.skills.resist = 84
    assert.equal(prepare(p, v), false)
    p.skills.resist = 85
    assert.ok(prepare(p, v))
    assert.equal(bonuses(p).attack, 5)
    assert.equal(ranking(g)[0].gear, 10)
    const now = read()
    assert.deepEqual(
      Object.keys(now).filter((k) => now[k] > base[k]),
      [type],
    )
  }
  p.skills.resist = 0
  assert.deepEqual(read(), base)
})
test('Only a successful hand-in can roll for a contract. A side story always adds rare or epic equipment at its end', () => {
  const g = new Game({ spawns: [] }),
    a = character(g, 'Ilka')
  const n = g.quests.people.find((v) => v.id === 'mira')
  Object.assign(a.p, {
    x: n.x,
    z: n.z,
    quests: [{ id: 'one', npc: n.id, item: 'herb', count: 1, done: 0, reward: { gold: 3 } }],
  })
  g.lootRoll = () => 0
  const msg = { action: 'turnIn', id: 'one', npc: n.id, reward: { armor4: 1 } }
  a.send('quest', msg)
  assert.equal(a.personal().length, 0)
  a.p.quests[0].done = 1
  a.send('quest', msg)
  a.send('quest', msg)
  assert.equal(a.p.bag.axe3, 1)
  assert.equal(a.p.bag.armor4, undefined)
  assert.equal(a.news().length, 1)
  g.lootRoll = () => 0.99999
  a.p.journeys = { cargo: { step: 3, counts: [1], bonus: true, route: 0 } }
  for (let i = 0; i < 2; i++) a.send('journey', { series: 'cargo', step: 3 })
  assert.equal(a.personal().length, 2)
  assert.equal(a.p.bag.bracers2, 1)
  assert.equal(a.p.bag.armor, 1)
  assert.equal(a.p.bag.ruby, 1)
  assert.equal(a.news().length, 1)
})
test('Royal gift is available after either ending and historical endings, selected once even across save and reconnect', () => {
  for (const ending of [0, 1, 'original']) {
    let g = new Game({ spawns: [] })
    let a = character(g, 'Janna')
    const id = slots.helm[crownTier]
    a.send('claimCrown', { item: id })
    assert(!a.p.bag[id])
    if (ending === 'original') {
      a.p.crown = { stage: 9, ending: 1 }
      g = new Game(structuredClone(g.db))
      a = character(g, 'Janna')
    } else {
      const stage = chapters.length - 1
      Object.assign(a.p, { crown: { stage }, room: palace, x: court[0].x, z: court[0].z })
      a.send('chapter', { stage, choice: ending })
      assert.equal(a.p.bag.gold, 510)
      assert.equal(a.p.crown.ending, ending)
    }
    const panel = () =>
      chroniclePanel(
        a.p,
        '',
        () => '',
        () => '',
      )
    assert.equal((panel().match(/data-op="claimCrown"/g) || []).length, 18)
    for (const bad of [
      '__proto__',
      null,
      [id],
      'sigil_bear',
      'armor',
      'helm2',
      slots.helm[crownTier === 3 ? 4 : 3],
    ])
      a.send('claimCrown', { item: bad })
    assert.equal(a.p.crown.gift, undefined)
    a.send('claimCrown', { item: id })
    a.send('claimCrown', { item: id })
    assert.equal(a.p.bag[id], 1)
    assert.equal(a.news().length, 1)
    assert(!panel().includes('data-op="claimCrown"'))
    delete a.p.bag[id]
    const again = character(new Game(structuredClone(g.db)), 'Janna')
    again.send('claimCrown', { item: id })
    assert.equal(again.p.bag[id], undefined)
    assert.equal(again.p.crown.gift, id)
    assert.equal(again.news().length, 0)
  }
})
