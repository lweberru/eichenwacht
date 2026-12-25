import { innFor, innLayout, innRoom, nextClue, innStories } from '../client/tavern.js'

// A seated character is centred inside a solid stool. Step into the aisle
// behind it, turning to either side for wall benches and nearby pillars.
export function standInInn(s) {
  const { p, innSeat } = s
  delete s.innSeat
  if (!innSeat || !innRoom(p.room)) return
  const plan = innFor(p.room)
  const seat = plan.seats[Number(innSeat.slice(5))]
  if (seat) {
    for (const turn of [0, 1, -1, 2, -2, 3, -3]) {
      const angle = seat.a + turn * Math.PI / 6
      const x = seat.x - 0.94 * Math.sin(angle)
      const z = seat.z - 0.94 * Math.cos(angle)
      // Leave space for a first step in any direction, even on a mirrored floor.
      const checks = [[0, 0], [-0.15, -0.15], [-0.15, 0.15], [0.15, -0.15], [0.15, 0.15]]
      if (!checks.every(([dx, dz]) => plan.clear(x + dx, z + dz))) continue
      p.x = p.room.x + x
      p.z = z
      return
    }
  }
  // Old or changed furniture layout. Use the same clear spot as on reconnect.
  p.x = p.room.x
  p.z = 5.85
}

export function innAction(g, s, m, venue) {
  const { p } = s
  const fail = (text) => g.note(p, text, 'bad')
  if (!innRoom(p.room) || venue.kind !== 'inn') return
  const list = innLayout(p.room.x,venue.station)
  const near = (o) => Math.hypot(o.x - p.x, o.z - p.z) < 2.35 + o.r
  if (m.op === 'innTale') {
    if (typeof m.item !== 'string' || !/^\d+[.]\d+$/.test(m.item)) return
    const [index, step] = m.item.split('.').map(Number)
    if (!Number.isInteger(index) || index < 0 || index >= innStories.length) return
    const clue = nextClue(p, index)
    if (
      !clue ||
      step !== clue.step ||
      s.innChat?.id !== clue.id ||
      clue.station !== venue.station ||
      !near(list.find((o) => o.id === clue.id))
    )
      return fail('Geh zum richtigen Gast und sprich ihn an.')
    const done = step + 1 === clue.story.steps.length
    p.innTales ??= [0, 0]
    p.innTales[index] = step + 1
    s.innChat = { id: clue.id, index, step }
    if (done) {
      p.bag.gold = (p.bag.gold || 0) + clue.story.gold
      g.note(p, clue.story.title + ' abgeschlossen · +' + clue.story.gold + ' Gold', 'gold')
    } else g.note(p, 'Neuer Hinweis · ' + clue.story.title + ' · J öffnet dein Auftragsbuch', 'gold')
    return
  }
  const target = list.find((o) => o.id === m.id)
  if (!target || !near(target)) return fail('Geh etwas näher heran.')
  if (target.type === 'patron') {
    s.innChat = { id: target.id }
    return s.send({ panel: 'venue', shop: target.id })
  }
  if (target.type !== 'stool') return
  if (s.innSeat === target.id) {
    standInInn(s)
    return g.note(p, 'Du stehst auf.')
  }
  for (const other of g.online.values()) {
    if (other !== s && other.p.room?.venue === venue.id && other.innSeat === target.id)
      return fail('Dieser Platz ist schon besetzt.')
  }
  Object.assign(p, { x: target.x, z: target.z, a: target.a })
  Object.assign(s, { innSeat: target.id, dx: 0, dz: 0, run: false, goal: null, work: null })
  s.send({ reset: true, log: target.place + ' · Zum Aufstehen einfach losgehen.' })
}
