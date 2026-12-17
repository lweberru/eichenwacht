import { changeKarma } from './karma.js'
import { court, chapters, endings, throne, palace } from '../client/crown.js'
import { landmarks, dist } from '../client/world.js'
import { depthAt, depths } from '../client/depths.js'
import { complete } from '../client/labyrinth.js'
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
    c = chapters[index]
  if (!c || m.stage !== index) return
  const contact = c.who ? court.find((n) => n.id === c.who) : landmarks.find((o) => o.title === c.site)
  if (c.crypt) {
    const d = depthAt(p)
    if (d !== depths[0] || !complete(p, d) || p.crown.kills < 3)
      return g.note(p, 'In der ersten Ebene brauchst du beide Siegel und drei Siege.', 'bad')
  } else if (!contact || dist(p, contact) > 2.6 + (contact.r || 0) || (c.who && !p.room?.royal))
    return g.note(p, c.goal, 'bad')
  if (c.choices && ![0, 1].includes(m.choice)) return
  if (c.cost && !pay(p, c.cost)) return g.note(p, 'Für diesen Schritt fehlen Zutaten. Siehe J.', 'bad')
  p.crown ??= { stage: 0, kills: 0 }
  p.crown.stage++
  if (c.choices) {
    p.crown.ending = m.choice
    p.honor = endings[m.choice].title
    if (!p.clothes.includes(7)) p.clothes.push(7)
  }
  for (const [k, n] of Object.entries(c.reward || {})) add(p, k, n)
  changeKarma(g, p, c.choices ? 30 : 10, 'Der Krone geholfen')
  g.event(p, 'learn')
  g.note(p, p.honor ? 'Die Glocke schweigt · ' + p.honor : 'Kapitel abgeschlossen · ' + c.title)
}
export function victories(g, p, m) {
  if (depthAt(m) !== depths[0] || !m.id) return
  for (const q of g.players) {
    if (q !== p && (!p.team || q.team !== p.team || dist(q, m) > 18)) continue
    if (
      g.online.get(q.id)?.away ||
      !chapters[q.crown?.stage]?.crypt ||
      depthAt(q) !== depths[0] ||
      q.crown.kills >= 3
    )
      continue
    q.crown.kills++
    g.note(q, 'Unter der Asche · ' + q.crown.kills + ' / 3')
  }
}
