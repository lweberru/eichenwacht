import { clampGearEffects } from './gearTransfer.js'
import { skills, spells } from '../client/world.js'
import { attributes, maxima } from '../client/progression.js'
import { hasSteed, rideables as mounts, ridingLimit } from '../client/mounts.js'
import { reconcile } from '../client/equipment.js'

// Only copy training and the spell book. Rolling back a bag could duplicate traded items.
const fields = ['skills', 'stats', 'practice', 'training', 'skillUses', 'warmups', 'book',
  'earnedStock', 'practiceTimers', 'hidePractice', 'lastTrack']
// Only the server's test session grants this exemption. Never use a client flag or fake inventory.
export const freeCombat = (g, p) => !!g.leagueRoom || g.db.testProfiles?.[p.id]?.freeCombat === true
export function testProfile(g, p, level) {
  const originals = (g.db.testProfiles ??= {})
  originals[p.id] ??= structuredClone(Object.fromEntries(fields.map((k) => [k, p[k]])))
  originals[p.id].freeCombat ??= true
  if (g.runecraft) p.runeTrial ??= {}
  p.skills = Object.fromEntries(Object.keys(skills).map((k) => [k, level]))
  p.stats = Object.fromEntries(Object.keys(attributes).map((k) => [k, level]))
  p.practice = {}
  p.training = Object.fromEntries(Object.keys(attributes).map((k) => [k, 0]))
  p.skillUses = Object.fromEntries(Object.keys(skills).map(k => [k, p.activeMs]))
  delete p.warmups
  delete p.earnedStock
  delete p.practiceTimers
  delete p.hidePractice
  delete p.lastTrack
  p.book = Object.keys(spells)
  Object.assign(p, maxima(p))
}
export function normalizeCharacter(p) {
  for (const [key, limit] of Object.entries(maxima(p))) p[key] = Math.min(p[key], limit)
  reconcile(p)
  if (p.mount && (!hasSteed(p, p.mount) || !mounts[p.mount] || ridingLimit(p, mounts[p.mount])))
    p.mount = null
}
export function endTest(g, p) {
  const original = g.db.testProfiles?.[p.id]
  if (!original) return false
  for (const key of fields) {
    if (original[key] === undefined) delete p[key]
    else p[key] = original[key]
  }
  delete g.db.testProfiles[p.id]
  delete p.runeTrial
  delete p.trialWord
  clampGearEffects(p)
  normalizeCharacter(p)
  g.rankedAt = 0
  return true
}
