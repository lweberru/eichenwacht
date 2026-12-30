import { lightHeal } from './masteryEffects.js'
import { record as battleNote } from './battleNotes.js'
import { elixirs, master, spellLessons } from '../client/arcana.js'
import { spells, dist, names } from '../client/world.js'
import { maxima, rank, train } from '../client/progression.js'
import { potionPower, potionSeconds } from '../client/vitals.js'
import { remaining } from '../client/combat.js'
import { recharge } from './combat.js'

// Keep the one-second cadence independent of the frame rate. A delayed tick
// can settle several pulses, but never beyond the current deadline.
export function pulseLife(game, patient) {
  const flow = patient.lifeflow
  if (!flow || game.now < flow.next) return
  const count = 1 + Math.floor((Math.min(game.now, flow.until) - flow.next) / 1000)
  flow.next += count * 1000
  const first=game.healing(patient,flow.power)
  const amount = Math.min(maxima(patient).hp - patient.hp, game.healing(patient, count * flow.power)+
    (lightHeal(game,game.online.get(flow.caster)?.p, patient,first)-first))
  if (amount > 0) {
    const caster = game.online.get(flow.caster)
    if (caster && !caster.away && !caster.match && !caster.p.death && !caster.p.jail) {
      if (!flow.practiced) {
        train(caster.p, 'magic', 'heal')
        flow.practiced = true
      }
      game.support(caster.p, patient, amount, true)
    } else {
      battleNote(game,patient,'healed',amount)
      game.teams.contributions.heal(patient,null,amount)
    }
    patient.hp += amount
    game.event(patient, 'lifetick', patient, Math.ceil(amount))
  }
  if (flow.next > flow.until) delete patient.lifeflow
}

export function learn(game, s, id, pay) {
  const p = s.p
  const fail = (msg) => game.note(p, msg, 'bad')
  if (typeof id !== 'string' || !Object.hasOwn(spells, id)) return
  const spell = spells[id]
  if (
    dist(
      p,
      game.quests.people.find((n) => n.id === master),
    ) > 2.6
  )
    return fail('Besuche Alrik beim Brunnen in Lichtfurt.')
  if (p.book.includes(id)) return fail('Diesen Zauber kennst du schon.')
  if (rank(p, 'magic') < spell.level) return fail('Magie ' + spell.level + ' benötigt.')
  if (spell.scroll ? !pay(p, { [spell.scroll]: 1 }) : spell.fee !== 0 && (!spell.fee || !pay(p, { gold: spell.fee })))
    return fail('Schriftrolle oder Unterrichtsgeld fehlt.')
  p.book.push(id)
  game.note(p, 'Alrik lehrt dich ' + spell.name + '.')
  game.event(p, 'learn', p)
}
import { paySupplies } from './academy.js'
export function drink(game, s, id, pay) {
  if (typeof id !== 'string' || !Object.hasOwn(elixirs, id)) return
  const p = s.p,
    limit = maxima(p),
    now = game.now
  const stat = id === 'mana' ? 'mp' : id === 'energy' ? 'sp' : null
  if (stat) {
    const left = remaining(p, 'drink:' + id, now)
    if (left > 0) return game.note(p, names[id] + ' erst wieder in ' + Math.ceil(left) + ' s bereit.', 'bad')
  }
  if (stat ? p[stat] >= limit[stat] : p[id] > now)
    return game.note(p, 'Bereits voll oder Wirkung noch aktiv.', 'bad')
  const record=s.demonstrate?.(s,id)
  if (!paySupplies(p, { [id]: 1 }, pay, now)) return game.note(p, 'Trank fehlt.', 'bad')
  record?.()
  if (stat) {
    p[stat] = Math.min(limit[stat], p[stat] + potionPower(p, id, limit))
    recharge(p, 'drink:' + id, now, 12)
  } else p[id] = now + Math.round(potionSeconds(p) * 1000)
  s.next = now + 1200
  game.note(p, names[id] + ' getrunken.')
  game.event(p, 'elixir')
}
export function rollScroll(bag, source, random = Math.random) {
  const odds = { chest: 0.42, elite: 0.35, depth: 0.7, crown: 1 }[source]
  if (!odds || random() >= odds) return
  const pool = Object.entries(spellLessons).filter(
    ([, v]) =>
      typeof v[1] === 'string' &&
      (v[1] === 'chest' ||
        (v[1] === 'depth' && ['depth', 'crown'].includes(source)) ||
        (v[1] === 'crown' && source === 'crown')),
  )
  const id = spells[pool[Math.floor(random() * pool.length)][0]].scroll
  bag[id] = (bag[id] || 0) + 1
  return id
}
