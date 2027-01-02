import { along } from './eventSites.js'
import { dist, safe, clear, nearby, objects } from '../client/world.js'
import { train } from '../client/progression.js'
import { clearShot } from '../client/cover.js'
import { depthAt } from '../client/depths.js'

const labels = {
  animal:'Tiere schützen', stock:'Lager schützen', chest:'Truhe sichern', nest:'Kokon zerstören',
  web:'Netz zerreißen', cannon:'Geschütz abfeuern', mist:'Herd reinigen', stone:'Runenstein schließen',
  torch:'Feuer entzünden', gate:'Tor reparieren · 2 Holz', altar:'Altar zerstören', bones:'Gebeine reinigen',
}
const living = e => e.members.filter(m=>m.hp>0)
const alive = (e,role) => e.members.find(m=>m.hp>0 && m.role===role)
const defenders = (g,e) => g.players.filter(p=>!p.death && !p.jail && !p.instance && !p.boat && !p.room && !p.trip &&
  !safe(p) && !depthAt(p) && dist(p,e)<26 && !g.guiding(p))
function node(e,kind,point,more={}) {
  e.nodeSeq=(e.nodeSeq||0)+1
  const n={id:'raid/'+e.id+'/'+e.nodeSeq,kind,x:point.x,z:point.z,...more}
  e.nodes.push(n)
  return n
}
function spawn(c,e,type,i,role,title,life,extra={}) {
  const pos=along(e,i)
  const post=e.posts?.[i] || extra.post || pos
  const a=Math.atan2(post.x-pos.x,post.z-pos.z)
  return c.add(e,{...pos,slot:i,type,role,title,life,...extra,post,a})
}
function defend(c,e,i,type,title) {
  return spawn(c,e,type,i,'assault',title,1,{assault:true,post:along(e,i,0.12)})
}
function group(c,e,types) {
  types.forEach((type,i)=>spawn(c,e,type,i+2))
}
export function deployMission(c,e) {
  e.nodes ??= []
  e.progress ??= 0
  e.nextPower=c.game.now+9000
  e.nextMove=c.game.now+6500
  e.tactic='jagd'
  const points=(kind,total,hp)=> {
    for(let i=0;i<total;i++) node(e,kind,along(e,i*2,0.55),{hp})
  }
  switch(e.kind) {
    case 'wolves':
      points('animal',4,100)
      spawn(c,e,'wolf',6,'boss','Alphawolf',2.4)
      for(let i=0;i<4;i++) defend(c,e,i*2,'wolf')
      break
    case 'robbers':
      spawn(c,e,'drowBlade',6,'boss','Räuberhauptmann',1.25)
      for(let i=0;i<3;i++) {
        const pos=along(e,i*2,0.18)
        c.add(e,{...pos,post:pos,slot:i*2,type:'orc',title:'Truhenträger',role:'carrier',runner:true})
      }
      group(c,e,['drowScout','orc'])
      break
    case 'brood':
      points('nest',3)
      spawn(c,e,'spider',1,'boss','Spinnenkönigin',6)
      group(c,e,['spider','spider','spider'])
      break
    case 'pirates':
      points('stock',2,100)
      for(let i=0;i<2;i++) {
        const cannon=node(e,'cannon',along(e,3+i*2,0.52))
        node(e,'ship',{x:e.coast+9,z:e.z+(i?7:-7)},{gun:cannon.id})
      }
      for(let i=0;i<3;i++) defend(c,e,(i%2)*2,'drowBlade','Plünderer')
      break
    case 'plague':
      points('mist',3)
      spawn(c,e,'cultist',1,'boss','Seuchenmagier',2)
      group(c,e,['skeleton','wolf','wraith','wolf'])
      break
    case 'rift':
      points('stone',3)
      node(e,'rift',e)
      group(c,e,['cultist','dreadKnight','cultist'])
      break
    case 'winter':
      points('torch',3)
      spawn(c,e,'troll',6,'boss','Eisriese',2.6)
      group(c,e,['bat','drake','bat','wraith'])
      break
    case 'walls':
      if(!e.nodes.length) {
        const a=Math.atan2(e.x-e.gate.x,e.z-e.gate.z)
        node(e,'gate',e,{hp:100,a,width:e.gate.width})
        for(const p of e.watches || [along(e,1,.27),along(e,4,.27)]) node(e,'watch',p,{a})
      }
      for(let i=0;i<2;i++) defend(c,e,i,'orc','Schildträger')
      group(c,e,['drowScout','drowScout'])
      if(e.wave>=2) spawn(c,e,'cultist',4,'healer','Orkschamane')
      if(e.wave===3) {
        const ram=defend(c,e,5,'golem','Rammbock')
        ram.role='ram'
        ram.runner=true
      }
      if(e.wave===4) spawn(c,e,'orcChief',6,'boss','Kriegsherr',3.3)
      break
    case 'bloodmoon':
      points('altar',3)
      spawn(c,e,'lich',6,'boss','Nekromant',1.75)
      for(let i=0;i<2;i++) spawn(c,e,'dreadKnight',i,'knight','Geisterritter')
      group(c,e,['skeleton','skeleton'])
      break
    case 'triad':
      for(const [i,title] of ['Glutflügel','Frostzahn','Sturmkrone'].entries()) {
        const m=spawn(c,e,'dragon',i*2,'dragon',title,1.35)
        m.power=['fire','ice','air'][i]
        m.aspect=['dragon','drake','golem'][i]
      }
  }
}

