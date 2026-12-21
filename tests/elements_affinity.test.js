import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import {
  elementMultiplier,
  weaponAttackElement,
  applyElementStatus,
  affinitySummary,
} from '../client/affinity.js'
import { guide } from '../client/fieldguide.js'
import { lookupHandbook } from '../server/handbookKnowledge.js'

test('Elemental resistances and weaknesses are balanced across magic, melee (earth) and ranged (air)', () => {
  // Fire vs Ice symmetry for spells/runes (+20% / -20%)
  assert.equal(elementMultiplier('mammoth', 'fire', false), 1.2)
  assert.equal(elementMultiplier('dragon', 'fire', false), 0.8)
  assert.equal(elementMultiplier('dragon', 'ice', false), 1.2)
  assert.equal(elementMultiplier('mammoth', 'ice', false), 0.8)

  // Melee (earth) vs Ranged (air) symmetry (+10% / -10%)
  const bladeEl = weaponAttackElement('blade')
  const bowEl = weaponAttackElement('archery')
  assert.equal(bladeEl.element, 'earth')
  assert.equal(bowEl.element, 'air')
  assert.equal(elementMultiplier('golem', bladeEl.element, bladeEl.weaponBonus), 1.1)
  assert.equal(elementMultiplier('harpy', bladeEl.element, bladeEl.weaponBonus), 0.9)
  assert.equal(elementMultiplier('harpy', bowEl.element, bowEl.weaponBonus), 1.1)
  assert.equal(elementMultiplier('golem', bowEl.element, bowEl.weaponBonus), 0.9)

  // Neutral baseline creatures remain untouched (1.0)
  assert.equal(elementMultiplier('wolf', 'fire', false), 1)
  assert.equal(elementMultiplier('wolf', 'earth', true), 1)

  // Elemental weapon runes override weapon element to full fire/ice (+20%/-20%)
  const emberBlade = weaponAttackElement('blade', undefined, 'ember')
  assert.equal(emberBlade.element, 'fire')
  assert.equal(emberBlade.weaponBonus, false)
  assert.equal(elementMultiplier('troll', emberBlade.element, emberBlade.weaponBonus), 1.2)
})

test('Fire burn, ice slow, earth bleed and air winded status effects apply and tick cleanly on monsters', () => {
  const g = new Game({ spawns: [] })
  const p = g.create('tok_el', 'Elementar')
  g.login('tok_el', () => true)
  p.x = 60
  p.z = 60

  const mob = { id: 'm_dot', type: 'troll', x: 60, z: 62, base: { x: 60, z: 62 }, hp: 500, max: 500, a: 0 }
  g.mobs.push(mob)

  // Fire -> burn ticks damage over 4 seconds
  assert.equal(applyElementStatus(g, p, mob, 'fire', 100, 0.05), 'burn')
  assert.ok(mob.burn && mob.burn.dmg >= 3)
  const hpBeforeBurn = mob.hp
  g.tick(0.05, g.now + 1050)
  assert.equal(mob.hp, hpBeforeBurn - mob.burn.dmg)

  // Earth -> bleed ticks damage over 4 seconds
  assert.equal(applyElementStatus(g, p, mob, 'earth', 100, 0.05), 'bleed')
  assert.ok(mob.bleed && mob.bleed.dmg >= 3)
  const hpBeforeBleed = mob.hp
  g.tick(0.05, g.now + 1050)
  assert.ok(mob.hp < hpBeforeBleed)

  // Ice -> slows movement
  assert.equal(applyElementStatus(g, p, mob, 'ice', 60, 0.05), 'ice')
  assert.ok(mob.slow > g.now)

  // Air -> winded staggers next attack (+650 ms) and grants +8 accuracy window for 3s
  mob.attackAt = g.now + 200
  assert.equal(applyElementStatus(g, p, mob, 'air', 60, 0.05), 'winded')
  assert.ok(mob.windedUntil >= g.now + 3000)
  assert.ok(mob.attackAt >= g.now + 850)
})

test('Field guide and AI handbook knowledge expose monster elemental affinities and rules', () => {
  assert.match(affinitySummary('dragon'), /Eis/)
  assert.match(affinitySummary('dragon'), /Feuer/)
  const html = guide('all', () => '')
  assert.match(html, /Empfindlich:/)
  const kb = lookupHandbook('Welche Schwächen haben Monster gegen Feuer, Eis, Erde und Luft?')
  assert.ok(kb && kb.some((s) => s.includes('Brennen') && s.includes('Bluten') && s.includes('Windstoß')))
  const mammothKb = lookupHandbook('Was sind die Schwächen vom Frostmammut?')
  assert.ok(mammothKb && mammothKb.some((s) => s.includes('Frostmammut') && s.includes('Feuer')))
})
