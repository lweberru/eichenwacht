import { questReward } from './rewards.js'
import { randomUUID } from 'node:crypto'
import { guildLevel, guildPurse, orderById } from '../client/guildOrders.js'
import { depthAt } from '../client/depths.js'

// Integer weights make six batches of two torches equal one batch of twelve.
const unitsPerGoal = (job) => Object.values(job.goals).reduce((a, b) => a * b, 1)

export function orderView(group, p) {
  const current = group.order
  return {
    renown: group.renown || 0,
    order: current && {
      id: current.id,
      token: current.token,
      done: current.done,
      contributors: Object.keys(current.shares).length,
      own: (current.shares[p.id] || 0) / unitsPerGoal(orderById(current.id)),
    },
    history: (group.history || []).map(({ payout, ...entry }) => ({ ...entry, own: payout[p.id] || 0 })),
  }
}

export function manageOrder(guilds, group, p, message) {
  const fail = (text) => guilds.game.note(p, text, 'bad')
  if (p.guildRank < 3) return fail('Nur Vogt und Gildenmeister können Gildenaufträge starten.')
  if (message.action === 'stopOrder') {
    if (p.guildRank !== 4) return fail('Nur der Gildenmeister kann einen Auftrag abbrechen.')
    if (!group.order || group.order.token !== message.id)
      return fail('Dieser Auftrag ist nicht mehr aktiv.')
    delete group.order
    announce(guilds, group, 'Der Gildenauftrag wurde abgebrochen.')
  } else {
    const job = orderById(message.id)
    if (!job || job.level > guildLevel(group.renown))
      return fail('Dieser Auftrag ist noch nicht verfügbar.')
    if (group.order) return fail('Ihr habt bereits einen gemeinsamen Auftrag.')
    if (group.history?.[0]?.id === job.id) return fail('Schließt zuerst einen anderen Auftrag ab.')
    group.order = { id: job.id, token: randomUUID(), done: {}, shares: {} }
    announce(guilds, group, 'Neuer Gildenauftrag · ' + job.title + ' · F3 → Aufträge')
  }
  guilds.refresh(group)
}

function announce(guilds, group, text) {
  for (const q of guilds.members(group)) guilds.game.note(q, text)
}

// Each objective is worth the same fraction of the purse, even when e.g.
// arrows come in batches of ten. Round only once, using largest remainders.
function split(shares, gold) {
  const total = Object.values(shares).reduce((a, b) => a + b, 0)
  const rows = Object.entries(shares)
    .map(([id, points]) => {
      const exact = (gold * points) / total
      return { id, value: Math.floor(exact), rest: exact % 1 }
    })
    .sort((a, b) => b.rest - a.rest)
  const remaining = gold - rows.reduce((n, r) => n + r.value, 0)
  return Object.fromEntries(rows.map((r, i) => [r.id, r.value + (i < remaining ? 1 : 0)]))
}

function complete(guilds, group, job) {
  const { game, characters } = guilds
  const level = guildLevel(group.renown)
  const { shares } = group.order
  const contributors = Object.keys(shares).length
  const renown = job.renown * (contributors > 1 ? 1.25 : 1)
  const gold = guildPurse(job, level),
    payout = split(shares, gold)
  delete group.order
  group.renown = (group.renown || 0) + renown
  group.history = [
    { id: job.id, at: game.now, gold, renown, contributors, payout },
    ...(group.history || []),
  ].slice(0, 8)
  const next = guildLevel(group.renown)
  // Settled by the server, including offline contributors. A change of guild
  // cannot redirect another player's earned share to the remaining members.
  for (const [id, n] of Object.entries(payout)) {
    const q = characters.get(id)
    if (q && n) questReward(game, q, { gold: n }, 'order', job.title)
  }
  for (const member of guilds.members(group)) {
    const paid = payout[member.id]
    game.note(
      member,
      job.title +
        ' erfüllt · +' +
        renown +
        ' Gildenruhm' +
        (paid ? ' · +' + paid + ' Gold' : '') +
        (next > level ? ' · Gildenstufe ' + next + ' erreicht!' : ''),
    )
  }
}

// Only server-confirmed actions from the existing quest and combat code count.
export function contribute(guilds, p, event, value, amount) {
  if (!['goods', 'victory', 'order'].includes(event)) return
  const group = guilds.find(p.guild)
  if (!group?.order) return
  const { id, done, shares } = group.order,
    job = orderById(id)
  if (!job) return
  let key = value
  if (event === 'order') key = 'errands'
  if (event === 'victory') {
    if (value.pet || value.name || value.type === 'guard') return
    if (job.goals.orcs && (value.type === 'orc' || value.type === 'orcChief')) key = 'orcs'
    else if (depthAt(value)) key = 'underground'
    else return
  }
  if (!Object.hasOwn(job.goals, key)) return
  const limit = job.goals[key],
    previous = done[key] || 0
  const effort = Math.min(amount, limit - previous)
  if (effort <= 0) return
  done[key] = previous + effort
  shares[p.id] = (shares[p.id] || 0) + effort * (unitsPerGoal(job) / limit)
  if (Object.entries(job.goals).every(([goal, needed]) => done[goal] === needed)) {
    complete(guilds, group, job)
    return guilds.refresh(group)
  }
  if (done[key] === limit) announce(guilds, group, job.title + ' · Teilziel erreicht · F3 → Aufträge')
  // Only open mission boards need fresh counts. Keep drafts in the other tabs intact.
  for (const s of guilds.game.online.values())
    if (s.p.guild === group.id && !s.away) s.send({ guildChanged: 'orders' })
}
