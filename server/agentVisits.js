import { venues } from '../client/provinces.js'
import { walkInside } from '../client/estate.js'
import { dist } from '../client/world.js'
import { depthAt } from '../client/depths.js'
import { combatTime } from '../client/survival.js'
import { concealed } from './karma.js'
import { approach, halt } from './navigation.js'
import { t } from './language.js'

// Only the host's actual room can be selected. Never use indoor coordinates
// as an outdoor destination or trust an id proposed by the language model.
export function doorway(g,q) {
  const room = q.room
  if (room?.kind === 'inn') return venues.find(v=>v.kind==='inn' && v.id===room.venue)
  if (room?.id && !room.venue && !room.royal) return g.housing.find(room.id)
}
const locked = 'Mir fehlt das Zutrittsrecht zu diesem Haus.'
const damaged = 'Das Haus muss erst repariert werden.'
const busy = 'Ich kann gerade nicht hineinkommen.'
const gone = 'Wir haben uns an der Tür verpasst.'
export const coming = 'Ich komme zu dir hinein.'

// Only used when there is no intent service. The model can interpret free wording.
export function asksInside(text) {
  if (/\b(nicht|kein|never|don't|pas|no)\b/i.test(text) && !/\bwillst du nicht (?:mit )?rein/i.test(text)) return false
  return /\b(komm(?:t|st)? (?:du |ihr |bitte |doch |auch |mit |nicht )*(?:rein|hinein|herein|zu mir)|willst du (?:nicht |mit |auch )*(?:rein|reinkommen|hinein)|come (?:on |with me )?(?:in|inside)|viens (?:avec moi|dedans)|entre donc|ven (?:adentro|dentro)|entra conmigo)\b/i.test(text)
}

export function visitObstacle(g,r,host,door) {
  const {s} = r, p = s.p, q = host.p
  if (!door || doorway(g,q)!==door || g.online.get(q.id)!==host || host.away || host.match ||
      q.jail || q.death || q.trip || concealed(g,q)) return gone
  if (door.kind!=='inn') {
    if (!g.housing.access(p,door)) return locked
    if (door.wear>=4) return damaged
  }
  if (r.guest && r.guest.host!==host || s.away || s.match || p.death || p.jail || p.trip || p.boat || p.room || depthAt(p) ||
      s.art || s.taming || s.work?.until>g.now || p.stunnedUntil>g.now || r.profile.retrieval ||
      r.mission && r.mission.caller!==q.id || concealed(g,p) || combatTime(p,g.now)) return busy
}

export function visitFacts(g,r,host) {
  const p = r.s.p, q = host?.p, guild = p.guild && g.guilds.find(p.guild)
  const hall = guild && g.guilds.hall(guild)
  const door = q && doorway(g,q)
  const together = door && doorway(g,p)===door
  return {
    gilde:guild ? {mitglied:true, gleicheGilde:p.guild===q?.guild, gildenhaus:!!hall,
      besuchBelegt:hall ? r.profile.lastHall===hall.id : undefined} : undefined,
    innen:p.room ? p.room.kind==='inn' ? 'Wirtshaus' : hall && hall.id===p.room.id ? 'Gildenhaus' : 'Gebäude' : undefined,
    besuch:door ? {ort:door.kind==='inn'?'Wirtshaus':door===hall?'Gildenhaus':'Haus', zusammen:!!together,
      zugang:door.kind==='inn'||g.housing.access(p,door),
      hindernis:together ? undefined : visitObstacle(g,r,host,door)} : undefined,
  }
}

export function inviteInside(g,r,host,door,channel) {
  if (visitObstacle(g,r,host,door)) return false
  if (channel==='private' && dist(r.s.p,door)>door.r+12) return false
  if (channel!=='private' && (!['team','guild'].includes(channel) || !host.p[channel] ||
      host.p[channel]!==r.s.p[channel])) return false
  halt(g,r)
  delete r.mission
  delete r.itinerary
  r.companion = r.visit = null
  r.guest = {host,door,channel,group:host.p[channel],until:g.now+180000}
  r.next = r.restUntil = 0
  r.task = door.kind==='inn' ? 'Geht ins Wirtshaus' : 'Geht zum Hausbesuch'
  return true
}

function notify(g,host,p,line) {
  if (g.online.get(host.p.id)===host && !host.away) g.note(host.p,p.name+' · '+t(line,host.lang),'sys')
}

// The entrance is the same for everyone. Step aside using regular movement
// and furniture collisions, so the two characters do not stand in each other.
function makeRoom(g,s,host) {
  const {p}=s
  const guests = g.housing.occupants(g.housing.find(p.room.id))
  for (const dx of [1.32,-1.32,0]) {
    const dz = dx ? -.7 : -1.5
    const spot = {x:p.x+dx,z:p.z+dz}
    const trial = {x:p.x,z:p.z,room:p.room}
    walkInside(trial,dx,dz)
    if (dist(trial,spot)>.01 || guests.some(q=>q!==p && dist(spot,q)<1.1)) continue
    const facing = Math.atan2(host.p.x-spot.x,host.p.z-spot.z)
    g.handle(s,{op:'move',dx,dz,...spot,stop:.1,facing})
    break
  }
}

export function guestVisit(g,r) {
  const {s,guest} = r, p = s.p
  if (!guest) {
    // An interrupted visit (e.g. a restart) has no surviving invitation.
    if (!p.room?.id || p.room.venue || p.room.royal) return false
    g.handle(s,{op:'exit'})
    return true
  }
  const {host,door,channel,group} = guest
  const valid = g.online.get(host.p.id)===host && !host.away && !host.match &&
    doorway(g,host.p)===door && (channel==='private' || host.p[channel]===group && p[channel]===group)
  if (guest.entered) {
    if (valid && g.now<guest.until && doorway(g,p)===door &&
        (door.kind==='inn' || g.housing.access(p,door) && door.wear<4)) {
      if (door.kind==='inn') return false // normal seat selection
      r.task = 'Zu Besuch im Haus'
      return true
    }
    halt(g,r)
    if (doorway(g,p)===door) g.handle(s,{op:'exit'})
    delete r.guest
    r.visit = null
    return true
  }
  const stop = reason => {
    delete r.guest
    halt(g,r)
    if (valid) notify(g,host,p,reason)
    return false
  }
  const reason = visitObstacle(g,r,host,door)
  if (!valid || reason || g.now>=guest.until) return stop(reason || gone)
  if (!approach(g,r,door,door.r+1.85)) return true
  g.handle(s,door.kind==='inn' ? {op:'act',key:0,id:door.id} : {op:'enter',item:door.id})
  if (doorway(g,p)!==door) return stop(busy)
  guest.entered = true
  guest.until = g.now+120000
  if (door.kind==='inn') r.visit={inn:door,friend:host.p.id,until:guest.until,seatUntil:g.now+5000}
  else {
    if (p.guild && door.stone?.id===p.guild) r.profile.lastHall=door.id
    makeRoom(g,s,host)
  }
  return true
}
