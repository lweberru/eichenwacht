import { practiceTargets } from '../client/martialGrounds.js'
import { prayerRadius } from '../client/arcana.js'
import { prayerUntil, inGroupReach, supportProblem } from './combat.js'
import { newMagic } from '../client/masteries.js'
import { specialist, mayTank, teamRole } from './teamRoles.js'
import { artCost } from '../client/gear.js'
import { arts, availableSupply, schoolRank } from '../client/martial.js'
import { catalog, manuals } from '../client/martialEconomy.js'
import { artCooldown } from '../client/martialRack.js'
import { inClass, teacherFor } from '../client/academy.js'
import { maxima, rank, weapons } from '../client/progression.js'
import { combatTime, canHide } from '../client/survival.js'
import { remaining, taunt } from '../client/combat.js'
import { activeEnchants, spellMana } from '../client/enchanting.js'
import { dist, markets, spells, town } from '../client/world.js'
import { invisible, shownKarma } from './karma.js'
import { approach, halt } from './navigation.js'
import { teamTarget } from './warrior.js'

const lessons = Object.entries(arts).filter(([, art]) => art.learn.gold)

// Check the books between tasks, never leave a party or abandon a fight for a lesson.
// Only route to nearby services. A failed approach is bounded even if the town is blocked.
export function study(g, r, unblocked) {
  const { s } = r, { p } = s, { now } = g
  if (!g.martial || !p.arts || r.studyAt > now || combatTime(p, now) || p.mount || p.boat || p.instance) return false
  r.studyAt = now + 15000
  function submit(task, message) {
    r.task = task
    halt(g, r)
    g.handle(s, message)
    delete r.studyUntil
    return true
  }
  function visit(o, range, task) {
    r.studyUntil ??= now + 18000
    if (r.studyUntil <= now) {
      delete r.studyUntil
      return false
    }
    r.task = task
    r.studyAt = now
    approach(g, r, o, range)
    return true
  }
  for (const key of Object.keys(p.bag)) {
    const id = manuals[key]
    if (id && p.bag[key] && !p.arts.includes(id) && schoolRank(p, arts[id]) >= arts[id].rank)
      return submit('Liest · ' + arts[id].name, { op: 'learnArt', art: id })
  }
  const group = weapons[p.weapon].group
  if (group === 'magic' && p.mastery) {
    const alrik = g.quests.people.find(n => n.id === 'alrik')
    if (alrik && dist(p, alrik) <= 48 && unblocked(alrik)) {
      const spell = Object.keys(newMagic).find(k => !p.book.includes(k) &&
        spells[k].level <= rank(p,'magic') && (p.bag.gold || 0) >= spells[k].fee)
      if (spell) {
        if (dist(p, alrik) > 2.4) return visit(alrik, 1.9, 'Besucht Alrik')
        return submit('Lernt · '+spells[spell].name,{op:'learn',spell})
      }
    }
  }
  const teacher = group !== 'magic' && teacherFor(group)
  if (teacher && dist(p, teacher) <= 48 && unblocked(teacher)) {
    const level = schoolRank(p, { group })
    const lesson = lessons.find(([id, a]) => a.group === group && a.rank <= level &&
      !p.arts.includes(id) && p.bag.gold >= a.learn.gold)
    if (lesson) {
      if (!inClass(p, teacher)) return visit(teacher, 1.9, 'Besucht ' + teacher.name)
      return submit('Lernt · ' + lesson[1].name, { op: 'learnArt', art: lesson[0] })
    }
  }

  // Replenish usable techniques only. Bound starter supplies count towards stock
  // but cannot pay a recipe. Prefer crafting and retain gold for the next lesson.
  const { names, recipes, price } = catalog(true)
  const needs = new Set()
  if (group === 'magic') {
    for (const id of p.book) {
      if (!spells[id] || spells[id].level > rank(p, 'magic')) continue
      for (const [k, n] of Object.entries(spells[id].cost))
        if (recipes[k]?.batches && availableSupply(p, k) < n * 2) needs.add(k)
    }
  }
  for (const id of p.arts) {
    const art = arts[id]
    if (art?.group !== group || art.rank > rank(p, p.weapon)) continue
    for (const [k, n] of Object.entries(art.cost))
      if (availableSupply(p, k) < n * 2) needs.add(k)
  }
  for (const item of needs) {
    const recipe = recipes[item]
    if (recipe && rank(p, recipe.skill) >= (recipe.level || 0) &&
      Object.entries(recipe.cost).every(([k, n]) => p.bag[k] >= n))
      return submit('Stellt ' + names[item] + ' her', { op: 'craft', item })
  }
  if (!needs.size) return false
  const shop = markets.find(o => dist(p, o) < 22 && unblocked(o))
  if (!shop) return false
  for (const item of needs) {
    const reserve = arts[group === 'melee' ? 'N03' : 'F03'].learn.gold
    const qty = Math.min(3, Math.floor((p.bag.gold - reserve) / price[item]),
      g.shops.available('market:' + shop.id, 'market', item, now))
    if (!(qty > 0)) continue
    if (dist(p, shop) > 3.5) return visit(shop, 3, 'Besucht den Markt')
    return submit('Kauft ' + names[item], { op: 'buy', item, qty })
  }
  return false
}

