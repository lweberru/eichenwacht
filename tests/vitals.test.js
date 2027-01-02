import { fieldPvp, pvpTick } from '../client/pvpMagic.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { testProfile } from '../server/testProfile.js'
import { versusPlayer } from '../server/combat.js'
import { bounds } from '../client/gmData.js'
import { maxima, catalog } from '../client/progression.js'
import { travelSpeed, spells } from '../client/world.js'
import { ability } from '../server/abilities.js'
import { opportunities } from '../client/skillMenu.js'
import { weapons } from '../client/skillCatalog.js'
import { attackCost, accuracy, techniqueInfo } from '../client/combat.js'
import { armament } from '../client/equipment.js'
import { healingPower, regeneration, potionPower, spellDamage, fieldDamage } from '../client/vitals.js'
import { zonesOfMagic } from '../client/elements.js'
import { potionText, spellText } from '../client/vitalText.js'
import { finishFlights } from './flights.js'
import { fight, profile } from '../tools/arena.mjs'
import { scenarios, series, summary } from '../tools/balance.mjs'

const stats = (n) => ({ str: n, dex: n, int: n, agi: n })
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + ' vs ' + b)
function realm(level = 100) {
  const g = new Game({ spawns: [] })
  g.attackRoll = () => 0
  g.events.data.enabled = false
  const p = g.create('one', 'Lina')
  const s = g.login('one', () => {})
  p.stats = stats(level)
  Object.assign(p, maxima(p))
  const act = (msg) => {
    g.now += 30000
    g.handle(s, msg)
    finishFlights(g)
  }
  return { g, p, s, act }
}
function mage(p) {
  for (const k in catalog) p.skills[k] = 100
  p.weapon = 'magic'
  p.book = Object.keys(spells)
  for (const spell of Object.values(spells)) for (const key in spell.cost) p.bag[key] = 8
}

test('All agreed scale points, admin ranges and dry movement use the same completed ranks', () => {
  const { p } = realm()
  for (const [level, hp, sp, mp, pace] of [
    [25, 100, 100, 125, 5.6],
    [38, 123, 115, 144, 5.75],
    [50, 154, 131, 166, 5.91],
    [75, 248, 172, 229, 6.28],
    [90, 322, 203, 276, 6.54],
    [100, 380, 225, 313, 6.72],
  ]) {
    p.stats = stats(level)
    assert.deepEqual(maxima(p), { hp, sp, mp })
    for (const k of ['hp', 'mp', 'sp']) assert.equal(bounds(k, p)[1], maxima(p)[k])
    assert.equal(+travelSpeed(p, false, false, 0).toFixed(2), pace)
  }
  assert.equal(+travelSpeed(p, false, true, 0).toFixed(2), 10.48)
  assert.equal(travelSpeed(p, true, true, 0), 2.35)
  p.stats = { str: 38, dex: 75, int: 90, agi: 25 }
  assert.deepEqual(maxima(p), { hp: 123, sp: 172, mp: 276 })
  assert.equal(travelSpeed(p, false, false, 0), 5.6)
})

test('All 76 ranks increase maximum pools and never reduce recovery, power, accuracy or speed', () => {
  const { p } = realm()
  let prev
  for (let n = 25; n <= 100; n++) {
    p.stats = stats(n)
    const { damage, delay } = armament(p)
    const vals = [
      ...Object.values(maxima(p)),
      ...Object.values(regeneration(p)),
      damage,
      -delay,
      accuracy(p),
      travelSpeed(p, false, false, 0),
      healingPower(p, 'heal'),
      potionPower(p, 'potion'),
    ]
    if (prev) vals.forEach((v, i) => assert.ok(i < 3 ? v > prev[i] : v >= prev[i], n + ' / ' + i))
    prev = vals
  }
  assert.equal(accuracy(p), 97)
  p.skills.blade = 100
  assert.equal(accuracy(p), 98)
  assert.equal(armament(p).delay, 448)
  assert.equal(versusPlayer(1000, 448), 15.68)
  assert.equal(versusPlayer(1000, 0, true), 34)
})

test('Old saves preserve resource fractions once, including sleepers, pending deaths and interrupted tests', () => {
  const { g, p } = realm()
  const dead = g.create('dead', 'Ella'),
    profile = g.create('gm', 'Erek')
  for (const q of [p, dead, profile]) delete q.vitalsVersion
  Object.assign(p, { hp: 87.5, sp: 175, mp: 0 })
  p.training.str = 425
  Object.assign(dead, { stats: stats(100), hp: 0, death: { id: 'gone', bag: { wood: 7 } } })
  profile.stats = stats(38)
  testProfile(g, profile, 100)
  profile.hp = 113
  const next = new Game(structuredClone(g.db))
  const { one, dead: ghost, gm } = next.db.players
  assert.deepEqual([one.hp, one.sp, one.mp], [190, 225, 0])
  assert.equal(one.training.str, 425)
  assert.equal(ghost.hp, 0)
  assert.equal(ghost.death.bag.wood, 7)
  assert.equal(gm.hp, 123)
  assert.equal(gm.stats.str, 38)
  assert.deepEqual(new Game(structuredClone(next.db)).db.players, next.db.players)
})

test('Regeneration scales per second, retains the eight second injury timer and respects caps', () => {
  const { g, p } = realm()
  Object.assign(p, { hp: 50, mp: 20, sp: 10, lastHit: g.now })
  p.skills.focus = p.skills.meditation = 100
  g.tick(1, g.now + 1000)
  assert.equal(p.hp, 50)
  close(p.mp, 29.154)
  close(p.sp, 18.5 + 100 / 18)
  p.renewal = g.now + 60000
  g.tick(1, g.now + 1000)
  close(p.hp, 54.8)
  g.tick(1, g.now + 7000)
  close(p.hp, 64.56)
  Object.assign(p, { hp: 379, mp: 312, sp: 224 })
  g.tick(1, g.now + 1000)
  assert.deepEqual([p.hp, p.mp, p.sp], [380, 313, 225])
})

