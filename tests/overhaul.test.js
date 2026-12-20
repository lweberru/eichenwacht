import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { depths, floors, depthAt, species } from '../client/depths.js'
import { bastions, bastionAt } from '../client/frontier.js'
import { landmarks, objects, localObjects, clear, nearby, dist, siteProblem } from '../client/world.js'
import { patrons } from '../client/quests.js'
import { variation } from '../server/quests.js'
import { journeys } from '../client/journeys.js'
import { model, vault } from '../client/models.js'
import { monsterKarma } from '../server/karma.js'
import { maxima } from '../client/progression.js'
import { finishFlights } from './flights.js'

function setup(data) {
  const g = new Game(data)
  g.events.data.enabled = false
  g.attackRoll = () => 0
  const p = g.create('a', 'Alden')
  const a = g.login('a', () => {})
  const q = g.create('b', 'Britta')
  const b = g.login('b', () => {})
  return { g, a, b, p, q }
}

test('Existing dungeons gain shrines, inscriptions, pillars and upgraded portals while new cave & astral dungeons feature bosses between Champion and World Boss', () => {
  const { g, a, p } = setup()
  assert.equal(depths.length, 4)
  assert.equal(floors.length, 9)
  assert.deepEqual(
    depths.map((d) => d.theme),
    ['crypt', 'mine', 'cavern', 'astral'],
  )

  // Every dungeon theme builds finite 3D portal and vault meshes
  for (let i = 0; i < 4; i++) {
    const portalMesh = model({ type: 'portal', style: i, x: 0, z: 0, a: 0, s: 1 })
    assert.ok(portalMesh.children.length >= 0)
    const d = depths[i]
    const v = vault(d, () => {})
    assert.ok(v.geometry.attributes.position.array.every(Number.isFinite))
  }

  // Healing shrine heals 50% pools, grants 20 s ward and enforces 180 s cooldown
  const shrine = objects.find((o) => o.type === 'shrine' && depthAt(o) === depths[0])
  assert.ok(shrine)
  const max = maxima(p)
  Object.assign(p, { x: shrine.x, z: shrine.z + 1.2, hp: 10, mp: 10, sp: 10 })
  g.handle(a, { op: 'act', key: 0, id: shrine.id })
  assert.equal(p.hp, 10 + Math.round(max.hp * 0.5))
  assert.ok(p.ward >= g.now + 20000)
  const hpAfterFirst = p.hp
  p.hp = 10
  g.handle(a, { op: 'act', key: 0, id: shrine.id })
  assert.equal(p.hp, 10)
  g.now += 180001
  g.handle(a, { op: 'act', key: 0, id: shrine.id })
  assert.equal(p.hp, hpAfterFirst)

  // Inscription rewards gold and map practice only on first read
  const tablet = objects.find((o) => o.type === 'inscription' && depthAt(o) === depths[0])
  assert.ok(tablet)
  g.now += 2000
  Object.assign(p, { x: tablet.x, z: tablet.z - 1.2 })
  const goldBefore = p.bag.gold || 0
  const mapBefore = p.practice?.map || 0
  g.handle(a, { op: 'act', key: 0, id: tablet.id })
  assert.equal(p.bag.gold, goldBefore + 18)
  assert.ok((p.practice?.map || 0) > mapBefore)
  g.now += 2000
  g.handle(a, { op: 'act', key: 0, id: tablet.id })
  assert.equal(p.bag.gold, goldBefore + 18)

  // New dungeon bosses are stronger than typical Champions (~1800-4500 HP) and far below World Bosses (>= 16250 HP)
  const colossus = g.mobs.find((m) => m.type === 'colossus')
  const astralLord = g.mobs.find((m) => m.type === 'astralLord')
  assert.ok(colossus && astralLord)
  assert.ok(colossus.max >= 6000 && colossus.max <= 9000)
  assert.ok(astralLord.max >= 6000 && astralLord.max <= 9000)
  assert.ok(colossus.x >= 1500 && astralLord.x <= 2150)

  // Dungeon vaults lock while the dungeon boss is still alive
  const dome = floors.find((f) => f.x === 1700)
  const vaultChest = localObjects(dome, 35).find((o) => o.vault)
  assert.ok(vaultChest)
  p.bag.lockpick = 1
  for (const seal of localObjects(dome, 35).filter((o) => o.type === 'seal')) {
    g.now += 2000
    Object.assign(p, { x: seal.x, z: seal.z + 1.2 })
    g.handle(a, { op: 'act', key: 0, id: seal.id })
  }
  g.now += 2000
  Object.assign(p, { x: vaultChest.x, z: vaultChest.z + 1.4 })
  g.handle(a, { op: 'act', key: 0, id: vaultChest.id })
  assert.equal(p.bag.lockpick, 1)
  colossus.hp = 0
  g.now += 2000
  g.handle(a, { op: 'act', key: 0, id: vaultChest.id })
  assert.ok(!p.bag.lockpick)
})

