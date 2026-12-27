import { finishFlights } from './flights.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { sleep } from '../server/survival.js'
import { strength } from '../server/frontier.js'
import { versusPlayer } from '../server/combat.js'
import { windUp } from '../server/techniques.js'
import { court, chapters, endings, throne, palace } from '../client/crown.js'
import { layout, blueprints, furniture, week, extension, walkInside } from '../client/estate.js'
import { accuracy, techniques, thresholds, recoverySeconds } from '../client/combat.js'
import { outfits, options } from '../client/appearance.js'
import { armament, slots } from '../client/equipment.js'
import { houseInterior, model, hero } from '../client/models.js'
import { settlements, wards } from '../client/provinces.js'
import { depths } from '../client/depths.js'
import {
  objects,
  towns,
  spells,
  skills,
  dist,
  landmarks,
  castle,
  tailors,
  nearby,
  clear,
  move,
} from '../client/world.js'

function realm(data = { spawns: [] }) {
  const g = new Game(data)
  g.attackRoll = () => 0 // This fixture checks the effects of successful hits.
  const members = ['Elva', 'Nero', 'Tess'].map((name) => {
    const messages = []
    if (!g.db.players[name]) g.create(name, name)
    const s = g.login(name, (m) => messages.push(m))
    return {
      messages,
      s,
      p: s.p,
      op: (op, payload = {}, delta = 1200) => {
        g.now += delta
        g.handle(s, { op, ...payload })
      },
    }
  })
  const [a, b, c] = members
  return {
    g,
    a,
    b,
    c,
    party() {
      a.op('team', { action: 'create' })
      a.op('team', { action: 'invite', id: b.p.id })
      b.op('team', { action: 'accept', id: b.s.invite.id })
      assert.equal(a.p.team, b.p.team)
    },
  }
}
function position(p, o, offset = 0) {
  Object.assign(p, { x: o.x, z: o.z + offset })
}
function provision(p) {
  for (const k of Object.keys(skills)) p.skills[k] = 100
  Object.assign(p.bag, {
    wood: 2000,
    ore: 1200,
    chest: 75,
    gold: 9000,
    core: 20,
    fish: 2,
    nettle: 45,
    herb: 60,
    rose: 8,
    sunleaf: 8,
    shard: 9,
  })
}
function finite(root) {
  root.updateMatrixWorld(true)
  root.traverse((m) => {
    if (m.geometry) assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))
    assert.ok(m.matrixWorld.elements.every(Number.isFinite))
  })
}
test('A new character has a minimal pack. Tailors enforce stock, distance, ownership and price. Appearance persists.', () => {
  const { a, g } = realm(),
    p = a.p
  assert.deepEqual(p.bag, { gold: 10, herb: 2, torch: 1, potion: 1, resin: 2, bread: 1 })
  assert.deepEqual(p.clothes, [0])
  const power = armament(p)
  const look = { gender: 2, race: 3, skin: 5, hair: 4, cut: 2 }
  a.op('look', { look, color: 4 })
  assert.deepEqual(p.look, look)
  a.op('wear', { item: 7 })
  assert.equal(p.outfit, 0)
  p.bag.gold = 200
  a.op('buyClothes', { item: 2 })
  assert.equal(p.bag.gold, 200)
  position(p, tailors[0], 2.2)
  a.op('buyClothes', { item: 4 })
  a.op('buyClothes', { item: 2 })
  a.op('buyClothes', { item: 2 })
  assert.equal(p.bag.gold, 110)
  assert.deepEqual(p.clothes, [0, 2])
  assert.equal(p.outfit, 2)
  assert.deepEqual(armament(p), power)
  assert.equal(g.snapshot(a.s).entities.find((q) => q.id === p.id).outfit, 2)
  const copy = realm(structuredClone(g.db)).a.p
  assert.deepEqual(copy.look, look)
  assert.equal(copy.outfit, 2)
  for (let i = 0; i < outfits.length; i++) {
    const look = Object.fromEntries(Object.entries(options).map(([k, v]) => [k, i % v.length]))
    finite(hero('hero', i % 5, 'blade', '', { look, outfit: i }))
  }
})
test('Distinct town sizes, free entrances, palace courtyard and interactive points reachable on foot', () => {
  assert.deepEqual(
    towns.map((t) => objects.filter((o) => o.type === 'district' && dist(t, o) < t.r).length),
    [0, 4, 15, 24, 0],
  )
  // Clearing road edges moves some homes across the core boundary.
  // The number of homes in each settlement including its wards is unchanged.
  assert.deepEqual(
    settlements.map((t, i) => {
      const districts = [t, ...wards.filter(w => w.i === i)]
      return objects.filter(o => o.type === 'district' && districts.some(q => dist(q, o) < q.r)).length
    }),
    [16, 21, 27, 57, 18, 13, 8],
  )
  assert.equal(new Set(towns.map((t) => t.r)).size, 5)
  for (const o of objects.filter((o) => ['piazza', 'district', 'tailor', 'palace'].includes(o.type)))
    finite(model(o))
  for (const o of [
    ...tailors,
    castle,
    ...landmarks.filter((o) => chapters.some((c) => c.site === o.title)),
  ]) {
    // Country landmarks are approached from outside their immediate obstacles.
    const t = towns.find((t) => dist(t, o) < t.r + 10) || { x: o.x, z: o.z + 10 }
    const queue = [{ x: t.x, z: t.z }],
      seen = new Set(),
      solids = objects.filter((v) => v.r && dist(t, v) < 50)
    let found = false
    for (const p of queue) {
      if (dist(p, o) < o.r + 2) {
        found = true
        break
      }
      for (const [x, z] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const q = { x: p.x + x, z: p.z + z },
          id = q.x + ',' + q.z
        if (seen.has(id) || dist(q, t) > 44) continue
        seen.add(id)
        if (clear(q, solids)) queue.push(q)
      }
    }
    assert.ok(found, o.title)
  }
  const p = { x: -140, z: 209 }
  move(p, 0, -12, nearby(p))
  assert.ok(dist(p, castle) < castle.r + 1)
  finite(houseInterior(palace))
})
for (const ending of [0, 1])
  test('Crown story, replay protection, restart and ending ' + endings[ending].title, () => {
    let { g, a } = realm(),
      p = a.p
    g.handleOnboarding(a.s, { action: 'dismiss' })
    const chapter = (stage, choice) => a.op('chapter', { stage, choice })
    const enter = () => {
      position(p, throne, 8.35)
      a.op('act', { key: 0, id: castle.id })
      assert.equal(p.room?.royal, true)
      assert.ok(g.snapshot(a.s).entities.find((o) => o.id === 'aldren'))
    }
    const visit = (i) => {
      position(
        p,
        court.find((n) => n.id === chapters[i].who),
        1.85,
      )
      chapter(i)
    }
    chapter(0)
    assert.ok(!p.crown)
    enter()
    visit(0)
    chapter(0)
    assert.equal(p.bag.rune, 3)
    chapter(2)
    assert.equal(p.crown.stage, 1)
    visit(1)
    a.op('exit')
    for (let i = 2; i <= 4; i++) {
      const o = landmarks.find((o) => o.title === chapters[i].site)
      position(p, o, o.r + 1.35)
      a.op('act', { key: 0, id: o.id })
      assert.equal(a.messages.at(-1).panel, 'chronicle')
      chapter(i)
      assert.equal(p.crown.stage, i + 1)
    }
    assert.equal(p.bag.resin, undefined)
    enter()
    visit(5)
    assert.equal(p.crown.stage, 5)
    p.bag.ore = 6
    visit(5)
    a.op('exit')
    position(p, depths[0], 5)
    chapter(6)
    assert.equal(p.crown.stage, 6)
    const attack = () =>
      g.hit(p, { x: 500, z: 5, hp: 3, max: 30, type: 'skeleton', id: 'one', seconds: 35 }, 40)
    attack()
    attack()
    for (const o of objects.filter((o) => o.type === 'seal' && Math.abs(o.x - 500) < 40)) {
      position(p, o, 1)
      a.op('act', { key: 0, id: o.id })
    }
    chapter(6)
    assert.equal(p.crown.stage, 6)
    attack()
    chapter(6)
    assert.equal(p.crown.stage, 7)
    ;({ g, a } = realm(structuredClone(g.db)))
    p = a.p
    enter()
    visit(7)
    const last = chapters.length - 1
    chapter(last, ending)
    assert.equal(p.crown.stage, 8)
    // The full journey and both trails are exercised in saga.test.js.
    p.crown.stage = last
    visit(last)
    chapter(last, 3)
    chapter(last, ending)
    chapter(last, 1 - ending)
    assert.deepEqual(p.crown, { stage: chapters.length, ending, kills: 0 })
    assert.equal(p.honor, endings[ending].title)
    assert.equal(p.bag.gold, 655 + 3 * 8) // Three skeletons also pay out immediately.
    assert.equal(p.bag.core, 3)
    assert.deepEqual(p.clothes, [0, 7])
    assert.ok(!p.ordersDone)
    assert.ok(sleep(g, a.s))
  })