test('Healing uses the actual patient for individual and team casts, without overhealing', () => {
  const { g, p, act } = realm(25)
  mage(p)
  p.stats.int = 100
  p.mp = 250
  const q = g.create('two', 'Kira')
  g.login('two', () => {})
  q.stats.str = 100
  p.team = q.team = 'same'
  q.hp = 15
  p.hp = 5
  act({ op: 'cast', spell: 'heal', id: q.id })
  assert.equal(q.hp, 107)
  assert.equal(p.hp, 5)
  act({ op: 'cast', spell: 'chorus' })
  assert.equal(q.hp, 197)
  assert.equal(p.hp, 67)
  q.sp = 1
  act({ op: 'cast', spell: 'spring' })
  assert.equal(q.hp, 197 + healingPower(p, 'spring', q))
  assert.equal(p.hp, 67 + healingPower(p, 'spring'))
  assert.equal(q.sp, 1)
  g.tick(0, g.now + 1000)
  assert.equal(p.hp, 100)
  q.hp = 300
  act({ op: 'cast', spell: 'heal', id: q.id })
  assert.equal(q.hp, 380)
  assert.match(spellText(p, 'heal', spells.heal, g.now), /58 Leben/)
})

test('Scaled consumables respect stock, limits, duration and the healing cooldown', () => {
  const { g, p, s, act } = realm()
  p.skills.alchemy = 100
  p.bag.potion = 3
  act({ op: 'act', key: 8 })
  assert.equal(p.bag.potion, 3)
  p.hp = p.mp = p.sp = 10
  act({ op: 'act', key: 8 })
  assert.equal(p.hp, 136)
  assert.match(potionText(p, 'potion'), /126 Leben/)
  g.now += 1000
  g.handle(s, { op: 'act', key: 8 })
  assert.equal(p.bag.potion, 2)
  for (const key of ['mana', 'energy']) {
    p.bag[key] = 2
    act({ op: 'drink', item: key })
    assert.equal(p[key === 'mana' ? 'mp' : 'sp'], 143)
    act({ op: 'drink', item: key })
  }
  assert.equal(p.mp, 276)
  assert.equal(p.sp, 225)
  for (const key of ['might', 'ironhide', 'swiftness', 'renewal', 'insight']) {
    p.bag[key] = 1
    act({ op: 'drink', item: key })
    assert.equal(p[key] - g.now, 90000)
    assert.ok(!p.bag[key])
    if (key === 'might') assert.equal(armament(p, g.now).damage - armament(p, g.now + 90000).damage, 12)
    if (key === 'ironhide') assert.equal(g.damage(p, 20), 12)
    if (key === 'swiftness') close(travelSpeed(p, false, false, g.now), 8.4)
    if (key === 'renewal') close(potionPower(p, key), 4.8)
  }
})

test('Direct spells, drain and field pulses use intelligence and active elixir without multiplying the entire bonus per pulse', () => {
  const { g, p, act } = realm()
  mage(p)
  Object.assign(p, { x: 0, z: -28, hp: 30 })
  const m = { x: 0, z: -32, id: 'wolf', type: 'wolf', max: 1000, hp: 1000, base: { x: 0, z: -32 } }
  g.mobs = [m]
  p.a = Math.PI
  const fireHit = spellDamage(p, spells.fire, g.now)
  act({ op: 'cast', spell: 'fire', id: m.id })
  assert.equal(m.hp, 1000 - fireHit)
  p.insight = g.now + 90000
  const drainHit = spellDamage(p, spells.drain, g.now)
  act({ op: 'cast', spell: 'drain', id: m.id })
  assert.equal(m.hp, 1000 - fireHit - drainHit)
  assert.equal(p.hp, 66)
  const wallHit = fieldDamage(p, zonesOfMagic.firewall, g.now)
  act({ op: 'cast', spell: 'firewall', point: { x: m.x, z: m.z } })
  assert.equal(m.hp, 1000 - fireHit - drainHit - wallHit)
  assert.match(spellText(p, 'firewall', spells.firewall, g.now), new RegExp(wallHit + ' Schaden'))
  g.now += 1000
  g.fields.tick()
  assert.equal(m.hp, 1000 - fireHit - drainHit - wallHit * 2)
})

test('Progressive health changes the lethal hit, while early mistakes still cost 30 points', () => {
  const { g, p } = realm(25)
  for (const [level, lethal] of [
    [25, 4],
    [38, 5],
    [50, 6],
    [75, 9],
    [90, 11],
    [100, 13],
  ]) {
    p.stats = stats(level)
    p.hp = maxima(p).hp
    const wolf = { type: 'wolf' }
    for (let i = 1; i < lethal; i++) {
      g.hurt(p, 30, wolf)
      assert.ok(p.hp > 0 && !p.death)
    }
    g.hurt(p, 30, wolf)
    assert.equal(p.hp, 0)
    assert.ok(p.death)
    g.handle(g.online.get(p.id), { op: 'revive', choice: 'keep', id: p.death.id })
    assert.equal(p.hp, maxima(p).hp)
  }
})