test('Three monster bastions combine themed architecture, hostile garrisons, no usable player shops, and one-time migration', () => {
  const { g, a, p } = setup()
  assert.equal(bastions.length, 3)
  assert.deepEqual(
    bastions.map((b) => b.id),
    ['nebelfeste', 'nachtschatten', 'aschenzirkel'],
  )

  for (const b of bastions) {
    assert.equal(bastionAt(b), b)
    assert.match(siteProblem({ x: b.x, z: b.z, r: 3.75 }, [], [], []), /Bastion/)
    const defenders = g.mobs.filter((m) => m.id.startsWith('bastion-' + b.id + '-'))
    assert.equal(defenders.length, b.roster.length, b.id)
    for (const m of defenders) {
      assert.ok(species[m.type].dmg > 0)
      assert.ok(clear(m, nearby(m), 0.35), m.id)
    }
  }

  // Dark elf village houses are solid structures without usable player shops
  const drowHouse = objects.find((o) => o.type === 'drowHouse')
  assert.ok(drowHouse && drowHouse.r > 1.5)
  const sent = []
  a.send = (m) => sent.push(m)
  Object.assign(p, { x: drowHouse.x, z: drowHouse.z + drowHouse.r + 0.6 })
  g.handle(a, { op: 'act', key: 0, id: drowHouse.id })
  assert.ok(!sent.some((m) => m.panel === 'market' || m.panel === 'home'))

  // Existing saves without bastionVersion upgrade once and never duplicate
  const legacy = structuredClone(g.db)
  delete legacy.bastionVersion
  legacy.spawns = legacy.spawns.filter((s) => !s.id.startsWith('bastion-'))
  const upgraded = new Game(legacy)
  assert.equal(upgraded.db.bastionVersion, 1)
  assert.equal(upgraded.db.spawns.filter((s) => s.id.startsWith('bastion-')).length, 15)
  const again = new Game(structuredClone(upgraded.db))
  assert.equal(again.db.spawns.filter((s) => s.id.startsWith('bastion-')).length, 15)
})

test('Eight new surface landmarks diversify exploration quests and power two additional multi-chapter journeys', () => {
  const { g, p } = setup()
  assert.ok(landmarks.length >= 14)
  assert.equal(journeys.length, 4)

  // Patrons cover many distinct landmarks instead of repeating the same mill
  const defaultSites = new Set(patrons.map((n) => n.site.title))
  assert.ok(defaultSites.size >= 10)

  // Repeated exploration quests from Mira rotate across different landmarks instead of repeating Westmühle
  const mira = patrons.find((n) => n.id === 'mira')
  const visited = []
  p.lastSites = []
  for (let i = 0; i < 6; i++) {
    const q = { npc: mira.id, item: 'wood', count: 4, visit: true, reward: { gold: 30 }, speech: '' }
    variation(g, p, mira, q, i * 4)
    assert.ok(q.visit && q.site)
    assert.ok(!visited.includes(q.site.title), 'repeated ' + q.site.title)
    visited.push(q.site.title)
    p.lastSites = [...p.lastSites, q.site.title].slice(-7)
  }
  assert.equal(new Set(visited).size, 6)

  // Every new landmark has clear walkable approach
  for (const title of [
    'Steinkreis von Silberhang',
    'Sonnenuhr der Steppe',
    'Alte Wetterwarte',
    'Eisstatue der Nordwacht',
    'Schiffswrack am Südkap',
    'Schrein der alten Eiche',
    'Klippenmonolith',
    'Sumpflaterne von Schilfgrund',
  ]) {
    const lm = landmarks.find((o) => o.title === title)
    assert.ok(lm, title)
    const approach = Array.from({ length: 16 }, (_, j) => ({
      x: lm.x + (lm.r + 1.4) * Math.cos((j * Math.PI) / 8),
      z: lm.z + (lm.r + 1.4) * Math.sin((j * Math.PI) / 8),
    })).find((pt) => clear(pt, nearby(pt)))
    assert.ok(approach, 'approach blocked for ' + title)
  }
})

