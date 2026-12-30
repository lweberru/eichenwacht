import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { dungeonSize } from '../client/deepWings.js'
import { ground } from '../client/relief.js'
import { atlas } from '../client/fog.js'
import { seen, indexAt, chartFor, blockIndex } from '../client/exploration.js'
import { explore } from '../server/exploration.js'
import { depths, floors, depthAt, species, floorAt, sight } from '../client/depths.js'
import { bastions, bastionAt } from '../client/frontier.js'
import { landmarks, objects, localObjects, clear, nearby, move, dist, siteProblem } from '../client/world.js'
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
    const d = depths[i]
    const portal = objects.find(o => o.type === 'portal' && o.dest.x === d.x)
    const portalMesh = model(portal)
    assert.equal(portalMesh.children.length, 2)
    portalMesh.updateGate(1)
    const turn = portalMesh.children[1].rotation.z
    portalMesh.updateGate(2)
    assert.notEqual(portalMesh.children[1].rotation.z, turn)
    for (const side of [-1,1]) {
      const approach = { x: portal.x, z: portal.z + side * 2.6 }
      assert.ok(clear(approach, nearby(approach)))
    }
    const v = vault(d)
    for (const room of [{ x: 0, z: 24 }, ...d.wings]) {
      v.update({ x: d.x + room.x, z: room.z }, { s: 0, c: 1, eyes: false }, 0, false, false)
      const meshes = v.children.filter(o => o.isMesh)
      assert.ok(meshes.length && meshes.length <= 25)
      for (const mesh of meshes) assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
    }
    v.release()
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
  const vaultChest = localObjects(dome, 80).find((o) => o.vault)
  assert.ok(vaultChest)
  p.bag.lockpick = 1
  for (const seal of localObjects(dome, 80).filter((o) => o.type === 'seal')) {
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
  p.a = -Math.PI / 2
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

test('All nine extended wings have walkable raised or sunken halls and a remote seal', () => {
  for (const d of floors) {
    assert.ok(d.packs.length >= d.originalPacks + 14)
    assert.equal(d.treasure.length, 2)
    assert.ok(Math.max(...d.seals.map(([x, z]) => Math.hypot(x, z))) > 40)
    const heights = new Set([ground(d.x, 24)])
    for (const hall of d.wings) {
      const centre = { x: d.x + hall.x, z: hall.z }
      assert.equal(depthAt(centre), d)
      assert.ok(clear(centre, nearby(centre)))
      heights.add(ground(centre.x, centre.z))
    }
    assert.ok(heights.size >= 3)
    for (let z = -76; z < 30; z++) {
      assert.ok(Math.abs(ground(d.x, z) - ground(d.x, z+1)) < .48)
      for (let x = -76; x < 76; x++) {
        const open = d.rooms.some(([u,v,w,h]) => Math.abs(x+.5-u) < w && Math.abs(z+.5-v) < h)
        assert.equal(floorAt(d, d.x+x+.5, z+.5), open)
      }
    }
  }
})

test('The southern passage in the Hall of Urns is walkable both ways at X 520 / Z 12', () => {
  for (const [start, end] of [[10, 15], [15, 10]]) {
    const p = { x: 520, z: start }
    move(p, 0, end - start, nearby(p))
    assert.ok(Math.abs(p.z - end) < 1e-6)
    assert.equal(p.x, 520)
  }
  // The actual wall beside the passage must still stop the player.
  const p = { x: 523, z: 10 }
  move(p, 0, 5, nearby(p))
  assert.ok(p.z > 11.5 && p.z <= 12 - 0.32)
})

test('All dungeon tiles share walkable edges, while exterior edges and missing corners block movement', () => {
  for (const d of floors) {
    // All room edges must align with the one-metre floor tiles in the renderer.
    for (const [x, z, w, h] of d.rooms)
      assert.ok([x - w, x + w, z - h, z + h].every(Number.isInteger))
    const half = dungeonSize / 2
    for (let x = d.x - half; x < d.x + half; x++) {
      for (let z = -half; z < half; z++) {
        const a = floorAt(d, x - 0.5, z - 0.5)
        const b = floorAt(d, x + 0.5, z - 0.5)
        const c = floorAt(d, x - 0.5, z + 0.5)
        const e = floorAt(d, x + 0.5, z + 0.5)
        assert.equal(floorAt(d, x, z - 0.5, 0.32), a && b)
        assert.equal(floorAt(d, x - 0.5, z, 0.32), a && c)
        assert.equal(floorAt(d, x, z, 0.32), a && b && c && e)
        assert.equal(floorAt(d, x, z), a || b || c || e)
      }
    }
  }
})

test('Legacy dungeon atlas and survey dates stay in place across an expedition and a restart', () => {
  const { g, p, a } = setup({ spawns: [] })
  const bits = Buffer.alloc(800)
  bits[0] = 1
  bits[799] = 128
  const old = bits.toString('base64')
  g.db.atlases = { [p.id]: { 500: old } }
  g.db.visits = { [p.id]: { 500: { since: 9, 0: 12, 63: 14 } } }
  Object.assign(p, { x: 479, z: -59 })
  const chart = chartFor(p)
  const cached = atlas(() => ({getItem: () => old}))(p)
  const packet = explore(g, a)
  const saved = Buffer.from(packet.mask, 'base64')
  for (const data of [cached, saved]) {
    assert.ok(seen(data, indexAt(chart, 460, -40)))
    assert.ok(seen(data, indexAt(chart, 539, 39)))
    assert.ok(!seen(data, 0))
  }
  assert.ok(seen(saved, indexAt(chart, 479, -59)))
  assert.equal(packet.dates[blockIndex(chart, 40, 40)], 12)
  assert.equal(packet.dates[blockIndex(chart, 119, 119)], 14)
  const next = new Game(structuredClone(g.db))
  assert.deepEqual(next.db.atlases, g.db.atlases)
  assert.deepEqual(next.db.visits, g.db.visits)
})

test('Wing migration adds only new groups once, preserving edited and deleted points and instance isolation', () => {
  const g = new Game()
  const db = structuredClone(g.db)
  db.labyrinthVersion = 2
  db.spawns = db.spawns.filter(p => {
    const m = /^d([0-8])-(\d+)$/.exec(p.id)
    return !m || (+m[2] < floors[+m[1]].originalPacks && p.id !== 'd0-1')
  })
  const custom = db.spawns.find(p => p.id === 'd0-0')
  Object.assign(custom, { seconds: 145, version: 3 })
  const old = structuredClone(db.spawns)
  const restored = new Game(db)
  assert.deepEqual(restored.db.spawns.slice(0,old.length), old)
  assert.equal(db.spawns.length - old.length, 159)
  assert.ok(!db.spawns.some(p => p.id === 'd0-1'))
  const again = new Game(structuredClone(db))
  assert.deepEqual(again.db.spawns, db.spawns)
  for (const instance of ['solo:a', 'team:b']) {
    again.instances.ensure(instance, floors[2])
    again.instances.ensure(instance, floors[2])
    const mobs = again.mobs.filter(m => m.instance === instance)
    assert.equal(mobs.length, floors[2].packs.length)
    assert.equal(mobs.filter(m => m.type === 'dragon').length, 1)
  }
})

const atCell = (p, c, offset) => Object.assign(p, { x: c.x + offset * c.dx, z: c.z + offset * c.dz })
function interact(g, s, id) {
  g.now += 1300
  g.handle(s, { op: 'act', key: 0, id })
}

test('Während des Startpfads kostet die Zelle des Rettungsauftrags keinen Dietrich', () => {
  const { g, p, a } = setup()
  const d = floors[0], cell = d.rescue
  g.instances.enter(p, d)
  atCell(p, cell, -2)
  p.bag.lockpick = 2
  assert.ok(g.snapshot(a).guided)
  interact(g, a, cell.id)
  assert.equal(p.bag.lockpick, 2)
  assert.ok(!g.instances.visibleSpent(p, g.now).includes(cell.id))
  assert.ok(!p.rescues?.[d.x])
  g.handleOnboarding(a, { action: 'dismiss' })
  interact(g, a, cell.id)
  assert.equal(p.bag.lockpick, 1)
  assert.ok(g.instances.visibleSpent(p, g.now).includes(cell.id))
})

test('All 72 locked cells obstruct movement and sight, cost one pick and permit passage both ways', () => {
  const { g, p, q, a } = setup()
  g.handleOnboarding(a, { action: 'dismiss' })
  g.lootRoll = () => 0.9
  for (const d of floors) {
    g.instances.enter(p, d)
    g.instances.enter(q, d)
    assert.equal(d.cells.length, 8)
    assert.equal(d.cells.filter(c => c.person).length, 1)
    for (const c of d.cells) {
      atCell(p, c, -2)
      atCell(q, c, -2)
      const target = atCell({}, c, 5)
      const label = d.hall + ' ' + c.id
      const gate = model(objects.find(o => o.id === c.id))
      gate.updateCell(0, false)
      gate.updateCell(1, true)
      assert.equal(gate.children[0].visible, false)
      const content = model(c.content)
      content.updateCell?.(1, false)
      assert.ok(content.position.distanceTo(gate.position) > 4)
      assert.ok(clear(p, nearby(p)) && sight(p, c), label)
      assert.ok(!sight(p, target), label)
      move(p, c.dx * 7, c.dz * 7, nearby(p))
      assert.ok(dist(p, target) > 5, label)
      p.bag.lockpick = 0
      interact(g, a, c.id)
      assert.ok(!sight(p, target))
      p.bag.lockpick = 2
      interact(g, a, c.id)
      interact(g, a, c.id)
      assert.equal(p.bag.lockpick, 1, label)
      assert.ok(sight(p, target) && !sight(q, target), label)
      assert.ok(!g.instances.visibleSpent(q, g.now).includes(c.id))
      move(p, c.dx * 7, c.dz * 7, nearby(p))
      assert.ok(dist(p, target) < 1, label)
      move(p, -c.dx * 7, -c.dz * 7, nearby(p))
      assert.ok(dist(p, target) > 6, label)
      const guards = g.mobs.filter(m => m.cellGuard && dist(m.base, target) < 2)
      assert.equal(guards.length, [1,3].includes(c.index) ? (d.x === 500 ? 1 : 2) : 0, label)
      assert.equal(g.instances.visibleSpent(p, g.now).includes(c.content.id), guards.length > 0)
      assert.ok(!g.instances.visibleSpent(q, g.now).includes(c.content.id))
      for (const m of guards) assert.ok(m.instance === p.instance && m.hp > 0 && m.strike > 0 && sight(m, p))
    }
  }
})

test('Parties share the chest and gate, but every nearby quest holder gets a single personal reward', () => {
  const { g, p, q, a, b } = setup()
  g.handleOnboarding(a, { action: 'dismiss' })
  g.handleOnboarding(b, { action: 'dismiss' })
  const d = floors[0], chest = d.cells[0], c = d.rescue
  p.team = q.team = 'celltest'
  g.teams.groups.celltest = [p.id, q.id]
  const board = objects.find(o => o.type === 'rescueOrder' && o.level === d.x)
  for (const s of [a, b]) {
    g.instances.enter(s.p, d)
    s.p.bag.lockpick = 3
    Object.assign(s.p, { x: board.x, z: board.z + 1 })
    interact(g, s, board.id)
    assert.equal(s.p.rescues[d.x], 'active')
    atCell(s.p, chest, -2)
  }
  interact(g, a, chest.id)
  interact(g, b, chest.id)
  assert.equal(q.bag.lockpick, 3)
  for (const s of [a, b]) atCell(s.p, chest, 5)
  const gold = p.bag.gold
  const other = q.bag.gold
  interact(g, a, chest.content.id)
  assert.equal(p.bag.gold, gold + 16)
  assert.equal(q.bag.gold, other + 16)
  assert.equal((p.bag.ruby || 0) + (q.bag.ruby || 0), 1)
  assert.equal((p.bag.rune || 0) + (q.bag.rune || 0), 1)
  assert.notEqual(!!p.bag.ruby, !!p.bag.rune)
  assert.equal(p.bag.lockpick, 2)
  interact(g, b, chest.content.id)
  assert.equal(q.bag.gold, other + 16)
  atCell(p, c, 5)
  interact(g, a, c.content.id)
  assert.equal(p.rescues[d.x], 'active')
  atCell(p, c, -2)
  interact(g, a, c.id)
  for (const s of [a, b]) atCell(s.p, c, 5)
  const before = p.bag.gold
  interact(g, b, c.content.id)
  interact(g, a, c.content.id)
  assert.equal(p.bag.gold, before + 50)
  assert.equal(q.bag.gold, other + 16 + 50)
  assert.equal(p.bag.lockpick, 3)
  assert.equal(q.bag.lockpick, 5)
  for (const s of [a,b]) assert.equal(s.p.rescues[d.x], 'done')
  const restored = new Game(JSON.parse(JSON.stringify(g.db)))
  const saved = restored.db.players.a
  assert.equal(saved.rescues[d.x], 'done')
  assert.ok(restored.instances.isSpent(saved, chest))
  restored.now += 301000
  restored.instances.tick()
  restored.instances.resume(saved)
  assert.ok(!restored.instances.isSpent(saved, chest))
  assert.equal(dist(saved, atCell({}, c, -2)), 0)
  assert.equal(saved.rescues[d.x], 'done')
  const s = restored.login('a', () => {})
  interact(restored, s, c.id)
  assert.ok(restored.mobs.some(m => m.cellGuard && m.instance === saved.instance))
})

test('A prisoner can offer the mission directly and a random ambush cannot be looted as a chest', () => {
  const { g, p, a } = setup()
  g.handleOnboarding(a, { action: 'dismiss' })
  const d = floors[0], c = d.rescue
  g.instances.enter(p, d)
  p.bag.lockpick = 2
  atCell(p, c, -2)
  interact(g, a, c.id)
  atCell(p, c, 5)
  interact(g, a, c.content.id)
  assert.equal(p.rescues[d.x], 'active')
  interact(g, a, c.content.id)
  assert.equal(p.rescues[d.x], 'done')
  const trap = d.cells[7]
  g.lootRoll = () => 0
  atCell(p, trap, -2)
  interact(g, a, trap.id)
  const gold = p.bag.gold
  atCell(p, trap, 5)
  interact(g, a, trap.content.id)
  assert.equal(p.bag.gold, gold)
  assert.equal(g.mobs.filter(m => m.cellGuard).length, 1)
})