const learned = (q, key) => q.book.includes(key) && rank(q, 'magic') >= spells[key].level
const stocked = (q, key) => q.mp >= spellMana(spells[key], activeEnchants(q)) &&
  Object.entries(spells[key].cost).every(([k, n]) => availableSupply(q, k) >= n)

// Roll once on approach, never on every AI tick. Use the same paid actions as a human.
export function avoidWatch(g, r) {
  const { s } = r, { p } = s, { now } = g
  if (r.watchDecision > now || p.mount || p.boat || p.pardonUntil > now || p.hidden > now ||
      invisible(p, now) || shownKarma(p, now) >= 0 || p.silencedUntil > now) return false
  const place = town(p)
  if (!place || !g.watch.posts.some(m => m.town.name === place.name && m.hp > 0 && dist(p, m) <= 16)) return false
  r.watchDecision = now + 60000
  const seen = p.watchUntil > now
  if (g.watchRoll() >= (seen ? 0.25 : 0.5)) return false
  if (!seen && canHide(p, now) && (rank(p, 'stealth') >= 25 || p.weapon !== 'magic')) {
    g.handle(s, { op: 'skill', skill: 'hide' })
    if (p.hidden > now) {
      if (s.run) g.handle(s, { op: 'move', dx: s.dx, dz: s.dz, ...s.goal, run: false })
      r.task = 'Schleicht an der Wache vorbei'
      return true
    }
  }
  if (p.weapon === 'magic' && learned(p, 'invisible') && stocked(p, 'invisible') && !remaining(p, 'invisible', now)) {
    g.handle(s, { op: 'cast', spell: 'invisible' })
  } else if (g.martial && p.arts?.includes('F19') && weapons[p.weapon].group === arts.F19.group &&
             !artCooldown(p, 'F19', now) && rank(p, p.weapon) >= arts.F19.rank &&
             p.sp >= artCost(p, arts.F19).sp &&
             Object.entries(arts.F19.cost).every(([k, n]) => availableSupply(p, k) >= n)) {
    g.handle(s, { op: 'art', art: 'F19' })
  } else return false
  if (!invisible(p, now) && !s.art) return false
  r.task = 'Verbirgt sich vor der Wache'
  return true
}

// Elect from the team roster in stable order, independent of which agent is
// deciding. A cooldown alone must not turn a second mage into a healer.
export function bossMedic(g, boss, party) {
  const { now } = g
  const assigned = specialist(g,party,'heal',boss,18)
  if (assigned) return assigned
  let healer, best = 0
  for (const q of party) {
    const other = g.online.get(q.id)
    if (!q.automated || teamRole(g,q) === 'damage' || q.weapon !== 'magic' || !other || other.match || q.hp <= 0 ||
      q.death || q.trip || q.jail || q.silencedUntil > now || q.stunnedUntil > now ||
      dist(q, boss) > 18 || !g.hunts.canHit(q, boss)) continue
    const heals = ['chorus', 'heal', 'lifeflow'].filter(key => learned(q, key))
    const shield = learned(q, 'aegis') && stocked(q, 'aegis')
    const score = heals.some(key => stocked(q, key)) ? 2 * heals.length + Number(learned(q, 'aegis')) : Number(shield)
    if (score > best) {
      best = score
      healer = q
    }
  }
  return healer
}

