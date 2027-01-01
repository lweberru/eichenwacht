import { formats } from '../client/arenaRooms.js'
import { individual } from './leagueRatings.js'
import { ranking } from './survival.js'
import { rankRoles } from './rankRoles.js'
import { recallFlight } from './flight.js'

const berlin = new Intl.DateTimeFormat('sv-SE', { timeZone:'Europe/Berlin' })

// Only the loan changes. Never insert or remove a permanent reward in steeds.
function setLoan(g, p, award) {
  if (p.dragonLoan === award) return
  const s = g.online.get(p.id)
  if (award) p.dragonLoan = award
  else {
    delete p.dragonLoan
    if (!p.steeds.includes('skywing')) {
      if (s?.saddle?.type === 'skywing') delete s.saddle
      if (p.favorite === 'skywing') delete p.favorite
      if (p.mount === 'skywing') {
        recallFlight(p)
        p.mount = null
        if (s) {
          s.dx = s.dz = s.lift = s.tapLift = 0
          s.goal = null
        }
      }
    }
  }
  if (s && !s.away) g.note(p, award ? 'Himmelsdrache · Leihgabe im Stall' : 'Himmelsdrache · Leihgabe beendet', 'gold')
}

export function updateEligibility(g, account) {
  g.rankedAt = 0
  if (account.admin || account.blocked)
    for (const key of account.chars) {
      const p = g.db.players[key]
      if (p?.dragonLoan) setLoan(g, p)
    }
}

// Also runs on first startup and catches up after downtime. Only the main
// world calls this, never an arena copy or an offline combat simulation.
export function awardDragons(g) {
  const date = berlin.format(g.now)
  if (g.db.dragonDay >= date) return false
  const roles = rankRoles(g.db)
  const world = ranking(g, true, roles).find(row => roles.get(row.id) === 'player')?.id
  // Compare unrounded personal ratings, never a fixed lineup's score.
  let best
  const ratings = g.db.league?.ratings || {}
  for (const [id, role] of roles) {
    if (role !== 'player') continue
    for (const n of formats) {
      const row = ratings[individual(n, id)]
      if (!row?.games || !Number.isFinite(row.r)) continue
      if (!best || row.r > best.r || (row.r === best.r && row.wins > best.wins))
        best = { id, r:row.r, wins:row.wins }
    }
  }
  for (const p of Object.values(g.db.players)) {
    const arena = p.id === best?.id
    const award = p.id === world ? (arena ? 'both' : 'world') : arena ? 'arena' : undefined
    setLoan(g, p, award)
  }
  g.db.dragonDay = date
  g.rankedAt = 0
  return true
}
