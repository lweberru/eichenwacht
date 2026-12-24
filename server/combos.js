import { arts } from '../client/martial.js'
import { weaponKey } from '../client/combat.js'
import { samePlane } from './instances.js'
import { concealed, detects } from './karma.js'

// Follow-up, duration in ms. F19 uses the actual cloak deadline.
export const follow = {
  N03: [['N10', 3000]], N01: [['N20', 6000], ['N23', 6000]], N05: [['N12', 5000]],
  N07: [['N03', 3000]], N02: [['N08', 5000]], F05: [['F12', 8000]],
  F08: [['F03', 3000]], F07: [['F10', 6000]], F19: [['F12']],
  F04: [['F16', 4000]], F17: [['F02', 5000]],
}

// Use the very same values for prediction, admission and payment. Never
// change the global catalog or accept timing or cost from a client.
function adjustment({ source, target, moved }) {
  if (source === 'N07') return { min: moved >= 1 ? 2 : arts.N03.min, sp: arts.N03.sp - 5 }
  if (source === 'F05') return { windup: arts.F12.windup - (target.name ? 300 : 500) }
}

// Keep opportunities off character saves. The book identity also disarms
// old projectiles and traps after a weapon change, even after switching back.
export class ArtCombos {
  books = new WeakMap()

  constructor(game) {
    this.g = game
  }
  clear(p) {
    this.books.delete(p)
    for (const { p: owner } of this.g.online.values()) {
      const book = this.books.get(owner)
      if (book?.list.length) book.list = book.list.filter(c => c.target !== p)
    }
  }
  current(p, create = false) {
    let book = this.books.get(p)
    if (book && (book.instance !== p.instance || book.mode !== p.weapon || book.key !== weaponKey(p) ||
        this.g.online.get(p.id)?.match || p.death || p.hp <= 0)) {
      this.books.delete(p)
      book = undefined
    }
    if (!book && create) {
      book = { instance: p.instance, mode: p.weapon, key: weaponKey(p), list: [] }
      this.books.set(p, book)
    }
    return book
  }
  open(p, source, target, book = this.current(p, true), moved) {
    if (book !== this.current(p) || p.hp <= 0 || target?.hp <= 0) return
    for (const [id, ms] of follow[source]) {
      const until = ms ? this.g.now + ms : p.cloakUntil
      book.list = book.list.filter(c => c.until > this.g.now && !(c.source === source && c.id === id && c.target === target))
      book.list.push({ source, target, id, until, moved })
    }
  }
  available(p) {
    const book = this.current(p)
    if (!book?.list.length) return []
    const g = this.g
    book.list = book.list.filter(({ target, until, source }) => until > g.now &&
      (source !== 'F19' || p.cloakUntil === until) &&
      (!target || (target.hp > 0 && !target.death && samePlane(p, target) &&
        (!concealed(g, target) || detects(g, p, target)) &&
        (source !== 'F05' || g.war.marked(p, target)))))
    return book.list
  }
  view(p) {
    return this.available(p).map(c => ({
      id: c.id, ...(c.target && { to: c.target.id }), until: c.until, ...adjustment(c),
    }))
  }
  // Selection is read-only while buffered or invalid. Commit once when the
  // server actually starts the follow-up, before reveal or any hit roll.
  select(p, id, target) {
    return this.available(p).filter(c => c.id === id && (!c.target || c.target === target))
  }
  adjusted(art, selected) {
    for (const c of selected) {
      const changes = adjustment(c)
      if (changes) return { ...art, ...changes }
    }
    return art
  }
  consume(book, selected) {
    const combo = {}
    for (const c of selected) {
      book.list.splice(book.list.indexOf(c), 1)
      combo[c.source] = true
    }
    return combo
  }
}
