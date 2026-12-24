import { catalog } from '../client/martialEconomy.js'
import { gear } from '../client/gear.js'
import { trades } from '../client/provinces.js'

const SCARCE_POOL = ['rune', 'shard', 'lute', 'flute', 'wand', 'crossbow', 'ring', 'amulet']

function hashStr(s) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function itemSpec(kind, item) {
  // Core staples stay abundant at their specialist venues so a baker is never out of bread.
  if (kind === 'baker' && item === 'bread') return { max: 40, start: 40, step: 5, every: 45_000 }
  if (kind === 'fish' && item === 'fish') return { max: 35, start: 35, step: 4, every: 50_000 }
  if (item === 'arrow') return { max: 60, start: 50, step: 12, every: 45_000 }
  if (['leather', 'wood', 'ore', 'herb', 'resin', 'dew', 'bread', 'fish'].includes(item))
    return { max: 24, start: 18, step: 3, every: 60_000 }
  if (['potion', 'torch', 'lockpick', 'bandage'].includes(item) || catalog(true).recipes[item]?.martial)
    return { max: 16, start: 12, step: 2, every: 75_000 }
  if (item === 'shard') return { max: 10, start: 6, step: 1, every: 120_000 }
  if (item === 'rune') return { max: 2, start: 1, step: 1, every: 420_000 }
  if (item === 'parchment') return { max: 10, start: 6, step: 2, every: 90_000 }
  if (item === 'ruby') return { max: 2, start: 1, step: 1, every: 300_000 }
  if (gear[item]) return { max: 3, start: 2, step: 1, every: 210_000 }
  return { max: 6, start: 4, step: 1, every: 120_000 }
}

function catalogFor(kind, price) {
  if (kind && trades[kind]?.[2]) return trades[kind][2]
  return Object.keys(price).filter((k) => k !== 'ruby')
}

export class ShopInventory {
  constructor(martial = false) {
    this.price = catalog(martial).price
    this.ledgers = new Map()
  }

  ensure(shopId, kind, now) {
    let entry = this.ledgers.get(shopId)
    const items = catalogFor(kind, this.price)
    if (!entry) {
      entry = {
        kind: kind || 'market',
        stock: {},
        ticks: {},
        cycle: Math.floor(now / 720_000),
      }
      const seed = hashStr(shopId + ':' + entry.cycle)
      // At ordinary market stalls (not specialist bakers/fishers/forges), 2 scarce goods start out of stock
      // in this supply cycle so each town's market feels distinct and alive.
      const missing = new Set()
      if (!kind || kind === 'market') {
        missing.add(SCARCE_POOL[seed % SCARCE_POOL.length])
        missing.add(SCARCE_POOL[(seed + 4) % SCARCE_POOL.length])
      }
      for (const k of items) {
        if (!Object.hasOwn(this.price, k)) continue
        const spec = itemSpec(entry.kind, k)
        entry.stock[k] = missing.has(k) ? 0 : spec.start
        entry.ticks[k] = now
      }
      this.ledgers.set(shopId, entry)
      return entry
    }

    // Periodic restock per item, plus gentle rotation of scarce goods every 12 minutes.
    const nextCycle = Math.floor(now / 720_000)
    if (nextCycle !== entry.cycle && (!kind || kind === 'market')) {
      entry.cycle = nextCycle
      const seed = hashStr(shopId + ':' + entry.cycle)
      const scarceOut = SCARCE_POOL[seed % SCARCE_POOL.length]
      if (scarceOut in entry.stock) entry.stock[scarceOut] = Math.min(entry.stock[scarceOut], 0)
    }
    for (const k of items) {
      if (!Object.hasOwn(this.price, k)) continue
      const spec = itemSpec(entry.kind, k)
      if (!(k in entry.stock)) {
        entry.stock[k] = spec.start
        entry.ticks[k] = now
        continue
      }
      const elapsed = now - (entry.ticks[k] || now)
      if (elapsed >= spec.every) {
        const steps = Math.floor(elapsed / spec.every)
        if (entry.stock[k] < spec.max) {
          entry.stock[k] = Math.min(spec.max, entry.stock[k] + steps * spec.step)
        }
        entry.ticks[k] = (entry.ticks[k] || now) + steps * spec.every
      }
    }
    return entry
  }

  stockFor(shopId, kind, now) {
    return { ...this.ensure(shopId, kind, now).stock }
  }

  available(shopId, kind, item, now) {
    const entry = this.ensure(shopId, kind, now)
    return entry.stock[item] || 0
  }

  take(shopId, kind, item, qty, now) {
    const entry = this.ensure(shopId, kind, now)
    const have = entry.stock[item] || 0
    if (have <= 0) return { ok: false, have: 0 }
    if (have < qty) return { ok: false, have }
    entry.stock[item] = have - qty
    return { ok: true, left: entry.stock[item] }
  }

  put(shopId, kind, item, qty, now) {
    const entry = this.ensure(shopId, kind, now)
    if (!Object.hasOwn(this.price, item)) return
    const spec = itemSpec(entry.kind, item)
    entry.stock[item] = Math.min(spec.max + 12, (entry.stock[item] || 0) + qty)
  }
}
