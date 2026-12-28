import { relationship } from './agentBonds.js'
import { combatTime } from '../client/survival.js'
import { dist } from '../client/world.js'
import { invisible } from './karma.js'

// A named request authorizes exactly one private note on the next login.
// Only the request time and language survive, no player text or public chat.
export function letter(g, r, sender, text, en) {
  const cancel = ['keine post','cancel letter','no mail'].includes(text)
  if (!cancel && !['schreib mir','schreib mir einen brief','write to me','send me a letter'].includes(text)) return
  const p = sender.p
  const b = r.profile.bonds?.find(o=>o.id===p.id)
  if (cancel) {
    if (b) delete b.letter
    return en?'The letter is cancelled.':'Der Brief ist abbestellt.'
  }
  if (!b || relationship(r.profile,p.id,g.now).value <= 0)
    return en?'Let us get to know each other first.':'Lass uns erst einmal gemeinsam etwas erleben.'
  if (b.letterAt && b.letterAt+86400000>g.now)
    return en?'One letter per day is enough.':'Ein Brief am Tag reicht doch.'
  b.letter={until:g.now+86400000,en}
  return en?'I will leave you a note.':'Ich hinterlege dir einen Brief.'
}

export function deliverLetters(g,p) {
  if (p.automated || g.arena) return
  let delivered=0
  for (const [key,a] of Object.entries(g.agents.profiles)) {
    const b=a.bonds?.find(o=>o.id===p.id)
    if (!b?.letter) continue
    const {until,en,lang}=b.letter
    delete b.letter
    const author=g.db.players[key]
    if (until<g.now || !author || relationship(a,p.id,g.now).value<=0) continue
    const thanks=b.thanks>0
    const line=thanks ? (en?'Your healing meant a lot to me. Thank you.':'Danke für deine Heilung. Das vergesse ich dir nicht.') :
      (en?'I remember our victory. Shall we fight together again?':'Ich denke noch an unseren Sieg. Ziehen wir wieder gemeinsam los?')
    const localized=lang==='fr'
      ? 'Lettre de '+author.name+' (IA) · '+(thanks?'Merci pour tes soins. Je ne les oublierai pas.':'Je repense à notre victoire. On repart ensemble ?')
      : lang==='es'
        ? 'Carta de '+author.name+' (IA) · '+(thanks?'Gracias por curarme. No lo olvidaré.':'Recuerdo nuestra victoria. ¿Volvemos a luchar juntos?')
        : (en?'Letter from ':'Brief von ')+author.name+(en?' (AI) · ':' (KI) · ')+line
    g.note(p,localized,'sys')
    b.letterAt=g.now
    delivered++
  }
  return delivered
}

// Invite just one familiar free agent, without changing another party's goals.
export function meetForMusic(g,r,inn) {
  const {p}=r.s
  for(const other of g.agents.active.values()) {
    const {s}=other,q=s.p
    if (other===r || q.team || q.room || q.trip || q.death || q.jail || q.mount || q.boat ||
        q.karma<0 || q.hidden>g.now || invisible(q,g.now) || s.match || s.away || s.invite ||
        s.work?.until>g.now || s.art || other.visit || other.companion || other.mission ||
        other.speaking || other.guided || other.profile.retrieval || other.innAt>g.now ||
        combatTime(q,g.now) || dist(q,p)>12 || dist(q,inn)>18) continue
    if (!(relationship(r.profile,q.id,g.now)?.value>0) ||
        !(relationship(other.profile,p.id,g.now)?.value>0)) continue
    other.visit={inn,until:g.now+15000,friend:p.id}
    r.visit.friend=q.id
    other.innAt=g.now+240000
    return
  }
}
