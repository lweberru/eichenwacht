import { activeMyth, gear, socketSlots, worn } from './gear.js'
import { runeItems, runeKinds, smiths } from './runeLore.js'
import { socketKey, socketPlan } from './runeSockets.js'
import { runeWords } from './runeWords.js'
import { weapons } from './skillCatalog.js'

// Index actual stacks once per book render. The slot on the drawn weapon
// counts, a rune on a spare weapon is a possible source, not a worn bonus.
export function wordStock(p) {
  const stock = new Map()
  for (const [id, count] of Object.entries(p.bag)) {
    if (!(count > 0)) continue
    const source = gear[id]
    const stone = runeItems[source?.stone || id]
    if (!(stone?.tier >= 2)) continue
    if (!stock.has(stone.kind)) stock.set(stone.kind, [])
    stock.get(stone.kind).push({ id, source, stone, locked: !!p.lockedRunes?.includes(stone.id) })
  }
  return stock
}

function part(p, kind, stock, choice, shop) {
  const { slot } = runeKinds[kind]
  const target = worn(p, slot ? socketSlots[slot] : weapons[p.weapon]?.group)
  const piece = slot || target?.slot === p.weapon ? target : undefined
  const base = piece?.plain || piece?.id
  const before = runeItems[runeWords(p).ids[slot]]
  if (before?.kind === kind && before.tier >= 2)
    return { kind, slot, before, piece, equipped: true, present: true, stone: before }
  const options = (stock.get(kind) || []).map((entry) => ({
    ...entry,
    fits: !!socketKey(base, entry.stone.id),
  }))
  const priority = (o) =>
    (o.locked ? 8 : 0) + (!o.fits ? 4 : 0) + (o.stone.tier > (shop?.limit ?? 5) ? 2 : 0) + Number(!!o.source)
  options.sort(
    (a, b) => priority(a) - priority(b) || a.stone.tier - b.stone.tier || a.id.localeCompare(b.id, 'en'),
  )
  const chosen = options.find((o) => o.id === choice) || options[0]
  const problem = !chosen
    ? 'missing'
    : chosen.locked
      ? 'locked'
      : !piece
        ? 'piece'
        : !chosen.fits
          ? 'grade'
          : null
  return {
    kind,
    slot,
    before,
    piece,
    base,
    options,
    chosen,
    stone: chosen?.stone,
    present: !!chosen,
    problem,
  }
}

// Compute the entire exchange without touching live state. Even a remote
// preview uses the normal socket fees, including individual discounts.
export function wordPlan(p, id, choices = {}, shop, stock = wordStock(p)) {
  const { matches, active, ids } = runeWords(p)
  const word = matches.find((w) => w.id === id)
  if (!word) return
  const parts = word.kinds.map((kind) => part(p, kind, stock, choices[kind], shop))
  const plan = { word, active, parts, steps: [], gold: 0, dust: 0, beforeMyth: activeMyth(p) }
  if (p.runeTrial || active === word || parts.some((q) => q.problem)) return plan
  const next = { ...p, equipment: { ...p.equipment }, preferredWord: id }
  let required = 0
  function step(q, action, base, stone, donor = false) {
    const s = socketPlan(next, smiths[0], action, base, stone.id)
    if (!s) return false
    required = Math.max(required, stone.tier)
    next.bag = s.bag
    if (s.free) next.runeGift = { ...p.runeGift, freeInsert: false }
    const place = gear[s.from].place
    if (next.equipment[place] === s.from) next.equipment[place] = s.to
    plan.gold += s.gold
    plan.dust += s.dust
    plan.steps.push({ ...s, action, slot: q.slot, stone, donor })
    return true
  }
  for (const q of parts) {
    if (q.equipped) continue
    const source = q.chosen.source
    if (source && !step(q, 'extract', source.plain, q.stone, true)) return plan
    if (q.before && !step(q, 'extract', q.base, q.before)) return plan
    if (!step(q, 'insert', q.base, q.stone)) return plan
  }
  const result = runeWords(next).active
  if (result?.id !== id) return plan
  plan.result = result
  plan.afterMyth = activeMyth(next)
  plan.needMaster = required > 2
  plan.affordable = (p.bag.gold || 0) >= plan.gold && (p.runeDust || 0) >= plan.dust
  plan.canApply = plan.affordable && (!plan.steps.length || shop?.limit >= required)
  const sources = Object.fromEntries(parts.filter((q) => q.chosen).map((q) => [q.kind, q.chosen.id]))
  // Bind confirmation to all changes, including same-price inventory swaps,
  // the outgoing word and equipment that is not itself being re-socketed.
  plan.order = {
    op: 'forge',
    action: 'applyWord',
    word: id,
    revision: p.forgeRevision || 0,
    shop: shop?.id,
    sources,
    gold: plan.gold,
    dust: plan.dust,
    quote: JSON.stringify([
      active?.id,
      ids,
      parts.map((q) => q.piece?.id),
      plan.steps.map((s) => [s.from, s.to, s.gold, s.dust]),
    ]),
  }
  return plan
}
