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
import {
  lookupHandbook,
  lookupBestiary,
  npcKnowsMonster,
  monsterExperts,
} from '../server/handbookKnowledge.js'
import { residents } from '../client/quests.js'
import { species } from '../client/depths.js'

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

test('NPC bestiary knowledge overlaps across all 46 species, no NPC knows everything, and unknown monsters yield referrals', () => {
  const allSpecies = Object.keys(species)
  assert.equal(allSpecies.length, 46)

  // Every single creature is known by at least 2 overlapping residents.
  for (const mobType of allSpecies) {
    const experts = monsterExperts(mobType)
    assert.ok(experts.length >= 2, mobType + ' should be known by >= 2 residents, got ' + experts.length)
  }

  // No single resident knows all 46 creatures.
  for (const r of residents) {
    const count = allSpecies.filter((m) => npcKnowsMonster(r.id, m)).length
    assert.ok(count >= 8 && count < allSpecies.length, `${r.id} knows ${count}/${allSpecies.length}`)
  }

  // Knowledgeable NPC (Jorik in Frostwacht) gives concrete Frostmammut strengths, weaknesses & tactics.
  const jorikInfo = lookupBestiary('Was sind die Schwächen vom Frostmammut?', 'jorik')
  assert.ok(jorikInfo.some((s) => s.includes('aus eigener Erfahrung bekannt') && s.includes('Feuer')))

  // Unknowledgeable NPC (Mira in Lichtfurt) does NOT reveal Frostmammut weaknesses, but refers to Frostwacht experts.
  const miraInfo = lookupBestiary('Was sind die Schwächen vom Frostmammut?', 'mira')
  assert.ok(miraInfo.some((s) => s.includes('NICHT aus eigener Erfahrung bekannt') && s.includes('Jorik')))
  assert.ok(!miraInfo.some((s) => s.includes('Empfindlich:')))

  // Nele in Dornhafen refers Astralweber questions to arcane experts (Alrik, Oda, Siva).
  const neleInfo = lookupBestiary('Wie besiege ich den Astralweber?', 'nele')
  assert.ok(neleInfo.some((s) => s.includes('Alrik') || s.includes('Siva') || s.includes('Oda')))
})

test('Bestiary sprite atlas background-size matches all species rows so portraits never split across rows', async () => {
  const { readFileSync } = await import('node:fs')
  const count = Object.keys(species).length
  const rows = Math.ceil(count / 6)
  const html = guide('shop', () => '')
  assert.ok(html.includes('background-size:600% ' + rows * 100 + '%'))
  // Verify the baked WebP header matches 6*144 x rows*144 pixels (VP8X canvas size bytes 24..29).
  const buf = readFileSync(new URL('../client/art/wesen.webp', import.meta.url))
  assert.equal(buf.subarray(0, 4).toString('ascii'), 'RIFF')
  assert.equal(buf.subarray(12, 16).toString('ascii'), 'VP8X')
  const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16))
  const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16))
  assert.equal(width, 6 * 144)
  assert.equal(height, rows * 144)
})
