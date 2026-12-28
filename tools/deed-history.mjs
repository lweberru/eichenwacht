// Offline only. Use snapshots from the same world through the last save BEFORE
// the adventure book. Emit only catalogue keys for surviving character IDs.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { kinds } from '../server/deedHistory.js'
import { deedGoals } from '../client/distinctions.js'

// Stable cache IDs in the v2 and v3 dungeon layouts. Only personal instances
// establish who opened the chest. Team snapshots cannot identify the opener.
const soloVaults = {900:'o8251',1300:'o8270',1700:'o18389',2100:'o18414'}
const alchemy = ['emberSalt','stormSalt','frostSalt','lifeEssence']
function catches(db,p) {
  // Before the rebalance one successful catch yielded exactly one exercise.
  // Cumulative old thresholds through rank 3 (already above the title cap).
  const rank = p.skills?.fish, practice = p.practice?.fish
  if (db.labyrinthVersion !== 2 || p.betaLevel || !Number.isInteger(p.idle?.fish) ||
      !Number.isInteger(rank) || rank < 0 || rank > 100 ||
      !Number.isInteger(practice) || practice < 0 || practice > 5500) return 0
  return Math.min(deedGoals.fish,[0,21,43,66][Math.min(rank,3)] + practice)
}

export function evidence(saves, survivors) {
  const entries = Object.create(null)
  const blocked = new Map()
  for (const db of saves) {
    for (const {target,action,value} of db.audit || []) {
      if (!survivors.has(target)) continue
      if (!blocked.has(target)) blocked.set(target,new Set())
      if (['gm.tier','gm.reittier'].includes(action)) blocked.get(target).add('tamed')
      if (action === 'gm.skill' && /^(fish|angeln|alle|all)\b/i.test(value)) blocked.get(target).add('fish')
    }
    for (const p of Object.values(db.players)) {
      if (p.automated || !survivors.has(p.id) || db.testProfiles?.[p.id]) continue
      const row = entries[p.id] ??= {}
      function add(kind,id) {
        if (!kinds[kind].includes(id)) return
        const ids = row[kind] ??= []
        if (!ids.includes(id)) ids.push(id)
      }
      const steps = p.onboarding?.steps || {}
      if (steps.makeTorch === true) add('recipes','torch')
      if (steps.makePick === true) add('recipes','lockpick')
      const fish = Math.max(catches(db,p),steps.fish === true ? 1 : 0)
      if (fish) row.fish = Math.max(row.fish || 0,fish)
      for (const [item,name] of Object.entries(p.makers || {}))
        if (p.name && name === p.name) add('recipes',item.split('~')[0])
      for (const [item,n] of Object.entries(p.earnedStock || {})) {
        if (!(n > 0)) continue
        const id = item.split('~')[0]
        if (alchemy.includes(id)) add('recipes',id)
        add('legendary',id)
        add('plants',id)
      }
      if (p.voyage?.ending) add('legendary',p.voyage.gift)
      for (const [type,n] of Object.entries(p.fragmentMisses || {})) if (n > 0) add('bosses',type)
      p.pets?.forEach((type,i) => {
        if (p.petProgress?.[i]?.type === type) add('tamed',type)
      })
      if (p.rideMeters > 0) for (const type of p.steeds || []) add('tamed',type)
      for (const x of kinds.floors) {
        const explored = db.atlases?.[p.id]?.[x]
        if (typeof explored === 'string' && Buffer.from(explored,'base64').some(Boolean)) add('floors',x)
      }
      if ([2,3].includes(db.labyrinthVersion) && p.instance === 'solo:'+p.id) {
        for (const [x,id] of Object.entries(soloVaults)) {
          if (p.seals?.[x] !== 3 || !(db.spent?.[id+'@'+p.instance] > 0)) continue
          add('vaults',x)
          row.solo = 1
        }
      }
    }
  }
  for (const [id,row] of Object.entries(entries)) {
    for (const key of blocked.get(id) || []) delete row[key]
    if (!Object.keys(row).length) delete entries[id]
  }
  return {version:1,entries}
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [dir,cutoff,out] = process.argv.slice(2)
  const stamp = file => /^world-(before|after)-.+-(\d{8}T\d{6}Z)\.json$/.exec(file)?.[2]
  if (!stamp(cutoff) || !cutoff.startsWith('world-before-1396-') || !out)
    throw Error('Expected backup directory, last world-before-1396 snapshot and private output path')
  const read = file => JSON.parse(readFileSync(join(dir,file),'utf8'))
  const last = Object.values(read(cutoff).players).filter(p => !p.automated)
  const files = readdirSync(dir).filter(f => stamp(f) && stamp(f) <= stamp(cutoff))
  function* snapshots() {
    for (const file of files) {
      const db = read(file)
      if (Object.values(db.players).some(p => p.deeds)) throw Error('Overlapping adventure ledger')
      yield db
    }
  }
  const history = evidence(snapshots(),new Set(last.map(p=>p.id)))
  writeFileSync(out,JSON.stringify(history),{mode:0o600,flag:'wx'})
  console.log({snapshots:files.length,checked:last.length,proofs:Object.keys(history.entries).length})
}
