import { petMode, petStats, roster } from '../client/companions.js'
import { maxima, train } from '../client/progression.js'
import { species } from '../client/depths.js'
import { dist, clear, move, nearby, safe } from '../client/world.js'
import { clearShot } from '../client/cover.js'
import { elementMultiplier } from '../client/affinity.js'
import { samePlane } from './instances.js'
import { concealed } from './karma.js'
import { spareAnimal } from './taming.js'
import { visibleAction } from './performance.js'

// Enemy references are session-local and never part of a pet's public snapshot.
export function resetCompanion(s) {
  delete s.petPrey
  delete s.petThreat
  delete s.petScan
  delete s.petStuck
}

export function markPrey(g, p, m) {
  const s = g.online.get(p.id)
  if (s && !p.stabled && petMode(p) === 'assist' && !spareAnimal(m, p, g.now))
    s.petPrey = { enemy: m, until: g.now + 8000 }
}

function eligible(g, p, m) {
  return m.hp > 0 && !m.name && !m.tamer && !(m.trust?.until > g.now) &&
    !m.owner && !m.holding && !m.jail && !concealed(g,m) && m.type !== 'dummy' && m.type !== 'guard' && species[m.type]?.dmg > 0 &&
    !spareAnimal(m, p, g.now) && samePlane(p, m) && g.inWeather(p,m) && g.hunts.canHit(p, m) && clearShot(g, p, m)
}

function findEnemy(g, s) {
  const { p, petPrey, petThreat } = s
  const mode = petMode(p)
  if (mode === 'peaceful' || p.boat || p.jail || safe(p) || g.arena || s.match) {
    if (petPrey || petThreat) resetCompanion(s)
    return
  }
  if (petPrey) {
    const m = petPrey.enemy
    if (mode === 'assist' && petPrey.until > g.now && dist(p,m) <= 18 &&
        eligible(g,p,m) && g.mobs.includes(m)) return m
    delete s.petPrey
  }
  if (petThreat && petThreat.target === p.id && dist(p,petThreat) <= 6 &&
      eligible(g,p,petThreat) && g.mobs.includes(petThreat)) return petThreat
  delete s.petThreat
  if (s.petScan > g.now) return
  s.petScan = g.now + 250
  let nearest = 6
  for (const m of g.mobs) {
    if (m.target !== p.id) continue
    const d = dist(p,m)
    if (d <= nearest && eligible(g,p,m)) {
      s.petThreat = m
      nearest = d
    }
  }
  return s.petThreat
}

function strike(g, s, enemy, special) {
  const { pet, p } = s, type = pet.type
  const { damage, until } = petStats(p)
  const element = special && ({ wyrm: 'fire', mistfox: 'ice' })[type]
  const factor = !special ? 1 :
    type === 'fox' && enemy.hp < enemy.max / 2 ? 1.75 :
    type === 'wolf' ? 1.4 :
    element ? elementMultiplier(enemy.aspect || enemy.type, element) * (type === 'wyrm' ? 1.4 : 1) : 1
  const before = enemy.hp, at = { x:enemy.x, z:enemy.z, id:enemy.id }
  const magic = !!element || (special && type === 'starstag')
  s.petAt = g.now + 1450
  g.hit(p, enemy, Math.round(damage * factor), magic, magic, false, 'lore')
  const dealt = before - Math.max(0, enemy.hp)
  if (!(dealt > 0)) return
  const data = roster(p)[0]
  data.xp = Math.min(1000, data.xp + 1)
  train(p, 'lore', ...(until > g.now ? ['vet'] : []))
  let gain = 0
  if (special) {
    p.petSpecialAt = g.now + 10000
    const stat = ({ hare:'sp', owl:'mp', starstag:'hp' })[type]
    if (stat) {
      const was = p[stat]
      p[stat] = Math.min(maxima(p)[stat], was + (stat === 'hp' ? Math.min(4,g.healing(p,4)) : 4))
      gain = Math.round(p[stat] - was)
    }
    if (enemy.hp > 0 && !enemy.elite && !(enemy.willUntil > g.now)) {
      if (type === 'boar' || type === 'mistfox')
        enemy.slow = Math.max(enemy.slow || 0, g.now + (type === 'boar' ? 1500 : 2000))
      if (type === 'stag' && !enemy.windup)
        enemy.attackAt = Math.max(enemy.attackAt || 0, g.now + 1000)
    }
  }
  g.event(pet, 'companion', at, dealt, { animal:type, special, gain })
}

function beside(p, g) {
  const pet = { x:p.x - 0.8, z:p.z + 0.35, id:'pet' + p.id, type:p.pets[0], a:p.a, instance:p.instance }
  if (!clear(pet, nearby(p, g.db.homes), 0.32, true)) Object.assign(pet, { x:p.x, z:p.z })
  return pet
}

export function tickCompanion(g, s, dt) {
  const { p } = s, now = g.now
  if (!p.pets.length || p.stabled || s.away || p.room || p.trip || p.hp <= 0 || concealed(g,p)) {
    if (s.pet || s.petPrey) {
      resetCompanion(s)
      s.pet = null
    }
    return
  }
  if (s.pet && (s.pet.type !== p.pets[0] || dist(s.pet,p) > 22 || !samePlane(s.pet,p))) {
    resetCompanion(s)
    s.pet = null
  }
  const pet = s.pet ||= beside(p,g)
  const feeding = visibleAction(s, now)?.kind === 'vet'
  const enemy = !feeding && findEnemy(g,s)
  const goal = enemy || p, d = dist(pet,goal)
  const special = !(p.petSpecialAt > now)
  const range = special && ({ mistfox:5, starstag:5, wyrm:6 })[pet.type] || 1.65
  const stop = enemy ? range - 0.25 : feeding ?
    ({ hare:0.94, fox:1.41, boar:1.71, wolf:1.97, stag:2.06, owl:1.25, wyrm:2.04 })[pet.type] ?? 1.4 : 1.45
  if (d > 0.01 && (enemy || feeding || d > stop)) pet.a = Math.atan2(goal.x-pet.x,goal.z-pet.z)
  if (d > stop || (feeding && d > 0.01)) {
    const speed = enemy ? (special && pet.type === 'boar' ? 10 : 6) : Math.max(6, d * 2)
    const step = feeding ? (d-stop)*Math.min(1,dt*7) : Math.min(d-stop,dt*speed)
    move(pet, step*Math.sin(pet.a), step*Math.cos(pet.a), nearby(pet,g.db.homes), g.elements.ice)
    if (step > 0.03 && dist(pet,goal) > d - 0.01) {
      s.petStuck ??= now
      if (now - s.petStuck > 1200) {
        resetCompanion(s)
        s.pet = beside(p,g)
        return
      }
    } else delete s.petStuck
  }
  if (enemy && !(s.petAt > now) && dist(pet,enemy) <= range && clearShot(g,pet,enemy))
    strike(g,s,enemy,special)
}
