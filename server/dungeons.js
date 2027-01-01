import { trials } from '../client/floorTrials.js'
import { armTrial, guarded } from './floorTrials.js'
import { found } from './deeds.js'
import { clearShot } from '../client/cover.js'
import { wordClue } from '../client/runeLore.js'
import { hinder } from './runeCombat.js'
import { dist, safe, clear, nearby } from '../client/world.js'
import { sight, depthAt, species } from '../client/depths.js'
import { activated, complete } from '../client/labyrinth.js'
import { maxima, train } from '../client/progression.js'
import { allied } from './teams.js'
import { perform } from './performance.js'
import { landCounter } from './counters.js'
import { samePlane } from './instances.js'

// Authoritative hit check for circular zones, frontal cones and charge lanes.
export function zoneHits(z, p) {
  if (z.shape === 'line') {
    const dx = p.x - z.x,
      dz = p.z - z.z
    const sa = Math.sin(z.a || 0),
      ca = Math.cos(z.a || 0)
    const along = dx * sa + dz * ca
    const perp = Math.abs(dx * ca - dz * sa)
    return along >= -0.45 && along <= (z.length || z.r || 6) && perp <= (z.width || 2.1) / 2 + 0.25
  }
  if (z.shape === 'cone') {
    const d = dist(z, p)
    if (d > (z.r || 4.8)) return false
    if (d < 0.75) return true
    const angle = Math.atan2(p.x - z.x, p.z - z.z)
    const diff = Math.abs(Math.atan2(Math.sin(angle - (z.a || 0)), Math.cos(angle - (z.a || 0))))
    return diff <= (z.arc || 1.65) / 2 + 0.08
  }
  return dist(z, p) <= z.r
}

export function awaken(game, p, o) {
  const d = depthAt(p)
  if (!d) return
  const group = game.players.filter((q) => q === p || (allied(q, p) && samePlane(q, p)))
  if (group.every((q) => activated(q, d.x, o.index)))
    return game.note(p, 'Dieses Siegel leuchtet bereits.')
  for (const q of group) {
    found(game,q,'floors',d.x)
    q.seals ??= {}
    q.seals[d.x] = (q.seals[d.x] || 0) | (1 << o.index)
    const remaining = d.seals.filter((_, i) => !activated(q, d.x, i)).length
    game.note(
      q,
      o.title +
        ' erweckt. ' +
        (remaining
          ? 'Noch ' + remaining + ' offen.'
          : d.stair
            ? 'Der Abstieg ist offen!'
            : 'Alle Siegel leuchten. Suche den Kronenschatz.'),
    )
  }
  game.event(p, 'learn', o, undefined, { activity: 'offering' })
}
export function lock(game, p, o) {
  if (!o.down && !o.vault) return
  const d = depthAt(p)
  if (!d || !complete(p, d)) return 'Erwecke zuerst die Siegel dieser Ebene. M zeigt Hinweise.'
  if (
    o.vault &&
    game.mobs.some((m) => m.hp > 0 && (m.type === 'warden' || species[m.type]?.dungeonBoss) && samePlane(m, p))
  )
    return 'Der Wächter oder Endboss dieser Ebene lebt noch.'
}

export function useShrine(game, p, o) {
  p.shrines ??= {}
  if (p.shrines[o.id] > game.now) {
    const left = Math.ceil((p.shrines[o.id] - game.now) / 1000)
    return game.note(p, o.title + ' ruht noch (' + left + ' s).', 'bad')
  }
  const max = maxima(p)
  p.hp = Math.min(max.hp, p.hp + Math.round(max.hp * 0.5))
  p.mp = Math.min(max.mp, p.mp + Math.round(max.mp * 0.5))
  p.sp = Math.min(max.sp, p.sp + Math.round(max.sp * 0.5))
  p.ward = Math.max(p.ward || 0, game.now + 20000)
  p.shrines[o.id] = game.now + 180000
  game.event(p, 'heal', o, undefined, { activity: 'offering' })
  game.note(p, o.title + ' erfrischt dich und schenkt 20 s Schutz.')
}