test('Active recovery follows individual mana and stamina reserves, including teammates within reach', () => {
  const { g, p, act } = realm()
  const q = g.create('two', 'Kira')
  g.login('two', () => {})
  p.skills.meditation = p.skills.music = 100
  p.mp = p.sp = q.sp = 0
  act({ op: 'skill', skill: 'meditation' })
  assert.equal(p.mp, 125)
  act({ op: 'skill', skill: 'music' })
  assert.equal(p.sp, 56)
  assert.equal(q.sp, 43)
  p.sp = 224
  act({ op: 'skill', skill: 'music' })
  assert.equal(p.sp, 225)
})

test('Paired combat trials swap sides but report health and victories in the original order', () => {
  const cases = scenarios()
  assert.equal(new Set(cases.map((m) => m.id)).size, cases.length)
  const [a, b] = series(
    cases.find((m) => m.id === 'pvp-75-75'),
    2,
    290,
  )
  assert.equal(a.seed, b.seed)
  assert.equal(a.seconds, b.seconds)
  assert.deepEqual(a.hp, [...b.hp].reverse())
  assert.equal(summary([a, b]).winRate, 50)
  for (const r of series(
    cases.find((m) => m.id === 'pvp-75-100'),
    2,
    290,
  )) {
    assert.equal(r.outcome, r.hp[0] === 0 ? 'loss' : 'win')
    assert.ok(r.actions.basic && r.actions.special && r.actions.potion)
  }
})

test('Team trials reproduce spells, resource use and incoming damage on a fresh game', () => {
  const match = scenarios().find((m) => m.id === 'boss-dragon-3-50')
  const first = fight(match, 1834692276)
  assert.deepEqual(first, fight(match, 1834692276))
  assert.ok(first.enemyHP < first.enemyMax)
  assert.ok(first.actions.heal && first.actions.aegis && (first.actions.chorus || first.actions.spring))
  assert.ok(first.actions.potion > 0 && first.actions.potion <= 6)
  const dry = fight({ ...match, pots: 0 }, 1834692276)
  assert.ok(!dry.actions.potion && !dry.actions.mana)
})

test('Champions and world bosses both admit solo attempts and continue even if only one ally remains', () => {
  const original = Math.random
  const match = { type: 'dragon', elite: 'boss', party: [profile(25)] }
  const soloBoss = fight(match, 7)
  assert.ok(soloBoss.enemyHP < soloBoss.enemyMax && soloBoss.outcome !== 'protected')
  assert.equal(Math.random, original)
  const solo = fight({ ...match, elite: 'champion' }, 7)
  assert.ok(solo.enemyHP < solo.enemyMax && solo.outcome !== 'protected')
  const pair = fight({ ...match, party: [profile(25), profile(25, 'healer')] }, 1834692276)
  assert.notEqual(pair.outcome, 'protected')
  assert.ok(pair.enemyHP < pair.enemyMax)
  assert.equal(Math.random, original)
})

test('Duration excludes timeouts, win rate includes them and a failed fight has no win time', () => {
  const timeout = fight({ party: [profile(100), profile(100)], seconds: 1 }, 7)
  assert.equal(timeout.outcome, 'timeout')
  assert.equal(summary([timeout]).median, null)
  const stats = summary([
    timeout,
    { outcome: 'win', seconds: 10 },
    { outcome: 'loss', seconds: 30 },
    { outcome: 'protected', seconds: 15 },
  ])
  assert.equal(stats.winRate, 25)
  assert.equal(stats.median, 15)
  assert.equal(stats.winMedian, 10)
  assert.equal(summary([{ outcome: 'loss', seconds: 5 }]).winMedian, null)
})

test('New characters start with one potion and zero skill, and can survive the first wolf', () => {
  const cases = scenarios()
  const wolf = cases.find((m) => m.id === 'wild-1-wolf-0')
  assert.deepEqual(wolf.party, [{ rank: 0, stats: 25, role: 'blade', tier: null }])
  const trial = series(wolf, 2, 290)
  assert.ok(
    trial.every(
      (r) =>
        r.enemyMax === 50 && r.actions.special && r.actions.basic && r.outcome === 'win' && !r.mirror,
    ),
  )
  assert.notEqual(trial[0].seed, trial[1].seed)
  const newcomers = series(
    cases.find((m) => m.id === 'pvp-start-0-0'),
    4,
    290,
  )
  assert.ok(newcomers.every((r) => r.actions.potion === 2))
})

test('Mixed specials beat basic attacks while both sides can win running and early duels', () => {
  const cases = scenarios()
  const wins = (id) =>
    series(
      cases.find((m) => m.id === id),
      20,
      290,
    ).filter((r) => r.outcome === 'win').length
  assert.ok(wins('pvp-100-vs-basic') > 10)
  const blade = wins('pvp-100-bow-retreat')
  assert.ok(blade >= 4 && blade <= 16)
  const novice = wins('pvp-start-5-10')
  assert.ok(novice > 0 && novice <= 12)
})

