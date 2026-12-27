import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { ageSkills } from '../server/survival.js'
import { bossProgress } from '../server/bossProgress.js'
import { betaStart } from '../server/beta.js'
import { testProfile, endTest } from '../server/testProfile.js'
import { recoveryOffer, recoveryLeft, warmup, practicePreview } from '../client/recovery.js'
import { exercises, train } from '../client/progression.js'
import { combatEffects } from '../client/martialRack.js'
import { t } from '../client/i18n.js'

const hour = 3600000, minute = 60000
function setup(db) {
  const g = new Game(db || { spawns: [] }, { martial: true })
  if (!db) g.create('a', 'Alva')
  const s = g.login('a', () => {})
  const p = s.p
  const revive = choice => {
    const msg = { op: 'revive', choice, id: p.death.id, fee: 0, duration: 0 }
    g.handle(s, msg)
    g.handle(s, msg)
    assert.equal(p.death, undefined)
  }
  return { g, s, p, revive }
}
const reload = g => setup(JSON.parse(JSON.stringify(g.db)))

test('40 active hours mark only ranks 25–99. Five exercises including the first at half credit, across reload', () => {
  const { g, p } = setup()
  p.skills = { magic: 24, axe: 25, blade: 75, wood: 99, ore: 100 }
  p.practice = { blade: 123.4 }
  ageSkills(g, p, 40 * 3600 - 1)
  assert.equal(practicePreview(p, 'blade'), 1)
  ageSkills(g, p, 1)
  for (const k of ['magic', 'ore']) assert.equal(warmup(p, k), undefined)
  for (const k of ['axe', 'blade', 'wood']) assert.equal(warmup(p, k).left, 5)
  ageSkills(g, p, 40 * 3600)
  assert.equal(practicePreview(p, 'blade'), 0.5)
  assert.equal(p.skills.blade, 75)
  assert.equal(p.practice.blade, 123.4)
  train(p, 'blade')
  assert.equal(p.practice.blade, 124.1)
  ageSkills(g, p, 120)
  const { p: q } = reload(g)
  assert.deepEqual(warmup(q, 'blade'), { left: 4, ms: 3 * minute })
  for (let i = 0; i < 4; i++) train(q, 'blade')
  assert.equal(warmup(q, 'blade'), undefined)
  assert.equal(q.practice.blade, 126.9)
  train(q, 'blade')
  assert.equal(q.practice.blade, 128.3)
  assert.equal(q.training.str, 6)
  assert.equal(warmup(q, 'axe').ready, true)
})

test('Menu previews do not consume exercises. Warm-up expires five active minutes after the first use', () => {
  const { g, s, p } = setup()
  p.activeMs = 42 * hour
  p.skills.wood = 24
  p.practice = { wood: exercises(24) - 6 }
  train(p, 'wood')
  assert.equal(p.skills.wood, 25)
  assert.equal(warmup(p, 'wood'), undefined)
  ageSkills(g, p, 40 * 3600)
  train(p, 'wood')
  assert.equal(p.practice.wood, 3)
  for (const flag of ['match', 'away']) {
    s[flag] = true
    ageSkills(g, p, 1000)
    delete s[flag]
  }
  for (const flag of ['trip', 'jail', 'death']) {
    p[flag] = {}
    ageSkills(g, p, 1000)
    delete p[flag]
  }
  g.leave(s, true)
  ageSkills(g, p, 1000)
  assert.equal(warmup(p, 'wood').ms, 5 * minute)
  g.login('a', () => {})
  ageSkills(g, p, 299)
  train(p, 'wood')
  assert.equal(warmup(p, 'wood').ms, 1000)
  ageSkills(g, p, 1)
  assert.equal(warmup(p, 'wood'), undefined)
  train(p, 'wood')
  assert.equal(p.practice.wood, 12)
})

test('Starter protection, rounding, 250 protected gold and 150 fee cap use only the escrowed bag', () => {
  const p = { bag: { gold: 9000 }, death: { bag: { gold: 8000 } }, activeMs: 5 * hour - 1 }
  assert.deepEqual(recoveryOffer(p), { fee: 0, duration: 0, remaining: 0 })
  p.activeMs++
  for (const [gold, fee] of [[0, 0], [250, 0], [299, 0], [300, 1], [1000, 15], [5000, 95], [80000, 150]]) {
    p.death.bag.gold = gold
    assert.deepEqual(recoveryOffer(p), { fee, duration: 20 * minute, remaining: 0 })
  }
})

