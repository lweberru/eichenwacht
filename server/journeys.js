import { patrons } from '../client/quests.js'
import { addFame } from './regionalOrders.js'
import { perform } from './performance.js'
import { questReward } from './rewards.js'
import { contribute } from './guildOrders.js'
import { changeKarma } from './karma.js'
import { chapter, delivered, journeys, goalName } from '../client/journeys.js'
import { describe } from '../client/quests.js'
import { dist } from '../client/world.js'
import { depths, depthAt } from '../client/depths.js'

function begin(p, series, step, route) {
  p.journeys ??= {}
  const state = { step, route, bonus: false, counts: [] }
  const current = chapter(series, state)
  if (current) state.counts = current.goals.map(() => 0)
  p.journeys[series.id] = state
  return current
}

export function advance(game, s, m, pay) {
  const p = s.p
  const series = journeys.find((a) => a.id === m.series)
  if (!series) return
  const progress = p.journeys?.[series.id]
  if (m.step !== (progress?.step ?? -1)) return
  const ch = chapter(series, progress)
  if (!ch) return
  const target = progress ? ch.npc : series.start
  const npc = game.quests.people.find((n) => n.id === target)
  if (!npc || dist(p, npc) > (s.talkNpc === npc.id ? 6.5 : 2.6))
    return game.note(p, 'Sprich vor Ort mit ' + npc.name + '.', 'bad')
  if (!progress) {
    begin(p, series, 0)
    perform(game, p, 'read', npc)
    game.note(p, series.name + ' · ' + ch.title)
  } else {
    const next = series.chapters[progress.step + 1]
    if (next?.paths && (!Number.isInteger(m.route) || !next.paths[m.route])) return
    const cost = Object.fromEntries(
      ch.goals.filter((g) => g.type === 'goods').map((g) => [g.item, g.count]),
    )
    if (!delivered(ch, progress, p.bag) || !pay(p, cost))
      return game.note(p, 'Dein Kapitel ist noch nicht abgeschlossen.', 'bad')
    const reward = { ...ch.reward }
    if (progress.bonus) reward.ruby = 1
    const following = begin(p, series, progress.step + 1, next?.paths ? m.route : progress.route)
    questReward(game, p, reward, following ? 'journey' : 'series', ch.title)
    addFame(p, patrons.find(o=>o.id===ch.npc)?.city, following ? 30 : 80)
    changeKarma(game, p, following ? 5 : 10, following ? 'Etappe beendet' : 'Auftragsreihe vollendet')
    game.event(p, 'craft', p, undefined, { activity: 'handover' })
    game.note(
      p,
      (following ? 'Weiter · ' + following.title : series.name + ' abgeschlossen') +
        ' · ' +
        describe(reward),
    )
  }
  s.send({ journeyChanged: series.id })
}

// This is called only from successful actions and authoritative simulation ticks.
export function record(game, p, event, value, amount = 1) {
  if ((p.guild || p.journeys) && game.guiding(p)) return
  if (p.guild) contribute(game.guilds, p, event, value, amount)
  if (!p.journeys) return
  for (const series of journeys) {
    const state = p.journeys[series.id]
    if (!state) continue
    const ch = chapter(series, state)
    if (!ch) continue
    if (
      event === 'victory' &&
      ch.bonus !== undefined &&
      !state.bonus &&
      depthAt(value)?.theme === depths[ch.bonus].theme
    ) {
      state.bonus = true
      game.note(p, 'Bonus gesichert · Ein Feuerherz bei der Rückkehr')
    }
    ch.goals.forEach((g, i) => {
      if (g.type !== event || state.counts[i] >= g.count) return
      if (event === 'goods' && g.item !== value) return
      if (event === 'order' && g.npc !== value) return
      if (event === 'visit' && dist(p, g.point) > (depthAt(g.point) ? 3.5 : 6)) return
      state.counts[i] = Math.min(state.counts[i] + amount, g.count)
      if (state.counts[i] === g.count) game.note(p, '✓ ' + goalName(g) + ' · ' + series.name)
    })
  }
}