test('A second mage restarts Lebensstrom for twenty seconds without adding a second stream', () => {
  const { g, p, s } = realm()
  const q = g.create('two', 'Kira')
  const target = g.login('two', () => {})
  p.team = q.team = 'duo'
  mage(p)
  mage(q)
  q.stats.str = q.stats.int = 100
  q.hp = 10
  const start = g.now
  q.lastHit = start + 60000
  g.handle(s, { op: 'cast', spell: 'lifeflow', id: q.id })
  assert.deepEqual([p.mp, p.bag.herb, p.bag.lifeEssence], [303, 8, 7])
  assert.equal(g.snapshot(s).entities.find((o) => o.id === q.id).lifeflowUntil, start + 20000)
  assert.ok(!p.lifeflow)
  g.tick(0.05, start + 1500)
  assert.equal(q.hp, 20)
  const mana = q.mp
  g.handle(target, { op: 'cast', spell: 'lifeflow' })
  assert.deepEqual([q.mp, q.bag.herb, q.bag.lifeEssence], [mana - 10, 8, 7])
  assert.equal(q.lifeflow.caster, q.id)
  assert.equal(g.snapshot(s).entities.find((o) => o.id === q.id).lifeflowUntil, start + 21500)
  for (const [ms, hp] of [
    [2000, 20],
    [2499, 20],
    [2500, 30],
    [4300, 40],
    [9999, 100],
    [10500, 110],
    [20000, 200],
    [21500, 220],
    [22000, 220],
  ]) {
    g.tick(0.05, start + ms)
    assert.equal(q.hp, hp, 'At ' + ms + ' ms')
  }
  assert.equal(q.lifeflow, undefined)
  assert.equal(g.snapshot(s).entities.find((o) => o.id === q.id).lifeflowUntil, undefined)
  // 3 s cooldown has long elapsed by 22 s, so recasting works immediately
  g.handle(s, { op: 'cast', spell: 'lifeflow', id: q.id })
  assert.ok(q.lifeflow)
  assert.equal(p.bag.lifeEssence, 6)
})

test('Lebensstrom refreshes a healthy teammate only after the cooldown and successful payment', () => {
  const { g, p, s } = realm()
  mage(p)
  const q = g.create('two', 'Kira')
  g.login('two', () => {})
  p.team = q.team = 'duo'
  const start = g.now
  const cast = () => g.handle(s, { op: 'cast', spell: 'lifeflow', id: q.id })
  cast()
  g.tick(0.05, start + 2500)
  assert.equal(q.hp, maxima(q).hp)
  const first = { ...q.lifeflow }
  const mana = p.mp
  cast()
  assert.deepEqual(q.lifeflow, first)
  assert.equal(p.mp, mana)
  g.now = start + 3000
  p.mp = 9
  cast()
  assert.deepEqual(q.lifeflow, first)
  assert.deepEqual([p.mp, p.bag.herb, p.bag.lifeEssence], [9, 8, 7])
  g.tick(0.05, start + 3500)
  p.mp = 10
  cast()
  assert.deepEqual([p.mp, p.bag.herb, p.bag.lifeEssence], [0, 8, 6])
  assert.deepEqual(q.lifeflow, { ...first, next: start + 4500, until: start + 23500 })
  assert.equal(q.hp, maxima(q).hp)
  q.lastHit = g.now
  q.hp -= 40
  g.tick(0.05, start + 4499)
  assert.equal(q.hp, maxima(q).hp - 40)
  g.tick(0.05, start + 4500)
  assert.equal(q.hp, maxima(q).hp - 40 + first.power)
})

test('Lebensstrom rejects strangers, guild-only players, hidden or distant allies, accepts healthy teammates and stops on death', () => {
  const { g, p, s } = realm()
  mage(p)
  const q = g.create('two', 'Kira')
  g.login('two', () => {})
  const cast = () => {
    g.now += 150
    g.handle(s, { op: 'cast', spell: 'lifeflow', id: q.id })
  }
  q.hp = 10
  cast()
  // Guild-only members cannot be single-target healed
  p.guild = q.guild = 'verein'
  cast()
  assert.equal(q.lifeflow, undefined)
  p.team = q.team = 'duo'
  q.x = p.x + 33
  cast()
  q.x = p.x
  q.invisibleUntil = g.now + 5000
  cast()
  delete q.invisibleUntil
  q.hp = maxima(q).hp
  assert.equal(q.lifeflow, undefined)
  assert.deepEqual([p.mp, p.bag.herb, p.bag.lifeEssence], [313, 8, 8])
  cast()
  assert.ok(q.lifeflow)
  g.tick(0.05, g.now + 2000)
  assert.equal(q.hp, maxima(q).hp)
  q.hp--
  q.lastHit = g.now
  g.tick(0.05, g.now + 1000)
  assert.equal(q.hp, maxima(q).hp)
  g.die(q)
  assert.ok(q.death)
  assert.equal(q.lifeflow, undefined)
})

test('A healthy mage can prepare Lebensstrom for 20 s, with no overheal or saved-up pulses', () => {
  const { g, p, s } = realm()
  mage(p)
  const start = g.now
  const cast = () => g.handle(s, { op: 'cast', spell: 'lifeflow' })
  cast()
  assert.equal(p.lifeflow.until, start + 20000)
  g.tick(0.05, start + 16000)
  assert.equal(p.hp, 380)
  p.hp -= 80
  p.lastHit = g.now
  g.tick(0.05, start + 17000)
  assert.equal(p.hp, 310)
  g.tick(0.05, start + 20000)
  assert.equal(p.hp, 340)
  assert.equal(p.lifeflow, undefined)
  // Cooldown is 3 s, so immediately casting again after 20 s succeeds
  cast()
  assert.ok(p.lifeflow)
  assert.deepEqual([p.bag.herb, p.bag.lifeEssence], [8, 6])
})

test('Healing spells can be cast at full health for normal costs without reporting a miss', () => {
  const { g, p, s, act } = realm()
  mage(p)
  const q = g.create('two', 'Kira')
  g.login('two', () => {})
  p.team = q.team = 'duo'
  const effects = []
  s.send = (m) => {
    if (m.fx) effects.push(m)
  }
  for (const spell of ['heal', 'chorus', 'spring']) {
    const mp = p.mp
    const before = { ...p.bag }
    act({ op: 'cast', spell, id: q.id })
    assert.equal(p.mp, mp - spells[spell].mana)
    for (const [k, n] of Object.entries(spells[spell].cost)) assert.equal(p.bag[k], before[k] - n)
    assert.equal(p.hp, maxima(p).hp)
    assert.equal(q.hp, maxima(q).hp)
    assert.ok(effects.some((m) => m.to === q.id))
    assert.ok(effects.every((m) => m.value === undefined))
    effects.length = 0
  }
})