export function tasks(e,p) {
  if(!e?.nodes) return []
  return e.nodes.map(n=>{
    const help=n.ritual ? 'Ritual schützen' : labels[n.kind]
    const usable=!!help && !n.done && !n.ritual && !(n.kind==='stone' && e.nodes.some(o=>o.ritual)) && (n.hp===undefined || n.kind==='gate' && n.hp>0 && n.hp<100)
    return {x:n.x,z:n.z,a:n.a,width:n.width,id:n.id,kind:n.kind,hp:n.hp,help,usable,lit:n.done,
      animal:n.kind==='animal'?'pig':undefined, ritual:n.ritual?.until,
      mine:!!n.ritual && n.ritual.id===p?.id}
  })
}
export function eventEntities(c,p,list,near) {
  const e=c.data.active
  if(!e?.nodes || p.room || p.instance || depthAt(p)) return
  for(const n of tasks(e,p)) if(near(n) && n.hp!==0)
    list.push({...n,part:'raid-'+n.kind,type:'encounter',raid:true})
}
export function status(e,p,now) {
  if(!e.nodes) return {}
  let step='Feinde besiegen', count=e.progress, max=3
  const n=e.nodes.find(n=>n.ritual)
  if(e.kind==='pirates' && e.progress<2) return {step:labels.cannon,count,max:2}
  const boss=alive(e,'boss')
  if(boss && e.progress>=(['pirates','robbers'].includes(e.kind)?2:3))
    return {step:boss.title,count:Math.ceil(boss.hp),max:boss.max,focus:boss.id}
  if(e.kind==='walls') return {step:'Tor verteidigen', count:e.nodes[0].hp, max:100}
  if(e.kind==='wolves') {
    const groups=e.nodes.filter(n=>n.hp!==undefined)
    return {step:labels[groups[0].kind],count:groups.filter(n=>n.hp>0).length,max:groups.length}
  }
  if(e.kind==='triad') return {step:'Drachen trennen',count:3-living(e).filter(m=>m.role==='dragon').length,max}
  if(n) return {step:'Ritual schützen', seconds:Math.max(0,Math.ceil((n.ritual.until-now)/1000))}
  const next=tasks(e,p).filter(o=>o.usable).sort((a,b)=>p?dist(p,a)-dist(p,b):0)[0]
  if(e.kind==='robbers') max=2
  if(next) step=next.help
  else if(e.kind==='robbers' && alive(e,'carrier')) step='Träger stoppen'
  return {step,count,max, cold:p?.coldUntil>now, sick:p?.infectedUntil>now}
}

