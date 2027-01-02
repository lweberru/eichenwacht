import { battleAtDeath, battleReturn } from './battleReturn.js'
import { recoveryOffer } from '../client/recovery.js'
import { recordAdventure } from './agentChronicle.js'
import { lostHunt } from './agentHunts.js'
import { clearMyth } from './mythicCombat.js'
import { clearWord } from './runeWords.js'
import { transferDetails } from './gearTransfer.js'
import { endTest } from './testProfile.js'
import { changeKarma } from './karma.js'
import { randomUUID } from 'node:crypto'
import { maxima } from '../client/progression.js'
import { reconcile } from '../client/equipment.js'
import { label, revivalPoint, zone } from '../client/world.js'
import { depthAt } from '../client/depths.js'
import { elixirs } from '../client/arcana.js'

function killerLabel(killer) {
  if (!killer) return 'die Wildnis'
  if (killer.name) return killer.name
  const base = label[killer.type] || killer.title || 'die Wildnis'
  if (killer.elite === 'boss')
    return killer.title && killer.title !== base
      ? 'Weltboss ' + killer.title + ' (' + base + ')'
      : 'Weltboss ' + base
  if (killer.elite === 'champion') return 'Champion ' + base
  return killer.title || base
}

export function fall(game, p, killer) {
  if (p.death) return
  if (p.boat) game.boats.leave(p, true, null)
  endTest(game, p)
  delete p.exposed
  delete p.fire
  delete p.lifeflow
  clearWord(p)
  clearMyth(p)
  delete p.hopeHP
  delete p.hopeUntil
  delete p.guardianHP
  delete p.guardianUntil
  delete p.duelUntil
  recordAdventure(game,p,killer?.elite === 'boss' ? 'bossLoss' : 'loss',killer?.name ? undefined : killer?.type)
  game.combatStats.casualty(killer,p)
  lostHunt(game, p, killer)
  const by = killerLabel(killer)
  if (killer?.name) {
    if (killer !== p && p.karma > 0)
      changeKarma(game, killer, -100, 'Spieler mit positivem Karma getötet')
    if (p.bounty) {
      killer.bag.gold = (killer.bag.gold || 0) + p.bounty
      game.note(killer, 'Kopfgeld erhalten · ' + p.bounty + ' Gold')
      p.bounty = 0
    } else killer.bounty += 30
  }
  // Hold the original inventory in escrow while the player decides. Income from
  // sales and later event rewards must not become part of a previous death.
  p.death = {
    id: randomUUID(),
    x: p.x,
    z: p.z,
    place: zone(p),
    battle: battleAtDeath(game,p,killer),
    by,
    bag: p.bag,
    newLoot: p.newLoot,
    instance: p.instance || null,
  }
  for (const [id,n] of Object.entries(p.bag)) transferDetails(p, p.death, id, n)
  delete p.newLoot
  // Only AI needs the category for future decisions, never a player's identity.
  if (p.automated)
    p.death.cause = {
      type: killer?.name ? 'pvp' : killer?.type,
      elite: killer?.elite,
      bossId: killer?.elite === 'boss' ? killer.id : undefined,
      eventId: killer?.eventId,
    }
  for (const id of Object.keys(elixirs)) delete p[id]
  Object.assign(p, {
    hp: 0,
    bag: {},
    hidden: 0,
    invisibleUntil: 0,
    disguiseUntil: 0,
    watchUntil: 0,
    mount: null,
    litUntil: 0,
    torchLeft: 0,
    lastHit: 0,
    lastAttack: 0,
    engagedUntil: 0,
    ward: 0,
    brace: 0,
    aegis: 0,
    slow: 0,
    aimUntil: 0,
  })
  const s = game.online.get(p.id)
  if (s?.away) game.online.delete(p.id)
  if (s)
    Object.assign(s, {
      saddle: null,
      work: null,
      dx: 0,
      dz: 0,
      run: false,
      goal: null,
      pet: null,
      pendingTalk: null,
    })
  game.broadcast({ log: p.name + ' fiel im Kampf gegen ' + by + '.', tone: 'bad' })
}

export function revive(game, s, { id, choice, near }) {
  const { p } = s,
    d = p.death
  if (!d || d.id !== id || !['drop', 'keep'].includes(choice)) return
  const point = near === true ? battleReturn(game,d) : revivalPoint(d)
  if (!point) return
  let dropId
  if (choice === 'drop') {
    if (!p.automated || Object.values(d.bag).some((n) => n > 0)) {
      dropId = randomUUID()
      game.db.loot.push({
        x: d.x,
        z: d.z,
        id: dropId,
        type: 'loot',
        bag: d.bag,
        wear: d.wear, makers: d.makers, runeMakers: d.runeMakers, gearCopies: d.gearCopies,
        until: game.now + 600000,
        name: p.name,
        ownerId: p.id,
        instance: d.instance || undefined,
      })
    }
    delete p.earnedStock
    Object.assign(p, { weapon: 'blade', equipment: {} })
  } else {
    const { fee, duration } = recoveryOffer(p)
    if (fee) d.bag.gold -= fee
    if (duration) p.recoveryEnd = p.activeMs + duration
    for (const [k, n] of Object.entries(d.bag)) p.bag[k] = (p.bag[k] || 0) + n
    for (const [key,n] of Object.entries(d.bag)) transferDetails(d,p,key,n)
    // Rewards may have arrived after death. Keep their newer revision.
    if (d.newLoot || p.newLoot) {
      p.newLoot = { ...d.newLoot, ...p.newLoot }
      for (const [item,mark] of Object.entries(p.newLoot)) {
        if (d.newLoot?.[item] && d.newLoot[item] !== mark) mark.added += d.newLoot[item].added
        mark.count = p.bag[item]
      }
    }
    reconcile(p)
  }
  const { x, z, name } = point
  delete p.death
  p.aiGrace = game.now + 120000
  Object.assign(p, { ...maxima(p), x, z })
  if (!depthAt(p)) delete p.instance
  else if (d.instance) {
    p.instance = d.instance
    game.instances.ensure(d.instance, depthAt(p), p)
  }
  Object.assign(s, { next: game.now, dx: 0, dz: 0, run: false, goal: null })
  s.send({
    reset: true,
    log:
      'Wiederbelebt · ' +
      name +
      '. ' +
      (choice === 'drop'
        ? 'Deine Beute bleibt 10 Minuten am Todesort.'
        : 'Du hast dein Gepäck behalten.'),
    tone: 'sys',
  })
  return dropId
}
