import { catalog, maxima, rank, weapons } from '../client/progression.js'
import {
  dist,
  localObjects,
  markets,
  recipes,
  names,
  price,
  safe,
  town,
  spells,
} from '../client/world.js'
import { gear, usable, worn } from '../client/gear.js'
import { farms } from '../client/farms.js'
import { depthAt, sight, species } from '../client/depths.js'
import { patrons, readyForReward } from '../client/quests.js'
import { fishing, swimming } from '../client/land.js'
import { approach, halt, shore } from './navigation.js'
import { invisible } from './karma.js'

const scraps = { wood: 'tree', ore: 'rock', resin: 'tree', shard: 'rock', herb: 'herb' }
const workshops = {
  smith: 'armor',
  craft: 'flute',
  tailoring: 'bandage',
  tinker: 'lockpick',
  fletcher: 'bow',
  alchemy: 'potion',
  inscription: 'wand',
  cooking: 'bread',
}
const distance = (p, items, ok = () => true) => {
  let closest,
    range = Infinity
  for (const x of items)
    if (ok(x) && dist(p, x) < range) {
      closest = x
      range = dist(p, x)
    }
  return closest
}
function interest(a, p) {
  const weights = Object.entries(a.weights)
    .filter(([k]) => k !== 'steal' || a.ethic === 'evil')
    .map(([skill, w]) => [skill, (w * w) / (1 + rank(p, skill) / 80)])
  let pick = Math.random() * weights.reduce((sum, [, w]) => sum + w, 0)
  return weights.find(([, w]) => (pick -= w) <= 0)?.[0] || 'map'
}

