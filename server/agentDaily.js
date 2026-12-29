import { meetForMusic } from './agentFriends.js'
import { bridge } from '../client/land.js'
import { clear, nearby, dist, town } from '../client/world.js'
import { venues } from '../client/provinces.js'
import { innLayout } from '../client/tavern.js'
import { combatTime } from '../client/survival.js'
import { approach, halt } from './navigation.js'

const inns = venues.filter(v => v.kind === 'inn')

// Short range only. Keep the existing long range route and fall back to
// single file whenever there isn't room on the intended side of the road.
export function positionInParty(g, p, leader, party) {
  const others = party.filter(q => q !== leader)
  const slot = others.indexOf(p)
  if (slot < 0 || others.length < 2 || dist(p,leader) > 10 || leader.boat || p.boat || bridge(p) || bridge(leader)) return
  const side = (slot % 2 ? 1 : -1) * 1.45, back = slot < 2 ? 1.6 : 3.2
  const a = leader.a || 0
  const dx = Math.cos(a) * side - Math.sin(a) * back
  const dz = -Math.sin(a) * side - Math.cos(a) * back
  const spot = { x: leader.x + dx, z: leader.z + dz }
  const obstacles = nearby(leader,g.db.homes)
  if (others.some(q => q !== p && dist(spot,q) < 0.85)) return
  for (let i=1;i<=5;i++)
    if (!clear({x:leader.x+dx*i/5,z:leader.z+dz*i/5},obstacles,0.43)) return
  return spot
}

export function regroup(g, r, leader, party) {
  const p = r.s.p
  if (r.speaking || r.talkingUntil > g.now || combatTime(p,g.now)) return false
  if (leader === p && party.length > 1) {
    if (r.catchUpAt > g.now) return false
    const late = party.find(q => q !== p && !q.death && !q.room && !q.jail && !q.trip &&
      g.connected(q.id) && dist(p,q) > 9 && dist(p,q) < 28)
    if (!late) {
      r.waitForParty = 0
      return false
    }
    r.waitForParty ||= g.now + r.profile.traits.patience * 1600
    if (g.now >= r.waitForParty) {
      r.waitForParty = 0
      r.catchUpAt = g.now + 25000
      return false
    }
    r.task = 'Wartet auf Nachzügler'
    halt(g,r)
    p.a = Math.atan2(late.x-p.x,late.z-p.z)
    return true
  }
  if (!leader || leader === p || dist(p,leader) > 10) return false
  if (r.alignUntil > g.now && r.s.goal) return true
  if (r.alignAt > g.now) return false
  r.alignAt = g.now + 1200
  const spot = positionInParty(g,p,leader,party)
  if (!spot || dist(p,spot) < 1.6) {
    if (dist(p,leader) > 0.7 && !r.s.dx && !r.s.dz)
      p.a = Math.atan2(leader.x-p.x,leader.z-p.z)
    return false
  }
  r.task = 'Schließt zur Gruppe auf'
  // Short, unobstructed walk, never start a second route around a building.
  const obstacles = nearby(p,g.db.homes,12)
  const dx = spot.x-p.x, dz = spot.z-p.z
  for(let i=1;i<20;i++) if (!clear({x:p.x+dx*i/20,z:p.z+dz*i/20},obstacles)) return false
  g.handle(r.s,{op:'move',dx,dz,...spot,stop:0.45})
  r.alignUntil = g.now + 1100
  return true
}

export function followToInn(g,r,leader) {
  const {p}=r.s
  if (!leader || p===leader || !p.team || leader.team!==p.team || leader.room?.kind!=='inn' ||
      !g.connected(leader.id) || r.innLeaderAt>g.now || p.karma<0 || p.mount || p.boat ||
      combatTime(p,g.now) || r.profile.retrieval) return false
  const inn=inns.find(o=>o.id===leader.room.venue)
  if (!inn || dist(p,inn)>18) return false
  r.task='Folgt der Teamleitung ins Wirtshaus'
  if (approach(g,r,inn,inn.r+1.9)) {
    g.handle(r.s,{op:'act',key:0,id:inn.id})
    r.innLeaderAt=g.now+120000
    if (p.room?.kind==='inn') r.visit={inn,friend:leader.id,leader:leader.id,until:g.now+90000,seatUntil:g.now+5000}
  }
  return true
}

export function tavernBreak(g,r) {
  const {s} = r, {p} = s
  if (p.room?.kind === 'inn') {
    // Includes returning from sleep or a server restart with no active visit.
    const leader=r.visit?.leader && g.online.get(r.visit.leader)?.p
    const together=r.guest?.entered || leader && p.team && leader.team===p.team && leader.room?.venue===p.room.venue &&
      g.connected(leader.id)
    if (!r.visit || r.visit.until <= g.now || ((p.team || r.visit.leader) && !together) || s.invite ||
        (!together && g.events.data.active)) {
      g.handle(s,{op:'exit'})
      r.visit = null
      r.task = 'Kehrt auf die Straße zurück'
    } else if (s.innSeat) {
      const guest = g.online.get(r.visit.friend)
      r.task = guest?.innSeat && guest.p.room?.venue === p.room.venue ?
        'Hört mit einem Freund der Band zu' : 'Hört der Wirtshausband zu'
    }
    else if (r.visit.seatUntil <= g.now) {
      if (!r.guest) r.visit.until = g.now
    } else {
      const seats = innLayout(p.room.x,p.room.station).filter(o=>o.type==='stool' && dist(o,p)<5 &&
        ![...g.online.values()].some(t=>t.p.room?.venue===p.room.venue && t.innSeat===o.id))
      seats.sort((x,y)=>dist(p,x)-dist(p,y))
      const q = seats[0]
      r.task = 'Sucht einen freien Platz'
      if (!q) r.visit.seatUntil = g.now
      else if (dist(p,q)<2.5) g.handle(s,{op:'act',key:0,id:q.id})
      else g.handle(s,{op:'move',dx:q.x-p.x,dz:q.z-p.z,x:q.x,z:q.z,stop:2.2})
    }
    return true
  }
  if (p.team || s.invite || p.mount || p.boat || p.karma < 0 || r.guided || r.speaking || s.work?.until > g.now ||
      r.restUntil > g.now || combatTime(p,g.now) || !town(p)) {
    r.visit = null
    return false
  }
  if (!r.visit && g.now >= r.restAt && !(r.innAt > g.now)) {
    r.innAt = g.now + 240000
    const inn = inns.find(o => dist(p,o) < 8 + 4*r.profile.traits.social)
    if (inn) {
      r.visit = {inn,until:g.now+15000}
      meetForMusic(g,r,inn)
    }
  }
  if (!r.visit) return false
  if (r.visit.until <= g.now) {
    r.visit = null
    return false
  }
  const {inn} = r.visit
  r.task = 'Geht ins Wirtshaus'
  if (approach(g,r,inn,inn.r+1.9)) {
    g.handle(s,{op:'act',key:0,id:inn.id})
    if (p.room?.kind === 'inn') {
      r.visit.until = g.now + 12000 + r.profile.traits.social*3000
      r.visit.seatUntil = g.now + 5000
      r.restAt = r.visit.until + 90000
    } else r.visit = null
  }
  return true
}
