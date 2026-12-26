import { worn, activeMyth } from '../client/gear.js'
import { weapons } from '../client/progression.js'
import { forgePlan, smiths, runeItems } from '../client/runeLore.js'
import { byBase } from '../client/mythic.js'
import { socketPlan } from '../client/runeSockets.js'
import { combatTime } from '../client/survival.js'
import { dist } from '../client/world.js'
import { approach } from './navigation.js'

// Use the same quotations and command as players. Keep a repair/food reserve.
// Don't strip socketed gear, discard stones, spend marks or sell to fund an order.
export function runeOrder(p, shop) {
  const keys = Object.keys(p.bag)
    .filter((id) => runeItems[id] && p.bag[id] > 0 && !p.lockedRunes?.includes(id))
    .sort((a, b) => runeItems[b].tier - runeItems[a].tier)
  const places = [weapons[p.weapon]?.group, 'armor', 'bracers', 'boots', 'amulet']
  const enough = (plan) => plan?.affordable && p.bag.gold >= plan.gold + 50
  const quote = (plan, action, options) => ({
    op: 'forge',
    shop: shop.id,
    action,
    ...options,
    revision: p.forgeRevision || 0,
    confirmed: true,
    gold: plan.gold,
    dust: plan.dust,
  })
  for (const stone of keys) {
    const gem = runeItems[stone]
    const piece = worn(p, places[gem.slot])
    if (
      !piece ||
      p.enchants?.[piece.id] ||
      piece.stone ||
      gem.tier > shop.limit ||
      gem.tier > piece.tier + 1 ||
      (gem.slot === 0 && p.weapon !== piece.slot) ||
      (gem.boss && activeMyth(p))
    )
      continue
    const myth = byBase.get(stone)
    if (myth && piece.tier === 4 && !activeMyth(p)) {
      const plan = forgePlan(p, shop, 'ritual', [stone], myth.id)
      if (enough(plan) && p.bag.gold >= plan.gold + 1050 && p.runeDust >= plan.dust + 200)
        return quote(plan, 'ritual', { inputs: [stone], output: myth.id })
    }
    const plan = socketPlan(p, shop, 'insert', piece.id, stone)
    if (enough(plan)) return quote(plan, 'insert', { item: piece.id, stone })
  }
  for (const id of keys) {
    if (p.bag[id] < 3) continue
    const inputs = [id, id, id]
    const plan = forgePlan(p, shop, 'merge', inputs)
    if (enough(plan)) return quote(plan, 'merge', { inputs })
  }
}

export function visitSmith(g, r, unblocked) {
  const { s } = r,
    { p } = s,
    { now } = g
  if (
    !g.runecraft ||
    g.arena ||
    !p.automated ||
    p.runeTrial ||
    r.smithAt > now ||
    p.mount ||
    p.boat ||
    p.instance ||
    p.room ||
    p.jail ||
    p.trip ||
    p.death ||
    p.hp <= 0 ||
    p.team ||
    p.karma < 0 ||
    combatTime(p, now) ||
    g.trading.sessions.has(p.id)
  )
    return false
  r.smithAt = now + 20000
  const shop = smiths.find((o) => dist(o, p) <= 38 && unblocked(o))
  const order = shop && runeOrder(p, shop)
  if (!order || r.smithUntil <= now) {
    delete r.smithUntil
    return false
  }
  r.task = 'Runenwerkstatt · ' + shop.name
  r.smithUntil ??= now + 25000
  if (!approach(g, r, shop, 2.1) || s.next > now) {
    r.smithAt = now + 500
    return true
  }
  delete r.smithUntil
  g.handle(s, order)
  return true
}
