import { gear } from '../client/gear.js'
import { paths, limits, points, needsReset } from '../client/masteries.js'
import { builds, schoolOfBuild, template } from '../client/specializations.js'
import { weapons, rank } from '../client/progression.js'
import { artLayout } from '../client/martialRack.js'
import { spells } from '../client/world.js'
import { arts } from '../client/martial.js'
import { teamRole } from './teamRoles.js'

const schools = { alrik: 'magic', garrik: 'melee', elara: 'ranged' }
const profile = (g, p) => ({
  weapon: p.weapon,
  rank: rank(p, p.weapon),
  role: teamRole(g, p),
  paths: p.mastery?.plan,
})
function choices(g, p, teacher) {
  const group = schools[teacher],
    cap = limits(p)
  const learned = new Set([...p.book, ...(p.arts || [])])
  const favorites = new Set(
    ['magic', 'melee', 'ranged'].flatMap((k) => Object.values(artLayout(p, k)).flat()),
  )
  const team = g.teams
    .members(p)
    .filter((q) => q !== p && g.connected(q.id))
    .map((q) => profile(g, q))
  const info = Object.fromEntries(
    Object.entries(paths).map(([id, [name, school, list]]) => {
      const known = list.split(' ').filter((k) => learned.has(k))
      const fav = known.filter((k) => favorites.has(k))
      const title = (k) => (spells[k] || arts[k]).name
      const role = id === 'light' ? 'heal' : id === 'guard' ? 'tank' : 'damage'
      const priority =
        teamRole(g, p) === role
          ? 5
          : team.length && role !== 'damage' && !team.some((q) => q.role === role)
            ? 2
            : 0
      return [
        id,
        {
          name,
          known: known.map(title),
          favorites: fav.map(title),
          score:
            priority +
            known.length +
            2 * fav.length +
            (weapons[p.weapon]?.group === school ? 4 : 0) +
            (p.mastery.plan[id] || 0) / 25,
        },
      ]
    }),
  )
  const options = []
  for (const id of Object.keys(builds)) {
    const plan = template(p, id)
    if (!plan || (cap[group] && schoolOfBuild(id) !== group) || points(plan) < points(p.mastery.plan))
      continue
    if (Object.keys(plan).length !== Object.keys(builds[id][2]).length) continue
    const reset = needsReset(p.mastery.plan, plan)
    const score =
      Object.entries(plan).reduce((n, [k, v]) => n + info[k].score * v, 0) / points(plan) - (reset ? 1 : 0)
    options.push({ id, plan, reset, score })
  }
  const equipment = Object.values(p.equipment || {})
    .filter((k) => Object.hasOwn(gear, k))
    .map((k) => gear[k].name)
  const book = [...learned]
    .filter((k) => Object.hasOwn(spells, k) || Object.hasOwn(arts, k))
    .map((k) => (spells[k] || arts[k]).name)
  return {
    teacher,
    equipment,
    book,
    hero: profile(g, p),
    team,
    info,
    cap,
    options: options.sort((a, b) => b.score - a.score),
  }
}

// The model can name one server-generated option. It never writes a plan.
export async function consult(g, s, teacher) {
  const { p } = s,
    rev = p.mastery.revision
  const answer = (m) => s.send({ masteryAdvice: { teacher, revision: rev, ...m } })
  if (s.advising || s.adviceAt > g.now) return answer({ error: 'Bitte kurz warten.' })
  const data = choices(g, p, teacher)
  if (!data.options.length) return answer({ error: 'Für diesen Weg fehlen noch Fertigkeitspunkte.' })
  s.advising = true
  s.adviceAt = g.now + 12000
  let result, timer
  try {
    const raw = await Promise.race([
      g.dialogue.reply([
        {
          role: 'system',
          content:
            'Du bist ein Lehrer in Eichenwacht. Wähle genau eine angebotene Spezialisierung (options.id). Empfiehl sie in zwei kurzen persönlichen Sätzen in der Sprache ' +
            ({ de: 'Deutsch', en: 'English', fr: 'Français', es: 'Español' }[s.lang] || 'Deutsch') +
            '. Begründe mit bekannten Aktionen, Favoriten, Waffe und Teamrolle. Beachte aktive Wege. Keine erfundenen Zahlen, Kosten oder Vollzugsmeldungen. Nur JSON {"id":"...","reason":"..."}.',
        },
        { role: 'user', content: JSON.stringify(data) },
      ]),
      new Promise((resolve) => {
        timer = setTimeout(resolve, 9000)
      }),
    ])
    const obj = JSON.parse(raw)
    if (
      data.options.some((o) => o.id === obj?.id) &&
      typeof obj.reason === 'string' &&
      obj.reason.trim().length >= 8 &&
      obj.reason.length <= 360 &&
      !/[<>\u0000-\u001f]/.test(obj.reason)
    )
      result = { id: obj.id, reason: obj.reason.trim() }
  } catch {
  } finally {
    clearTimeout(timer)
    delete s.advising
  }
  if (g.online.get(p.id) !== s || p.mastery.revision !== rev) return
  answer(result || { id: data.options[0].id })
}
