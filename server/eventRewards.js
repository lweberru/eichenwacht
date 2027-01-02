import { events, eventGold, practiceBonus } from '../client/events.js'
import { exercises, finishPractice, practiceObservers, rank, catalog } from '../client/progression.js'
import { dist, safe } from '../client/world.js'
import { settlements } from '../client/provinces.js'
import { runeItems } from '../client/runeLore.js'
import { addFame } from './regionalOrders.js'
import { grant } from './rewards.js'
import { changeKarma } from './karma.js'
import { advanceDeed, found } from './deeds.js'

const stones = [0,1,2,3].map(t=>Object.values(runeItems).filter(r=>r.tier===t))
const relevant = new Set('axe blade mace fencing archery crossbow wrestle parry tactics anatomy magic resist heal alchemy track firemaking'.split(' '))
export function practiceWatch(g,e,p) {
  if (!practiceBonus[e.grade] || practiceObservers.get(p)?.event===e.id) return
  const observe = (skill,points) => {
    if(g.events.data.active!==e) return practiceObservers.delete(p)
    if(!relevant.has(skill) || e.arrival || safe(p) || g.db.testProfiles?.[p.id] ||
       (dist(p,e)>32 && !e.members.some(m=>m.hp>0 && dist(m,p)<25))) return
    const book = ((e.practice ??= {})[p.id] ??= {})
    book[skill]=(book[skill] || 0)+points
  }
  observe.event=e.id
  practiceObservers.set(p,observe)
}

export function awardEvent(g,e,p,phase) {
  const title=events[e.kind].title
  if(p.automated) {
    if(phase==='victory') {
      if(p.eventSetbacks) delete p.eventSetbacks[e.kind]
    } else (p.eventSetbacks??={})[e.kind]=g.now+86400000
  }
  if(phase!=='victory') {
    if(e.wave>=3 || e.progress>=2) grant(g,p,{gold:Math.floor(eventGold(e)*0.15)},title)
    return
  }
  const grade=Math.min(e.grade, events[e.kind].grade)
  const bag={gold:eventGold(e)+(e.kind==='robbers' && e.progress===3 ? 40 : 0),rune:1}
  if(grade>=3 || Math.random()<(grade===1?0.04:0.12)) {
    const pool=stones[Math.max(0,grade-3)+(Math.random()<0.08 ? 1:0)]
    bag[pool[Math.floor(Math.random()*pool.length)].id]=1
  }
  const site=e.city || settlements.reduce((a,b)=>dist(e,a)<dist(e,b)?a:b).name
  addFame(p,site,grade*2)
  advanceDeed(g,p,'events')
  if(grade===5) found(g,p,'extremeEvents',e.kind)
  if(!g.db.testProfiles?.[p.id]) for(const [key,n] of Object.entries(e.practice?.[p.id] || {})) {
    if(!Object.hasOwn(catalog,key) || !relevant.has(key)) continue
    finishPractice(p,key,Math.min(exercises(rank(p,key)),n*practiceBonus[grade]/100))
  }
  changeKarma(g,p,12,'Weltereignis gewonnen')
  grant(g,p,bag,title)
  return bag
}
