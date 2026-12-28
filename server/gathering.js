import { rememberHerb } from './herbSearch.js'
import { found } from './deeds.js'
import { earned } from './practice.js'
import { dist, names } from '../client/world.js'
import { faceWater, fishing } from '../client/land.js'
import { combatTime, recovery } from '../client/survival.js'
import { decimal, skillValue, harvestBonus, herbChance, rank, train } from '../client/progression.js'

// A patch is shared. Only the player who finishes it can earn practice or supplies.
export function consumeNode(game, node) {
  game.spent[node.id] = game.now + recovery[node.type]
  for (const other of game.online.values()) if (other.work?.id === node.id) delete other.work
}

export function gatherHerb(game, s, node) {
  const { p, work } = s,
    now = game.now
  if (p.sp < 1) return game.note(p, 'Zum Sammeln brauchst du eine Einheit Ausdauer.', 'bad')
  const level = rank(p, 'herb'),
    chance = herbChance(level)
  const picking = work?.id === node.id && work.until > now
  p.sp--
  s.next = now + 800
  game.event(p, 'gather', node, undefined, {
    work: true,
    weapon: 'gather',
    slot: picking ? 1 : 0,
    ms: 770,
  })
  if (!picking) {
    s.work = { id: node.id, kind: 'herb', done: 1, required: 2, until: now + 20000 }
    return game.note(p, names[node.plant] + ' · ' + chance + ' % Erfolg · Jetzt pflücken')
  }
  consumeNode(game, node)
  train(p, 'herb')
  if (game.gatherRoll() * 100 >= chance)
    return game.note(p, 'Verwechselt! Nur unbrauchbares Kraut. Kräuterkunde geübt.', 'bad')
  const qty = 7 + Math.floor(level / 40) + (harvestBonus(level, game.gatherRoll()) ? 2 : 0)
  found(game,p,'plants',node.plant)
  rememberHerb(game,p,node)
  p.bag[node.plant] = (p.bag[node.plant] || 0) + qty
  earned(p,node.plant,qty)
  game.completeOnboarding(p, 'gather')
  game.quests.collect(p, node.plant, qty)
  game.note(p, '+' + qty + ' ' + names[node.plant] + ' · Kräuterkunde ' + decimal(skillValue(p, 'herb')))
}

function interruption(game, s) {
  const { p, work } = s
  if (p.room || !fishing(p) || dist(p, work) > 1.5) return 'Angelplatz verlassen.'
  if (combatTime(p, game.now)) return 'Angeln durch Kampf unterbrochen.'
  if (game.now >= work.until) return 'Der Fisch ist entwischt. Wirf erneut aus.'
}

// Check even when no further input arrives. A line belongs to one session and one shore.
export function tendLine(game, s) {
  const w = s.work
  if (w?.kind !== 'fish') return
  const reason = interruption(game, s)
  if (reason) {
    delete s.work
    game.note(s.p, reason, 'bad')
    return
  }
  if (game.now >= w.biteAt && !w.signaled) {
    w.signaled = true
    s.send({ bite: true, log: 'Ein Biss! Jetzt einholen!', tone: 'gold' })
  }
}

// Only a confirmed reel-in proceeds to the normal fish, dew and quest rewards.
export function fish(game, s) {
  const { p, work } = s,
    now = game.now
  if (work?.kind === 'fish') {
    const reason = interruption(game, s)
    if (reason) {
      delete s.work
      return game.note(p, reason, 'bad')
    }
    if (now < work.biteAt) return
    delete s.work
    p.a = faceWater(p)
    game.event(p, 'fish', p, undefined, { work: true, weapon: 'rod', slot: 1, ms: 820 })
    return true
  }
  if (p.room || !fishing(p))
    return game.note(p, 'Geh zum Ufer eines Sees, des Flusses oder ans Meer.', 'bad')
  if (combatTime(p, now)) return game.note(p, 'Im Kampf kannst du nicht angeln.', 'bad')
  if (p.sp < 5) return game.note(p, 'Zum Auswerfen brauchst du 5 Ausdauer.', 'bad')
  const level = rank(p, 'fish')
  const biteAt = now + 3500 - 20 * level + Math.floor(game.gatherRoll() * 1500)
  p.sp -= 5
  p.a = faceWater(p)
  s.next = now + 800
  s.work = {
    kind: 'fish',
    id: 'fish',
    x: p.x,
    z: p.z,
    a: p.a,
    castAt: now,
    biteAt,
    until: biteAt + 5000 + 30 * level,
  }
  game.event(p, 'fish', p, undefined, { work: true, weapon: 'rod', slot: 0, ms: 800 })
}