function bossHealing(g, r, boss, party) {
  const { s } = r, { p } = s, { now } = g
  if (bossMedic(g, boss, party) !== p) return false
  const group = party.filter(q => inGroupReach(g, p, q))
  const health = q => q.hp / maxima(q).hp
  const close = group.filter(q => !supportProblem(g, p, q))
  const patient = close.sort((a, b) => health(a) - health(b))[0]
  const front = close.find(q => q.id === boss.target)
  function cast(spell, target) {
    if (remaining(p, spell, now) || !learned(p, spell) || !stocked(p, spell)) return false
    halt(g, r)
    g.handle(s, { op: 'cast', spell, id: target?.id })
    if (!(s.next > now)) return false
    r.task = 'Kampf · ' + spells[spell].name
    return true
  }
  if (g.hunts.quakes?.warningFor(boss, p) && group.some(q => !(q.aegis > now)) && cast('aegis')) return true
  if (group.filter(q => health(q) < 0.72 && dist(p,q) <= prayerRadius && !prayerUntil(g,q)).length >= 2 &&
      cast('spring')) return true
  if (group.filter(q => health(q) < 0.8).length >= 2 && cast('chorus')) return true
  if (patient && health(patient) < 0.75 && cast('heal', patient)) return true
  if (front && !(front.lifeflow?.until > now) && cast('lifeflow', front)) return true
  // Keep the front line in single-target range. Otherwise use normal attacks.
  return !front && dist(p, boss) > 6.5 && !approach(g, r, boss, 6.5)
}

// Choose a single action. The next decision uses only combinations actually
// opened on the server, never a predicted hit or a privileged future target.
export function martialAttack(g, r, enemy, party) {
  const { s } = r, { p } = s, { now } = g
  const weapon = weapons[p.weapon], melee = weapon.group === 'melee'
  if (!g.martial || !p.arts || p.silencedUntil > now ||
    p.mount || p.boat || s.art || s.next > now) return false
  const bossTeam = enemy.elite === 'boss' && enemy.hp > 0 && enemy.hurtAt &&
    party.some(q => q.id === enemy.target) && party.some(q => q !== p && inGroupReach(g, p, q))
  if (weapon.group === 'magic') return !!bossTeam && bossHealing(g, r, enemy, party)
  const d = dist(p, enemy), reach = melee ? arts.N03.range : arts.F12.range
  if (d > reach || d >= g.viewRange(p) || g.enemy(p, enemy.id, reach, undefined, enemy) !== enemy) return false
  const health = p.hp / maxima(p).hp
  const level = rank(p, p.weapon)
  const victim = melee && party.find(q => q.hp < maxima(q).hp * 0.6 && teamTarget(g, p, q, arts.N08.range))
  const ready = id => {
    const art = arts[id]
    return p.arts.includes(id) && art.group === weapon.group && level >= art.rank &&
      !artCooldown(p, id, now) && (!art.travel || !(p.rootUntil > now)) &&
      Object.entries(art.cost).every(([k, n]) => availableSupply(p, k) >= n)
  }
  const enemyHealth = enemy.hp / (enemy.max || (enemy.name ? maxima(enemy).hp : enemy.hp))
  let chosen
  function offer(id, combo = false) {
    const a = arts[id]
    if (chosen || !ready(id) || (a.target === 'ally' && !victim)) return
    if ((a.target === 'enemy' || a.target === 'ground') && d > ((enemy.name && a.pvpRange) || a.range || weapon.range)) return
    const charge = combo && id === 'N03'
    if (d < (charge ? 2 : a.min || 0) || p.sp < artCost(p,{ sp: a.sp - (charge ? 5 : 0) }).sp) return
    if (id === 'N12' && health < 0.55 || id === 'N20' && health > 0.9 ||
      id === 'F12' && d < 8 || id === 'N23' && enemyHealth > (combo ? (enemy.name ? 0.27 : 0.3) : 0.25)) return
    chosen = id
  }
  function pair(first, next) {
    const a = arts[first], b = arts[next]
    if (chosen || !ready(next) || p.sp < artCost(p,a).sp + artCost(p,b).sp) return
    if (Object.entries(a.cost).every(([k, n]) => availableSupply(p, k) >= n + (b.cost[k] || 0))) offer(first)
  }

  if (melee && bossTeam) {
    const target = party.find(q => q.id === enemy.target)
    if (mayTank(g,p,party,enemy) && (weapons[target.weapon].group !== 'melee' ||
        (teamRole(g,p) === 'tank' && target !== p)) && health > 0.5 && d <= taunt.radius &&
      !(enemy.tauntReady > now) && p.sp >= taunt.cost && !remaining(p, taunt.key, now)) {
      g.handle(s, { op: 'skill', skill: 'tactics' })
      if (s.next > now) {
        r.task = 'Kampf · Verspotten'
        return true
      }
    }
    if (g.hunts.quakes?.warningFor(enemy, p) && !g.war.banner(p) &&
      party.some(q => teamTarget(g, p, q, arts.N24.radius))) offer('N24')
  }
  if (melee && health < 0.32) offer('N21')
  for (const chain of g.war.comboView(p)) {
    if (chain.until > now && (!chain.to || chain.to === enemy.id)) offer(chain.id, true)
  }
  if (melee) {
    if (victim && health > 0.6) {
      pair('N02', 'N08')
      offer('N08')
    }
    if (health < 0.5) offer('N02')
    if (d > weapon.range) {
      offer('N03')
      offer('N17')
    } else {
      offer('N23')
      if (enemyHealth < 0.5) pair('N01', 'N23')
      if (health < 0.85) pair('N01', 'N20')
      if (!enemy.elite && health < 0.6) pair('N07', 'N03')
      if (health > 0.6) pair('N05', 'N12')
      if (enemy.elite) offer('N25')
      if (party.length > 1) offer('N13')
      offer('N01')
      offer('N10')
      offer('N06')
      offer('N05')
    }
  } else {
    if (p.slow > now && d <= 6) pair('F17', 'F02')
    if (d < 3 && !(enemy.rootUntil > now)) pair('F04', 'F16')
    if (d < 4) offer('F09')
    if (enemy.elite) offer('F25')
    if (d > 12) {
      pair('F05', 'F12')
      if (enemy.type !== 'guard' && !(p.cooldowns?.invisible > now)) pair('F19', 'F12')
    }
    if (!(enemy.rootUntil > now)) pair('F08', 'F03')
    pair('F07', 'F10')
    offer('F12')
    offer('F03')
    offer('F01')
    offer('F06')
    offer('F10')
  }
  if (!chosen) return false
  // A move-to command can retain its destination at zero velocity.
  // Stop it before aiming, just as a player would with the Stop button.
  if (arts[chosen].stationary && s.goal) g.handle(s, { op: 'move', dx: 0, dz: 0 })
  halt(g, r)
  const { target, field } = arts[chosen]
  const message = { op: 'art', art: chosen }
  if (target === 'ally') message.id = victim.id
  else if (target === 'enemy' || field) message.id = enemy.id
  if (target === 'ground') message.point = { x: enemy.x, z: enemy.z }
  g.handle(s, message)
  // A blocked charge or another rejected action must not strand the agent.
  if (!s.art && !(s.next > now)) return false
  r.task = 'Kampf · ' + arts[chosen].name
  return true
}

