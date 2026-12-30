import { dist, spells } from '../client/world.js'
import { weapons, maxima, rank } from '../client/progression.js'
import { attackCost } from '../client/combat.js'
import { clearShot } from '../client/cover.js'
import { availableSupply } from '../client/martial.js'
import { activeEnchants, spellMana } from '../client/enchanting.js'
import { courtWaypoint } from './courtPath.js'
import { approach, halt } from './navigation.js'
import { evade, combatStep, skirt } from './agentEvasion.js'
import { martialAttack } from './agentMartial.js'
import { maneuver } from './agentGear.js'

// Only the arena and the short-lived fighter are in scope. No world goals,
// profile writes, learning or chat. Every action pays the usual combat costs.
export function duelTurn(g, r) {
  const { s } = r, { p } = s, { now } = g
  if (s.art || s.pendingCast) return
  if (g.martial && (p.stunnedUntil > now || p.rootUntil > now + 800) && !(p.cooldowns?.will > now))
    return g.handle(s, { op: 'will' })
  if (p.stunnedUntil > now || evade(g, r)) return
  const players = g.players.filter(q => q.hp > 0)
  const foes = players.filter(q => g.canPvP(p, q) && dist(p, q) < g.viewRange(p))
  const enemy = foes.find(q => q.id === r.target) || foes.sort((a,b) => dist(p,a) - dist(p,b))[0]
  if (!enemy) return halt(g, r)
  r.target = enemy.id
  const d = dist(p, enemy), weapon = weapons[p.weapon]
  if (d) p.a = Math.atan2(enemy.x - p.x, enemy.z - p.z)
  const range = weapon.range * .87
  const open = clearShot(g,p,enemy)
  const stop = open ? range : .85
  if (skirt(g, r, enemy, stop)) return
  const party = players.filter(q => q === p || (p.team && q.team === p.team))
  if(g.leagueRoom && s.next<=now){
    const hurt=party.filter(q=>q!==p && dist(q,p)<=10 && clearShot(g,p,q) && q.hp<maxima(q).hp*.62)
      .sort((a,b)=>a.hp/maxima(a).hp-b.hp/maxima(b).hp)[0]
    if(hurt && p.weapon==='magic' && p.book.includes('heal') && !(p.silencedUntil>now) &&
        !(p.cooldowns?.heal>now) && p.mp>=spellMana(spells.heal,activeEnchants(p)) && rank(p,'magic')>=spells.heal.level){
      g.handle(s,{op:'cast',spell:'heal',id:hurt.id})
      if(s.next>now) return
    }
    if(hurt && weapon.group==='melee' && p.arts?.includes('N08') && !(p.cooldowns?.N08>now)){
      g.handle(s,{op:'art',art:'N08',id:hurt.id})
      if(s.art||s.next>now) return
    }
    if(p.hp<maxima(p).hp*.3 && p.bag.potion && !(p.cooldowns?.potion>now)){
      g.handle(s,{op:'act',key:8})
      if(s.next>now) return
    }
  }
  if (g.martial && martialAttack(g, r, enemy, party)) return
  if (s.next > now && range > 7 && d < 6 && !r.hazards?.length && !(r.stepAt > now))
    return combatStep(g, r, enemy)
  if(g.leagueRoom){
    // The last step towards a target can end a fraction of a millimetre
    // above stop in world coordinates. Leave margin before reissuing move.
    if(d>stop+.01 || !open){
      const q=courtWaypoint(g.leagueRoom,p,enemy)
      return g.handle(s,{op:'move',dx:q.x-p.x,dz:q.z-p.z,x:q.x,z:q.z,stop:q===enemy?Math.max(0,stop-.08):.025,run:p.sp>35})
    }
    halt(g,r)
    if(s.next>now) return
  }else if (!approach(g, r, enemy, stop) || s.next > now) return
  if (p.weapon === 'magic') {
    const ready = key => p.book.includes(key) && rank(p,'magic') >= spells[key].level &&
      !(p.cooldowns?.[key] > now) && !(p.silencedUntil > now) &&
      p.mp >= spellMana(spells[key], activeEnchants(p)) &&
      Object.entries(spells[key].cost).every(([k,n]) => availableSupply(p,k) >= n)
    if (p.hp < maxima(p).hp * .45 && ready('heal'))
      return g.handle(s, { op: 'cast', spell: 'heal', id: p.id })
    if (d <= spells.fire.range && ready('fire') && Math.random() < .32)
      return g.handle(s, { op: 'cast', spell: 'fire', id: enemy.id })
    if (p.mp < attackCost(p, 'magic'))
      return g.handle(s, { op: 'skill', skill: 'meditation' })
  }
  const special = p.silencedUntil > now ? undefined : maneuver(p, now, d)
  g.handle(s, { op: 'act', key: 1, id: enemy.id, special })
}
