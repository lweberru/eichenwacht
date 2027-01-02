import { forgetDrop } from './newLoot.js'
import { finishPractice, practicePoints, train } from '../client/progression.js'

// One-off bonuses are shared by all sessions of the character. Only the
// short-lived per-hit and ledge checks need a server-local cache.
const transient = new WeakMap()
export function available(p, name, now, delay, token) {
  let records = p.practiceTimers ??= {}
  if (name === 'resist' || name === 'climb') {
    if (!transient.has(p)) transient.set(p, {})
    records = transient.get(p)
  }
  if (token == null) {
    if (records[name] > now) return false
    records[name] = now + delay
  } else {
    const times = records[name] ??= {}
    const key = ':' + token
    if (times[key] > now) return false
    for (const id in times) if (times[id] <= now) delete times[id]
    times[key] = now + delay
  }
  return true
}

export function climbPractice(p, height, now) {
  const section = [Math.floor(p.x / 10),Math.floor(p.z / 10),Math.floor(height / 3)].join('/')
  train(p, available(p,'climb',now,60000,section) ? 'climb' : { key:'climb', points:1 })
}

export function checkHiding(p, now) {
  const pending = p.hidePractice
  if (!pending) return
  const valid = p.hidden === pending.until && !p.death
  if (valid && now < pending.at && p.sneak < 4) return
  delete p.hidePractice
  if (valid) finishPractice(p, 'hide', (practicePoints.hide - 1) * pending.factor)
}

// Credit a single spell once, including group spells. Healing a full bar
// does not count. Spring may still restore stamina without healing HP.
export function groupPractice(p, healed, helped, refreshed) {
  const magic = helped ? { key:'magic', points:2 } : 'magic'
  if (healed) train(p, magic, 'spirit', 'heal')
  else if (refreshed) train(p, magic, 'spirit')
}

// A sale can only consume credits that were actually earned by this
// character. Bought goods, transfers and old stacks create none.
export function earned(p, key, amount) {
  if (key === 'gold' || !(amount > 0)) return
  const stock = p.earnedStock ??= {}
  stock[key] = Math.min(p.bag[key] || 0, (stock[key] || 0) + amount)
}
export function spentStock(p, key, amount) {
  if (amount > 0) forgetDrop(p,key)
  const stock = p.earnedStock
  if (!stock?.[key]) return
  const left = Math.min(p.bag[key] || 0, stock[key] - amount)
  if (left > 0) stock[key] = left
  else delete stock[key]
}
export function salePractice(p, qty, own) {
  for (let i = 0; i < Math.min(qty,5); i++)
    train(p, i < own ? 'trade' : { key:'trade', points:1 })
}
