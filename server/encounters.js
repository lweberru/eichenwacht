import { bank, biome, road } from '../client/land.js'
import { zones } from '../client/provinces.js'
import { fauna } from '../client/bestiary.js'
import { offRoad } from './habitats.js'
import { clear, nearby, dist, portals, random, safe } from '../client/world.js'

// Populate the world with three distinct encounter tiers plus mixed leader+retinue packs:
// 1) Swarms of small monsters (4-6) ideal for AoE spells and sweeping maneuvers
// 2) Small tactical groups of medium monsters (2-3)
// 3) Powerful solo giants (1) - including Frostmammut, Moorhydra, Steppenmantikor, Obsidiankoloss & Erzlich
// 4) Combined packs: a solo giant / leader escorted by a swarm or medium retinue
export function addEncounters(db) {
  if ((db.encounterVersion || 0) >= 1) return
  db.encounterVersion = 1
  const points = db.spawns
  // Hand-authored test worlds without standard spawns stay untouched.
  if (!points.some((p) => /^(a\d+|d[01]-\d+|wild-.*)$/.test(p.id))) return

  let room = 1200 - points.reduce((n, p) => n + p.count, 0)
  const ids = new Set(points.map((p) => p.id))
  const roll = random(884213)

  function validSpot(x, z, wantedBiome, gap = 14) {
    const p = { x, z }
    if (wantedBiome && biome(x, z) !== wantedBiome) return false
    if (safe(p) || bank(x, z) < 2.2 || !offRoad(p, 15)) return false
    if (!clear(p, nearby(p, db.homes), 0.7)) return false
    if (zones.some((t) => dist(t, p) < t.r + 22)) return false
    if (portals.some((q) => dist(q, p) < 12)) return false
    if (points.some((q) => dist(q, p) < gap)) return false
    return true
  }

  function findSpot(wantedBiome, gap = 18, minRadius = 75) {
    for (let i = 0; i < 4000; i++) {
      const x = roll() * 980 - 635
      const z = roll() * 980 - 635
      if (Math.hypot(x, z) < minRadius) continue
      if (validSpot(x, z, wantedBiome, gap)) return { x, z }
    }
    return null
  }

  function place(id, type, x, z, count, seconds, rangeId) {
    if (room < count || ids.has(id)) return false
    points.push({ id, type, x, z, count, seconds, rangeId })
    ids.add(id)
    room -= count
    return true
  }

  // 1) Swarms of small monsters (4-5 per spot) across every land biome for AoE tactics.
  const swarms = [
    ['spider', 'wood', 5, 4, 185],
    ['spider', 'bog', 5, 4, 185],
    ['bat', 'frost', 5, 4, 185],
    ['wolf', 'wood', 4, 4, 190],
    ['crab', 'beach', 5, 4, 185],
    ['cobra', 'beach', 4, 3, 190],
    ['toad', 'bog', 4, 4, 190],
    ['orc', 'steppe', 4, 3, 195],
  ]
  for (const [type, region, count, spots, seconds] of swarms) {
    const wanted = fauna[type]?.habitat || region
    for (let s = 0; s < spots; s++) {
      const pos = findSpot(wanted, 20, 75)
      if (!pos) continue
      place('swarm-' + type + '-' + region + '-' + s, type, pos.x, pos.z, count, seconds, 'swarm-' + type)
    }
  }

  // 2) Medium tactical groups (2-3 per spot) to enrich wilderness encounters.
  const mediumPacks = [
    ['boar', 'orchard', 3, 3, 195],
    ['scorpion', 'steppe', 3, 3, 195],
    ['harpy', 'steppe', 2, 3, 200],
    ['bear', 'wood', 2, 2, 215],
    ['skeleton', 'wood', 3, 3, 200],
    ['wraith', 'bog', 3, 2, 210],
  ]
  for (const [type, region, count, spots, seconds] of mediumPacks) {
    const wanted = fauna[type]?.habitat || region
    for (let s = 0; s < spots; s++) {
      const pos = findSpot(wanted, 22, 95)
      if (!pos) continue
      place('pack-' + type + '-' + s, type, pos.x, pos.z, count, seconds, 'pack-' + type)
    }
  }

  // 3) Powerful solo giants (1 per territory) - rare, intimidating, high reward.
  const soloGiants = [
    ['mammoth', 'frost', 3, 300],
    ['hydra', 'bog', 3, 300],
    ['manticore', 'steppe', 3, 290],
    ['obsidianGolem', 'orchard', 3, 320],
    ['lich', 'wood', 3, 300],
  ]
  for (const [type, region, spots, seconds] of soloGiants) {
    for (let s = 0; s < spots; s++) {
      const pos = findSpot(region, 38, 125)
      if (!pos) continue
      place('giant-' + type + '-' + s, type, pos.x, pos.z, 1, seconds, 'giant-' + type)
    }
  }

  // 4) Combined leader + retinue encounters (1 giant/leader + nearby group/swarm).
  const combined = [
    ['mammoth', 'bat', 'frost', 4, 300, 190],
    ['hydra', 'toad', 'bog', 4, 300, 190],
    ['manticore', 'scorpion', 'steppe', 3, 290, 195],
    ['obsidianGolem', 'spider', 'orchard', 5, 320, 185],
    ['lich', 'skeleton', 'wood', 3, 300, 195],
    ['treant', 'toad', 'bog', 4, 240, 190],
    ['troll', 'bat', 'frost', 4, 240, 190],
    ['bear', 'wolf', 'wood', 4, 220, 190],
  ]
  for (const [idx, [leader, escort, region, escortCount, leaderSec, escortSec]] of combined.entries()) {
    const pos = findSpot(region, 36, 130)
    if (!pos) continue
    const groupId = 'combo-' + idx + '-' + leader
    if (!place(groupId + '-lead', leader, pos.x, pos.z, 1, leaderSec, groupId)) continue
    // Place the escort pack right beside the leader (~4-6 m away, matching biome and staying off roads).
    const escortBiome =
      fauna[escort]?.habitat && !['crypt', 'mine'].includes(fauna[escort].habitat)
        ? fauna[escort].habitat
        : null
    for (let attempt = 0; attempt < 40; attempt++) {
      const a = (attempt / 40) * Math.PI * 2 + roll()
      const r = 4.2 + (attempt % 4) * 1.1
      const ex = pos.x + Math.sin(a) * r
      const ez = pos.z + Math.cos(a) * r
      const ep = { x: ex, z: ez }
      if (
        (escortBiome && biome(ex, ez) !== escortBiome) ||
        safe(ep) ||
        bank(ex, ez) < 1.8 ||
        !offRoad(ep, 14) ||
        !clear(ep, nearby(ep, db.homes), 0.7)
      )
        continue
      place(groupId + '-escort', escort, ex, ez, escortCount, escortSec, groupId)
      break
    }
  }
}
