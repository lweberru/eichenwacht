import { localPrice } from './impacts.js'
import { localStories } from './localStories.js'
import { settlements, ports, sights, signs } from './provinces.js'
import { town, recipes, price, dist, landmarks } from './world.js'
import { patrons, supplies } from './quests.js'
import { weapons } from './skillCatalog.js'
import { depthAt } from './depths.js'

export const regions = [...settlements, ...ports.slice(1)]
export const standing = [0, 100, 300, 750, 1500]
export const thresholds = [0, 25, 50, 75, 90]
export const reputation = (p, city) => p.localFame?.[city] || 0
export const homeRegion = (p) => (!p.room && !p.trip && !p.boat && !depthAt(p) ? town(p)?.name : undefined)
export const discount = (p, city) => (reputation(p, city) >= 300 ? 5 : 0)
export function shopPrice(p, shop, price, item, impacts, stock) {
  // A nearly bare shelf costs up to 5% more. A full delivery discounts by
  // the same amount. Recovery and the local reputation discount still apply.
  if(shop?.type==='stall' && ['wood','ore','herb','fish','resin','dew'].includes(item))
    price+=Math.floor(price/20)*(stock<=5?1:stock>=24?-1:0)
  if ((!p.localFame && !impacts?.length) || !shop) return price
  const city =
    shop.type === 'stall'
      ? town(shop)?.name
      : (shop.harbor !== undefined || shop.kind === 'port' ? ports : settlements)[shop.station]?.name
  return localPrice(item, city, impacts, price - Math.floor((price * discount(p, city)) / 100))
}
// Keep the regional slot separate from each resident's personal order.
// Persist the giver on new jobs. Older saves resolve by city and role.
const assignments = {
  Lichtfurt: { hunt: 'alrik', scout: 'tilda' },
  Frostwacht: { craft: 'arvo', peace: 'arvo', patrol: 'arvo' },
  Dornhafen: { gather: 'senn', scout: 'senn' },
  Goldhain: { gather: 'lene', scout: 'lene', peace: 'lene', patrol: 'lene' },
  Falkenfels: { hunt: 'kuno', scout: 'kuno' },
}
export const contactRange = 2.6
export function contact(q, people) {
  if (!q?.region) return
  const id = q.giver || assignments[q.region]?.[q.role]
  const person = patrons.find((n) => n.city === q.region && (!id || id === n.id))
  return people?.find((n) => n.id === person?.id) || person
}
export const activeLimit = 5
export const day = (now) => Math.floor(now / 86400000)
export const heroCount = (p, now) => (p.heroDay === day(now) ? p.heroCount || 0 : 0)
export const payouts = [
  // fee, maximum, karma, fame, min/max dust, counts by exclusive rarity (1/10000)
  [25, 70, 2, 20, 0, 0, [430, 68, 2, 0, 0]],
  [80, 180, 4, 35, 2, 5, [600, 180, 20, 0, 0]],
  [200, 450, 6, 55, 5, 15, [900, 520, 80, 0, 0]],
  [500, 1000, 10, 80, 15, 35, [1000, 1200, 290, 10, 0]],
  [1200, 2500, 15, 110, 35, 75, [1000, 2200, 750, 50, 0]],
]
const trades = [
  ['wood', 'bread'],
  ['ore', 'lockpick'],
  ['fish', 'potion'],
  ['herb', 'potion'],
  ['ore', 'lockpick'],
  ['wood', 'bread'],
  ['herb', 'potion'],
  ['fish', 'lockpick'],
  ['fish', 'bread'],
  ['wood', 'potion'],
]
export function workSkill(item) {
  return recipes[item]?.skill || item
}
export function localChoices(p, city) {
  const index = regions.findIndex((o) => o.name === city)
  if (index < 0) return []
  const [local, craft] = trades[index]
  const points = reputation(p, city)
  const skills = p.skills || {}
  const fight = Math.max(...Object.keys(weapons).map((k) => skills[k] || 0))
  const result = []
  for (const [role, item] of [
    ['gather', local],
    ['craft', craft],
    ['hunt', local],
    ['scout', craft],
  ]) {
    if (role === 'scout' && points < 100) continue
    const skill = role === 'hunt' ? fight : skills[workSkill(item)] || 0
    for (const [tier, required] of thresholds.entries()) {
      const key = [index, role, tier].join('/')
      const need = tier >= 3 ? standing[tier] : role === 'scout' ? 100 : 0
      const count = supplies[item][0] * [1, 2, 3, 4, 5][tier]
      result.push({
        key,
        role,
        tier,
        item,
        skill,
        required,
        need,
        count,
        eligible: points >= need && skill >= required,
        until: p.orderWait?.[key] || 0,
      })
    }
  }
  const story = localStories[city]
  if (
    story &&
    points >= 750 &&
    !p.townStories?.[city] &&
    story.sites.every((name) => landmarks.some((o) => o.title === name && !depthAt(o)))
  ) {
    for (const role of ['peace', 'patrol']) {
      const key = [index, role, 2].join('/')
      const item = story.item
      result.push({
        key,
        story: true,
        role,
        tier: 2,
        item,
        count: supplies[item][0] * (role === 'peace' ? 4 : 2),
        eligible: true,
        until: 0,
      })
    }
  }
  return result
}
export function storyRoute(city) {
  return localStories[city].sites.map((name) => {
    const { x, z, title } = landmarks.find((o) => o.title === name)
    return { x, z, title }
  })
}

// Find a new leg only on acceptance or after reaching the previous stop.
// Only fixed, outdoor locations can be assigned.
export function itinerary(city, steps, seed, tier, recent = []) {
  if (!steps) return []
  const origin = regions.find((o) => o.name === city)
  // Short contracts use real local sights and junctions too. Choose nearby
  // stops before varying a route, especially in the outlying ports.
  const short = tier <= 1
  const candidates = (short ? [...landmarks, ...sights, ...signs] : landmarks)
    .filter((o) => !depthAt(o) && dist(origin, o) > 12)
    .sort((a, b) => dist(origin, a) - dist(origin, b))
  const radius = short
    ? Math.max(95, candidates[steps - 1] ? dist(origin, candidates[steps - 1]) + 5 : 0)
    : Infinity
  const near = candidates.filter((o) => dist(o, origin) <= radius)
  const fresh = near.filter((o) => !recent.includes(o.title))
  const pool = (fresh.length >= steps ? fresh : near).slice(0, Math.max(6, steps + 2))
  const route = []
  for (let i = 0; i < steps && pool.length; i++) {
    const { title, x, z } = pool.splice((seed + i) % pool.length, 1)[0]
    route.push({ title, x, z })
  }
  return route
}
// Both challenges are optional. A missed condition never voids a delivery.
export function extraGold(q, tier, now) {
  if (!(q.expressUntil > now || (q.unseen && q.visited))) return 0
  return Math.round(payouts[tier][0] * 0.1)
}
export function commissionValue(q, tier = q.tier, now) {
  const [min, max] = payouts[tier]
  const miles = q.metres || 0
  const risk = q.hunt ? 0.32 + 0.055 * (q.danger || 1) : 0
  const share = Math.min(1, risk + miles / (350 + tier * 340))
  return (
    (q.count ? q.count * price[q.item] : 0) +
    Math.min(max, Math.round(min + (max - min) * share) + extraGold(q, tier, now))
  )
}