test('Self-cast Lebensstrom skips offline pulses and keeps its original deadline across restarts', () => {
  const { g, p, s } = realm()
  mage(p)
  const start = g.now
  p.hp = 20
  p.lastHit = start + 60000
  g.handle(s, { op: 'cast', spell: 'lifeflow' })
  assert.equal(p.lifeflow.until, start + 20000)
  assert.match(spellText(p, 'lifeflow', spells.lifeflow, g.now), /10 Leben\/s/)
  g.leave(s, true)
  const restored = new Game(structuredClone(g.db))
  restored.now = start + 3400
  const back = restored.login('one', () => {}).p
  restored.tick(0.05, start + 3999)
  assert.equal(back.hp, 20)
  restored.tick(0.05, start + 4000)
  assert.equal(back.hp, 30)
  restored.tick(0.05, start + 21200)
  assert.equal(back.hp, 190)
  assert.equal(back.lifeflow, undefined)
  g.now = start + 21000
  g.login('one', () => {})
  assert.equal(p.lifeflow, undefined)
  assert.equal(p.hp, 20)
})

test('Visible characters carry independent ward and team shield timers until each expires', () => {
  const { g, p, s } = realm()
  mage(p)
  const q = g.create('two', 'Kira')
  const viewer = g.login('two', () => {})
  p.team = q.team = 'duo'
  const remote = () => g.snapshot(viewer).entities.find((o) => o.id === p.id)
  const start = g.now
  g.handle(s, { op: 'cast', spell: 'ward' })
  g.now += 2000
  g.handle(s, { op: 'cast', spell: 'aegis' })
  assert.equal(remote().ward, start + 38000)
  assert.equal(remote().aegis, start + 14000)
  assert.equal(q.aegis, start + 14000)
  p.invisibleUntil = start + 11000
  assert.equal(remote(), undefined)
  g.now = start + 14000
  assert.equal(remote().aegis, undefined)
  assert.equal(remote().ward, start + 38000)
  g.now = start + 38000
  assert.equal(remote().ward, undefined)
})

test('Staff quality boosts direct spells and areas favour the spell book without speeding up staff attacks', () => {
  const { g, p, s } = realm()
  mage(p)
  Object.assign(p, { x: 138, z: -306 })
  const pack = Array.from({ length: 4 }, (_, i) => ({
    id: 'mob' + i,
    type: 'wolf',
    hp: 10000,
    max: 10000,
    x: 142,
    z: -307 + i,
  }))
  g.mobs = pack
  p.bag.wand4 = 1
  p.equipment.magic = 'wand4'
  const fireWand4 = spellDamage(p, spells.fire, g.now, 4)
  assert.match(spellText(p, 'fire', spells.fire, g.now), new RegExp(fireWand4 + ' Schaden'))
  p.bag.wand = 1
  p.equipment = { magic: 'wand' }
  const fireWand0 = spellDamage(p, spells.fire, g.now, 0)
  assert.ok(fireWand4 > fireWand0)
  assert.match(spellText(p, 'fire', spells.fire, g.now), new RegExp(fireWand0 + ' Schaden'))
  p.equipment.magic = 'wand4'
  const staffLock = (slot, baseMs) => {
    const d = armament(p, g.now).delay
    const f = [3.55, 2.35, 2.7][slot]
    return Math.max(Math.round(baseMs * 0.76), Math.min(baseMs, Math.round(d * f * 0.88)))
  }
  const spellLock = (key) => Math.round(Math.min(spells[key].delay, 1050) * (1 - 100 * 0.0022))
  for (const [key, mana, first, total, lock] of [
    [0, 16, Math.round(armament(p, g.now).damage * 3.55), Math.round(armament(p, g.now).damage * 3.55), staffLock(0, 1320)],
    [1, 14, Math.round(armament(p, g.now).damage * 2.2), Math.round(armament(p, g.now).damage * 2.2) + 3 * Math.floor(Math.round(armament(p, g.now).damage * 2.2) * 0.5), staffLock(1, 1440)],
    [2, 20, Math.round(armament(p, g.now).damage * 2.85), Math.round(armament(p, g.now).damage * 2.85) + 3 * Math.floor(Math.round(armament(p, g.now).damage * 2.85) * 0.75), staffLock(2, 1650)],
    ['fire', 9, spellDamage(p, spells.fire, g.now, 4), spellDamage(p, spells.fire, g.now, 4), spellLock('fire')],
    ['bolt', 18, spellDamage(p, spells.bolt, g.now, 4), spellDamage(p, spells.bolt, g.now, 4), spellLock('bolt')],
    ['chain', 28, spellDamage(p, spells.chain, g.now, 4), spellDamage(p, spells.chain, g.now, 4) + 3 * Math.floor(spellDamage(p, spells.chain, g.now, 4) * 0.75), spellLock('chain')],
    ['blizzard', 30, spellDamage(p, spells.blizzard, g.now, 4), spellDamage(p, spells.blizzard, g.now, 4) + 3 * Math.floor(spellDamage(p, spells.blizzard, g.now, 4) * 0.75), spellLock('blizzard')],
    ['meteor', 48, spellDamage(p, spells.meteor, g.now, 4), spellDamage(p, spells.meteor, g.now, 4) + 3 * Math.floor(spellDamage(p, spells.meteor, g.now, 4) * 0.75), spellLock('meteor')],
  ]) {
    g.now += 30000
    const start = g.now
    const target = pack[0]
    for (const m of pack) m.hp = m.max
    p.mp = 250
    g.handle(s, {
      id: target.id,
      ...(typeof key === 'number' ? { op: 'act', key: 1, special: key } : { op: 'cast', spell: key }),
    })
    assert.equal(p.mp, 250 - mana, String(key))
    assert.equal(s.next - start, lock, String(key))
    finishFlights(g)
    assert.equal(target.max - target.hp, first, String(key))
    assert.equal(
      pack.reduce((sum, m) => sum + m.max - m.hp, 0),
      total,
      String(key),
    )
  }
})

