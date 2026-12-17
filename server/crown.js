import { changeKarma } from './karma.js'
import { chapterFor, objective, floorFor, wins, inHunt } from '../client/questTargets.js'
import { endings, throne, palace } from '../client/crown.js'
import { dist } from '../client/world.js'
import { depthAt } from '../client/depths.js'
import { combatTime } from '../client/survival.js'

export function audience(g, s) {
  const p = s.p
  if (p.room || dist(p, throne) > throne.r + 2.45 || combatTime(p, g.now)) return
  Object.assign(p, {
    room: structuredClone(palace),
    x: palace.x,
    z: 4.7,
    a: Math.PI,
    mount: null,
    hidden: 0,
  })
  Object.assign(s, { dx: 0, dz: 0, run: false, goal: null, pet: null })
  s.send({ reset: true, log: 'Schloss Abendrot · Der König erwartet dich im Norden.' })
}
export function chronicle(g, s, m, pay, add) {
  const p = s.p,
    index = p.crown?.stage || 0,
    c = chapterFor(p)
  if (!c || m.stage !== index || p.trip) return
  const { ready } = objective(p, g.quests.people, c)
  if (!ready) return g.note(p, c.goal, 'bad')
  if (c.choices && (!Number.isInteger(m.choice) || !c.choices[m.choice])) return
  if (c.question && m.choice !== c.answer) return g.note(p, c.hint, 'bad')
  if (c.cost && !pay(p, c.cost)) return g.note(p, 'Für diesen Schritt fehlen Zutaten. Siehe J.', 'bad')
  p.crown ??= { stage: 0, kills: 0 }
  p.crown.stage++
  p.crown.kills = 0
  if (c.branch) p.crown.trail = m.choice
  const final = c.choices && !c.branch && !c.question
  if (final) {
    p.crown.ending = m.choice
    p.honor = endings[m.choice].title
    if (!p.clothes.includes(7)) p.clothes.push(7)
  }
  for (const [k, n] of Object.entries(c.reward || {})) add(p, k, n)
  changeKarma(g, p, final ? 30 : 10, 'Der Krone geholfen')
  g.event(p, 'learn')
  g.note(p, p.honor ? 'Die Glocke schweigt · ' + p.honor : 'Kapitel abgeschlossen · ' + c.title)
}
export function victories(g, p, m) {
  if (!m.id || m.eventId || m.pet || m.type === 'guard') return
  for (const q of g.players) {
    if (q !== p && (!p.team || q.team !== p.team || dist(q, m) > 18)) continue
    if (q.death || q.jail || q.trip || q.room || !q.crown || g.online.get(q.id)?.away) continue
    const c = chapterFor(q)
    if (!c || !(wins(c) > q.crown.kills)) continue
    if (c.hunt) {
      if (m.type !== c.hunt.type || !inHunt(m, c) || !inHunt(q, c)) continue
    } else if (depthAt(m) !== floorFor(c) || depthAt(q) !== floorFor(c)) continue
    q.crown.kills++
    g.note(q, c.title + ' · ' + q.crown.kills + ' / ' + wins(c))
  }
}
