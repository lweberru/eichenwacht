import { questReward } from './rewards.js'
import { lore } from './lore.js'
import { changeKarma } from './karma.js'
import { record } from './journeys.js'
import { randomUUID } from 'node:crypto'
import { patrons, supplies, describe, readyForReward } from '../client/quests.js'
import { dist, names, price } from '../client/world.js'

const byId = (id) => patrons.find((n) => n.id === id)

function contract(n, choices, suggestion, completed) {
  const ai = suggestion && choices.includes(suggestion.item)
  const item = ai ? suggestion.item : choices[completed % choices.length]
  const [count, , title] = supplies[item]
  const visit = ai ? suggestion.visit : completed % 2 === 1
  const reward = { gold: price[item] * count + 8 + (visit ? 12 : 0), [visit ? 'rune' : 'bandage']: 1 }
  return {
    id: randomUUID(),
    npc: n.id,
    item,
    count,
    visit,
    reward,
    done: 0,
    visited: false,
    ai: !!ai,
    title: ai ? suggestion.title : title,
    speech: ai
      ? suggestion.speech
      : 'Im Viertel wird es knapp. Bring mir bitte ' +
        names[item] +
        ' und ich teile meinen Vorrat mit dir.',
  }
}

export class Quests {
  constructor(game, generate) {
    this.game = game
    this.generate = generate
    this.cooldown = new WeakMap()
    this.people = patrons.map(({ id, name, x, z, color }) => ({
      id,
      name,
      x,
      z,
      color,
      type: 'npc',
      r: 0.25,
      a: 0,
      phase: 0,
    }))
  }
  tick(dt) {
    for (const n of this.people) {
      const guest = this.game.players.find((p) => dist(p, n) < 2.6)
      if (guest) {
        n.a = Math.atan2(guest.x - n.x, guest.z - n.z)
        continue
      }
      n.phase += dt * 0.48
      n.z = byId(n.id).z + Math.sin(n.phase) * 1.25
      n.a = Math.cos(n.phase) > 0 ? 0 : Math.PI
    }
  }
  offer(s, n) {
    const { p, send } = s
    const patron = byId(n.id)
    const existing = p.quests?.find((q) => q.npc === n.id) || s.offers?.get(n.id)
    if (existing) return send({ conversation: n.id, quest: existing })
    if (s.waiting) return this.game.note(p, 'Ein Gespräch läuft noch.')
    const last = p.lastOrder?.[n.id]
    const choices = patron.items.filter((k) => k !== last)
    const complete = p.ordersDone || 0
    const finish = (answer) => {
      s.waiting = false
      if (this.game.online.get(p.id) !== s) return
      const q = contract(patron, choices, answer, complete)
      s.offers ??= new Map()
      s.offers.set(n.id, q)
      send({ conversation: n.id, quest: q, update: true })
    }
    send({ conversation: n.id })
    if (!this.generate || this.cooldown.get(p) > this.game.now) return finish(null)
    this.cooldown.set(p, this.game.now + 20000)
    s.waiting = true
    this.generate(patron, choices, this.game.weather).then(finish, () => finish(null))
  }
  handle(s, m, pay) {
    const { p } = s
    const fail = (text) => this.game.note(p, text, 'bad')
    const n = this.people.find((n) => n.id === m.npc)
    if (!n) return
    const active = p.quests?.find((q) => q.id === m.id && q.npc === n.id)
    if (m.action === 'cancel' && active) {
      p.quests.splice(p.quests.indexOf(active), 1)
      this.game.note(p, 'Auftrag aufgegeben.')
      s.send({ conversation: n.id, finished: true })
      return
    }
    if (dist(p, n) > 2.6) return fail('Sprich vor Ort mit ' + n.name + '.')
    if (m.action === 'accept') {
      const q = s.offers?.get(n.id)
      if (!q || q.id !== m.id || p.quests?.some((a) => a.npc === n.id))
        return fail('Dieses Angebot gilt nicht mehr.')
      p.quests ??= []
      p.quests.push(q)
      s.offers.delete(n.id)
      this.game.note(p, 'Angenommen · ' + q.title + ' · Sieh im Auftragsbuch nach')
      return s.send({ conversation: n.id, accepted: true, update: true })
    } else if (m.action === 'turnIn' && active) {
      if (!readyForReward(active, p.bag) || !pay(p, { [active.item]: active.count }))
        return fail('Auftrag oder Lieferung noch unvollständig.')
      p.quests.splice(p.quests.indexOf(active), 1)
      p.ordersDone = (p.ordersDone || 0) + 1
      p.lastOrder ??= {}
      p.lastOrder[n.id] = active.item
      questReward(this.game, p, active.reward, 'order', 'Auftrag bei ' + n.name)
      changeKarma(this.game, p, 10, 'Auftrag erfüllt')
      record(this.game, p, 'order', n.id)
      this.game.event(p, 'craft')
      this.game.note(p, n.name + ' · ' + lore[n.id].thanks + ' · ' + describe(active.reward))
    } else return
    s.send({ conversation: n.id, finished: true, thanks: lore[n.id].thanks })
  }
  collect(p, item, count) {
    record(this.game, p, 'goods', item, count)
    for (const q of p.quests || []) {
      if (q.item !== item || q.done >= q.count) continue
      q.done = Math.min(q.count, q.done + count)
      this.game.note(p, byId(q.npc).name + ' · ' + names[item] + ' ' + q.done + '/' + q.count)
    }
  }
  explore(p) {
    for (const q of p.quests || []) {
      if (!q.visit || q.visited) continue
      const site = byId(q.npc).site
      if (dist(p, site) < 6) {
        q.visited = true
        this.game.note(p, site.title + ' erkundet · ' + q.title)
      }
    }
  }
}