test('Only a confirmed PvP impact restores mana, with separate damage for nearby creatures and a per-target cap', () => {
  const { g, p, s } = realm()
  mage(p)
  // Test spell damage at noon. Night without a torch can cut visibility to 13 m.
  g.now += 720000 - g.now % 1440000
  Object.assign(p, { x: 138, z: -306 })
  p.bag.wand4 = 1
  p.equipment.magic = 'wand4'
  const victim = g.create('guest', 'Greta')
  g.login('guest', () => {})
  Object.assign(victim, { x: 142, z: -306 })
  const wolf = { id: 'wolf', type: 'wolf', x: 142, z: -305, hp: 1000, max: 1000 }
  g.mobs = [wolf]
  const cast = () => {
    g.now += 30000
    p.mp = 250
    g.handle(s, { op: 'cast', spell: 'meteor', id: victim.id })
    assert.equal(p.mp, 202)
  }
  cast()
  victim.z = 0
  finishFlights(g)
  assert.equal(p.mp, 202)
  assert.equal(victim.hp, 100)
  assert.equal(wolf.hp, 1000)
  victim.z = -306
  cast()
  assert.equal(victim.hp, 100)
  finishFlights(g)
  assert.equal(victim.hp, 65)
  assert.equal(p.mp, 224)
  const splash = Math.floor(spellDamage(p, spells.meteor, g.now, 4) * 0.75)
  assert.equal(wolf.hp, 1000 - splash)
  g.attackRoll = () => 0.999
  cast()
  finishFlights(g)
  assert.equal(p.mp, 202)
  assert.equal(victim.hp, 65)
  assert.equal(wolf.hp, 1000 - splash)
})

test('Only a recent PvP wound limits instant self healing. Healing a teammate and PvE stay unchanged', () => {
  const { g, p, s } = realm()
  mage(p)
  const q = g.create('rival', 'Gerrit')
  g.login('rival', () => {})
  Object.assign(q, { x: 141, z: -306 })
  Object.assign(p, { x: 138, z: -306 })
  const ally = g.create('friend', 'Karla')
  g.login('friend', () => {})
  Object.assign(ally, { x: 140, z: -306, stats: stats(100) })
  p.team = ally.team = 'test'
  const cast = (target, amount, delay) => {
    target.hp = 30
    g.handle(s, { op: 'cast', spell: 'heal', id: target.id })
    assert.equal(target.hp, 30 + amount)
    assert.equal(p.cooldowns.heal - g.now, delay)
    g.now += delay
  }
  g.hurt(p, 5, q)
  cast(ally, 92, 4000)
  cast(p, 67, 9000)
  g.hurt(p, 5, { type: 'wolf' })
  cast(p, 92, 4000)
})

test('Mobile trials follow both sides through real movement and keep the original reporting order', () => {
  const match = { mobile: true, party: [profile(75, 'magic'), profile(75)], seconds: 6 }
  const [a, b] = series(match, 2, 12)
  for (const r of [a, b]) {
    assert.ok(r.paths[0] > 10 && r.paths[1] > 5)
    assert.ok(r.actions.bolt && r.actions.special)
  }
  assert.deepEqual(series(match, 2, 12), [a, b])
})

test('PvP differentiates direct spells and limits distance falloff without reducing monster damage', () => {
  const { g, p, act } = realm()
  mage(p)
  // Test spell damage at noon. Night without a torch can cut visibility to 13 m.
  g.now += 720000 - g.now % 1440000
  Object.assign(p, { x: 138, z: -306 })
  p.bag.wand4 = 1
  p.equipment.magic = 'wand4'
  const q = g.create('rival', 'Kurt')
  g.login('rival', () => {})
  Object.assign(q, { stats: stats(100), bag: {}, z: p.z })
  p.bag.emberSalt = 20
  const cast = (spell, distance, target = q) => {
    // Isolate falloff: the previous impacts may already have raised resistance.
    target.skills.resist = 0
    target.practice = { resist:0 }
    target.x = p.x + distance
    target.hp = 350
    p.mp = 250
    act({ op: 'cast', spell, id: target.id })
    return 350 - target.hp
  }
  assert.equal(cast('fire', 4), 28)
  assert.equal(cast('ice', 4), 20)
  assert.equal(cast('burst', 4), 45)
  assert.equal(cast('blizzard', 4), 27)
  assert.equal(cast('bolt', 4), 46)
  assert.deepEqual(
    [5, 8, 11, 15].map((d) => cast('meteor', d)),
    [54, 52, 49, 49],
  )
  const m = { id: 'wolf', type: 'wolf', max: 600, z: p.z }
  g.mobs = [m]
  const expectedMeteor = spellDamage(p, spells.meteor, g.now, 4)
  m.x = p.x + 15
  m.hp = 600
  p.mp = 250
  act({ op: 'cast', spell: 'meteor', id: m.id })
  assert.equal(600 - m.hp, expectedMeteor)
  assert.equal(p.mp, 202)
})

