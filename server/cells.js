import { depthAt } from '../client/depths.js'
import { bindDoors, unlocked } from '../client/cells.js'
import { dist } from '../client/world.js'
import { train } from '../client/progression.js'
import { strength } from './frontier.js'
import { grant, treasure } from './rewards.js'
import { martialLoot } from './martialLoot.js'
import { rollScroll } from './magic.js'
import { samePlane } from './instances.js'

const guards = {
  500: ['skeleton', 'wraith'],
  900: ['cultist', 'dreadKnight'],
  700: ['troll', 'golem'],
  1100: ['golem', 'drake'],
  1300: ['drake', 'troll'],
  1500: ['beetle', 'golem'],
  1700: ['golem', 'beetle'],
  1900: ['dreadKnight', 'cultist'],
  2100: ['cultist', 'dreadKnight'],
}
// The instance sweep removes these markers together. No relock during combat.
const untilReset = Number.MAX_SAFE_INTEGER

export function availableCell(p, o) {
  if (o.gate && !unlocked(p, o.gate)) return false
  if (o.type === 'rescueOrder') return !p.rescues?.[o.level]
  if (o.type === 'captive') return p.rescues?.[o.level] !== 'done'
  return true
}

function ambush(g, p, c, doors) {
  const count = c.level === 500 ? 1 : 2
  for (let i = 0; i < count; i++) {
    const type = guards[c.level][i]
    const base = { type, x: c.x + 4 * c.dx + i * c.dz, z: c.z + 4 * c.dz + i * c.dx, cellGuard: true }
    const stats = strength(base)
    const m = {
      ...base,
      ...stats,
      id: 'cell:' + p.instance + ':' + c.id + ':' + i,
      instance: p.instance,
      base,
      hp: stats.max,
      a: Math.atan2(-c.dx, -c.dz),
      attackAt: g.now + 900,
    }
    bindDoors(m, doors)
    g.mobs.push(m)
  }
  g.note(p, 'Hinter dem Gitter lauert ein Hinterhalt!', 'bad')
}

export function cellAction(g, p, o, pay) {
  const d = depthAt(p),
    entry = g.instances.active.get(p.instance)
  if (!entry || !d || d.x !== o.level || !entry.floors.has(d.x)) return
  if (!availableCell(p, o) || g.instances.isSpent(p, o)) return
  if (o.type === 'cellGate') {
    const c = d.cells[o.index]
    if (entry.doors.has(c.id)) return
    if (c.person && p.rescues?.[d.x] !== 'done' && g.guiding(p))
      return g.note(p, 'Dieses Tor ist nach dem Startpfad verfügbar.')
    if (!pay(p, { lockpick: 1 })) return g.note(p, 'Fertige einen Dietrich unter Handwerk an.', 'bad')
    entry.doors.add(c.id)
    g.instances.markSpent(p, o, untilReset)
    train(p, { key:'locks', points:36 })
    g.event(p, 'craft', p, undefined, { activity: 'locks' })
    // The rescued prisoner remains available to other party members.
    if (c.person && p.rescues?.[d.x] === 'done') return ambush(g, p, c, entry.doors)
    if (c.person) return g.note(p, 'Jemand ruft um Hilfe. Befreie die vermisste Person in der Zelle.')
    // Two guaranteed treasures and two ambushes, three more rolled just once.
    const danger = c.index === 1 || c.index === 3 || (c.index > 3 && (g.lootRoll ?? Math.random)() < 0.45)
    if (danger) {
      g.instances.markSpent(p, c.content, untilReset)
      return ambush(g, p, c, entry.doors)
    }
    return g.note(p, 'Das Tor ist offen. Die Schatztruhe benötigt keinen weiteren Dietrich.')
  }
  if (o.type === 'reliquary') {
    g.instances.markSpent(p, o, untilReset)
    const items = { gold: 24 + 8 * d.grade, ruby: 1, rune: 1 }
    rollScroll(items, 'depth')
    treasure(items, 'depthChest', g.lootRoll)
    martialLoot(g, items, 'depthChest')
    g.teams.dungeonChest(p, o, items, 'Schatz der Tiefe')
    return
  }
  p.rescues ??= {}
  if (!p.rescues[d.x]) {
    p.rescues[d.x] = 'active'
    return g.note(
      p,
      o.type === 'rescueOrder'
        ? 'Rettungsauftrag angenommen. Folge dem Hinweis im Auftragsbuch zur Zelle.'
        : 'Rettungsauftrag angenommen. Sprich mich erneut an, um meine Fesseln zu lösen.',
    )
  }
  if (o.type !== 'captive' || p.rescues[d.x] !== 'active') return
  for (const q of g.players) {
    if (q.rescues?.[d.x] !== 'active' || g.guiding(q) || q.hp <= 0 || q.death || !samePlane(q, p) || dist(q, o) > 8) continue
    q.rescues[d.x] = 'done'
    grant(
      g,
      q,
      { gold: 40 + 10 * d.grade, lockpick: 2, ruby: 1 },
      'Rettungsauftrag',
      'Endlich frei! Nimm das als Dank für meine Rettung.',
    )
  }
  g.event(p, 'heal', o)
}
