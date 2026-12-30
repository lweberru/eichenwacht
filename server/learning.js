// Private, optional demonstrations. No policy, inference, training or public export.
import { inWeather } from './regionalWeather.js'
import fs from 'node:fs'
import { createHash, randomUUID } from 'node:crypto'
import { dist } from '../client/world.js'
import { species } from '../client/depths.js'
import { withField, meditate } from './fieldObservation.js'
import { samePlane } from './instances.js'
import { allies, observeBattle, slot, support } from './battleObservation.js'

const version = 3
const day = () => Math.floor(Date.now() / 86400000)
const fileKey = id => createHash('sha256').update(id).digest('hex') + '.json'
const limit = 512
const fresh = row => Number.isInteger(row.day) && row.day <= day() && day() - row.day < 14

// Only accepted, manually directed actions and occasional movement in active PvE.
// Record relative directions, never world positions or input packets.
function example(g, s, action, target, point) {
  const { p } = s
  if (s.away || s.match || s.goal || g.arena || p.automated ||
      p.hp <= 0 || p.room || p.trip || p.duelUntil > g.now || s.opponent?.until > g.now ||
      g.db.testProfiles?.[p.id] || g.online.get(p.id) !== s) return
  if (action === null) {
    if (s.movingAt !== g.now || !(s.dx || s.dz) || g.now < s.learnMoveAt) return
    s.learnMoveAt = g.now + 800
  }
  const party = allies(g,p)
  const friend = target === p || party.includes(target)
  if (typeof action === 'number' && (!target || friend)) return
  if (support.includes(action) && !friend) return
  if (friend && target !== p) party.unshift(...party.splice(party.indexOf(target),1))
  const aimed = !friend && target
  const ids = new Set([p.id,...party.map(q=>q.id)])
  const foes = g.mobs.filter(m => (m === aimed || ids.has(m.target)) && m.hp > 0 &&
    !m.pet && species[m.type]?.dmg && samePlane(p,m) && dist(p,m) <= 34 && inWeather(g,p,m))
  if (!foes.length || (aimed && !foes.includes(aimed))) return
  const foe = aimed || foes.reduce((a,b) => dist(point||p,a) < dist(point||p,b) ? a : b)
  const index = action === 'meditation' ? meditate : slot(p,action,target)
  // Normal casts/attacks set the admission lock before reaching this hook.
  const snapshot = action === null || action === 'will' || action === 'leap' ? s : {...s,next:g.now}
  const {x,mask} = withField(observeBattle(g,snapshot,foes,foe,party,point),g,snapshot,foe)
  if (!x.every(Number.isFinite) || (index !== null && !mask[index])) return
  const dx = foe.x-p.x, dz = foe.z-p.z
  const along = s.dx*dx + s.dz*dz, across = s.dx*dz - s.dz*dx
  const move = !(s.dx || s.dz) || g.now - s.movingAt >= 1600 ? 0 : Math.abs(along) >= Math.abs(across) ?
    (along > 0 ? 4 : 1) : (across > 0 ? 2 : 3)
  return {day:day(), x, mask, move, action:index}
}

// Separate from the world save and its backups. One bounded file per account.
// A choice and its examples are replaced atomically, including on withdrawal.
export function learningStore(file, game, collect = true) {
  const dir = file + '.learning/'
  const records = new Map(), dirty = new Set()
  let lastDay = day()
  const write = (id, value) => {
    fs.mkdirSync(dir,{recursive:true, mode:0o700})
    const path = dir + fileKey(id)
    fs.writeFileSync(path+'.tmp',JSON.stringify(value),{mode:0o600})
    fs.renameSync(path+'.tmp',path)
    dirty.delete(id)
    records.set(id,value)
  }
  const warn = () => console.warn('Lernarena · private Speicherung prüfen.')
  function flush() {
    if (lastDay !== day()) {
      lastDay = day()
      for (const [id,r] of records) {
        const kept = r.rows.filter(fresh)
        if (kept.length !== r.rows.length) {
          r.rows = kept
          dirty.add(id)
        }
      }
    }
    for (const id of dirty) {
      try {
        if (records.has(id)) write(id,records.get(id))
        else {
          fs.rmSync(dir+fileKey(id),{force:true})
          dirty.delete(id)
        }
      } catch { warn() }
    }
  }
  if (fs.existsSync(dir)) {
    const owners = new Map(Object.keys(game.db.accounts).map(id => [fileKey(id),id]))
    for (const name of fs.readdirSync(dir)) {
      if (!/^[a-f0-9]{64}\.json(\.tmp)?$/.test(name)) continue
      try {
        const id = owners.get(name)
        if (!id) { fs.unlinkSync(dir+name); continue }
        const r = JSON.parse(fs.readFileSync(dir+name,'utf8'))
        if (![1,2,version].includes(r.version)) continue
        const rows = r.enabled === true ? r.rows.filter(fresh).slice(-limit) : []
        if (rows.length !== r.rows.length) dirty.add(id)
        records.set(id,{...r,rows})
      } catch { warn() }
    }
    flush()
  }
  function view(a, paused) {
    let r = records.get(a.id)
    if (!collect && !r?.enabled) return
    paused ||= !collect
    // Earlier grants do not cover the field observations. Pause until a fresh affirmative choice.
    const upgrade = r?.version < version && r.enabled !== false && r.prompted !== version
    const ask = (!r || upgrade) && !paused
    if (ask) {
      r = upgrade ? {...r,prompted:version} : {version, revision:randomUUID(), enabled:null, rows:[]}
      try { write(a.id,r) } catch { warn(); return }
    }
    const rows=r?.rows.filter(fresh) ?? []
    return {version, revision:r?.revision, enabled:r?.version === version && r.enabled === true, legacy:r?.version < version && !!r.enabled, ask, paused, serverPaused: !collect || undefined,
      count:rows.length, team:r?.version===version ? rows.filter(row=>row.x[91]===1).length : undefined}
  }
  function choose(a,m,paused) {
    const old = records.get(a.id)
    if (!old || m.version !== version || typeof m.enabled !== 'boolean' ||
        m.revision !== old.revision || game.db.accounts[a.id] !== a || a.blocked ||
        (m.enabled && (!collect || (old.enabled && old.version===version) || paused || m.adult !== true))) return false
    const next = {version,revision:randomUUID(),enabled:m.enabled,changedAt:Date.now(),rows:[]}
    try { write(a.id,next); return true } catch { warn(); return false }
  }
  function forget(a,all) {
    const r = records.get(a.id)
    if (!r) return
    r.rows = []
    dirty.add(a.id)
    if (all) records.delete(a.id)
    try {
      if (all) {
        fs.rmSync(dir+fileKey(a.id),{force:true})
        dirty.delete(a.id)
      } else write(a.id,r)
    } catch { warn() }
  }
  function observer(a) {
    if (!collect) return
    return (s,action,target,point) => {
      const r = records.get(a.id)
      if (r?.version !== version || r.enabled !== true || a.blocked || game.db.accounts[a.id] !== a) return
      try {
        const observer = s.demonstrate
        const row = example(game,s,action,target,point)
        if (!row) return
        return () => {
          if (s.demonstrate !== observer || records.get(a.id) !== r || a.blocked || game.online.get(s.p.id)!==s || s.away || s.match || s.opponent?.until>game.now) return
          if (r.rows.length >= limit) r.rows.shift()
          r.rows.push(row)
          dirty.add(a.id)
        }
      } catch { warn() }
    }
  }
  return {view,choose,observer,forget,flush}
}