export function readInscription(game, p, o) {
  p.inscriptions ??= []
  const first = !p.inscriptions.includes(o.id)
  if (first) {
    p.inscriptions.push(o.id)
    p.bag.gold = (p.bag.gold || 0) + 18
    train(p, 'map')
  }
  perform(game, p, 'study', o)
  game.note(p, o.title + ' · ' + o.lore + (first ? ' (+18 Gold · Entdeckung)' : ''))
  if(game.runecraft) game.note(p,wordClue(o.id).de,'gold')
}

// Fixed pressure plates and targeted boss attacks use the same timed preview.
// The server checks positions again at impact. A wall or a retreat can save you.
export class Hazards {
  constructor(game) {
    this.game = game
    this.zones = []
    this.recharge = new Map()
  }
  begin(d, point, r, delay, damage, boss = false, instance = null) {
    const { x, z } = point
    this.zones.push({ x, z, r, ice: d.ice, boss, delay, until: this.game.now + delay, damage, instance })
  }
  challenge(m, p) {
    const d = depthAt(m),
      now = this.game.now
    const isBoss = species[m.type]?.dungeonBoss
    if (!d || (m.type !== 'warden' && !isBoss) || m.nextBlast > now) return
    const hard = d.grade >= 3 || isBoss
    const radius = isBoss ? 4.1 : hard ? 3.6 : 2.9
    const dmg = isBoss ? 46 : 14 + d.grade * 6
    this.begin(d, p, radius, hard ? 1450 : 1950, dmg, true, m.instance || null)
    if (this.game.adventures && d.vault && m.type==='warden') {
      const z=this.zones.at(-1)
      z.source=m.id
      if(m.hp<=m.max*0.65){
        if(d.x===900){
          Object.assign(z,{x:m.x,z:m.z,shape:'cone',a:Math.atan2(p.x-m.x,p.z-m.z),r:8,arc:1.55})
          this.game.note(p,trials[900][0],'gold')
        } else if(d.x===1300) {
          z.trial=1300
          this.game.note(p,trials[1300][0],'gold')
        }
        if(m.hp<=m.max*0.30) {
          z.damage=Math.ceil(dmg/2)
          this.zones.push({...z,shape:'circle',trial:undefined,x:p.x,z:p.z,r:3.3,
            delay:z.delay+1600,until:z.until+1600})
        }
      }
    }
    this.game.cry(m, 'special')
    m.nextBlast = now + (isBoss ? 4200 : hard ? 4800 : 6500)
  }
  tick() {
    const { game } = this
    const now = game.now
    const players = game.players
    let counterHits
    this.zones = this.zones.filter((z) => {
      const attacker = z.source ? game.mobs.find((m) => m.id === z.source && m.hp > 0) : null
      if (z.source && !attacker) return false
      if (z.until > now) return true
      if (attacker && attacker.windupUntil <= now) {
        attacker.windupUntil = 0
        attacker.windupDelay = 0
        attacker.windupKind = undefined
        attacker.windupTech = undefined
        attacker.maneuver = undefined
      }
      if (z.counter && (attacker.peace > now || attacker.stunnedUntil > now ||
          !landCounter(game, attacker, z))) return false
      if (attacker && !z.counter && z.shape === 'line') {
        const a = z.a || 0
        const want = Math.min((z.length || 6) * 0.72, 4.8)
        const obstacles = nearby(attacker, game.db.homes)
        let moved = 0
        for (let step = 0.4; step <= want + 0.01; step += 0.4) {
          const pt = {
            x: attacker.x + Math.sin(a) * Math.min(step, want),
            z: attacker.z + Math.cos(a) * Math.min(step, want),
          }
          if (safe(pt) || !clear(pt, obstacles, 0.4)) break
          moved = Math.min(step, want)
        }
        if (moved > 0) {
          attacker.x += Math.sin(a) * moved
          attacker.z += Math.cos(a) * moved
          attacker.a = a
        }
      }
      if (z.tech === 'fire' || z.tech === 'ice') game.elements.plan(z.tech, z)?.(attacker)
      if(z.rescue && players.some(p=>!p.death && !safe(p) && samePlane(z,p) &&
        dist(p,z)<=z.core && sight(z,p) && !game.online.get(p.id)?.away)) {
        if(attacker) attacker.exposedUntil=now+3000
        return false
      }
      let hits = 0
      for (const p of players) {
        if (p.death || safe(p) || !samePlane(z, p) || !zoneHits(z, p) || !clearShot(this.game, z.origin||z, p)) continue
        if(guarded(game,p,z)) continue
        const master=game.online.get(p.id)?.masterFloor
        const damage=master && master===depthAt(p)?.x ? Math.round(z.damage*1.25) : z.damage
        if (attacker && (z.shape !== 'line' || z.counter) && !clearShot(this.game, attacker, p)) continue
        if (game.martial && attacker?.elite && !game.hunts.canHit(p, attacker)) continue
        if (z.counter) {
          if (p.room || p.trip || p.jail) continue
          // The two archers and overlapping ground patches share one hit per wave.
          counterHits ??= new Map()
          if (!counterHits.has(attacker)) counterHits.set(attacker, new Set())
          const seen = counterHits.get(attacker)
          if (seen.has(p)) continue
          seen.add(p)
          if (attacker.chase?.id === p.id) attacker.chase.shots = 0
          if (z.counter === 'roots' && !(p.willUntil > now))
            p.rootUntil = Math.max(p.rootUntil || 0, now + hinder(p,850,false))
        }
        hits++
        if (z.tech === 'roar') p.sp = Math.max(0, p.sp - 16)
        const source = attacker || {
          type: z.boss ? 'warden' : z.ice ? 'frostTrap' : 'fireTrap',
          x: z.x,
          z: z.z,
          instance: z.instance || null,
        }
        if (z.ice && !(p.willUntil > now)) p.slow = now + hinder(p,1700,false)
        const dealt = game.hurt(p, damage, source, true, 0.5)
        if (attacker && dealt > 0 && (z.tech === 'shock' || z.tech === 'quake')) game.disruptFocus(p, z.tech)
        game.event(p, z.ice ? 'blizzard' : z.tech && z.tech !== 'fire' ? 'splash' : 'burst', p, dealt)
      }
      if (attacker) {
        const impactFx =
          z.shape === 'line'
            ? 'impact-charge'
            : z.shape === 'cone'
              ? 'impact-cleave'
              : z.tech === 'quake'
                ? 'impact-slam'
                : 'impact-cast'
        game.event(attacker, impactFx, attacker)
        if (!hits && !z.linger && !z.paired && !(z.counter && counterHits?.has(attacker))) {
          attacker.exposedUntil = Math.max(attacker.exposedUntil || 0, now + 3000)
          const label = attacker.title || species[attacker.type]?.name || 'Gegner'
          for (const p of players)
            if (!p.death && samePlane(attacker, p) && dist(attacker, p) <= 14) {
              game.note(p, 'Ausgewichen! ' + label + ' ist kurz offen.', 'gold')
              game.event(p, 'dodge', p)
            }
        }
      }
      return false
    })
    for (const p of players) {
      const d = depthAt(p)
      if (!d || p.death) continue
      const inst = p.instance || ''
      for (const plate of d.traps) {
        const target = { x: d.x + plate[0], z: plate[1] }
        const key = inst + ':' + d.x + ':' + plate[0] + ',' + plate[1]
        if (this.recharge.get(key) > now || dist(p, target) > 1.65 || !sight(p, target)) continue
        if(game.adventures){
          if (armTrial(game,p,d,target)) this.recharge.set(key,now+7000)
          continue
        }
        this.recharge.set(key, now + 7000)
        this.begin(d, target, 2.4, 1800 - d.grade * 100, 9 + d.grade * 5, false, p.instance || null)
        game.note(p, d.ice ? 'Frostfalle! Verlasse den Kreis.' : 'Glutfalle! Verlasse den Kreis.', 'bad')
      }
    }
  }
}
