import { addFame } from './regionalOrders.js'
import { councilOrder, mayors } from '../client/council.js'
import { dist } from '../client/world.js'
import { changeKarma } from './karma.js'
import { perform } from './performance.js'

export function councilAction(g, s, m, hall, pay) {
  const { p } = s
  const mayor = mayors[hall.station]
  if (hall.kind !== 'council' || mayor?.venue !== p.room?.venue) return
  if (dist(p, mayor) > 4.5) return g.note(p, 'Geh näher an den Ratstisch.', 'bad')
  const order = councilOrder(p, mayor)
  if (!order) return
  const { task, index, active, ready } = order
  const key = hall.id + '/' + index
  if (m.item === 'start/' + key && !active) {
    p.council ??= {}
    p.council[hall.station] = { index, step: 0 }
    perform(g, p, 'read')
    return g.note(p, task.title + ' · ' + order.detail, 'gold')
  }
  if (m.item !== 'finish/' + key || !active) return
  if (!ready || (task.item && !pay(p, { [task.item]: task.count })))
    return g.note(p, 'Noch offen · ' + order.detail, 'bad')
  p.council[hall.station] = { index: index + 1 }
  p.bag.gold = (p.bag.gold || 0) + task.gold
  addFame(p, mayor.city, 40)
  changeKarma(g, p, 3, mayor.city)
  perform(g, p, 'trade')
  g.note(p, task.title + ' abgeschlossen · +' + task.gold + ' Gold', 'gold')
}

export function inspectTown(g, p) {
  if (!p.council || g.guiding(p) || p.room || p.trip || p.death || p.jail || p.boat) return
  for (const mayor of mayors) {
    const progress = p.council[mayor.station]
    if (progress?.step == null) continue
    const task = mayor.tasks[progress.index]
    const stop = task?.stops[progress.step]
    if (!stop || dist(p, stop) > stop.r + 2.8) continue
    progress.step++
    g.note(p, stop.title + ' ✓ · ' + councilOrder(p, mayor).detail, 'gold')
  }
}
