import { finishFlights } from './flights.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import { Game } from '../server/game.js'
import { spoils, treasure } from '../server/rewards.js'
import { strength } from '../server/frontier.js'
import { camps, danger, startingRadius } from '../client/frontier.js'
import { localObjects, clear, nearby, safe, names, recipes, spells } from '../client/world.js'
import { spellStatus } from '../client/spellRack.js'
import { contents } from '../client/loadout.js'
import { categories, entries, assign, orderedSpells } from '../client/bindings.js'
import { fieldMagic } from '../client/elements.js'
import { techniques } from '../client/combat.js'
import { art } from '../client/itemArt.js'
import {
  binding,
  shortcut,
  spellKeys,
  editor,
  defaults,
  picker,
  refreshBar,
} from '../client/shortcuts.js'
import { model, animal } from '../client/models.js'
import { species } from '../client/depths.js'

test('Four surface bands change spawn health and actual incoming damage, with no scaling inside dungeons', () => {
  const g = new Game(),
    p = g.create('one', 'Marlis')
  g.login('one', () => {})
  const mobs = g.mobs.filter((m) => m.type === 'wolf')
  for (const [i, r] of [30, 85, 210, 300].entries()) {
    const stats = strength({ x: r, z: 0, type: 'wolf' })
    const m = mobs.find((m) => m.level === i + 1)
    assert.ok(m)
    assert.equal(danger({ x: r, z: 0 }), i + 1)
    assert.equal(m.max, stats.max)
    assert.equal(m.hp, [50, 79, 118, 166][i])
    g.mobs = [m]
    Object.assign(p, { x: m.x, z: m.z, hp: 100 })
    g.tick(0.05, g.now + 100)
    assert.equal(100 - p.hp, [5, 12, 17, 22][i])
  }
  const early = {}
  const source = spoils(early, { type: 'wyrm', level: 1 }, false, () => 0)
  assert.equal(source, 'wild')
  assert.equal(treasure(early, source, () => 0, 'wyrm').tier, 2)
  assert.equal(early.core, undefined)
  assert.deepEqual(strength({ x: 500, z: 3, type: 'spider' }), {
    max: species.spider.hp,
    strike: species.spider.dmg,
    grade: 1,
  })
  const near = mobs.find((m) => m.level === 2)
  Object.assign(near, { x: 86, z: 0, base: { x: 86, z: 0 }, target: p.id })
  Object.assign(p, { x: 84.9, z: 0, hp: 100 })
  g.mobs = [near]
  g.tick(0.05, g.now + 3000)
  assert.equal(p.hp, 100)
  assert.ok(!near.target)
})
test('Orc strongholds use free land, have physical defences, loot and increasing populations. Edits survive upgrades.', () => {
  const g = new Game()
  for (const c of camps) {
    const guards = g.mobs.filter((m) => m.point.startsWith('orc-' + c.id + '-'))
    assert.equal(guards.length, c.level + 2)
    assert.equal(guards.filter((m) => m.type === 'orcChief').length, 1)
    assert.ok(guards.every((m) => clear(m, nearby(m)) && !safe(m) && m.level === c.level))
    const site = localObjects(c, 8)
    for (const type of ['lodge', 'watch', 'brazier', 'cache', 'standard', 'stake']) {
      const o = site.find((o) => o.type === type)
      assert.ok(o)
      const shape = model(o)
      assert.ok(shape.geometry.attributes.position.count > 0)
      assert.ok(shape.geometry.attributes.position.array.every(Number.isFinite))
      if (type !== 'cache') assert.equal(clear(o, nearby(o)), false)
      else assert.equal(clear(o, nearby(o)), true)
    }
    for (let z = 2; z < 8; z += 0.2) {
      const p = { x: c.x, z: c.z + z }
      assert.ok(clear(p, nearby(p)))
    }
  }
  const original = g.db.spawns.filter((p) => !p.id.startsWith('orc-'))
  const upgraded = new Game({
    landscapeVersion: 3,
    faunaVersion: 1,
    herdVersion: 1,
    waterFaunaVersion: 2,
    encounterVersion: 1,
    spawns: structuredClone(original),
  })
  assert.deepEqual(upgraded.db.spawns.slice(0, original.length), original)
  assert.equal(upgraded.db.spawns.length, original.length + 15)
  upgraded.db.spawns.pop()
  assert.deepEqual(new Game(structuredClone(upgraded.db)).db.spawns, upgraded.db.spawns)
  assert.equal(new Game({ spawns: [] }).mobs.length, 0)
})
for (const [kind, count, gold] of [
  ['dragons', 3, 145],
  ['frost', 5, 95],
]) {
  test(
    kind + ' calls everyone, stays clear of the starting area, fights and pays contributing characters',
    () => {
      const g = new Game({ spawns: [] }),
        p = g.create('one', 'Marlis'),
        q = g.create('two', 'Kuno')
      const log = []
      for (const id of ['one', 'two']) g.login(id, (m) => log.push(m))
      assert.equal(g.events.start(kind), undefined)
      const e = g.events.data.active
      assert.equal(log.filter((m) => m.worldMessage?.phase === 'start').length, 2)
      assert.ok(e.route.every((r) => Math.hypot(r.x, r.z) >= startingRadius + 18 && !safe(r)))
      assert.equal(e.members.length, count)
      const leader = e.members[0]
      Object.assign(p, { x: leader.x, z: leader.z })
      g.tick(0.05, g.now + 50)
      finishFlights(g)
      assert.ok(p.hp < 100)
      if (kind === 'dragons') {
        assert.equal(leader.type, 'dragon')
        const dragon = animal(leader.type)
        dragon.animate(1, 0.2, 0.3)
        assert.ok(dragon.scale.x > 2)
        assert.ok(log.some((m) => m.fx === 'fire'))
      }
      for (const m of e.members) g.hit(p, m, m.max)
      assert.equal(e.wave, 2)
      g.tick(0.05, e.arrival)
      let afterLoot
      const reward = g.teams.reward.bind(g.teams)
      g.teams.reward = (...args) => {
        reward(...args)
        afterLoot = { ...p.bag }
      }
      for (const m of e.members) g.hit(p, m, m.max)
      assert.equal(g.events.snapshot(), null)
      assert.equal(q.bag.gold, 10)
      assert.ok(afterLoot.gold > 10)
      assert.equal(p.bag.gold, afterLoot.gold + gold)
      assert.equal(p.bag.rune, (afterLoot.rune || 0) + 1)
      assert.equal(g.mobs.length, 0)
    },
  )
}
test('Hotkeys persist per character. Reserved spells and equipment still require mastery and ownership to use.', () => {
  const g = new Game({ spawns: [] }),
    p = g.create('one', 'Marlis'),
    q = g.create('two', 'Kuno')
  const s = g.login('one', () => {})
  function bind(slot, item) {
    g.handle(s, { op: 'bind', slot, item })
  }
  for (const [slot, item] of [
    [0, 'fire'],
    [9, 'heal'],
    ['1', 'fire'],
    [1, 'field.heal'],
    [2, 'craft.missing'],
    [2, 'tech.blade.7'],
    [3, '__proto__'],
    [3, {}],
    [4, 'act0'],
  ])
    bind(slot, item)
  assert.equal(p.quick, undefined)
  bind(3, 'bow2')
  bind(2, 'ward')
  assert.equal(binding(p, 2), 'ward')
  assert.equal(shortcut(p, 'ward').locked, true)
  assert.equal(shortcut(p, 'bow2').locked, true)
  p.bag.bow2 = 1
  p.bag.shard = 2
  p.weapon = 'magic'
  const mana = p.mp
  for (const learned of [false, true]) {
    if (learned) p.book.push('ward')
    assert.equal(shortcut(p, 'ward').locked, true)
    assert.equal(shortcut(p, 'bow2').locked, true)
    g.handle(s, { op: 'equip', item: 'bow2' })
    g.now += 200
    g.handle(s, { op: 'cast', spell: 'ward' })
    assert.equal(p.weapon, 'magic')
    assert.equal(p.mp, mana)
    assert.equal(p.bag.shard, 2)
  }
  p.skills.archery = 25
  p.skills.magic = 8
  assert.equal(shortcut(p, 'ward').locked, false)
  assert.equal(shortcut(p, 'bow2').locked, false)
  g.now += 200
  g.handle(s, { op: 'cast', spell: 'ward' })
  assert.equal(p.bag.shard, 1)
  bind(8, 'heal')
  assert.match(editor(p), /Regenläufer/)
  assert.equal(spellKeys(p, 'fire'), ' · F')
  assert.equal(spellKeys(p, 'heal'), ' · R / 8')
  const r = new Game(structuredClone(g.db)).db.players.one
  assert.equal(binding(q, 2), 'ranged')
  assert.equal(binding(r, 2), 'ward')
  assert.equal(binding(r, 3), 'bow2')
  assert.equal(shortcut(r, binding(r, 3)).locked, false)
  delete r.bag.bow2
  assert.equal(shortcut(r, binding(r, 3)).locked, true)
  g.handle(s, { op: 'resetKeys' })
  assert.deepEqual(
    defaults.map((_, i) => binding(p, i + 1)),
    defaults,
  )
})