test('A single obsolete-house reset, skill and cost gates, expansion, secure storage, furniture and isolation', () => {
  const { g, a, b, c } = realm({ homes: [{ id: 'old' }], spawns: [] })
  assert.deepEqual(g.db.homes, [])
  for (const { p } of [a, b, c]) position(p, { x: -70, z: -47.7 })
  const p = a.p
  p.bag = { ...blueprints[0].cost }
  a.op('build', { item: 0 })
  assert.equal(g.db.homes.length, 0)
  Object.assign(p.skills, blueprints[0].skills)
  p.bag.core--
  a.op('build', { item: 0 })
  assert.equal(g.db.homes.length, 0)
  p.bag.core++
  a.op('build', { item: 0 })
  assert.deepEqual(p.bag, {})
  const h = g.home(p)
  const enter = (q) => q.op('enter', { item: h.id })
  enter(b)
  assert.ok(!b.p.room)
  a.op('grant', { item: b.p.name })
  assert.ok(!g.snapshot(c.s).homes[0].key)
  enter(a)
  enter(b)
  assert.ok(b.p.room)
  assert.equal(g.snapshot(b.s).homes[0].bag, undefined)
  assert.equal(
    g.snapshot(c.s).entities.some((v) => v.id === p.id),
    false,
  )
  assert.ok(!sleep(g, b.s))
  const hp = p.hp
  g.hurt(p, 50)
  assert.equal(p.hp, hp)
  const enemy = { x: h.x, z: h.z, hp: 20, id: 'external', type: 'wolf' }
  g.mobs.push(enemy)
  a.op('act', { key: 1, id: enemy.id })
  a.op('cast', { spell: 'fire', id: enemy.id })
  assert.equal(enemy.hp, 20)
  assert.equal(p.mp, 100)
  provision(p)
  const cost = extension(2, 0),
    money = p.bag.gold
  a.op('expand', { item: 2 })
  assert.equal(money - p.bag.gold, cost.gold)
  assert.equal(b.p.room.size, 2)
  for (const item of Object.keys(furniture)) a.op('furnish', { item })
  finite(houseInterior(p.room))
  a.op('cook')
  assert.equal(p.bag.bread, 2)
  assert.equal(g.snapshot(a.s).homes[0].free, 1)
  assert.equal(layout(b.p.room).filter((o) => o.type === 'bed').length, 1)
  assert.ok(sleep(g, b.s))
  g.leave(b.s, true)
  assert.ok(!sleep(g, a.s))
  const restored = realm(structuredClone(g.db))
  assert.equal(restored.g.db.homes.length, 1)
  assert.ok(restored.b.p.room)
  assert.equal(restored.g.snapshot(restored.a.s).homes[0].free, 1)
  restored.a.op('revoke', { item: b.p.id })
  assert.ok(!restored.b.p.room)
  assert.equal(restored.b.p.x, 0)
  a.op('revoke', { item: b.p.id })
  assert.ok(!b.p.room)
  assert.ok(sleep(g, a.s))
})
test('Vacancy counts once per week. An uninhabitable house stays closed until repaired and keeps its chest.', () => {
  const { g, a } = realm(),
    p = a.p
  provision(p)
  position(p, { x: -70, z: -47.7 })
  a.op('build', { item: 0 })
  const h = g.home(p)
  a.op('stash', { item: 'potion' })
  g.now += week
  g.housing.tick()
  g.housing.tick()
  assert.equal(h.wear, 1)
  g.now += week * 3
  g.housing.tick()
  assert.equal(h.wear, 4)
  a.op('enter', { item: h.id })
  assert.ok(!p.room)
  const wood = p.bag.wood
  a.op('repair')
  assert.equal(wood - p.bag.wood, 32)
  assert.equal(h.wear, 3)
  a.op('enter', { item: h.id })
  assert.ok(p.room)
  assert.equal(h.bag.potion, 1)
  const bounds = blueprints[0]
  move(p, 300, 300, [])
  assert.ok(Math.abs(p.x - h.center) < bounds.w && p.z < bounds.d)
})
test('Every weapon school has three server-validated attacks with costs, shared slot timers and a basic fallback', () => {
  for (const [weapon, list] of Object.entries(techniques)) {
    assert.equal(list.length, 3)
    for (const [special, t] of list.entries()) {
      const { g, a, b } = realm(),
        p = a.p
      position(p, { x: 0, z: -25 })
      if (slots[weapon]) p.bag[slots[weapon][0]] = 1
      p.bag.herb = p.bag.arrow = 5
      a.op('weapon', { item: weapon })
      const wolf = { type: 'wolf', x: 0, z: -26, hp: 500, max: 500, id: 'victim', seconds: 10 }
      const extra = { ...wolf, id: 'extra', x: 0.3 }
      g.mobs.push(wolf, extra)
      p.a = Math.PI
      const hit = () => a.op('act', { key: 1, id: wolf.id, special })
      if (thresholds[special]) {
        p.skills[weapon] = thresholds[special] - 1
        hit()
        assert.equal(wolf.hp, 500)
      }
      p.skills[weapon] = thresholds[special]
      const base = armament(p).damage
      hit()
      const launch = g.now
      finishFlights(g)
      assert.equal(wolf.hp, 500 - Math.round(base * t.factor), t.name)
      assert.equal(weapon === 'magic' ? p.mp : p.sp, 100 - t.sp + (t.effect === 'riposte' ? 9 : 0))
      assert.equal(p.bag.arrow, ['archery', 'crossbow'].includes(weapon) ? 4 : 5)
      assert.equal(p.cooldowns['maneuver' + special], launch + t.seconds * 1000)
      if (t.effect === 'guard') assert.equal(g.damage(p, 10), 7)
      if (t.effect === 'snare') assert.ok(wolf.slow > g.now)
      assert.equal(extra.hp < 500, !!t.area)
      g.now = launch + t.ms
      const left = wolf.hp
      p.weapon = weapon === 'blade' ? 'wrestle' : 'blade'
      p.skills[p.weapon] = 80
      hit()
      assert.equal(wolf.hp, left)
      a.op('act', { id: wolf.id, key: 1 })
      assert.ok(wolf.hp < left)
      assert.equal(b.p.hp, 100)
    }
  }
})
test('Comparable high-tier physical DPS, bounded PvP strikes and real benefits from specials', () => {
  const { g, a, b } = realm(),
    p = a.p
  provision(p)
  const melee = []
  for (const mode of Object.keys(techniques)) {
    p.weapon = mode
    if (slots[mode]) {
      p.bag[slots[mode][4]] = 1
      a.op('equip', { item: slots[mode][4] })
    }
    const { damage, delay } = armament(p)
    if (['mace', 'fencing', 'blade'].includes(mode)) melee.push((damage * 1000) / delay)
    const pvp = (versusPlayer(damage, delay) * 1000) / delay
    assert.ok(pvp >= 25 && pvp <= 35)
  }
  assert.ok(Math.max(...melee) / Math.min(...melee) < 1.22)
  position(p, { x: 0, z: -25 })
  position(b.p, p, 1)
  p.weapon = 'blade'
  a.op('act', { key: 1, id: b.p.id })
  const light = 100 - b.p.hp
  a.op('act', { key: 1, id: b.p.id, special: 0 })
  const heavy = 100 - b.p.hp - light
  const { delay } = armament(p)
  const recovery = a.s.next - g.now
  assert.ok(light > 0 && heavy <= 35)
  assert.ok(heavy / recovery > light / delay)
  assert.ok(g.snapshot(b.s).combat > 0)
})
test('Old champions and bosses retain their health fraction, location and lifetime exactly once', () => {
  const until = Date.now() + 100000
  const roster = ['boss', 'champion'].map((elite, i) => ({
    elite,
    type: 'dragon',
    id: 'legacy' + i,
    base: { x: 142, z: -306 },
    x: 141,
    z: -305,
    until,
    hp: i ? 675 : 5250,
    max: i ? 1350 : 10500,
    strike: 40,
  }))
  const g = new Game({ spawns: [], hunts: { roster } })
  assert.deepEqual(
    g.hunts.data.roster.map((m) => [m.max, m.hp, m.strike]),
    [
      [26250, 13125, 90],
      [4725, 2363, Math.round(strength({ ...roster[1].base, type: 'dragon' }).strike * 1.7)],
    ],
  )
  const again = new Game(structuredClone(g.db))
  assert.deepEqual(again.hunts.data.roster, roster)
  assert.ok(roster.every((m) => m.x === 141 && m.z === -305 && m.until === until))
})
test('Team spells exclude strangers and distant allies, require reagents and have independent non-refreshable timers', () => {
  const { g, a, b, c, party } = realm()
  party()
  const p = a.p
  p.skills.magic = 50
  p.bag.gold = 180
  position(
    p,
    g.quests.people.find((o) => o.id === 'alrik'),
  )
  for (const spell of ['chorus', 'aegis']) a.op('learn', { spell })
  assert.equal(p.bag.gold, 20)
  for (const member of [a, b, c]) Object.assign(member.p, { hp: 10, x: 0, z: -32 })
  position(b.p, p, -19)
  p.weapon = 'magic'
  const cast = (spell) => a.op('cast', { spell })
  cast('chorus')
  assert.equal(p.hp, 10)
  Object.assign(p.bag, { lifeEssence: 6, shard: 8, nettle: 3, herb: 10, dew: 3 })
  cast('chorus')
  assert.equal(p.hp, 47)
  assert.equal(b.p.hp, 10)
  position(b.p, p, -2)
  cast('aegis')
  assert.equal(g.damage(b.p, 20), 13)
  assert.equal(g.damage(c.p, 20), 20)
  assert.equal(p.aegis, b.p.aegis)
  assert.equal(p.mp, 30)
  p.mp = 100
  cast('chorus')
  assert.equal(p.mp, 100)
  assert.equal(p.bag.herb, 10)
  assert.equal(p.bag.lifeEssence, 2)
  assert.deepEqual(Object.keys(recoverySeconds).sort(), Object.keys(spells).sort())
  g.now += 18000
  cast('chorus')
  assert.ok(b.p.hp > 10)
  assert.equal(c.p.hp, 10)
  cast('aegis')
  assert.equal(g.damage(b.p, 20), 20)
  assert.equal(p.mp, 68)
})
test('Rare hunts respect activity, spawn intervals, caps, roaming, restart, team presence and expiry', () => {
  const { g, a, b, c, party } = realm({})
  party()
  const hunts = g.hunts,
    data = hunts.data
  hunts.tick()
  const minute = 60000
  assert.ok(data.championAt >= g.now + 3 * minute && data.championAt <= g.now + 6 * minute)
  assert.ok(data.bossAt >= g.now + 45 * minute && data.bossAt <= g.now + 90 * minute)
  g.now = data.bossAt
  g.events.data.enabled = false
  hunts.tick()
  assert.ok(!hunts.boss)
  g.events.data.enabled = true
  hunts.tick()
  const boss = hunts.boss
  assert.ok(boss && boss.max >= 6500)
  assert.ok(data.bossAt >= g.now + 180 * minute && data.bossAt <= g.now + 300 * minute)
  assert.ok(boss.strike > strength(boss).strike)
  assert.equal(hunts.spawn('boss'), undefined)
  for (let n = 0; n < 4; n++) hunts.spawn('champion')
  assert.equal(data.roster.length, 4)
  assert.ok(
    data.roster
      .filter((m) => m.elite === 'champion')
      .every((m) => m.max > strength(m).max && m.strike > strength(m).strike),
  )
  assert.ok(c.messages.some((m) => m.worldMessage?.phase === 'start' && m.worldMessage.kind === 'boss'))
  position(a.p, boss, 1)
  a.p.a = Math.PI
  const hit = () => a.op('act', { key: 1, id: boss.id })
  a.s.away = true
  hit()
  assert.equal(a.p.sp, 100)
  assert.equal(boss.hp, boss.max)
  a.s.away = false
  hit()
  assert.ok(boss.hp < boss.max)
  const until = boss.until
  for (const member of [a, b]) position(member.p, { x: boss.x + 25, z: boss.z })
  g.tick(0.05, g.now + 100)
  assert.ok(boss.goal)
  assert.equal(boss.until, until)
  g.handleOnboarding(c.s, { action: 'dismiss' })
  const copy = realm(structuredClone(g.db))
  assert.equal(copy.g.hunts.boss.hp, boss.hp)
  assert.ok(
    copy.c.messages.some((m) => m.worldMessage?.kind === 'boss' && m.worldMessage.phase === 'join'),
  )
  copy.g.now = until + 1
  copy.g.hunts.tick()
  assert.equal(copy.g.hunts.boss, undefined)
  assert.ok(copy.c.messages.some((m) => m.worldMessage?.phase === 'expired'))
  position(a.p, boss, 1)
  position(b.p, boss, 1)
  const before = [a.p.bag.gold, b.p.bag.gold]
  g.hurt(b.p, 45, boss)
  g.hit(a.p, boss, boss.max)
  assert.ok(!g.hunts.boss)
  assert.equal(a.p.bag.core + b.p.bag.core, 3)
  assert.ok(a.p.bag.core && b.p.bag.core)
  assert.equal(a.p.bag.gold + b.p.bag.gold - before[0] - before[1], Math.ceil(boss.max / 4))
  assert.ok(Math.abs((a.p.bag.gold - before[0]) - (b.p.bag.gold - before[1])) <= 1)
  assert.equal(g.db.loot.length, 0)
  assert.ok(c.messages.some((m) => m.worldMessage?.phase === 'victory'))
})
test('Monster patterns give time to dodge, include frost, fire, roar and alternating elite quakes', () => {
  for (const [type, tech] of [
    ['wolf', 'roar'],
    ['drake', 'ice'],
    ['dragon', 'fire'],
    ['golem', 'shock'],
  ]) {
    const { g, a, b } = realm(),
      m = { x: 0, z: -42, hp: 100, max: 500, id: 'foe', type, elite: 'boss' }
    g.mobs.push(m)
    position(a.p, m, 1)
    position(b.p, m, -1)
    assert.equal(windUp(g, m, a.p, 20), false)
    assert.ok(windUp(g, m, a.p, 20))
    const z = g.snapshot(a.s).warnings[0]
    assert.equal(z.tech, tech)
    assert.ok(z.delay >= 1400)
    b.p.x += 7
    g.now = z.until
    g.hazards.tick()
    assert.ok(a.p.hp < 100)
    assert.equal(b.p.hp, 100)
    if (tech === 'ice') assert.ok(a.p.slow > g.now)
    if (tech === 'roar') assert.equal(a.p.sp, 84)
    g.now = m.techAt
    assert.ok(windUp(g, m, a.p, 20))
    assert.equal(g.hazards.zones[0].tech, 'quake')
    m.hp = 0
    g.hazards.tick()
    assert.equal(g.hazards.zones.length, 0)
  }
})
test('Every weapon and maneuver swings into empty space at full cost without practice credit', () => {
  for (const mode of Object.keys(techniques))
    for (const special of [undefined, 0, 1, 2]) {
      const { g, a } = realm(),
        p = a.p
      position(p, { x: 0, z: -25 })
      if (slots[mode]) p.bag[slots[mode][0]] = 1
      p.bag.herb = p.bag.arrow = 5
      p.skills[mode] = 40
      a.op('weapon', { item: mode })
      const t = techniques[mode][special],
        before = structuredClone([p.skills, p.practice, p.training])
      a.op('act', { key: 1, special, heading: Math.PI / 2 })
      const ranged = ['archery', 'crossbow'].includes(mode)
      const shots = a.messages.filter(
        (o) => o.fx === (ranged ? 'arrow' : mode === 'magic' ? 'spark' : 'swing'),
      )
      assert.equal(shots.length, 1, mode)
      const [m] = shots
      assert.equal(m.motion.weapon, mode)
      assert.equal(m.motion.slot, special ?? -1)
      assert.ok(m.to === undefined && m.x > 0 && Number.isFinite(m.z))
      assert.equal(mode === 'magic' ? p.mp : p.sp, 100 - (t?.sp || 5))
      assert.equal(p.bag.arrow, ranged && t ? 4 : 5)
      assert.equal(p.bag.herb, mode === 'magic' && t ? 4 : 5)
      if (t) assert.ok(a.s.next >= g.now + t.ms * 0.76 - 1 && a.s.next <= g.now + t.ms)
      else assert.equal(a.s.next, g.now + armament(p, g.now).delay)
      if (t) assert.equal(p.cooldowns['maneuver' + special], g.now + t.seconds * 1000)
      if (t?.effect === 'guard') assert.equal(p.brace, g.now + 4000)
      assert.deepEqual([p.skills, p.practice, p.training], before)
    }
})
test('Each offensive spell flies without a target, pays once, recharges and awards no idle practice', () => {
  for (const [key, spell] of Object.entries(spells).filter(([, v]) => v.power)) {
    const { g, a } = realm(),
      p = a.p
    Object.assign(p, { book: [key], x: 0, z: -25, a: 0 })
    p.skills.magic = 80
    Object.assign(p.bag, spell.cost)
    const before = structuredClone([p.skills, p.practice, p.training])
    p.weapon = 'magic'
    a.op('cast', { spell: key })
    const fx = a.messages.find((m) => m.fx === key)
    assert.ok(fx, key)
    assert.equal(fx.to, undefined)
    assert.equal(fx.x, p.x)
    assert.equal(fx.z, p.z + spell.range)
    assert.equal(p.mp, 100 - spell.mana)
    for (const k in spell.cost) assert.ok(!p.bag[k])
    assert.equal(p.cooldowns[key], g.now + recoverySeconds[key] * 1000)
    assert.deepEqual([p.skills, p.practice, p.training], before)
    a.op('cast', { spell: key }, 1150)
    assert.equal(a.messages.filter((m) => m.fx === key).length, 1)
  }
})
test('A higher dexterity turns the same roll into a hit. Misses cannot snare, splash or drain.', () => {
  for (const key of ['mace', 'drain', 'ice', 'chain']) {
    const { g, a } = realm(),
      p = a.p
    Object.assign(p, { x: 0, z: -25, book: [key], hp: 60 })
    p.skills.magic = 70
    p.skills.mace = 30
    p.bag.mace = 1
    a.op('weapon', { item: key === 'mace' ? key : 'magic' })
    for (const k in spells[key]?.cost) p.bag[k] = 30
    const wolf = { type: 'wolf', id: 'front', x: 0, z: -26, hp: 500, max: 500 }
    const other = { ...wolf, id: 'rear', z: -24.5 }
    p.a = Math.PI
    g.mobs.push(wolf, other)
    const perform = () =>
      key === 'mace'
        ? a.op('act', { key: 1, special: 1, heading: Math.PI }, 40000)
        : a.op('cast', { spell: key, heading: Math.PI }, 40000)
    const before = structuredClone([p.skills, p.practice, p.training])
    const chance = accuracy(p, key === 'mace' ? 'mace' : 'magic')
    g.attackRoll = () => 0.89
    perform()
    finishFlights(g)
    assert.equal(wolf.hp, 500)
    assert.equal(other.hp, 500)
    assert.equal(p.hp, 60)
    assert.ok(!wolf.slow)
    assert.ok(a.messages.some((m) => m.fx && m.value === 0))
    assert.deepEqual([p.skills, p.practice, p.training], before)
    assert.ok(key === 'mace' ? p.sp < 100 : p.mp < 100)
    p.stats.dex = 100
    assert.ok(accuracy(p, key === 'mace' ? 'mace' : 'magic') > chance)
    perform()
    finishFlights(g)
    assert.ok(wolf.hp < 500, key)
    if (key !== 'chain') assert.equal(other.hp, 500)
    if (key === 'drain') assert.ok(p.hp > 60)
  }
})

