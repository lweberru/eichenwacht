import { depthAt, sight } from './depths.js'
import { localObjects } from './world.js'
import { biome, bridge, iceAt, road, swimming } from './land.js'
import { pavingAt } from './streets.js'
import { arrowRelease, contact } from './combat.js'
import { gestureDuration, gestureOffset } from './techniqueIndex.js'
import { foleyIndex } from './foleyIndex.js'

export function floorSound(p, ice) {
  if (p.room) return p.room.royal || p.room.stone ? 'stone' : 'wood'
  const floor = depthAt(p)
  if (floor) return floor.ice ? 'snow' : 'stone'
  if (bridge(p)) return 'wood'
  if (iceAt(p, ice)) return 'snow'
  if (swimming(p, ice)) return 'water'
  if (pavingAt(p.x,p.z) || road(p.x,p.z) < 0) return 'stone'
  return biome(p.x,p.z) === 'frost' ? 'snow' : 'grass'
}

const buildings = new Set(['venue','district','house','castle','tower'])
function obstructed(p, q, d) {
  if (p.room) return false
  if (!sight(p,q)) return true
  if (depthAt(p) || d < 2) return false
  const dx = (q.x-p.x)/d, dz = (q.z-p.z)/d
  return localObjects(p,d+5).some(o => {
    if (!o.r || !buildings.has(o.type)) return false
    const x = o.x-p.x, z = o.z-p.z, along = x*dx+z*dz
    return along > 0 && along < d && Math.abs(x*dz-z*dx) < o.r
  })
}

// Project onto the same right vector the renderer uses, even in first person.
export function position(p, q, horizontal) {
  const x = q.x-p.x, z = q.z-p.z, d = Math.hypot(x,z)
  const blocked = d > .1 && obstructed(p,q,d)
  const pan = horizontal ? .87*horizontal(x,z)/Math.max(1.7,d) : 0
  return {pan, blocked, gain:(blocked ? .38 : 1)*Math.max(0,1-d/18)**1.25}
}

// Offset the attack sample so the transient meets the animation. Projectile
// impacts are separate server events. Their launch sample contains no impact.
export function cues(fx, motion, event, play) {
  const hit = event?.value > 0
  const at = (contact(motion) || 0)/1000
  if (fx === 'impact' || fx === 'splash') return hit && play('hit',0,.78)
  if (fx === 'bite' && hit) {
    play('hit',at,.61)
    return false // retain the jaw snap
  }
  // The gesture leads into the same release frame as the renderer. The dry
  // layer varies between takes. Only a confirmed hit adds target noise.
  if (motion?.slot >= 0 && !motion.art && !motion.work && Object.hasOwn(gestureOffset, motion.weapon + motion.slot)) {
    const { weapon, slot } = motion
    const gesture = weapon + slot
    if (fx === 'spark') {
      const windup = play('charge', Math.max(0,at-.58),.31)
      const burst = play(gesture, at-.44,.69)
      const tail = play(['storm','ice','fire'][slot], at-(slot === 2 ? .22 : .02),slot === 2 ? .43 : .34)
      return burst || windup || tail
    }
    if (fx === 'arrow') {
      const release = at-.29
      const string = play('arrow', release-.15,.51)
      const bow = play(gesture, release-.44,.65)
      if (weapon==='crossbow') play('armor',release-.25,.25)
      return bow || string
    }
    if (fx === 'swing') {
      const steel = weapon!=='wrestle' && weapon!=='mace' && play('blade',at-.21,.41,hit?undefined:.20)
      const movement = play(gesture, at-.44,.67)
      const gear = weapon!=='wrestle' && play('armor',0,.28)
      if (hit) play('hit',at,.56)
      return movement || steel || gear
    }
  }
  if (fx === 'swing') {
    const steel = play('blade',hit ? at-.21 : Math.max(0,at-.21),.58,hit ? undefined : .20)
    if (steel) {
      if (motion?.slot >= 0) play('armor',0,.36)
      if (hit) play('hit',at,.57)
    }
    return steel
  }
  if (fx === 'arrow') {
    const release = motion?.slot >= 0 ? Math.max(0,at-.29) : arrowRelease(motion?.ms || 0)/1000
    return play('arrow',release-.15,.76)
  }
  const element = Object.hasOwn(elements,fx) && elements[fx]
  if (!element) return false
  const delay = Math.max(0, (event?.flight || 0)/1000-.23)
  if (delay > .08) play('charge',0,.36)
  return play(element,delay,.64)
}
const elements = {
  fire:'fire', meteor:'fire', burst:'fire', firewall:'fire', meteors:'fire',
  ice:'ice', blizzard:'ice', hail:'ice', frostfield:'ice',
  bolt:'storm', chain:'storm', spark:'charge', vortex:'storm',
}
export const dragonCalls = {alert:'roar',attack:'breath',special:'roar',idle:'wing',death:'roar'}

export function bankIndex(group, buffer) {
  const samples = buffer.getChannelData(0), rate = buffer.sampleRate
  let i = 0
  while (i < rate*.16 && Math.abs(samples[i]) < .35) i++
  if (i >= rate*.16) throw Error('Missing audio marker')
  const origin = i/rate
  for (const [name, offset, duration] of Object.values(foleyIndex)) {
    if (name === group && buffer.duration < origin + offset + 5*duration + .20)
      throw Error('Incomplete effect bank')
  }
  if (group === 'techniques' && buffer.duration < origin + Math.max(...Object.values(gestureOffset)) + gestureDuration)
    throw Error('Incomplete weapon gestures')
  return {buffer, origin}
}

export function effectBanks(ctx,host) {
  const loaded = new Map(), pending = new Map(), retry = new Map(), last = new Map()
  const controller = new AbortController()
  function load(group) {
    if (loaded.has(group)) return true
    if (!host.fetch || controller.signal.aborted || retry.get(group) > ctx.currentTime) return false
    if (pending.has(group)) return pending.get(group)
    const url = new URL('./foley/'+group+'-v1.mp3', import.meta.url)
    const task = host.fetch(url,{signal:controller.signal}).then(response => {
      if (!response.ok) throw Error(group)
      return response.arrayBuffer()
    }).then(data => ctx.decodeAudioData(data)).then(buffer => {
      if (!controller.signal.aborted) loaded.set(group,bankIndex(group,buffer))
      return loaded.has(group)
    }).catch(() => {
      retry.set(group,ctx.currentTime+30)
      return false
    }).finally(()=>pending.delete(group))
    pending.set(group,task)
    return task
  }
  function take(key) {
    if (Object.hasOwn(gestureOffset,key)) {
      const bank=loaded.get('techniques')
      if (!bank) { load('techniques'); return }
      return {buffer:bank.buffer,offset:bank.origin+gestureOffset[key],duration:gestureDuration}
    }
    const [group, offset, duration] = foleyIndex[key]
    const bank = loaded.get(group)
    if (!bank) { load(group); return }
    const previous = last.get(key)
    const index = previous == null ? Math.floor(Math.random()*5) : (previous+1+Math.floor(Math.random()*4))%5
    last.set(key,index)
    return {buffer:bank.buffer, offset:bank.origin+offset+index*(duration+.05), duration}
  }
  return {
    load, take,
    dispose() { controller.abort(); loaded.clear() },
    bytes: () => [...loaded.values()].reduce((n,b)=>n+b.buffer.length*b.buffer.numberOfChannels*4,0),
  }
}