export function decide(controller, r, a) {
  const { g } = controller,
    { s } = r,
    { p } = s,
    { now } = g
  const send = (op, args = {}) => g.handle(s, { op, ...args })
  const act = (key, target, special) => send('act', { key, id: target?.id, special })
  const skill = (k) => send('skill', { skill: k })
  const finish = () => {
    r.intent = null
    r.guided = false
    r.shore = null
    r.next = now + 1200
    halt(g, r)
  }
  const unblocked = (o) => !(r.blocked.get(o.id) > now)
  if (p.death) {
    if (!r.reviveAt) r.reviveAt = now + 4500
    r.task = 'Erholt sich nach einer Niederlage'
    if (now >= r.reviveAt) {
      send('revive', { choice: 'keep', id: p.death.id })
      r.reviveAt = 0
      r.rival = null
      finish()
    }
    return
  }
  if (p.jail || p.trip || p.room) {
    r.task = p.jail ? 'In Haft' : 'Unterwegs'
    return
  }
  if (s.invite) send('team', { action: 'accept', id: s.invite.id })
  if (r.detour > now) return
  if (now < s.next) return
  if (r.blocked.size > 0) for (const [id, t] of r.blocked) if (t <= now) r.blocked.delete(id)
  const full = maxima(p)
  const food = ['roast', 'loaf', 'bread'].find((k) => p.bag[k])
  const leader = g.teams.members(p)[0]
  const close = (q, radius) =>
    q &&
    g.connected(q.id) &&
    !q.room &&
    !q.trip &&
    !q.death &&
    !q.jail &&
    !depthAt(q) &&
    !invisible(q, now) &&
    dist(p, q) < radius &&
    sight(p, q)
  const combatant = (q) => close(q, 23) && g.canPvP(p, q)
  const eligible = (m) =>
    m.hp > 0 && !m.elite && !depthAt(m) && !m.eventId && species[m.type]?.dmg && unblocked(m)
  const foes = g.mobs.filter((m) => m.hp > 0 && dist(m, p) < 25 && !depthAt(m) && sight(p, m))
  let threat = distance(
    p,
    [...g.watch.posts, ...g.farms.actors, ...foes],
    (m) =>
      m.hp > 0 &&
      (m.target === p.id || (leader && leader !== p && m.target === leader.id && eligible(m))) &&
      dist(m, p) < 18,
  )
  if (r.revenge?.until > now && combatant(r.revenge.player)) threat = r.revenge.player
  if (!threat && a.ethic === 'evil' && !safe(p) && g.rules.pvp) {
    if (r.rival?.until > now && combatant(r.rival.player)) threat = r.rival.player
    else if (!(r.prowl > now) && p.hp > full.hp * 0.68) {
      r.prowl = now + 5000
      const victim = distance(
        p,
        g.players,
        (q) => combatant(q) && dist(p, q) < 10 && !(controller.ambushed.get(q.id) > now),
      )
      if (victim) {
        r.prowl = now + 90000
        r.rival = { player: victim, until: now + 20000 }
        controller.ambushed.set(victim.id, now + 600000)
        if (a.weights.steal >= 4 && dist(p, victim) <= 2.3)
          return send('steal', { id: victim.id, item: 'gold' })
        threat = victim
      }
    }
  }
  if (p.hp < full.hp * 0.48) {
    if (p.bag.potion && !(p.cooldowns?.potion > now)) {
      act(8)
      return
    }
    if (food) return send('eat', { item: food })
  }
  if (s.bond?.trust?.until > now) {
    const token = s.bond.trust.token
    send('adopt', { item: token })
    if (s.bond) send('letGo', { item: token })
    return finish()
  }
  function fight(m) {
    r.task = 'Kampf · ' + (m.name || m.title || species[m.type]?.name || 'Wache')
    if (p.weapon === 'magic' && p.mp < 7) send('weapon', { item: 'blade' })
    if (!approach(g, r, m, weapons[p.weapon].range * 0.87)) return
    if (p.weapon === 'magic' && p.mp > 25 && p.bag.herb && Math.random() < 0.32)
      send('cast', { spell: 'fire', id: m.id })
    else act(1, m, rank(p, p.weapon) >= 15 && Math.random() < 0.28 ? 0 : undefined)
  }
  if (threat) {
    if (
      species[threat.type]?.dmg &&
      !threat.elite &&
      dist(p, threat) < 9 &&
      !(p.songUntil > now) &&
      p.sp >= 12
    ) {
      const song = p.hp < full.hp * 0.35 ? 'peace' : 'discord'
      if (song === r.intent || a.weights[song] >= 4) return skill(song)
    }
    return fight(threat)
  }
  if (p.sp < 10 && food) return send('eat', { item: food })
  if (p.sp < 8) {
    r.task = 'Holt Luft'
    return halt(g, r)
  }
  if (!p.team && now >= r.inviteAt) {
    r.inviteAt = now + 120000
    const other = distance(
      p,
      g.players,
      (q) =>
        q !== p &&
        !q.team &&
        close(q, 12) &&
        !(controller.invited.get(q.id) > now) &&
        !g.online.get(q.id)?.invite,
    )
    if (other) {
      send('team', { action: 'invite', id: other.id })
      controller.invited.set(other.id, now + 900000)
      r.invitedAt = now
    }
  }
  if (p.team && leader === p && g.teams.members(p).length === 1 && now - (r.invitedAt || 0) > 50000)
    send('team', { action: 'leave' })
  if (leader && leader !== p && close(leader, 1000)) {
    if (dist(p, leader) > 6) {
      r.task = 'Folgt der Teamleitung'
      return approach(g, r, leader, 3)
    }
    if (
      leader.hp < maxima(leader).hp * (a.ethic === 'good' ? 0.85 : 0.57) &&
      p.mp > 20 &&
      p.bag.herb &&
      !(r.healAt > now)
    ) {
      r.healAt = now + 10000
      send('weapon', { item: 'magic' })
      return send('cast', { spell: 'heal', id: leader.id })
    }
  }
  if (!(r.equipAt > now)) {
    r.equipAt = now + 12000
    for (const id of Object.keys(p.bag)) {
      const v = gear[id]
      if (v && usable(p, v) && v.tier > (worn(p, v.place)?.tier ?? -1)) send('equip', { item: id })
    }
    const scroll = Object.entries(spells).find(
      ([key, v]) => v.scroll && p.bag[v.scroll] && rank(p, 'magic') >= v.level && !p.book.includes(key),
    )
    if (scroll) send('learn', { spell: scroll[0] })
  }
  const quest = p.quests?.[0]
  if (!r.intent || now >= r.rethink) {
    r.turn++
    r.guided = false
    r.intent = r.turn === 1 || r.turn % 3 === 0 || (quest && r.turn % 2 === 0) ? 'quest' : interest(a, p)
    r.rethink = now + 70000
    r.path = null
    r.shore = null
  }
  const intent = r.intent
  r.task = intent === 'quest' ? 'Auftrag' : catalog[intent][0]
  function work(item) {
    r.task = item === 'wheat' ? 'Erntet fremdes Getreide' : 'Sammelt ' + names[item]
    if (p.mount) return send('ride', { item: p.mount })
    if (item === 'fish') {
      if (!fishing(p)) {
        r.shore ??= shore(g, p)
        if (!r.shore) return finish()
        if (approach(g, r, r.shore, 0.45)) r.shore = null
        return
      }
      halt(g, r)
      if (s.work?.kind === 'fish' && now < s.work.biteAt) return
      const before = p.bag.fish
      act(6)
      if (before !== p.bag.fish && intent === 'fish') finish()
      return
    }
    const kind = scraps[item] || item
    const node = distance(
      p,
      localObjects(p, 105),
      (o) =>
        o.type === kind &&
        unblocked(o) &&
        !(g.spent[o.id] > now) &&
        (kind !== 'herb' || o.plant === item) &&
        !g.events.protects(o),
    )
    if (!node) return finish()
    if (!approach(g, r, node, 1.9 + (node.r || 0))) return
    act(0, node)
    if (g.spent[node.id] > now && intent !== 'quest') finish()
  }
  function make(item) {
    const recipe = recipes[item]
    if (!recipe) return finish()
    const missing = Object.entries(recipe.cost).find(([k, n]) => !(p.bag[k] >= n))
    if (missing) return work(missing[0])
    if (recipe.skill === 'cooking' && !g.canCook(p)) return fire()
    r.task = 'Stellt ' + names[item] + ' her'
    halt(g, r)
    send('craft', { item })
    if (intent !== 'quest') finish()
  }
  function fire() {
    if (!(p.bag.wood >= 2)) return work('wood')
    if (town(p) || swimming(p)) {
      const tree = distance(p, localObjects(p, 95), (o) => o.type === 'tree' && !safe(o) && unblocked(o))
      if (!tree) return finish()
      approach(g, r, tree, 1.4)
      return
    }
    r.task = 'Entzündet ein Lagerfeuer'
    halt(g, r)
    send('camp')
    if (intent === 'firemaking') finish()
  }
  function hunt(h) {
    const monster = distance(
      p,
      g.mobs,
      (m) =>
        eligible(m) &&
        (h ? m.type === h.type && dist(m, h) <= h.r : dist(p, m) < 125 && m.max < full.hp * 1.6),
    )
    if (!monster) return finish()
    const mode = weapons[intent]
      ? intent
      : ['focus', 'resist', 'evaluate', 'spirit', 'heal'].includes(intent)
        ? 'magic'
        : 'blade'
    if (p.weapon !== mode && (!weapons[mode].item || p.bag[weapons[mode].item]))
      send('weapon', { item: mode })
    if (!h && weapons[mode].item && !p.bag[weapons[mode].item]) return make(weapons[mode].item)
    fight(monster)
  }
  if (intent === 'quest') {
    const n = distance(p, g.quests.people, (o) => unblocked(o) && (!quest || quest.npc === o.id))
    if (!n) return finish()
    if (!quest || readyForReward(quest, p.bag)) {
      r.task = (quest ? 'Liefert bei ' : 'Besucht ') + n.name
      if (!approach(g, r, n, 2.1) || s.waiting) return
      if (!quest && !s.offers?.has(n.id)) return act(0, n)
      send('quest', {
        npc: n.id,
        id: quest?.id || s.offers.get(n.id).id,
        action: quest ? 'turnIn' : 'accept',
      })
      if (quest) finish()
      return
    }
    if (quest.done < quest.count || !(p.bag[quest.item] >= quest.count))
      return recipes[quest.item] ? make(quest.item) : work(quest.item)
    if (quest.hunt && quest.hunt.kills < quest.hunt.count) return hunt(quest.hunt)
    if (quest.visit && !quest.visited) {
      const site = quest.site || patrons.find((o) => o.id === n.id).site
      r.task = 'Erkundet ' + site.title
      return approach(g, r, site, 4.5)
    }
    return finish()
  }
  if (intent === 'steal' && a.ethic === 'evil') {
    const f = distance(p, farms)
    const animal = distance(p, g.farms.actors, (m) => m.holding === f && m.type !== 'farmer' && m.hp)
    if (dist(p, f) > 45) return approach(g, r, f, 6)
    if (animal && r.turn % 2) return fight(animal)
    return work('wheat')
  }
  if (scraps[intent] || intent === 'fish') return work(intent)
  if (intent === 'firemaking') return fire()
  if (workshops[intent])
    return make(
      intent === 'cooking'
        ? p.bag.meat
          ? 'roast'
          : p.bag.grain >= 2
            ? 'loaf'
            : 'bread'
        : workshops[intent],
    )
  if (intent === 'trade') {
    const shop = distance(p, markets, unblocked)
    if (!shop) return finish()
    if (!approach(g, r, shop, 3.5)) return
    if (p.bag.gold >= price.shield && !p.bag.shield) send('buy', { item: 'shield' })
    else if (p.bag.wood > 3) send('sell', { item: 'wood' })
    else if (p.bag.gold >= price.herb) send('buy', { item: 'herb' })
    return finish()
  }
  if (intent === 'locks') {
    if (!p.bag.lockpick) return make('lockpick')
    const chest = distance(
      p,
      localObjects(p, 120),
      (o) => o.type === 'cache' && !(g.spent[o.id] > now) && unblocked(o),
    )
    if (!chest) return finish()
    if (approach(g, r, chest, 2)) {
      act(0, chest)
      finish()
    }
    return
  }
  if (['ride', 'tame', 'lore', 'vet'].includes(intent)) {
    if (intent === 'vet' && p.pets.length) {
      if (!p.bag.fish) return work('fish')
      skill('vet')
      return finish()
    }
    if (intent === 'ride' && p.steeds.length) {
      if (!p.mount) send('ride', { item: p.steeds[0] })
      return finish()
    }
    const animal = distance(
      p,
      g.mobs,
      (m) =>
        m.hp > 0 &&
        species[m.type].tame &&
        !species[m.type].dmg &&
        !m.elite &&
        !m.eventId &&
        unblocked(m),
    )
    if (!animal) return finish()
    const kind = species[animal.type]
    if (!(p.bag[kind.food] >= (kind.amount || 1)))
      return kind.food === 'bread' ? make('bread') : work(kind.food)
    if (approach(g, r, animal, 1.7)) {
      act(7, animal)
      finish()
    }
    return
  }
  if (intent === 'peace' || intent === 'discord') {
    const foe = distance(p, g.mobs, (m) => eligible(m) && dist(m, p) < 90)
    if (foe && !approach(g, r, foe, 8)) return
    if (foe) skill(intent)
    return finish()
  }
  if (['map', 'track', 'music', 'meditation', 'hide'].includes(intent)) {
    skill(intent)
    return finish()
  }
  if (['stealth', 'swim', 'climb'].includes(intent)) {
    if (intent === 'stealth' && !(p.hidden > now)) skill('hide')
    if (intent === 'swim') r.shore ??= shore(g, p)
    const site =
      intent === 'swim' && r.shore
        ? { x: r.shore.x + Math.sin(p.a) * 6, z: r.shore.z + Math.cos(p.a) * 6 }
        : distance(p, localObjects(p, 95), (o) => o.type === (intent === 'climb' ? 'peak' : 'relic'))
    if (!site || approach(g, r, site, 1.8)) finish()
    return
  }
  hunt()
}