test('Moving and turning furniture updates the actual room, collision and guest view across restart and expansion', () => {
  const { g, a, b } = realm()
  const p = a.p
  provision(p)
  for (const q of [p, b.p]) position(q, { x: -70, z: -47.7 })
  a.op('build')
  const h = g.home(p)
  a.op('grant', { item: b.p.name })
  for (const u of [a, b]) u.op('enter', { item: h.id })
  a.op('furnish', { item: 'bed' })
  a.op('furnish', { item: 'rug' })
  a.op('furnish', { item: 'stove' })
  const cost = structuredClone(p.bag)
  const before = structuredClone(h.positions)
  const request = { house: h.id, item: 'bed0', x: -1.6, z: -1.55, turn: 1 }
  b.op('arrange', request)
  position(b.p, { x: h.center - 1.6, z: -1.55 })
  a.op('arrange', request)
  assert.deepEqual(h.positions, before)
  position(b.p, { x: h.center, z: 1 })
  for (const invalid of [
    { x: NaN },
    { z: Infinity },
    { x: 7 },
    { turn: 0.5 },
    { turn: 4 },
    { item: '__proto__' },
    { item: 'exit' },
    { item: 'guildstone' },
    { item: 'bed1' },
    { house: 'other' },
    { x: 0, z: 2 },
    { x: 3, z: -2 },
    { x: 3, z: 0 },
  ]) {
    a.op('arrange', { ...request, ...invalid })
    assert.deepEqual(h.positions, before)
  }
  a.op('arrange', request)
  const bed = layout(p.room).find((o) => o.key === 'bed0')
  assert.equal(bed.w, 1.54)
  assert.equal(bed.x, h.center - 1.6)
  assert.equal(bed.z, -1.55)
  assert.deepEqual(p.bag, cost)
  assert.deepEqual(p.room.positions, b.p.room.positions)
  assert.equal(b.p.z, 1)
  const model = houseInterior(p.room)
  finite(model)
  assert.equal(model.pieces.get('bed0').rotation.y, -Math.PI / 2)
  assert.equal(model.pieces.get('bed0').position.z, bed.z)
  const walker = { room: b.p.room, x: h.center, z: 1 }
  walkInside(walker, 0, -3)
  assert.ok(walker.z < 1 && walker.z > bed.z)
  a.op('arrange', { ...request, item: 'rug', x: 0, z: 1, turn: 0 })
  assert.equal(p.room.positions.rug.z, 1)
  a.op('expand', { item: 1 })
  a.op('furnish', { item: 'bed' })
  assert.equal(layout(p.room).filter((o) => o.type === 'bed').length, 2)
  const restored = realm(JSON.parse(JSON.stringify(g.db)))
  assert.deepEqual(restored.b.p.room.positions.bed0, { x: -1.6, z: -1.55, turn: 1 })
  const copy = restored.g.home(restored.a.p)
  restored.a.op('exit')
  restored.a.op('arrange', { ...request, x: 4 })
  assert.deepEqual(copy.positions.bed0, { x: -1.6, z: -1.55, turn: 1 })
})
test('New furniture finds a vacant spot when its original position is occupied and carpets remain walkable', () => {
  const { g, a } = realm()
  const p = a.p
  provision(p)
  position(p, { x: -70, z: -47.7 })
  a.op('build')
  const h = g.home(p)
  a.op('enter', { item: h.id })
  a.op('furnish', { item: 'rug' })
  a.op('furnish', { item: 'planter' })
  a.op('arrange', { house: h.id, item: 'planter', x: -3.75, z: -2.26, turn: 0 })
  a.op('furnish', { item: 'bed' })
  const parts = layout(p.room)
  const bed = parts.find((o) => o.key === 'bed0')
  const pot = parts.find((o) => o.key === 'planter')
  assert.equal(pot.x, h.center - 3.75)
  assert.ok(Math.abs(bed.x - pot.x) > pot.w + bed.w || Math.abs(bed.z - pot.z) > pot.d + bed.d)
  const walker = { room: p.room, x: h.center, z: 2 }
  walkInside(walker, 0, -1.9)
  assert.ok(walker.z < 0.2)
})