test('All spells, items, techniques and recipes can be assigned without using them', () => {
  const g = new Game({ spawns: [] })
  const p = g.create('one', 'Marlis')
  const before = structuredClone(p.bag)
  const icon = () => '<svg></svg>'
  const options = categories.map((group) => editor(p, 1, group, icon)).join('')
  assert.doesNotMatch(options, /undefined|NaN/)
  const expected = [
    ...Object.keys(spells),
    ...Object.keys(names).map((k) => (k === 'potion' ? 'act8' : k)),
    ...Object.keys(recipes).map((k) => 'craft.' + k),
    ...Object.entries(techniques).flatMap(([k, list]) => list.map((_, i) => 'tech.' + k + '.' + i)),
  ]
  for (const key of expected) assert.ok(options.includes('data-choice-key="' + key + '"'), key)
  for (const { key, image } of categories.flatMap(entries)) {
    assert.equal(assign(p, 1, key), true)
    assert.equal(binding(p, 1), key)
    assert.equal(shortcut(p, key).key, key)
    if (image) assert.match(art(image), /background-image/, key)
    assert.doesNotMatch(picker(p, key, icon), /undefined|NaN/, key)
  }
  assert.deepEqual(p.bag, before)
  for (const k of Object.keys(names)) assert.match(art(k), /background-image/, k)
  assert.equal(new Set(Object.keys(spells).map(art)).size, Object.keys(spells).length)
})
test('Legacy terrain slots cast directly with the regular cooldown and cannot be assigned again', () => {
  const p = new Game({ spawns: [] }).create('one', 'Marlis')
  for (const key of Object.keys(fieldMagic)) {
    const saved = 'field.' + key
    p.quick = { 1: saved }
    assert.equal(binding(p, 1), key)
    assert.equal(assign(p, 1, saved), false)
    assert.doesNotMatch(picker(p, key, () => ''), /field\.|Gelände/)
  }
  p.quick = { 1: 'field.fire' }
  assign(p, 2, 'fire')
  const buttons = defaults.map(() => ({ dataset: {}, setAttribute() {}, classList: { toggle() {} } }))
  p.cooldowns = { fire: 3800 }
  refreshBar({ children: buttons }, p, () => '', 1000)
  assert.equal(buttons[0].dataset.timer, '3s')
  assert.equal(buttons[1].dataset.timer, buttons[0].dataset.timer)
  assert.doesNotMatch(buttons[0].innerHTML, /action-badge/)
  assert.doesNotMatch(buttons[1].innerHTML, /action-badge/)
  refreshBar({ children: buttons }, p, () => '', 4000)
  assert.equal(buttons[0].dataset.timer, '')
})