function resolve(c,e,n,p) {
  const g=c.game
  if(n.kind==='cannon') {
    const vessel=e.nodes.find(v=>v.gun===n.id)
    g.event(p,'burst',vessel)
    vessel.done=true
  }
  if(n.kind==='gate') {
    p.bag.wood-=2
    n.hp=Math.min(100,n.hp+14)
  } else {
    n.done=true
    if(n.kind==='web') {
      const victim=g.teams.characters.get(n.victim)
      if(victim?.rootUntil===n.until) victim.rootUntil=0
    } else if(n.kind!=='bones') e.progress++
  }
  if(n.kind==='mist' && p.infectedUntil>g.now && p.bag.herb>0) {
    p.bag.herb--
    p.infectedUntil=0
    train(p,'alchemy')
  }
  if(n.kind==='torch') train(p,'firemaking')
  if(n.kind==='stone' && e.progress===3) {
    e.nodes.find(o=>o.kind==='rift').done=true
    spawn(c,e,'obsidianGolem',1,'boss','Dämonenfürst',1.25)
  }
  if(n.kind==='cannon' && e.progress===2) spawn(c,e,'drowBlade',6,'boss','Piratenkapitän',2.25)
  g.event(p,'craft')
  c.credit(p, true)
  c.check(e)
}
export function interact(c,s,id) {
  const e=c.data.active, g=c.game, p=s.p
  if(!e?.nodes || e.expires<=g.now || !defenders(g,e).includes(p)) return
  const n=e.nodes.find(o=>o.id===id)
  if(!n || !tasks(e,p).some(o=>o.id===id && o.usable) || dist(p,n)>2.35 || !clearShot(g,p,n)) return
  if(n.kind==='gate' && !(p.bag.wood>=2)) return g.note(p,'Zwei Holz zum Reparieren benötigt.','bad')
  s.next=g.now+900
  if(n.kind==='stone') {
    if(e.nodes.some(o=>o.ritual)) return
    n.ritual={id:p.id,until:g.now+4000,x:p.x,z:p.z}
    return g.note(p,'Ritual schützen')
  }
  resolve(c,e,n,p)
}
export function burnNest(c,p,aim) {
  const e=c.data.active
  if(e?.kind!=='brood' || !e.nodes || !defenders(c.game,e).includes(p)) return
  const n=e.nodes.find(o=>!o.done && ['nest','web'].includes(o.kind) && dist(o,aim)<3 && clearShot(c.game,p,o))
  if(n) resolve(c,e,n,p)
}

export function onFall(c,e,m) {
  if(m.role==='carrier') node(e,'chest',m)
  if(e.kind==='bloodmoon' && m.role!=='boss' && e.progress<3 && !m.reborn)
    node(e,'bones',m,{until:c.game.now+12000,type:m.type,slot:m.slot})
}
export function missionDone(e) {
  switch(e.kind) {
    case 'wolves': return !alive(e,'boss')
    case 'robbers': return e.progress>=2 && !alive(e,'boss')
    case 'walls': return !living(e).length
    case 'triad': return !alive(e,'dragon')
    case 'pirates': return e.progress===2 && !alive(e,'boss')
    default: return e.progress>=3 && !alive(e,'boss')
  }
}

function warn(g,m,p,tech,damage,r=2.7) {
  if(!p || !m || m.stunnedUntil>g.now || m.silencedUntil>g.now || !clearShot(g,m,p)) return
  const delay=1900
  g.hazards.zones.push({x:p.x,z:p.z,r,tech:tech==='ice'?'shock':tech,ice:tech==='ice',
    source:m.id,delay,until:g.now+delay,damage})
  g.cry(m,'special')
}
const weakest = allies => allies.filter(m=>m.hp>0 && m.hp<m.max).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0]
function heal(g,m,allies) {
  const friend=weakest(allies.filter(a=>a!==m && dist(a,m)<17))
  if(!friend || m.silencedUntil>g.now || m.stunnedUntil>g.now) return
  friend.hp=Math.min(friend.max,friend.hp+Math.ceil(friend.max*0.1))
  g.event(m,'heal',friend)
}
export function reinforcement(c,e) {
  const g=c.game
  if(e.recheck>g.now || !e.members.length || e.extra>=3) return
  e.recheck=g.now+3000
  const people=g.players.filter(p=>!p.death && e.participants.includes(p.id) &&
    e.members.some(m=>m.hp>0 && dist(p,m)<28)).length
  if(people<6+(e.extra||0)*2 || living(e).length>=10) return
  const leader=living(e)[0]
  if(!leader) return
  if(e.posts) spawn(c,e,'drowScout',7+(e.extra||0))
  else {
    const pos=e.paths?along(e,6-(e.extra||0)):c.post(leader)
    c.add(e,{...pos,post:{x:pos.x,z:pos.z},type:e.paths?'drowScout':'orc',slot:0})
  }
  e.extra=(e.extra||0)+1
  e.total++
}
export function eliteTick(c,e) {
  const g=c.game
  if(e.powerAt>g.now) return
  e.powerAt=g.now+8500
  const mobs=living(e), m=mobs[0]
  if(e.kind==='stars') {
    if(!e.guarded) {
      e.guarded=true
      for(const i of [1,4]) {
        const pos=e.guardRoute[Math.round(i*(e.guardRoute.length-1)/5)]
        c.add(e,{...pos,post:pos,slot:i,type:'golem'})
      }
    }
    return
  }
  if(!m) return
  const p=g.players.find(q=>q.id===m.target)
  if(e.kind==='orcs') {
    const shaman=mobs.find(o=>o.type==='cultist')
    if(shaman) heal(g,shaman,mobs)
  }
  if(e.kind==='ghosts' && p) {
    const ghost=mobs.find(o=>o.type==='wraith')
    const behind={x:p.x-3*Math.sin(p.a),z:p.z-3*Math.cos(p.a)}
    if(ghost && !safe(behind) && dist(ghost,behind)<16 && clear(behind,nearby(behind,g.db.homes)) &&
        clearShot(g,ghost,behind) && clearShot(g,p,behind)) {
      g.event(ghost,'splash')
      ghost.track.push({x:ghost.x,z:ghost.z})
      Object.assign(ghost,behind)
      g.event(ghost,'splash')
    }
  }
  if(e.kind==='frost') warn(g,m,p,'ice',28,3.8)
  if(e.kind==='dragons' && p) {
    m.airUntil=g.now+2400
    warn(g,m,p,'fire',32,4)
  }
  if(e.kind==='arson' && e.breeze!==e.wave) {
    const source=e.lanes.find(l=>g.elements.blazes[l.id])
    const lane=source && e.lanes.find(l=>l!==source && !l.lost && !g.elements.blazes[l.id])
    if(lane && g.elements.ignite(objects[Number(lane.id.slice(1))],e.id)) {
      e.breeze=e.wave
      c.announce('blaze')
    }
  }
}