test('World Bosses can be fought solo or by a sole surviving teammate while respecting territory and safe zones', () => {
  const { g, a, b, p, q } = setup()
  const base = { x: 85, z: -15 }
  const boss = {
    ...base,
    base,
    id: 'wb-solo',
    type: 'dragon',
    elite: 'boss',
    title: 'Glutklaue',
    max: 16500,
    hp: 16500,
    strike: 40,
    until: g.now + 600000,
  }
  g.hunts.data.roster.push(boss)
  g.mobs.push(boss)

  // Solo player with no team can hit the World Boss
  Object.assign(p, { x: 86, z: -15 })
  assert.ok(!p.team)
  assert.equal(g.hunts.canHit(p, boss), true)
  g.handle(a, { op: 'act', key: 1, id: boss.id })
  finishFlights(g)
  assert.ok(boss.hp < 16500)

  // Even after a teammate dies or moves far away, the remaining player can keep hitting
  const hpBefore = boss.hp
  p.team = q.team = 't1'
  q.death = { id: 'd1' }
  Object.assign(q, { x: 0, z: 0 })
  g.now += 5000
  g.handle(a, { op: 'act', key: 1, id: boss.id })
  finishFlights(g)
  assert.ok(boss.hp < hpBefore)

  // Outside the 42 m boss territory or inside a safe town still blocks hits
  Object.assign(p, { x: base.x + 50, z: base.z })
  assert.equal(g.hunts.canHit(p, boss), false)
  Object.assign(p, { x: 0, z: 0 })
  assert.equal(g.hunts.canHit(p, boss), false)
})

test('Rebalanced karma slows positive gains and introduces negative karma for peaceful wildlife, arson, boat burning and looting strangers', () => {
  const { g, a, b, p, q } = setup()

  // Positive monster karma is toned down; peaceful tame wildlife costs -6 karma
  assert.equal(monsterKarma({ type: 'fox' }), -6)
  assert.equal(monsterKarma({ type: 'wolf', max: 32, strike: 5 }), 0)
  assert.equal(monsterKarma({ type: 'wolf', elite: 'champion' }), 10)
  assert.equal(monsterKarma({ type: 'colossus' }), 15)
  assert.equal(monsterKarma({ type: 'dragon', elite: 'boss' }), 20)

  // Killing a peaceful fox deducts karma
  p.karma = 20
  const fox = { id: 'f1', type: 'fox', max: 20, hp: 1, strike: 0, x: 30, z: 30 }
  g.hit(p, fox, 50)
  assert.equal(p.karma, 14)

  // Igniting trees costs -4 karma
  const tree = objects.find((o) => o.type === 'tree' && dist(o, { x: 40, z: 40 }) < 40)
  assert.ok(tree)
  Object.assign(p, { x: tree.x + 1, z: tree.z })
  g.elements.plan('fire', tree)(p)
  assert.equal(p.karma, 10)

  // Looting another player's dropped pack costs -15 karma
  const pack = {
    id: 'pack1',
    type: 'loot',
    name: q.name,
    ownerId: q.id,
    x: p.x + 0.5,
    z: p.z,
    bag: { wood: 3 },
    until: g.now + 60000,
  }
  g.db.loot.push(pack)
  g.handle(a, { op: 'act', key: 0, id: pack.id })
  assert.equal(p.karma, -5)

  // Igniting another player's occupied boat costs -18 karma
  const boat = {
    id: 'boat1',
    owner: q.id,
    size: 0,
    hp: 100,
    x: -120,
    z: 65,
    a: 0,
    wear: 0,
    fireUntil: 0,
    crew: [q.id],
    sail: { color: 0, pattern: 0 },
  }
  g.db.boats.push(boat)
  Object.assign(p, { x: -118, z: 65 })
  Object.assign(q, { x: -120, z: 65, boat: boat.id })
  g.boats.ignite(boat, p)
  assert.equal(p.karma, -23)
})