test('Default shortcuts draw equipment and use stock without triggering an attack, spell or gathering', () => {
  const g = new Game({ spawns: [] })
  const p = g.create('one', 'Marlis')
  const moves = defaults.map((k) => shortcut(p, k))
  assert.equal(moves.length, 8)
  assert.ok(
    moves.every((v) => !v.spell && !v.field && v.special === undefined && (!v.action || v.action === 8)),
  )
  assert.deepEqual(
    moves.slice(0, 3).map((v) => v.switchTo),
    ['blade', 'archery', 'magic'],
  )
  assert.equal(moves[1].locked, true)
  assert.deepEqual(
    moves.slice(3).map((v) => v.image),
    ['potion', 'mana', 'bandage', 'bread', 'torch'],
  )
  Object.assign(p.bag, { bow4: 1, crossbow: 1 })
  assert.ok(shortcut(p, 'ranged').locked)
  p.equipment.ranged = 'crossbow'
  assert.equal(shortcut(p, 'ranged').switchTo, 'crossbow')
  p.skills.archery = 70
  assert.equal(shortcut(p, 'ranged').image, 'crossbow')
  p.equipment.ranged = 'bow4'
  assert.equal(shortcut(p, 'ranged').image, 'bow4')
  p.quick = { 2: 'heal', 5: 'act1', 7: 'field.fire' }
  assert.equal(binding(p, 2), 'heal')
  assert.equal(binding(p, 5), 'act1')
  assert.equal(binding(p, 7), 'fire')
  assert.equal(binding(p, 8), 'torch')
})