// A free turn in Lichtfurt. Never reserve a target or train through a new assignment.
export function rangeVisit(g,r,unblocked){
  const {s}=r,{p}=s
  if(!p.automated||s.lobby||s.ticket||s.match||s.away||p.team||p.mount||p.boat||p.room||p.instance||
     p.trip||p.jail||p.death||s.work||s.art||s.pendingCast||p.quests?.length||r.mission||r.companion||
     combatTime(p,g.now)||p.hp<maxima(p).hp*.8)return false
  if(r.rangeAt>g.now)return false
  const group=weapons[p.weapon]?.group
  const target=practiceTargets.find(o=>o.group===group)
  if(!target||dist(p,target)>45||!unblocked(target))return false
  if(!r.rangeVisit||r.rangeVisit.target!==target){
    r.rangeAt=g.now+300000
    if(Math.random()>.25)return false
    r.rangeVisit={target,end:g.now+22000,hits:0}
    r.rangeAt=g.now
  }
  const trip=r.rangeVisit
  if(trip.end<=g.now||trip.hits>=3){
    delete r.rangeVisit
    r.rangeAt=g.now+600000
    return false
  }
  r.task='Übt bei '+(group==='melee'?'Garrik':'Elara')
  const point=group==='melee'?{x:target.x+1.35,z:target.z}:{x:target.x,z:target.z+9}
  if(!approach(g,r,point,.6))return true
  halt(g,r)
  if(s.next<=g.now&&!(trip.swing>g.now)){
    trip.swing=g.now+1800
    trip.hits++
    g.handle(s,{op:'move',dx:0,dz:0,facing:Math.atan2(target.x-p.x,target.z-p.z)})
    g.handle(s,{op:'act',key:1,id:target.id})
  }
  return true
}