test('Escrow, exact fee, no rank loss, repeat deaths, restart, drops, no stacked penalties or duplicate fees', () => {
  const { g, p } = setup()
  p.activeMs = 40 * hour
  p.bag.gold = 1000
  p.skills = { blade: 75, magic: 24, wood: 90, ore: 80 }
  p.earnedStock = { wood: 4 }
  g.die(p)
  p.bag.gold = 100
  p.death.losses = [{ key: 'wood', points: 5 }]
  const { g: game, p: q, revive } = reload(g)
  assert.equal(q.death.losses, undefined)
  revive('keep')
  assert.equal(q.bag.gold, 1085)
  assert.deepEqual(q.skills, p.skills)
  assert.equal(recoveryLeft(q), 20 * minute)
  const badge = combatEffects({ me: q, now: game.now }).find(e => e.id === 'recovery')
  assert.equal(badge.until, game.now + 20 * minute)
  assert.equal(badge.warning, true)
  assert.match(t(badge.name, 'en'), /Recovery.*practice points/)
  train(q, 'blade', 'magic', 'wood', 'ore')
  assert.equal(q.practice.blade, 0.7)
  assert.equal(q.practice.magic, 0.75)
  assert.equal(q.training.int, 1)
  assert.equal(q.training.str, 1)
  const wood = q.practice.wood, ore = q.practice.ore
  bossProgress(q, ['wood', 'ore'])
  assert.equal(q.practice.wood, wood + Math.round(exercises(90) / 10))
  assert.equal(q.practice.ore, ore + Math.round(exercises(80) / 20))
  assert.equal(warmup(q, 'wood'), undefined)
  assert.equal(warmup(q, 'blade').left, 4)
  assert.equal(practicePreview(q, 'wood'), 0.75)
  ageSkills(game, q, 240)
  game.die(q)
  assert.equal(recoveryOffer(q).fee, 0)
  revive('keep')
  assert.equal(q.bag.gold, 1085)
  assert.equal(recoveryLeft(q), 20 * minute)
  assert.equal(q.earnedStock.wood, 4)
  ageSkills(game, q, 180)
  game.die(q)
  revive('drop')
  assert.equal(q.earnedStock, undefined)
  assert.equal(game.db.loot.length, 1)
  assert.equal(game.db.loot[0].bag.gold, 1085)
  assert.equal(game.db.loot[0].until, game.now + 10 * minute)
  assert.equal(recoveryLeft(q), 17 * minute)
  ageSkills(game, q, 17 * 60)
  assert.equal(practicePreview(q, 'blade'), 1)
  assert.equal(recoveryLeft(q), 0)
})

test('Beta and test profiles never reset the protection clock. Temporary progress cannot replace real training', () => {
  const { g, p } = setup()
  p.activeMs = 41 * hour
  assert.equal(betaStart(g, p, '50'), undefined)
  assert.equal(warmup(p, 'blade'), undefined)
  p.activeMs += 40 * hour
  train(p, 'blade')
  p.earnedStock = { wood: 10 }
  p.practiceTimers = { peace: 20 }
  p.lastTrack = 'wolf'
  testProfile(g, p, 100)
  assert.equal(warmup(p, 'blade'), undefined)
  p.earnedStock = { ore: 2 }
  assert.equal(endTest(g, p), true)
  assert.deepEqual(p.earnedStock, { wood: 10 })
  assert.deepEqual(p.practiceTimers, { peace: 20 })
  assert.equal(p.lastTrack, 'wolf')
  assert.equal(warmup(p, 'blade').left, 4)
  assert.equal(p.activeMs, 81 * hour)
  assert.equal(betaStart(g, p, '75'), undefined)
  assert.equal(warmup(p, 'blade'), undefined)
  g.die(p)
  assert.equal(recoveryOffer(p).duration, 20 * minute)
})
