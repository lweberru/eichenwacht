import { perform } from './performance.js'
import { gear } from '../client/gear.js'
import { crownTier } from '../client/finds.js'
import { questReward, grant } from './rewards.js'
import { changeKarma } from './karma.js'
import { chapterFor, objective, floorFor, wins, inHunt } from '../client/questTargets.js'
import { chapters, endings, throne, palace } from '../client/crown.js'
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
  perform(g, p, 'door')
  s.send({ reset: true, log: g.guiding(p) ? 'Schloss Abendrot' : 'Schloss Abendrot · Der König erwartet dich im Norden.' })
}
// The choice belongs to the saved ending, including endings earned before this feature.
// No claim state lives on the client or in a tradable inventory token.
export function claimCrown(g, p, id) {
  const c = p.crown
  if (c?.stage !== chapters.length || !Number.isInteger(c.ending) || !endings[c.ending] || c.gift) return
  if (typeof id !== 'string' || !Object.hasOwn(gear, id) || gear[id].tier !== crownTier) return
  c.gift = id
  grant(g, p, { [id]: 1 }, 'König Aldren · Die achte Glocke')
  g.event(p, 'learn')
}
export function chronicle(g, s, m, pay) {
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
  questReward(g, p, c.reward, final ? null : 'story', c.title)
  changeKarma(g, p, final ? 15 : 5, 'Der Krone geholfen')
  g.event(p, 'learn')
  g.note(p, p.honor ? 'Die Glocke schweigt · ' + p.honor : 'Kapitel abgeschlossen · ' + c.title)
}
export function victories(g, p, m) {
  if (!m.id || m.eventId || m.pet || m.type === 'guard') return
  for (const q of g.players) {
    if (q !== p && (!p.team || q.team !== p.team || dist(q, m) > 18)) continue
    if (q.death || q.jail || q.trip || q.room || !q.crown || g.online.get(q.id)?.away || g.guiding(q)) continue
    const c = chapterFor(q)
    if (!c || !(wins(c) > q.crown.kills)) continue
    if (c.hunt) {
      if (m.type !== c.hunt.type || !inHunt(m, c) || !inHunt(q, c)) continue
    } else if (depthAt(m) !== floorFor(c) || depthAt(q) !== floorFor(c)) continue
    q.crown.kills++
    g.note(q, c.title + ' · ' + q.crown.kills + ' / ' + wins(c))
  }
}
