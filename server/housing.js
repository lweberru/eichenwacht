import { visiting, pruneVisits } from './houseLife.js'
import { trophies } from '../client/gallery.js'
import { earned } from './practice.js'
import { perform } from './performance.js'
import { throne } from '../client/crown.js'
import { randomUUID } from 'node:crypto'
import {
  maxHomes,
  blueprints,
  furniture,
  week,
  extension,
  layout,
  repairCost,
  placementError,
  houseCondition,
} from '../client/estate.js'
import { dist, plot, clear, nearby, skills } from '../client/world.js'
import { rank, train } from '../client/progression.js'
import { combatTime } from '../client/survival.js'

const access = (p, h) =>
  h && (p.id === h.owner || h.guests.includes(p.id) || (p.guild && h.stone?.id === p.guild))
const near = (p, h) => h && (p.room ? p.room.id === h.id : dist(p, h) <= h.r + 2.35)
const roomData = (h) => ({
  id: h.id,
  x: h.center,
  size: h.size,
  items: { ...h.items },
  positions: h.positions,
  starTable: h.starTable,
  ...(h.gallery && {gallery:{...h.gallery}}),
  name: h.stone ? 'Gildenhaus · ' + h.stone.name : blueprints[h.size].name,
  stone: h.stone,
})
// A removed house leaves a gap. Reuse it without moving any occupied rooms.
function freeCenter(homes) {
  const used = new Set(homes.map(h => h.center))
  let center = 2600
  while (used.has(center)) center += 100
  return center
}
const capacity = (h) => Math.min(h.items.bed || 0, blueprints[h.size].beds)
const change = (g, p, message) => {
  const s = g.online.get(p.id)
  if (!s) return
  Object.assign(s, { dx: 0, dz: 0, run: false, goal: null, pet: null })
  s.send({ reset: true, log: message, tone: 'gold' })
}
export class Housing {
  constructor(game) {
    this.g = game
    for (const [i, h] of game.db.homes.entries()) {
      h.center = 2600 + 100 * i
      h.size ??= 0
      h.items ??= {}
      h.guests ??= []
      h.sleepers ??= []
      h.visited ??= game.now
      h.wear ??= 0
      this.age(h)
    }
    for (const p of Object.values(game.db.players)) if (p.room) this.restore(p)
  }
  access(p, h) {
    return !!access(p, h) || visiting(p,h,this.g.now)
  }
  checkAccess(p, h) {
    if (this.access(p, h)) return
    if (p.room?.id === h.id) this.leave(p, h, true)
    else h.sleepers = h.sleepers.filter((id) => id !== p.id)
  }
  find(id) {
    return this.g.db.homes.find((h) => h.id === id)
  }
  age(h) {
    const elapsed = Math.floor((this.g.now - h.visited) / week)
    if (elapsed > 0) {
      h.wear = Math.min(4, h.wear + elapsed)
      h.visited += elapsed * week
      if (h.wear === 4) {
        for (const p of Object.values(this.g.db.players)) if (p.room?.id === h.id) this.leave(p, h, true)
      }
    }
  }
  tick() {
    for (const h of this.g.db.homes) {
      pruneVisits(this,h)
      if ([...this.g.online.values()].some((s) => !s.away && s.p.room?.id === h.id))
        h.visited = this.g.now
      this.age(h)
    }
  }
  restore(p) {
    if (p.room.royal || p.room.venue) return
    const h = this.find(p.room.id)
    if (!this.access(p, h) || h.wear >= 4) return this.leave(p, h, true)
    p.room = roomData(h)
    const { w, d } = blueprints[h.size]
    if (Math.abs(p.x - h.center) > w || Math.abs(p.z) > d) Object.assign(p, { x: h.center, z: 1 })
  }
  wake(p) {
    this.restore(p)
    const h = this.find(p.room?.id)
    if (h) h.sleepers = h.sleepers.filter((id) => id !== p.id)
  }
  leave(p, h, evict = false) {
    if (!evict) perform(this.g, p, 'door')
    if (p.room?.royal) {
      delete p.room
      Object.assign(p, { x: throne.x, z: throne.z + throne.r + 1 })
      change(this.g, p, 'Schlosshof · Goldhain')
      return
    }
    delete p.room
    if (h) h.sleepers = h.sleepers.filter((id) => id !== p.id)
    const obstacles = h ? nearby(h, this.g.db.homes) : []
    const exit =
      h &&
      !evict &&
      Array.from({ length: 24 }, (_, i) => ({
        x: h.x + Math.sin(i * 0.262) * (h.r + 0.9),
        z: h.z + Math.cos(i * 0.262) * (h.r + 0.9),
      })).find((q) => clear(q, obstacles))
    Object.assign(p, exit || { x: 0, z: 0 })
    change(this.g, p, exit ? 'Zurück im Freien.' : 'Haus geschlossen. Du bist in Lichtfurt.')
  }
  sleep(p) {
    const h = this.find(p.room.id)
    if (visiting(p,h,this.g.now) && !access(p,h)){
      this.g.note(p,'Ein Hausbesuch erlaubt keine Übernachtung.','bad')
      return false
    }
    if (!access(p, h) || h.wear === 4) return false
    if (!h.items.stove || capacity(h) <= h.sleepers.length) {
      this.g.note(p, 'Ein Ofen und ein freies Bett sind nötig.', 'bad')
      return false
    }
    h.sleepers.push(p.id)
    h.visited = this.g.now
    return true
  }
  describe(p, h) {
    const { id, owner, x, z, r, type, style, decor, size, wear } = h
    const info = {
      id,
      owner,
      x,
      z,
      r,
      type,
      style,
      decor,
      size,
      wear,
      condition: houseCondition(h),
      key: this.access(p, h),
      visiting: !access(p,h) && visiting(p,h,this.g.now) ? h.visits.find(v=>v.id===p.id).until : undefined,
    }
    if (!info.key) return info
    Object.assign(info, {
      items: h.items,
      stone: p.guild && h.stone?.id === p.guild ? h.stone : undefined,
      free: capacity(h) - h.sleepers.length,
      holder: this.g.teams.characters.get(owner)?.name,
    })
    if (owner === p.id) {
      info.bag = h.bag
      if(this.g.adventures){
        info.gallery=h.gallery
        info.garden=h.garden
        info.stable=h.stable
        if(near(p,h)){
          info.trophies=trophies(p)
          info.visits=h.visits?.filter(v=>v.until>this.g.now).map(v=>({id:v.id,name:this.g.teams.characters.get(v.id)?.name,until:v.until}))
        }
      }
      info.guests = h.guests.map((id) => ({
        id,
        name: this.g.teams.characters.get(id)?.name,
        sleeping: h.sleepers.includes(id),
      }))
    }
    return info
  }
  handle(s, m, pay) {
    const { p } = s,
      g = this.g,
      home = g.home(p, m.house),
      fail = (text) => g.note(p, text, 'bad')
    const inside = this.find(p.room?.id)
    if (p.room?.royal && (m.op === 'exit' || m.op === 'act')) {
      if (m.op === 'exit' || (m.key === 0 && p.z >= 4)) return this.leave(p)
      return g.note(p, 'Gehe zum Thron oder sprich mit dem Hofstaat.')
    }
    if (m.op === 'act' && inside) {
      if (m.key !== 0) return fail('Im Haus ruht der Kampf.')
      const entry = layout(p.room).find((o) => o.type === m.id || (!m.id && dist(o, p) < 2))
      if (entry?.type === 'guildstone' && dist(entry, p) < 3 && p.guild === inside.stone?.id)
        return s.send({ panel: 'guilds' })
      if (entry?.type === 'exit' && dist(entry, p) < 3) return this.leave(p, inside)
      return s.send({ panel: 'home' })
    }
    if (m.op === 'exit' && inside) return this.leave(p, inside)
    if (m.op === 'enter' && !inside) {
      const h = this.find(m.item)
      if (!near(p, h) || !this.access(p, h)) return fail('Gültiger Hausschlüssel und Nähe zur Tür nötig.')
      if (combatTime(p, g.now)) return fail('Erst nach dem Kampf eintreten.')
      if (h.wear >= 4) return fail('Lass das Haus vor dem Betreten reparieren.')
      if (p.boat) g.boats.leave(p, false, null)
      h.visited = g.now
      Object.assign(p, {
        room: roomData(h),
        x: h.center,
        z: blueprints[h.size].d - 2,
        a: Math.PI,
        mount: null,
        hidden: 0,
      })
      perform(g, p, 'door')
      return change(g, p, 'Willkommen · ' + p.room.name + ' · H für Einrichtung, Schlaf und Ausgang')
    }
    if (m.op === 'cook' && inside) {
      if (!inside.items.stove || !pay(p, { fish: 1, wood: 1 }))
        return fail('Du brauchst Ofen, Fisch und Holz.')
      p.bag.bread = (p.bag.bread || 0) + 2
      g.quests.collect(p, 'bread', 2)
      earned(p,'bread',2)
      train(p, 'cooking')
      perform(g, p, 'cooking')
      return g.note(p, 'Zwei Fischbrote gebacken.')
    }
    if (m.op === 'build' || m.op === 'expand') {
      const expand = m.op === 'expand',
        size = Number(m.item ?? 0)
      if (!Number.isInteger(size) || !blueprints[size]) return fail('Ungültiger Bauplan.')
      if (combatTime(p, g.now)) return fail('Erst nach dem Kampf bauen.')
      if (expand) {
        if (!home || !near(p, home) || size <= home.size) return fail('Prüfe Standort und Hausgröße.')
      } else {
        if (inside || p.boat) return fail('Prüfe Standort und Hausgröße.')
        if (g.homesOf(p).length >= maxHomes)
          return fail('Du kannst höchstens ' + maxHomes + ' Häuser besitzen. Reiße zuerst ein Haus ab.')
      }
      const problem = expand ? '' : g.buildProblem(plot(p))
      if (problem) return fail(problem)
      for (const [k, n] of Object.entries(blueprints[size].skills))
        if (rank(p, k) < n) return fail(skills[k] + ' ' + n + ' benötigt.')
      if (!pay(p, extension(size, expand ? home?.size : undefined)))
        return fail('Es fehlt Baumaterial. Prüfe den Bauplan unter Heim & Tiere.')
      if (!expand)
        g.db.homes.push({
          id: randomUUID(),
          owner: p.id,
          ...plot(p),
          bag: {},
          type: 'house',
          style: 0,
          decor: 0,
          center: freeCenter(g.db.homes),
          size,
          items: {},
          guests: [],
          sleepers: [],
          wear: 0,
          visited: g.now,
        })
      else {
        home.size = size
        this.refresh(home)
      }
      train(p, 'craft')
      perform(g, p, 'craft')
      return g.note(p, blueprints[size].name + ' fertig · Dein Schlüssel liegt unter Heim & Tiere.')
    }
    if (m.op === 'demolish') {
      const target = g.home(p, m.house || m.item)
      if (!target || target.owner !== p.id || !near(p, target))
        return fail('Besuche dein eigenes Haus zum Abreißen.')
      if (combatTime(p, g.now)) return fail('Erst nach dem Kampf abreißen.')
      if (Object.values(target.bag || {}).some((n) => n > 0))
        return fail('Leere zuerst die Haustruhe, bevor du das Haus entfernst.')
      if (target.stone) {
        const guild = g.guilds.find(target.stone.id)
        if (guild) g.guilds.detach(guild)
      }
      for (const q of this.occupants(target)) this.leave(q, target, true)
      const idx = g.db.homes.indexOf(target)
      if (idx >= 0) g.db.homes.splice(idx, 1)
      perform(g, p, 'craft')
      return g.note(p, blueprints[target.size].name + ' wurde entfernt.')
    }
    if (m.op === 'repair') {
      const target = m.item ? this.find(m.item) : home
      const caretaker = p.guildRank >= 2 && p.guild && target?.stone?.id === p.guild
      if (!near(p, target) || (target?.owner !== p.id && !caretaker))
        return fail('Repariere am eigenen Haus oder ab Rang 2 am Gildenhaus.')
      if (!target.wear) return fail('Das Haus ist intakt.')
      if (!pay(p, repairCost)) return fail('32 Holz und 12 Erz pro Reparatur nötig.')
      target.wear--
      target.visited = g.now
      train(p, 'craft')
      perform(g, p, 'craft')
      return g.note(p, 'Eine Schadensstufe repariert.')
    }
    if (!near(p, home)) return fail('Besuche dein eigenes Haus.')
    if (m.op === 'grant' || m.op === 'revoke') {
      const grant = m.op === 'grant'
      if (typeof m.item !== 'string') return
      const friend = grant
        ? [...g.teams.characters.values()].find(
            (q) => q.name.toLowerCase() === m.item.trim().toLowerCase(),
          )
        : g.teams.characters.get(m.item)
      if (!friend || friend === p || home.guests.includes(friend.id) === grant)
        return fail('Prüfe den Namen und das aktuelle Schlüsselverzeichnis.')
      if (grant) {
        if (home.guests.length >= 20) return fail('Alle 20 Gastschlüssel sind vergeben.')
        home.guests.push(friend.id)
      } else {
        home.guests = home.guests.filter((id) => id !== friend.id)
        this.checkAccess(friend, home)
      }
      g.note(
        friend,
        p.name +
          (grant
            ? ' hat dir einen Hausschlüssel gegeben. Siehe H.'
            : ' hat deinen Gastschlüssel eingezogen.'),
      )
      perform(g, p, 'inscription')
      return g.note(p, grant ? 'Gastschlüssel vergeben.' : 'Gastschlüssel eingezogen.')
    }
    if (m.op === 'arrange') {
      if (!inside || inside !== home || m.house !== inside.id)
        return fail('Nur im eigenen Haus möglich.')
      const room = roomData(home)
      const pieces = layout(room).filter((o) => o.key)
      const piece = pieces.find((o) => o.key === m.item)
      const position = { x: m.x, z: m.z, turn: m.turn }
      const error = placementError(room, piece, position, this.occupants(home))
      if (error) return fail(error)
      // Pin the entire existing arrangement so a later extension never moves
      // an untouched neighbour on top of a hand-placed piece.
      home.positions = Object.fromEntries(
        pieces.map((o) => [o.key, home.positions?.[o.key] ?? { x: o.x - room.x, z: o.z, turn: o.turn }]),
      )
      home.positions[piece.key] = position
      perform(g, p, 'move')
      this.refresh(home)
      return
    }
    if (m.op === 'furnish') {
      const k = m.item
      if (inside && inside === home && k === 'starTable' && p.voyage?.ending === 3 && home.items.table) {
        home.starTable = !home.starTable
        this.refresh(home)
        perform(g,p,'craft')
        return g.note(p, home.starTable ? 'Sternenkarte eingelegt.' : 'Sternenkarte abgenommen.')
      }
      if (!inside || inside !== home || typeof k !== 'string' || !Object.hasOwn(furniture, k))
        return fail('Richte dein Haus von innen ein.')
      if ((home.items[k] || 0) >= (k === 'bed' ? blueprints[home.size].beds : 1))
        return fail('Dafür ist kein Platz mehr frei.')
      const room = roomData(home)
      const count = (room.items[k] || 0) + 1
      room.items[k] = count
      const added = layout(room).find((o) => o.key === (k === 'bed' ? 'bed' + (count - 1) : k))
      const occupants = this.occupants(home)
      let position = { x: added.x - room.x, z: added.z, turn: 0 }
      if (placementError(room, added, position, occupants)) {
        position = this.freePlace(room, added, occupants)
        if (!position) return fail('Kein freier Platz. Verschiebe zuerst andere Möbel.')
      }
      if (!pay(p, furniture[k].cost)) return fail('Für dieses Möbel fehlen Materialien.')
      home.items[k] = count
      ;(home.positions ??= {})[added.key] = position
      this.refresh(home)
      train(p, 'craft')
      perform(g, p, 'craft')
      return g.note(p, furniture[k].name + ' eingerichtet.')
    }
  }
  occupants(home) {
    return Object.values(this.g.db.players).filter((p) => p.room?.id === home.id)
  }
  freePlace(room, piece, occupants) {
    const { w, d } = blueprints[room.size]
    for (const turn of [0, 1])
      for (let z = 1 - d; z < d; z += 0.5)
        for (let x = 1 - w; x < w; x += 0.5) {
          const pos = { x, z, turn }
          if (!placementError(room, piece, pos, occupants)) return pos
        }
  }
  refresh(home) {
    for (const p of this.occupants(home)) p.room = roomData(home)
  }
}
