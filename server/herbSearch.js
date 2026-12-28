import { herbs } from '../client/arcana.js'
import { dist, localObjects } from '../client/world.js'
import { depthAt } from '../client/depths.js'
import { rank, train } from '../client/progression.js'
import { herbHint, searchRadius } from '../client/herbLore.js'
import { perform } from './performance.js'

const cell = (v, size) => (Math.floor(v / size) + 0.5) * size
const day = 86400000

// One counter per species and visited cell, never a list of player movements.
export function rememberHerb(g, p, node) {
  if (g.arena || g.db.testProfiles?.[p.id]) return
  const book = p.botany ??= { counts:{}, patches:{} }
  const id = node.plant, x = cell(node.x,12), z = cell(node.z,12)
  const patch = book.patches[id+'/'+x+'/'+z] ??= { id,x,z,count:0 }
  patch.count++
  patch.last = g.now
  book.counts[id] = (book.counts[id] || 0) + 1
  p.botanyRevision = (p.botanyRevision || 0) + 1
}

export function areas(p, now) {
  const level = rank(p,'map'), size = level < 25 ? 48 : 12
  const groups = new Map()
  for (const patch of Object.values(p.botany?.patches || {})) {
    if (level < 100 && now - patch.last > day * (14 + 42 * level / 100)) continue
    const x = cell(patch.x,size), z = cell(patch.z,size), key = [patch.id,x,z].join('/')
    const area = groups.get(key) || { id:patch.id, x,z, size }
    if (level >= 50) area.count = patch.count
    if (level >= 75 && patch.count >= 3) area.rich = true
    groups.set(key,area)
  }
  return [...groups.values()]
}

export function readHerbs(g,s) {
  const {p} = s
  if (s.nextAtlas > g.now) return
  s.nextAtlas = g.now + 250
  s.send({ owner:p.id, herbBook:{ counts:p.botany?.counts || {}, known:Object.keys(p.deeds?.plants || {}),
    areas:areas(p,g.now) } })
}

function outdoors(p) {
  return !p.room && !p.mount && !p.boat && !p.trip && !p.death && !p.jail && !depthAt(p) && p.hp > 0
}

export function startSearch(g,s,id) {
  const {p} = s, now = g.now
  if (id !== 'all' && (typeof id !== 'string' || !Object.hasOwn(herbs,id))) return
  if (g.arena || s.match || !outdoors(p)) return g.note(p,'Suche draußen zu Fuß nach Kräutern.','bad')
  if (p.searchReady > now) return g.note(p,'Kräutersuche · ' + Math.ceil((p.searchReady-now)/1000) + ' s','bad')
  if (p.sp < 5) return g.note(p,'Zu wenig Ausdauer · 5','bad')
  p.sp -= 5
  p.searchReady = now + 30000
  s.next = now + 3000
  s.search = { id, x:p.x, z:p.z, end:s.next }
  delete s.herbClue
  perform(g,p,'forage')
  g.note(p,'Kräutersuche · 3 s')
}

export function availablePlant(g,p,node) {
  return node.type === 'herb' && !g.instances.isSpent(p,node) && !g.events.protects(node)
}

export function observation(g,p,id) {
  const level = rank(p,'herb'), radius = searchRadius(level)
  const plants = localObjects(p,radius+0.01).filter(o => (id === 'all' || o.plant === id) &&
    availablePlant(g,p,o) && dist(p,o) <= radius).sort((a,b) => dist(p,a)-dist(p,b))
  if (!plants.length) return
  const neighbors = (o,n) => {
    let count = 0
    return plants.some(b => o.plant === b.plant && dist(o,b) <= 12 && ++count >= n)
  }
  const dense = level === 100 && plants.find(o => neighbors(o,3))
  const target = dense || plants[0]
  const clue = { id, until:g.now+15000, level }
  if (level >= 20) clue.octant = (Math.round(Math.atan2(target.x-p.x,p.z-target.z)*4/Math.PI)+8)%8
  if (level >= 40) clue.species = target.plant
  if (level >= 60) {
    clue.several = neighbors(target,2)
    clue.band = Math.max(0,Math.round((dist(p,target)-10)/10)*10)
    if (dense) clue.rich = true
  }
  if (level >= 80) clue.area = { x:cell(target.x,20), z:cell(target.z,20), size:20 }
  return clue
}

export function tendSearch(g,s) {
  const {p,search} = s
  if (!outdoors(p) || s.match || s.away || dist(p,search) > 0.65 || p.stunnedUntil > g.now) {
    delete s.search
    if (s.activity?.kind === 'forage') delete s.activity
    if (s.next === search.end) s.next = g.now
    return g.note(p,'Kräutersuche abgebrochen.','bad')
  }
  if (g.now < search.end) return
  delete s.search
  const clue = observation(g,p,search.id)
  s.herbClue = clue
  if (!clue) return g.note(p,'Keine passenden Kräuter im Umkreis.')
  const book = p.botany ??= { counts:{}, patches:{} }
  const practice = book.practice ??= []
  if (!practice.some(o => dist(o,p) < 30)) {
    practice.push({x:cell(p.x,6), z:cell(p.z,6)})
    if (practice.length > 32) practice.shift()
    train(p,'herb')
  }
  g.note(p,herbHint(clue))
}