test('Toolbar swaps and spell reordering persist independently per hero and exclude unlearned spells', () => {
  const g = new Game({ spawns: [] })
  const p = g.create('one', 'Marlis'),
    q = g.create('two', 'Wiebke')
  const s = g.login('one', () => {})
  assert.deepEqual(orderedSpells(p), ['fire', 'heal'])
  g.handle(s, { op: 'moveSpell', from: 'firewall', to: 'fire' })
  g.handle(s, { op: 'addRackSpell', spell: 'firewall' })
  assert.equal(p.spellRack, undefined)
  p.book.push('firewall')
  const before = orderedSpells(p)
  assert.deepEqual(before, ['fire', 'firewall', 'heal'])
  for (const bad of ['__proto__', null, {}, 'field.fire', 'missing']) {
    g.handle(s, { op: 'moveSpell', from: 'heal', to: bad })
    g.handle(s, { op: 'moveSpell', from: bad, to: 'heal' })
  }
  for (const i of [0, 9, '1', 1.25, {}, null]) {
    g.handle(s, { op: 'swapKeys', from: 1, to: i })
    g.handle(s, { op: 'swapKeys', from: i, to: 1 })
  }
  assert.ok(!p.spellRack && !p.quick)
  const bag = structuredClone(p.bag),
    mana = p.mp
  p.quick = { 1: 'field.fire' }
  g.handle(s, { op: 'swapKeys', from: 1, to: 8 })
  g.handle(s, { op: 'moveSpell', from: 'firewall', to: 'fire' })
  const r = new Game(structuredClone(g.db)).db.players.one
  assert.equal(binding(r, 8), 'fire')
  assert.equal(binding(r, 1), 'torch')
  assert.deepEqual(orderedSpells(r), ['firewall', ...before.filter((k) => k !== 'firewall')])
  assert.deepEqual(orderedSpells(q), ['fire', 'heal'])
  assert.equal(binding(q, 1), 'blade')
  assert.deepEqual(p.bag, bag)
  assert.equal(p.mp, mana)
  assert.deepEqual(p.book, ['fire', 'heal', 'firewall'])
  g.handle(s, { op: 'resetKeys' })
  assert.equal(orderedSpells(p)[0], 'firewall')
  g.handle(s, { op: 'resetSpells' })
  assert.deepEqual(orderedSpells(p), before)
  p.spellRack = ['heal', 'heal', 'removed', 'fire']
  assert.deepEqual(orderedSpells(p), ['fire', 'heal'])
})

test('Drawer shows missing reagents, learning, rank, mana and shared recovery including admin testing', () => {
  const p = new Game({ spawns: [] }).create('one', 'Marlis')
  assert.equal(spellStatus(p, 'firewall', 0).reason, 'Bei Alrik lernen')
  p.book.push('firewall')
  assert.match(spellStatus(p, 'firewall', 0).reason, /Magie/)
  p.skills.magic = 100
  p.bag = {}
  assert.match(spellStatus(p, 'firewall', 0).reason, /Fehlt/)
  p.freeCombat = true
  assert.equal(spellStatus(p, 'firewall', 0).reason, '')
  p.mp = 0
  assert.match(spellStatus(p, 'firewall', 0).reason, /Mana/)
  p.cooldowns = { firewall: 3700 }
  assert.equal(spellStatus(p, 'firewall', 1500).wait, 3)
})

test('Inventory filters partition the complete catalogue, match effects and preserve a lit last torch', () => {
  const p = new Game({ spawns: [] }).create('one', 'Marlis')
  p.bag = Object.fromEntries(Object.keys(names).map((k) => [k, 1]))
  p.bag.ore = 404
  const all = contents(p, 0)
  const grouped = ['Waffen', 'Schutz', 'Vorräte', 'Kräuter', 'Rohstoffe', 'Rollen', 'Sonstiges'].flatMap(
    (group) => contents(p, 0, { group }),
  )
  assert.deepEqual(all, grouped)
  assert.deepEqual(new Set(all), new Set(Object.keys(names)))
  assert.equal(contents(p, 0, { sort: 'Menge' })[0], 'ore')
  assert.ok(contents(p, 0, { search: 'baren' }).includes('might'))
  assert.ok(contents(p, 0, { group: 'Vorräte', search: 'Mana' }).includes('mana'))
  assert.ok(contents(p, 0, { search: 'legendär bogen' }).includes('bow4'))
  assert.ok(!contents(p, 0, { group: 'Waffen', search: 'holz' }).length)
  delete p.bag.torch
  p.torchLeft = 2000
  assert.ok(contents(p, 0).includes('torch'))
})
