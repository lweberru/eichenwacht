import { hasSteed, firstSteed, rideables as mounts, ridingLimit, saddleTime } from '../client/mounts.js'
import { depthAt } from '../client/depths.js'
import { swimming } from '../client/land.js'

function problem(game, p, type) {
  if (!hasSteed(p, type) || !mounts[type])
    return 'Zähme zuerst ein Reittier. Hinweise unter Heim & Tiere.'
  const limit = ridingLimit(p, mounts[type])
  if (limit) return limit + ' benötigt.'
  if (p.room || swimming(p, game.elements.ice) || depthAt(p))
    return 'Zum Aufsteigen brauchst du trockenen Boden an der Oberfläche.'
}

export function changeSeat(game, s, choice) {
  const { p } = s
  const down = !!p.mount
  if (down && choice && choice !== p.mount) return game.note(p, 'Steig vor dem Pferdewechsel ab.', 'bad')
  const type = p.mount || choice || p.favorite || firstSteed(p)
  if (!down) {
    const reason = problem(game, p, type)
    if (reason) return game.note(p, reason, 'bad')
  }
  delete s.work
  p.hidden = 0
  s.next = game.now + saddleTime
  s.saddle = { type, down, until: s.next }
  if (!down && type !== 'skywing') game.cry({ type, x: p.x, z: p.z }, 'idle')
}

export function finishSeat(game, s) {
  const { p, saddle } = s
  if (!saddle || game.now < saddle.until) return
  delete s.saddle
  if (p.death || p.jail || p.room || s.away) return
  if (saddle.down) {
    p.mount = null
    return game.note(p, 'Abgestiegen. Dein Pferd ist im Stall.')
  }
  const reason = problem(game, p, saddle.type)
  if (reason) return game.note(p, reason, 'bad')
  p.mount = p.favorite = saddle.type
  game.note(p, 'Im Sattel · ' + mounts[p.mount].name)
}
