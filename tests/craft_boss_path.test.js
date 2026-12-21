import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { activeEnchants, runeFits, runes } from '../client/enchanting.js'
import { pursue } from '../server/pursuit.js'
import { triggerBossPhase, windUp, isPhasedBoss } from '../server/techniques.js'
import { recipes } from '../client/world.js'
import { gear } from '../client/gear.js'

test('Signed masterworks (rank >= 25) and elemental runes (ember, frost, ward, focus) apply validated crafting and combat effects', () => {
  const g = new Game()
  const p = g.create('tok_craft', 'Meisterin')
  const s = g.login('tok_craft', () => true)

  // Crafting gear at rank >= 25 signs it as a masterwork.
  const swordKey = Object.keys(recipes).find((k) => gear[k]?.damage && gear[k].slot === 'blade')
  assert.ok(swordKey)
  p.skills[recipes[swordKey].skill] = 30
  for (const [ik, n] of Object.entries(recipes[swordKey].cost)) p.bag[ik] = (p.bag[ik] || 0) + n
  g.handle(s, { op: 'craft', item: swordKey })
  assert.equal(p.makers?.[swordKey], 'Meisterin')

  // Rune slot compatibility checks.
  assert.equal(runeFits(swordKey, 'ember'), true)
  assert.equal(runeFits(swordKey, 'frost'), true)
  assert.equal(runeFits(swordKey, 'ward'), false)

  // Enchanting requires inscription >= 15 or alchemy >= 15.
  p.bag.resin = 10
  p.bag.shard = 10
  p.bag.rune = 10
  p.bag.dew = 10
  p.bag.ore = 10
  p.bag.herb = 10
  g.now += 200
  g.handle(s, { op: 'enchant', item: swordKey, rune: 'ember' })
  assert.equal(p.enchants?.[swordKey], undefined) // blocked below rank 15

  p.skills.inscription = 20
  g.now += 200
  g.handle(s, { op: 'enchant', item: swordKey, rune: 'ember' })
  assert.equal(p.enchants?.[swordKey], 'ember')

  // Equip sword and verify activeEnchants computes ember damage multiplier & burn bonus.
  p.equipment ??= {}
  p.equipment.melee = swordKey
  const e1 = activeEnchants(p)
  assert.equal(e1.damageMult, runes.ember.damageMult)
  assert.equal(e1.burnDamage, runes.ember.burnDamage)

  // Ward rune on shield/armor reduces incoming damage.
  const shieldKey = Object.keys(gear).find((k) => !gear[k].damage && gear[k].slot !== 'ring')
  p.bag[shieldKey] = 1
  p.equipment.offhand = shieldKey
  const dmgBefore = g.damage(p, 40, false, 0)
  g.now += 200
  g.handle(s, { op: 'enchant', item: shieldKey, rune: 'ward' })
  assert.equal(p.enchants[shieldKey], 'ward')
  const dmgAfter = g.damage(p, 40, false, 0)
  assert.ok(dmgAfter < dmgBefore, `expected ${dmgAfter} < ${dmgBefore}`)

  // Focus rune on magic staff lowers spell mana cost by 1 and increases spellMult.
  const staffKey = Object.keys(gear).find((k) => gear[k].slot === 'magic')
  p.bag[staffKey] = 1
  p.equipment.magic = staffKey
  g.now += 200
  g.handle(s, { op: 'enchant', item: staffKey, rune: 'focus' })
  assert.equal(p.enchants[staffKey], 'focus')
  assert.equal(activeEnchants(p).manaSave, 1)
  assert.equal(activeEnchants(p).spellMult, runes.focus.spellMult)
})

test('Improved mob pursuit fans melee packs around a target and commits to a detour side around corners', () => {
  const g = new Game()
  const p = g.create('tok_path', 'Kundschafter')
  p.x = 60
  p.z = 60
  g.login('tok_path', () => true)

  // Place two melee orcs directly behind each other approaching the player -> rear orc steps sideways to flank!
  const front = { id: 'orc_front', type: 'orc', x: 60, z: 62, base: { x: 60, z: 65 }, hp: 50, max: 50, a: 0 }
  const rear = { id: 'orc_rear', type: 'orc', x: 60, z: 63.1, base: { x: 60, z: 65 }, hp: 50, max: 50, a: 0 }
  g.mobs.push(front, rear)

  const xBefore = rear.x
  for (let i = 0; i < 6; i++) {
    g.now += 50
    pursue(g, rear, p, p, 0.25, false)
  }
  assert.ok(Math.abs(rear.x - xBefore) > 0.15, 'rear melee mob should fan out sideways around front ally')
  assert.ok(rear.z < 63.1, 'rear melee mob should advance toward player')
})

test('Phased bosses (world bosses, Kristallkoloss, Astralweber) announce Phase 2 (65%) and Phase 3 (30%) with telegraphed zones', () => {
  const g = new Game()
  const p = g.create('tok_boss', 'Drachentöter')
  p.x = 100
  p.z = 100
  const inbox = []
  g.login('tok_boss', (m) => {
    inbox.push(m)
    return true
  })

  for (const [type, elite] of [
    ['crystalColossus', undefined],
    ['astralWeaver', undefined],
    ['dragon', 'boss'],
  ]) {
    const boss = {
      id: 'boss_' + type,
      type,
      elite,
      title: type === 'dragon' ? 'Glutdrache' : undefined,
      x: 103,
      z: 100,
      hp: 1000,
      max: 1000,
      phase: 1,
      attacks: 1,
      techAt: 0,
    }
    assert.equal(isPhasedBoss(boss), true)
    g.hazards.zones.length = 0
    inbox.length = 0

    // Above 65% -> no phase change yet.
    assert.equal(triggerBossPhase(g, boss, p, 30), false)
    assert.equal(boss.phase, 1)

    // Drop to 60% -> Phase 2 announced with 4 telegraphed zones (2.0s dodge window)!
    boss.hp = 600
    assert.equal(windUp(g, boss, p, 30), true)
    assert.equal(boss.phase, 2)
    assert.equal(g.hazards.zones.length, 4)
    assert.equal(g.hazards.zones[0].delay, 2000)
    assert.ok(inbox.some((m) => m.tone === 'gold' && typeof m.log === 'string'))

    // Drop to 25% -> Phase 3 announced with 5 telegraphed zones!
    g.hazards.zones.length = 0
    boss.hp = 250
    boss.techAt = 0
    assert.equal(windUp(g, boss, p, 30), true)
    assert.equal(boss.phase, 3)
    assert.equal(g.hazards.zones.length, 5)
  }
})
