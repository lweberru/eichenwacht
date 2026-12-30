import { inWeather } from './regionalWeather.js'
import { clearShot } from '../client/cover.js'
import { worn, activeMyth } from '../client/gear.js'
import { weapons } from '../client/progression.js'
import { runeWords } from '../client/runeWords.js'
import { forgePlan, smiths, runeItems, runeKinds, stoneId, favoredRunes } from '../client/runeLore.js'
import { byBase } from '../client/mythic.js'
import { socketPlan } from '../client/runeSockets.js'
import { combatTime } from '../client/survival.js'
import { dist } from '../client/world.js'
import { approach } from './navigation.js'

// Plan with real stones and empty sockets. A third matching stone can come
// from a regular three-for-one fusion. Don't sacrifice existing socketed gear.
function wordPlan(p, shop, keys, places, profile) {
  const { active, matches } = runeWords(p)
  if (active) {
    if (profile) {
      profile.lastWord = active.id
      delete profile.wordGoal
      delete profile.missingRune
    }
    return
  }
  let best
  for (const word of matches) {
    const orders = []
    let missing = 0, missingKind
    for (const kind of word.missing) {
      const slot = runeKinds[kind].slot
      const piece = worn(p, places[slot])
      if (!piece || piece.stone || p.enchants?.[piece.id] || piece.tier < 1 ||
          (!slot && piece.slot !== p.weapon)) {
        missing = 2
        break
      }
      const stone = keys.find(id => {
        const gem = runeItems[id]
        return gem.kind === kind && gem.tier >= 2 && gem.tier <= piece.tier + 1 &&
          gem.tier <= shop.limit && !gem.boss
      })
      const lesser = stoneId(kind, 1)
      if (stone) orders.push({ stone, item:piece.id })
      else if (keys.includes(lesser) && p.bag[lesser] >= 3 && !p.lockedRunes?.includes(stoneId(kind,2)))
        orders.push({ inputs:[lesser, lesser, lesser] })
      else {
        missing++
        missingKind = kind
      }
    }
    if (missing > 1) continue
    const score = 10 * missing + word.missing.length - (word.id === profile?.wordGoal ? 1 : 0)
    if (!best || score < best.score) best = { word, orders, score, missingKind }
  }
  if (profile) {
    if (best?.missingKind) profile.missingRune = best.missingKind
    else delete profile.missingRune
    if (best) profile.wordGoal = best.word.id
    else delete profile.wordGoal
  }
  return best
}

// Only adjust the order among already eligible, visible hunting targets.
export function runeQuarry(g, p, a, m) {
  return !!a.missingRune && !!favoredRunes[m.type]?.includes(a.missingRune) &&
    dist(p,m) <= g.viewRange(p) && inWeather(g,p,m) && clearShot(g, p,m)
}

// Use the same quotations and command as players. Keep a repair/food reserve.
// Don't strip socketed gear, discard stones, spend marks or sell to fund an order.
export function runeOrder(p, shop, profile) {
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
  const goal = wordPlan(p, shop, keys, places, profile)
  for (const options of goal?.orders || []) {
    const merging = !!options.inputs
    const plan = merging ? forgePlan(p, shop, 'merge', options.inputs) :
      socketPlan(p, shop, 'insert', options.item, options.stone)
    if (enough(plan)) return quote(plan, merging ? 'merge' : 'insert', options)
  }
  // Reserve the remaining sockets until the missing stone drops.
  const reserved = slot => goal?.word.kinds.some(k => runeKinds[k].slot === slot)
  for (const stone of keys) {
    const gem = runeItems[stone]
    const piece = worn(p, places[gem.slot])
    if (
      !piece || reserved(gem.slot) ||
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
    if (p.bag[id] < 3 || reserved(runeItems[id].slot)) continue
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
  const order = shop && runeOrder(p, shop, r.profile)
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
  if (r.profile?.wordGoal) {
    const active = runeWords(p).active
    if (active) {
      r.profile.lastWord = active.id
      delete r.profile.wordGoal
      r.task = 'Runenwort vollendet · ' + active.name
    } else r.smithAt = now + 1500
  }
  return true
}
