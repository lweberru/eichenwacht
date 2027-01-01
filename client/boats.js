import { holdBoat } from './drawbridges.js'
import { bank, faceWater, iceAt, onPier, outside, swimming, wet } from './land.js'
import { depthAt } from './depths.js'
import { dist } from './world.js'

export const maxBoats = 2
export const boatRadius = 0.65
export const boatWeek = 7 * 86400000
export const boatDecayPerWeek = 0.1
export const boatFireDamagePerSecond = 0.04
export const boatFireDuration = 24000
export const boatFireRainDuration = 14000

// All three sizes keep the same narrow beam so rivers and bridges remain navigable.
export const boatPlans = [
  {
    name: 'Segelkahn',
    length: 3.4,
    seats: 1,
    speed: 6.4,
    sprint: 7.6,
    hp: 100,
    repairScale: 1,
    skills: { craft: 20, wood: 15 },
    cost: { wood: 45, ore: 10, gold: 120 },
  },
  {
    name: 'Flussjacht',
    length: 4.6,
    seats: 3,
    speed: 7.6,
    sprint: 9.0,
    hp: 160,
    repairScale: 1.5,
    skills: { craft: 45, wood: 35, smith: 25 },
    cost: { chest: 4, wood: 110, ore: 35, gold: 420 },
  },
  {
    name: 'Hochseesegler',
    length: 5.8,
    seats: 5,
    speed: 8.8,
    sprint: 10.4,
    hp: 240,
    repairScale: 2,
    skills: { craft: 70, wood: 55, smith: 45 },
    cost: { chest: 10, wood: 220, ore: 75, gold: 1100, core: 1 },
  },
]

export const sailColors = [
  { name: 'Leinen', hex: '#efe2c2', color: 0xefe2c2 },
  { name: 'Karmin', hex: '#b6342a', color: 0xb6342a },
  { name: 'Seeblau', hex: '#285d96', color: 0x285d96 },
  { name: 'Waldgrün', hex: '#2f6f46', color: 0x2f6f46 },
  { name: 'Sonnengold', hex: '#d99e2b', color: 0xd99e2b },
  { name: 'Violett', hex: '#6c3f8a', color: 0x6c3f8a },
  { name: 'Nacht', hex: '#262b38', color: 0x262b38 },
  { name: 'Türkis', hex: '#21888f', color: 0x21888f },
]

export const sailPatterns = [
  'Einfarbig',
  'Querstreifen',
  'Längsstreifen',
  'Kreuz',
  'Sparren',
  'Raute',
]

export const boatLabels = ['Seetüchtig', 'Verwittert', 'Angeschlagen', 'Leck', 'Fahruntüchtig']

export function boatCondition(boat) {
  const max = boatPlans[boat?.size]?.hp || 100
  const hp = Math.max(0, Math.min(max, Number(boat?.hp ?? max)))
  return Math.round((hp / max) * 100)
}

export function boatWearStage(boat) {
  const pct = boatCondition(boat)
  if (pct <= 0) return 4
  if (pct < 25) return 3
  if (pct < 50) return 2
  if (pct < 75) return 1
  return 0
}

export function boatState(boat) {
  return boatLabels[boatWearStage(boat)]
}

export function boatRepairCost(boat) {
  const plan = boatPlans[boat?.size] || boatPlans[0]
  const missing = Math.max(0, 100 - boatCondition(boat))
  if (!missing) return { wood: 0 }
  const step = Math.min(missing, 25)
  return { wood: Math.max(4, Math.ceil((step / 4) * plan.repairScale)) }
}

export function boatSpeed(p, boat, run, now) {
  const plan = boatPlans[boat?.size] || boatPlans[0]
  const pace = run && p.sp > 1 ? plan.sprint : plan.speed
  return pace * (p.slow > now ? 0.55 : p.aimUntil > now ? 0.72 : 1)
}

// Boats stay in open water and glide beneath river bridges while stopping at land, piers and ice.
export function waterClear(p, ice, boats = [], ignoreId) {
  if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.z) || depthAt(p)) return false
  if (outside(p, 2.5) || !wet(p) || onPier(p) || iceAt(p, ice)) return false
  for (const other of boats) {
    if (other.id === ignoreId) continue
    if (dist(p, other) < boatRadius * 2.15) return false
  }
  return true
}

export function seatOffset(boat, index) {
  const plan = boatPlans[boat?.size] || boatPlans[0]
  const count = Math.max(1, plan.seats)
  const localZ =
    index <= 0
      ? -plan.length * 0.22
      : plan.length * (0.24 - ((index - 1) / Math.max(1, count - 1)) * 0.34)
  const localX = index <= 0 ? 0 : (index % 2 ? 1 : -1) * 0.22
  const a = boat.a || 0
  const s = Math.sin(a),
    c = Math.cos(a)
  return {
    x: boat.x + localZ * s + localX * c,
    z: boat.z + localZ * c - localX * s,
  }
}

