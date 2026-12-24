import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { exercises, statExercises } from '../client/progression.js'
import { slots } from '../client/gear.js'
import { bossProgress } from '../server/bossProgress.js'

function encounter(martial = true) {
  const g = new Game({ spawns: [] }, { martial })
  g.events.data.enabled = false
  const base = { x: 142, z: -306 }
  const boss = { id: 'bear', type: 'bear', elite: 'boss', level: 4, base, ...base, a: 0,
    strike: 15, hp: 1000, max: 1000, until: g.now + 600000 }
  g.hunts.data.roster.push(boss)
  g.mobs.push(boss)
  const messages = []
  function join(name, weapon) {
    const p = g.create(name, name)
    g.login(name, m => { if (m.pickup) messages.push(m) })
    Object.assign(p, base, { weapon, practice: {}, training: {}, stats: { str: 75, dex: 75, int: 75, agi: 75 } })
    for (const k of [weapon, 'heal', 'magic', 'evaluate', 'tactics', 'anatomy']) p.skills[k] = 75
    p.hp = 150
    return p
  }
  g.lootRoll = () => 0.1
  g.martialRoll = () => 0.99
  return { g, boss, join, messages }
}

test('Vier aktive Rollen erhalten persönliche Beute, Marke und Training, auch bei reiner Heilung', () => {
  const { g, boss, join, messages } = encounter()
  const tank = join('Alva', 'blade'), mage = join('Bero', 'magic')
  const healer = join('Cara', 'magic'), archer = join('Dora', 'archery')
  const bystander = join('Erik', 'blade')
  g.hurt(tank, 90, boss)
  g.support(healer, tank, 70, true)
  tank.hp += 70
  g.hit(tank, boss, 50)
  g.hit(mage, boss, 500, true)
  mage.weapon = 'axe'
  g.hit(archer, boss, 450)
  assert.equal(messages.length, 4)
  assert.ok(messages.every(m => m.log.includes('+1 Bossmarke')))
  const main = Math.round(exercises(75) / 10)
  const minor = Math.round(exercises(75) / 20)
  for (const [p, skill, stat, slot] of [[tank, 'blade', 'str', 'blade'], [mage, 'magic', 'int', 'magic'],
    [healer, 'heal', 'int', 'magic'], [archer, 'archery', 'dex', 'archery']]) {
    assert.equal(p.bossMarks, 1)
    assert.equal(p.bag.bossMarks, undefined)
    assert.equal(p.practice[skill], main)
    assert.equal(p.training[stat], Math.round(statExercises(75) / 50))
    assert.equal(p.bag[slots[slot][3]], 1)
  }
  assert.equal(tank.practice.tactics, minor)
  assert.equal(tank.practice.anatomy, minor)
  assert.equal(healer.practice.magic, minor)
  assert.equal(mage.practice.evaluate, minor)
  assert.equal(mage.practice.axe, undefined)
  assert.equal(bystander.bossMarks, 0)
  g.hit(tank, boss, 500)
  assert.equal(tank.bossMarks, 1)
  const restored = new Game(JSON.parse(JSON.stringify(g.db)), { martial: true })
  const p = restored.login('Cara', () => {}).p
  assert.equal(p.bossMarks, 1)
  assert.equal(p.practice.heal, main)
})

test('Grenze für Bossmarke und Übung ist 20 Prozent, Teilbeute bleibt möglich', () => {
  const { g, boss, join } = encounter()
  const a = join('Alva', 'magic'), b = join('Bero', 'archery'), c = join('Cara', 'blade')
  g.hit(a, boss, 199, true)
  g.hit(b, boss, 200)
  g.hit(c, boss, 601)
  assert.equal(a.bossMarks, 0)
  assert.deepEqual(a.practice, {})
  assert.equal(a.bag[slots.magic[3]], 1)
  assert.equal(b.bossMarks, 1)
  assert.equal(c.bossMarks, 1)
})

test('Keine Bossmarke nach Beitragsverfall, bei Tod, in Altwelt oder beim Champion', () => {
  for (const reason of ['expired', 'dead', 'legacy', 'champion']) {
    const { g, boss, join } = encounter(reason !== 'legacy')
    const a = join('Alva', 'magic'), b = join('Bero', 'archery')
    if (reason === 'champion') boss.elite = 'champion'
    g.hit(a, boss, 400, true)
    if (reason === 'expired') g.now += 60001
    if (reason === 'dead') a.death = true
    g.hit(b, boss, 600)
    assert.ok(!a.bossMarks)
    assert.deepEqual(a.practice, {})
  }
})

test('Rangübertrag bleibt erhalten, Fertigkeiten und Attribute enden bei 100', () => {
  const { join } = encounter()
  const a = join('Alva', 'magic')
  a.practice.magic = exercises(75) - 1
  a.stats.int = a.skills.heal = 99
  a.training.int = a.practice.heal = 5499
  bossProgress(a, ['magic', 'heal'])
  assert.equal(a.skills.magic, 76)
  assert.equal(a.practice.magic, Math.round(exercises(75) / 10) - 1)
  assert.equal(a.skills.heal, 100)
  assert.equal(a.stats.int, 100)
  assert.equal(a.training.int, 0)
  assert.equal(a.practice.heal, 0)
  bossProgress(a, ['heal'])
  assert.equal(a.skills.heal, 100)
  assert.equal(a.training.int, 0)
  assert.equal(a.bossMarks, 2)
})