function assault(c,e,g) {
  const targets=e.nodes.filter(n=>n.hp>0)
  if(e.kind==='walls' && !(e.watchAt>g.now)) {
    e.watchAt=g.now+3500
    for(const guard of e.nodes.filter(n=>n.kind==='watch')) {
      const foe=living(e).find(m=>dist(m,guard)<14 && clearShot(g,guard,m))
      if(!foe) continue
      guard.a=Math.atan2(foe.x-guard.x,foe.z-guard.z)
      foe.hp=Math.max(1,foe.hp-9)
      g.event(guard,'arrow',foe)
    }
  }
  for(const m of living(e)) {
    if(!m.assault || m.stunnedUntil>g.now || m.target || m.peace>g.now || !targets.length) continue
    let n=targets.find(n=>n.id===m.objective)
    if(!n) {
      // Switch lanes via the clear hub, never straight through buildings.
      if(m.objective && dist(m,e)>0.4) { m.post={x:e.x,z:e.z}; continue }
      n=targets[(m.slot/2|0)%targets.length]
      m.objective=n.id
      m.post=e.posts?.[m.slot] || {x:n.x,z:n.z}
    }
    if(dist(m,n)>2.1 || m.raidAt>g.now) continue
    m.raidAt=g.now+3200
    n.hp=Math.max(0,n.hp-(m.role==='ram'?13:e.kind==='walls'?3:7))
    g.event(m,'swing',n)
  }
  const left=targets.filter(n=>n.hp>0).length
  if(left<(e.kind==='wolves'?2:1)) {
    c.finish('defeat')
    return true
  }
}
function cycle(c,e,g,people) {
  const mobs=living(e), boss=alive(e,'boss'), p=people[Math.floor(Math.random()*people.length)]
  const add=(type,role)=> {
    if(mobs.length>=9 || (e.reinforced||0)>=15) return
    const i=e.reinforced||0
    e.reinforced=i+1
    const m=spawn(c,e,type,i,role)
    mobs.push(m)
    return m
  }
  if(e.kind==='wolves' && boss) {
    g.cry(boss,'alert')
    for(let i=0;i<2;i++) add('wolf')
  }
  if(e.kind==='brood') {
    for(const n of e.nodes) if(n.kind==='nest' && !n.done) {
      const baby=add('spider')
      if(baby) Object.assign(baby,{x:n.x,z:n.z,post:{x:n.x,z:n.z}})
    }
    if(boss && p && !(p.willUntil>g.now) && clearShot(g,boss,p)) {
      p.rootUntil=Math.max(p.rootUntil||0,g.now+4000)
      node(e,'web',p,{victim:p.id,until:p.rootUntil})
      warn(g,boss,p,'shock',17)
    }
  }
  if(e.kind==='pirates') {
    for(const n of e.nodes.filter(n=>n.kind==='ship' && !n.done)) {
      const m=add('drowScout')
      if(m) { g.event(n,'arrow',m); warn(g,m,p,'shock',22) }
    }
    if(boss) warn(g,boss,p,'fire',33)
  }
  if(e.kind==='plague' || e.kind==='winter') {
    if(boss && e.progress>0 && e.progress<3 && !(boss.stunnedUntil>g.now)) {
      const n=e.nodes.find(o=>o.done)
      if(n) { n.done=false; e.progress--; g.event(boss,e.kind==='winter'?'blizzard':'splash',n) }
    }
    if(boss) warn(g,boss,p,e.kind==='winter'?'ice':'shock',32,3.6)
  }
  if(e.kind==='rift') {
    if(!boss) {
      for(let i=0;i<1+e.progress;i++) {
        const m=add(i?'cultist':'drowBlade')
        if(m) m.strike+=e.progress*3
      }
    } else warn(g,boss,p,'fire',37,4)
  }
  if(e.kind==='walls') {
    const healer=alive(e,'healer')
    if(healer) heal(g,healer,mobs)
    if(boss && p && dist(boss,p)<16) warn(g,boss,p,'shock',36)
  }
  if(e.kind==='bloodmoon' && boss) {
    boss.aspect=boss.aspect==='dragon'?'lich':'dragon'
    if(p && dist(boss,p)<16 && clearShot(g,boss,p)) {
      const before=p.hp
      g.hurt(p,25,boss,true,0.35)
      boss.hp=Math.min(boss.max,boss.hp+Math.max(0,before-p.hp))
      g.event(boss,'drain',p)
    }
  }
  if(e.kind==='triad') {
    const dragons=mobs.filter(m=>m.power)
    const fallen=['fire','ice','air'].filter(key=>!dragons.some(m=>m.power===key))
    dragons.forEach((m,i)=>{
      if(dragons.some(a=>a!==m && dist(a,m)<9)) heal(g,m,dragons.filter(a=>dist(a,m)<9))
      const q=people[i%people.length]
      if(!q) return
      for(const power of [m.power,...fallen]) {
        if(power==='air') {
          for(const other of people.filter(a=>dist(q,a)<6).slice(0,4)) warn(g,m,other,'shock',22,1.9)
        } else warn(g,m,q,power,power==='fire'?36:25,power==='fire'?3.6:2.6)
      }
    })
  }
}