test('Spielstand vor 1.3.129 · Leben und Mana anteilig einmal umstellen, Ausdauer unverändert', () => {
  const { g, p } = realm(75)
  Object.assign(p, { vitalsVersion: 1, hp: 114, mp: 33.25, sp: 46 })
  const next = new Game(structuredClone(g.db))
  const one = next.db.players.one
  assert.deepEqual([one.vitalsVersion, one.hp, one.mp, one.sp], [3, 124, (33.25 / 183) * 229, 46])
  assert.equal(new Game(structuredClone(next.db)).db.players.one.hp, 124)
})

test('Feuerflächen verlagern PvP-Schaden nur in den ersten Impuls der Fläche', () => {
  for (const key of ['firewall', 'meteors']) {
    const field = zonesOfMagic[key]
    for (const raw of [field.damage, 20, 45, 80]) {
      const pulses = Array.from({ length: field.duration }, (_, i) => fieldPvp(raw, field, i * 1000))
      assert.equal(pulses.reduce((sum, d) => sum + d), pvpTick(raw) * field.duration)
      assert.ok(pulses[0] <= 34)
      assert.ok(pulses.slice(1).every(d => d <= pvpTick(raw)))
      if (pvpTick(raw) < 34) assert.ok(pulses[0] > pvpTick(raw))
    }
  }
  assert.equal(fieldPvp(55, zonesOfMagic.trap, 5010), 34)
  assert.equal(fieldPvp(11, zonesOfMagic.hail, 0), 6)
})

test('Arena zeigt PvP-Werte statt des Monsterschadens und der längeren Monsterbremse', () => {
  const { p, g } = realm()
  mage(p)
  p.leagueFighter = true
  assert.match(spellText(p, 'ice', spells.ice, g.now), /1,9 s/)
  assert.doesNotMatch(spellText(p, 'blizzard', spells.blizzard, g.now), /6 Sekunden/)
  assert.match(spellText(p, 'firewall', spells.firewall, g.now), /\+ 9 ×/)
  assert.match(techniqueInfo('magic', 0, true, p), /23,075/)
  assert.match(techniqueInfo('magic', 1, true, p), /1,6 s/)
})

test('Welt · Einzelziel hinter einem Haus, verdeckte Gilde, Bereichswechsel und Reichweite', () => {
  const { g, p, act } = realm()
  mage(p)
  const q = g.create('two', 'Kira')
  g.login('two', () => {})
  p.team = q.team = 'duo'

  Object.assign(p, { x: 0, z: 0 })
  Object.assign(q, { x: 0, z: -16 })
  g.viewRange = () => 48
  g.inWeather = () => true
  const cast = spell => act({ op: 'cast', spell, id: q.id })
  g.db.homes.push({ x: 0, z: -8, r: 2 })
  cast('ward')
  assert.ok(!q.ward)
  g.db.homes.pop()
  cast('ward')
  assert.ok(q.ward > g.now)
  delete p.team
  delete q.team
  p.guild = q.guild = 'Gilde'
  q.hp = 30
  q.z = -36.01
  cast('spring')
  assert.equal(q.hp, 30)
  q.z = -36
  q.room = { id: 'outside' }
  cast('chorus')
  assert.equal(q.hp, 30)
  delete q.room
  q.invisibleUntil = g.now + 60000
  cast('chorus')
  assert.ok(q.hp > 30)
})

test('Dungeon · Gruppenzauber bleiben in der eigenen Instanz', () => {
  const { g, p, act } = realm()
  mage(p)
  const q = g.create('two', 'Kira')
  g.login('two', () => {})
  p.team = q.team = 'duo'
  Object.assign(p, { x: 500, z: 0, instance: 'A' })
  Object.assign(q, { x: 500, z: 0, instance: 'B', hp: 20 })
  act({ op: 'cast', spell: 'spring' })
  assert.equal(q.hp, 20)
  q.instance = 'A'
  g.tick(0, g.now + 1000)
  assert.ok(q.hp > 20)
})

test('Lichtgebet · Eintritt, Austritt, Doppelgebet und Ende folgen dem Heiler', () => {
  const { g, p, s } = realm()
  const q = g.create('guest', 'Kira')
  const mate = g.login('guest', () => {})
  mage(p)
  mage(q)
  Object.assign(p, { x: 0, z: 0, team: 'pair', hp: 5 })
  Object.assign(q, { x: 14.01, z: 0, team: 'pair', hp: 8 })
  const raw = g.damage(q, 100), duel = g.duelDamage(q, 100)
  const start = g.now
  const wave = healingPower(p, 'spring')
  g.handle(s, { op: 'cast', spell: 'spring' })
  assert.equal(p.cooldowns.spring, start + 120000)
  assert.equal(g.snapshot(s).entities.find(e => e.id === p.id).prayerUntil, start + 10000)
  assert.equal(p.hp, 5 + wave)
  assert.equal(q.hp, 8)
  assert.equal(g.damage(q,100), raw)
  q.x = 14
  assert.equal(g.snapshot(mate).prayerUntil, start + 10000)
  assert.equal(g.damage(q,100), raw - 25)
  assert.ok(g.duelDamage(q,100) < duel)
  assert.equal(q.hp, 8)
  g.tick(0, start + 1000)
  assert.equal(q.hp, 8 + healingPower(p,'spring',q))
  p.x = -1
  assert.equal(g.damage(q,100), raw)
  assert.ok(!g.snapshot(mate).prayerUntil)
  g.tick(0, start + 2000)
  assert.equal(q.hp, 8 + healingPower(p,'spring',q))
  p.x = 0
  g.handle(mate, { op: 'cast', spell: 'spring' })
  assert.ok(g.prayers.has(q))
  assert.equal(p.hp, 5 + 3*wave)
  assert.equal(g.damage(q,100), raw - 25)
  g.leave(mate)
  assert.ok(!g.prayers.has(q))
  for (let i=3;i<=10;i++) g.tick(0,start+i*1000)
  assert.equal(p.hp, 5 + 11*wave)
  assert.equal(g.prayers.size, 0)
  assert.ok(11*wave > healingPower(p,'chorus'))
  assert.ok(11*wave > 20*healingPower(p,'lifeflow'))
})

