import { arts, availableSupply, schoolRank } from '../client/martial.js'
import { catalog, manuals } from '../client/martialEconomy.js'
import { artCooldown } from '../client/martialRack.js'
import { inClass, teacherFor } from '../client/academy.js'
import { maxima, rank, weapons } from '../client/progression.js'
import { combatTime } from '../client/survival.js'
import { dist, markets } from '../client/world.js'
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
  if (group === 'magic') return false
  const teacher = teacherFor(group)
  if (dist(p, teacher) <= 48 && unblocked(teacher)) {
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

// Choose a single action. The next decision uses only combinations actually
// opened on the server, never a predicted hit or a privileged future target.
export function martialAttack(g, r, enemy, party) {
  const { s } = r, { p } = s, { now } = g
  const weapon = weapons[p.weapon], melee = weapon.group === 'melee'
  if (!g.martial || !p.arts || weapon.group === 'magic' || p.silencedUntil > now ||
    p.mount || p.boat || s.art || s.next > now) return false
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
    if (d < (charge ? 2 : a.min || 0) || p.sp < a.sp - (charge ? 5 : 0)) return
    if (id === 'N12' && health < 0.55 || id === 'N20' && health > 0.9 ||
      id === 'F12' && d < 8 || id === 'N23' && enemyHealth > (combo ? (enemy.name ? 0.27 : 0.3) : 0.25)) return
    chosen = id
  }
  function pair(first, next) {
    const a = arts[first], b = arts[next]
    if (chosen || !ready(next) || p.sp < a.sp + b.sp) return
    if (Object.entries(a.cost).every(([k, n]) => availableSupply(p, k) >= n + (b.cost[k] || 0))) offer(first)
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
      if (!(p.cooldowns?.invisible > now)) pair('F19', 'F12')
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