// Never simulate missed waves or attacks after a restart.
export function eventTick(c,e) {
  const g=c.game
  if(e.pulse>g.now) return
  e.pulse=g.now+250
  const people=defenders(g,e)
  reinforcement(c,e)
  for(const n of e.nodes) {
    if(n.ritual) {
      const owner=people.find(p=>p.id===n.ritual.id)
      if(!owner || dist(owner,n.ritual)>0.8 || dist(owner,n)>2.35 || owner.stunnedUntil>g.now) delete n.ritual
      else if(n.ritual.until<=g.now) {
        delete n.ritual
        resolve(c,e,n,owner)
        if(c.data.active!==e) return
      }
    }
    if(n.until<=g.now && !n.done && n.kind==='bones' && e.progress<3 && living(e).length<10)
      spawn(c,e,n.type,n.slot,'undead',undefined,0.72,{reborn:true})
  }
  e.nodes=e.nodes.filter(n=>!(n.until<=g.now))
  if(e.kind==='robbers') {
    for(const m of living(e)) if(m.runner && !m.target && !(m.rootUntil>g.now)) {
      m.fled=Math.min(1,(m.fled||0.18)+(m.slow>g.now?0.001:0.0025))
      m.post=along(e,m.slot,m.fled)
      if(m.fled===1 && dist(m,m.post)<1) {
        m.hp=0
        e.escaped=(e.escaped||0)+1
        if(e.escaped>=2) return c.finish('defeat')
      }
    }
  }
  if(['walls','wolves','pirates'].includes(e.kind) && assault(c,e,g)) return
  if(e.kind==='winter') for(const p of people) {
    if(e.nodes.some(n=>n.done && dist(n,p)<5)) p.coldUntil=0
    else if(!(p.willUntil>g.now)) {
      p.coldUntil=g.now+1500
      p.slow=Math.max(p.slow||0,g.now+850)
    }
  }
  if(e.kind==='plague') for(const p of people) {
    if(e.nodes.some(n=>!n.done && dist(n,p)<5) && !(p.immunityUntil>g.now)) p.infectedUntil=g.now+8000
  }
  if(e.nextPower<=g.now) {
    e.nextPower=g.now+(e.kind==='triad'?7500:e.kind==='walls'?6000:14500)
    cycle(c,e,g,people)
  }
  c.check(e)
}