// The helm position is behind the hull centre. Predict and correct the hull,
// then derive every seat from the same heading used to draw the ship.
export function steerHull(hull, vessel, dx, dz, speed, dt, age, ice, boats) {
  const moving=dx || dz
  if(moving) moveBoat(hull,dx*speed*dt,dz*speed*dt,ice,boats)
  const angle=(moving?Math.atan2(dx,dz):vessel.a||0)-hull.a
  hull.a+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-dt*12))
  const cx=vessel.x+dx*speed*age-hull.x, cz=vessel.z+dz*speed*age-hull.z
  const gap=Math.hypot(cx,cz)
  if(gap>.01) {
    const factor=Math.min(1-Math.exp(-dt*(moving?5:20)),dt*6/gap)
    moveBoat(hull,cx*factor,cz*factor,ice,boats)
  }
}

export function sailingFrame(visual, player) {
  if(!visual.boats.length) return visual
  const boats=visual.boats.map(b=>b.helm===player.id && player.hull?.id===b.id
    ? {...b,...player.hull} : b)
  const entities=visual.entities.map(o=>{
    if(!o.boat) return o
    const b=boats.find(b=>b.id===o.boat)
    if(!b?.crew?.includes(o.id)) return o
    const index=b.helm && b.crew.includes(b.helm)
      ? o.id===b.helm ? 0 : 1+b.crew.filter(id=>id!==b.helm).indexOf(o.id)
      : b.crew.indexOf(o.id)
    const seat=seatOffset(b,index)
    if(o.id===player.id) Object.assign(player,seat)
    return {...o,...seat}
  })
  return {boats,entities}
}

export function launchSpot(p, ice, boats = []) {
  if (!p || p.room || depthAt(p)) return null
  if (swimming(p, ice)) {
    const q = { x: p.x, z: p.z, a: p.a || 0 }
    return waterClear(q, ice, boats) ? q : null
  }
  if (bank(p.x, p.z) > 4.6) return null
  const heading = faceWater(p)
  for (const r of [2.4, 3.1, 3.9, 4.7]) {
    for (const delta of [0, 0.35, -0.35, 0.7, -0.7]) {
      const a = heading + delta
      const q = { x: p.x + Math.sin(a) * r, z: p.z + Math.cos(a) * r, a }
      if (waterClear(q, ice, boats) && bank(q.x, q.z) <= -0.55) return q
    }
  }
  return null
}

export function boatSiteProblem(p, boats = [], ice) {
  if (!p || p.room || depthAt(p)) return 'Boote kannst du nur draußen am Wasser bauen.'
  const own = boats.filter((b) => b.owner === p.id)
  if (own.length >= maxBoats) return 'Du besitzt bereits ' + maxBoats + ' Boote. Entferne zuerst ein Boot.'
  const spot = launchSpot(p, ice, boats)
  if (!spot) return 'Gehe näher an freies Wasser oder einen Steg.'
  return ''
}

export function moveBoat(boat, dx, dz, ice, boats = []) {
  const step = Math.hypot(dx, dz)
  if (!step) return 0
  const n = Math.max(1, Math.ceil(step / 0.16))
  let moved = 0
  for (let i = 0; i < n; i++) {
    const nx = boat.x + dx / n,
      nz = boat.z + dz / n
    const oldX = boat.x,
      oldZ = boat.z
    if (holdBoat(boat,{x:nx,z:nz},ice)) break
    if (waterClear({ x: nx, z: nz }, ice, boats, boat.id)) {
      boat.x = nx
      boat.z = nz
    } else if (waterClear({ x: nx, z: boat.z }, ice, boats, boat.id)) {
      boat.x = nx
    } else if (waterClear({ x: boat.x, z: nz }, ice, boats, boat.id)) {
      boat.z = nz
    }
    moved += Math.hypot(boat.x - oldX, boat.z - oldZ)
  }
  return moved
}

export function disembarkSpot(boat, clearLand, ice) {
  for (const r of [1.6, 2.4, 3.3, 4.2]) {
    for (let i = 0; i < 16; i++) {
      const a = (boat.a || 0) + (i * Math.PI) / 8
      const q = { x: boat.x + Math.sin(a) * r, z: boat.z + Math.cos(a) * r }
      if (!swimming(q, ice) && clearLand(q)) return q
    }
  }
  return { x: boat.x, z: boat.z }
}