test('Zauberbuch · alle Sprachen erklären die Wirkung vor den persönlichen Werten', async () => {
  const { setLanguage, t } = await import('../client/i18n.js')
  const { spellEntry } = await import('../client/grimoire.js')
  const { p, g, s } = realm()
  mage(p)
  const state = g.snapshot(s)
  try {
    for (const [lang, word] of Object.entries({ de:'Lichtgebet', en:'Prayer of Light', fr:'Prière de lumière', es:'Plegaria de luz' })) {
      setLanguage(lang)
      assert.equal(t(spells.spring.name), word)
      for (const key of Object.keys(spells)) {
        const { description, details } = spellEntry(state,key)
        assert.ok(description.length > 10, key)
        assert.doesNotMatch(description + details, /undefined|NaN|\{\w+\}/, key)
        assert.ok(spellText(p,key,spells[key],g.now).startsWith(description))
      }
    }
  } finally { setLanguage('de') }
  state.me.spellBalance = { spring: { duration: 7, cooldown: 95 } }
  const prayer = spellEntry(state,'spring')
  assert.match(prayer.description, /Lichtglocke.*7 s.*14 m.*25 %/)
  assert.match(prayer.details, /8 ×/)
  assert.match(prayer.timing, /95 s Pause/)
  assert.match(spellEntry(state,'chorus').description, /einmalig.*36 m/)
})

test('Frost · nur ein echter Bewegungsstopp im Frost zeigt die ganze Eishülle', async () => {
  const { frostSlow } = await import('../server/runeCombat.js')
  const { g, p, s } = realm()
  const view = () => g.snapshot(s).entities.find(q => q.id === p.id)
  p.slow = g.now + 5000
  p.stunnedUntil = g.now + 1000
  assert.ok(!view().frostUntil)
  frostSlow(p, 'ice', g.now, 4500, 1900)
  assert.equal(view().iceLockUntil, p.stunnedUntil)
  assert.equal(view().frostUntil, g.now + 1900)
  g.now += 1050
  assert.ok(!view().iceLockUntil && view().frostUntil)
  g.now += 900
  assert.ok(!view().frostUntil && p.slow > g.now)
})

test('Version 2 saves retain their mana fraction, health and stamina across repeated loads', () => {
  const { g, p } = realm(75)
  Object.assign(p, { vitalsVersion: 2, hp: 77.5, mp: 91.5, sp: 82 })
  const next = new Game(structuredClone(g.db))
  const one = next.db.players.one
  assert.deepEqual([one.vitalsVersion, one.hp, one.mp, one.sp], [3, 77.5, maxima(one).mp / 2, 82])
  assert.equal(new Game(structuredClone(next.db)).db.players.one.mp, one.mp)
})

test('Meditation and its alias share a visible cooldown, even across a reload', () => {
  const { g, p, s } = realm(75)
  p.skills.meditation = 75
  const meditate = () => opportunities(g.snapshot(s)).find(v => v.item === 'meditation')
  ability(g, s, 'meditation')
  assert.ok(!p.cooldowns?.['skill.meditation'])
  p.mp = 0
  ability(g, s, 'meditate')
  const gain = Math.round(maxima(p).mp * 0.375)
  assert.equal(p.mp, gain)
  assert.equal(meditate().disabled, true)
  assert.equal(meditate().hint, '40 s')
  const saved = new Game(structuredClone(g.db)).db.players.one
  assert.equal(saved.cooldowns['skill.meditation'], g.now + 40000)
  g.now += 39999
  p.hidden = g.now + 5000
  ability(g, s, 'meditation')
  assert.equal(p.mp, gain)
  assert.ok(p.hidden)
  assert.equal(meditate().hint, '1 s')
  g.now++
  assert.ok(!meditate().disabled)
  ability(g, s, 'meditation')
  assert.equal(p.mp, gain * 2)
})

test('A second musician cannot immediately restore the same listener again', () => {
  const { g, p, s } = realm()
  const q = g.create('two', 'Kira')
  const other = g.login('two', () => {})
  Object.assign(q, { x: p.x, z: p.z })
  p.sp = 1
  ability(g, s, 'music')
  const after = p.sp
  assert.ok(after > 1)
  g.now += 3000
  ability(g, other, 'music')
  assert.equal(p.sp, after)
  g.now += 12000
  ability(g, other, 'music')
  assert.ok(p.sp > after)
})

test('Sustained basic attacks are affordable for all weapons, chained burst spells still drain mana', () => {
  const { p } = realm()
  for (const n of [25, 50, 75, 100]) {
    p.stats = stats(n)
    for (const key in catalog) p.skills[key] = n
    for (const mode in weapons) {
      p.weapon = mode
      const pool = mode === 'magic' ? 'mp' : 'sp'
      const rate = attackCost(p, mode) * 1000 / armament(p).delay
      assert.ok(rate <= regeneration(p)[pool], mode + ' at ' + n)
    }
  }
  p.stats = stats(75)
  p.skills.meditation = 75
  const burst = ['meteors', 'meteor', 'hail', 'blizzard', 'chain', 'firewall', 'burst', 'bolt', 'ice', 'vortex', 'frostfield']
  const spent = burst.reduce((sum, key) => sum + spells[key].mana, 0)
  assert.ok(spent > maxima(p).mp + 10 * regeneration(p).mp)
})
