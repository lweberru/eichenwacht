import { modelLanguages, languageOrDefault } from '../client/languages.js'
import { camps } from '../client/frontier.js'
import { dist } from '../client/world.js'
import { maxima, rank } from '../client/progression.js'
import { combatTime } from '../client/survival.js'
import { normalize } from './teamAddress.js'
import { relationship } from './agentBonds.js'
import { danger } from './agentDefeat.js'
import { huntReady, sameDefeat } from './agentHunts.js'
import { askCompanion } from './agentTeamPlans.js'
import { teamLimit } from './teams.js'
import { concealed } from './karma.js'

const invitation = [
  /^wer (?:von euch )?(?:mag|mochte|moechte|will|wurde|kann|kommt|geht|hat lust|hat zeit|begleitet|hilft|ist (?:mit )?dabei)\b/,
  /^(?:hat |kommt |mag |will |mochte |kann )?(?:jemand|wer) (?:lust|zeit|mit|helfen|zum|zur|ins)\b/,
  /^(?:habt ihr |hast du )?lust (?:auf|zu|mit|ins)\b/,
  /^(?:kommst du|kommt ihr|magst du|konnt ihr|kannst du|wollen wir|willst du|wollt ihr|begleitest du|begleitet ihr)\b/,
  /^(?:who (?:wants|would like|can|will|is coming|is up)|anyone (?:want|wants|up|coming|for|interested)|want to|would you|will you|shall we|let s)\b/,
]
const negative = /\b(nicht|kein\w*|nie|ohne|statt|spater|morgen|wenn|oder|not|don t|dont|never|no|later|tomorrow|instead|if|or)\b/
const orcs = /\bor[ck](?:s|en)? ?(?:lager|camp|camps)\b/

export function campCall(id) {
  const camp = camps.find(c => 'camp:' + c.id === id)
  if (camp) return { id, kind:'camp', name:'Orklager · ' + camp.name, goal:camp, camp:true }
}

// Resolve the destination once from the caller's position. Never take a
// coordinate, target id or command from model output.
export function regionPlan(g, sender, input, goals, occasion) {
  const offer = sender.regionOffer
  if (offer?.until > g.now && offer.team === sender.p.team && !negative.test(input)) {
    const argument = /^(?:ich heile (?:dich|euch)|ich kann (?:dich|euch) heilen|i can heal|i ll heal)\b/.test(input)
      ? 'Heilung angeboten' : /^(?:komm schon|kommt schon|uberleg es dir|wir schaffen das|come on|we can do it)\b/.test(input)
        ? 'Erneut abwägen' : null
    if (argument) return { ...campCall(offer.id), offer, argument }
  }
  input = input.replace(/^(?:(?:hallo|hey|hi|also|na|leute|zusammen|team|hello|everyone) )+/,'')
  const proposal = input.replace(/^.*\b(wer (?:von euch )?(?:mag|mochte|moechte|will|kommt|ist dabei)|who wants)\b/,'$1')
  if (!invitation.some(re => re.test(proposal))) return
  const named = camps.filter(c => (' '+input+' ').includes(' '+normalize(c.name)+' '))
  const targets = goals.filter(o => o.names.some(n => (' '+input+' ').includes(' '+n+' ')))
  const camp = named.length || orcs.test(input)
  const kind = targets[0]?.kind || (/\b(weltboss|world boss|boss)\b/.test(input) ? 'boss' :
    /\b(weltereignis|ereignis|event)\b/.test(input) ? 'event' : null)
  const accompany = /\b(mitkommen|mitgehen|mitmachen|dabei|begleitet|begleiten|begleitest|helfen|hilft|join|come|coming|help|go|along)\b/.test(input) ||
    /\bmit(?:$| (?:mir|uns|zum|zur|nach|ins|in den|zu|gegen)\b)/.test(input)
  if (!camp && !kind && !accompany) return
  if (!accompany && !/\b(zum|zur|ins|auf|gegen|angreifen|bekampfen|gehen|los|to|for|at|attack|fight|raid)\b/.test(input)) return { skip:true }
  if (negative.test(input) || named.length > 1 || targets.length > 1 || (camp && kind)) return { skip:true }
  if (camp) {
    const goal = named[0] || camps.reduce((a,b) => dist(sender.p,a) <= dist(sender.p,b) ? a : b)
    return campCall('camp:'+goal.id)
  }
  if (kind) {
    const call = occasion(g,kind)
    if (!call || (targets.length && targets[0].title !== (call.boss ? call.goal.title : call.name)))
      return { unavailable:true }
    return { ...call, kind }
  }
  return { kind:'follow', name:'Den Rufenden begleiten' }
}

function available(g, sender, r, plan) {
  const p = r.s.p
  if ((p.team && p.team !== sender.p.team) || r.mission || r.sideHunt || r.profile.retrieval ||
      r.s.art || r.s.taming || combatTime(p,g.now) || p.hp < maxima(p).hp*.45 || p.sp < 8 ||
      g.teams.applications.has(p.id) || r.s.invite || concealed(g,sender.p)) return false
  if (plan.boss) return r.bossWarning !== plan.id && huntReady(p) && !sameDefeat(g,p,plan.goal)
  return true
}

export async function discussRegion(g,sender,candidates,plan,direct,current,reply,validGoal) {
  const en = sender.lang === 'en'
  const note = () => g.note(sender.p,'Auf deinen Ruf hat sich gerade niemand gemeldet.','sys')
  if (plan.unavailable) return g.note(sender.p,'Dieses Ziel ist gerade nicht aktiv.','sys')
  const listeners = plan.offer ? candidates.filter(r => plan.offer.declined.has(r)) : candidates
  if (!listeners.length) return
  if (sender.nextRegionPlan > g.now && !plan.offer) return g.note(sender.p,'Bitte warte kurz vor dem nächsten Regionsruf.','sys')
  sender.nextRegionPlan = g.now + 6000
  const model = g.agents.regionDecision || g.agents.converse
  const group = listeners.filter(r => current(r) && !r.speaking && !(r.s.chatAt > g.now)).slice(0,4)
  if (!model || !group.length) return note()
  const team = sender.p.team
  // Only an explicit refusal can be reconsidered, once, in the same local
  // audience. The WeakSet retains neither a departed character nor any text.
  const offer = plan.camp && !plan.offer ?
    { id:plan.id, team, until:g.now+90000, declined:new WeakSet() } : undefined
  sender.regionOffer = offer
  let answered = false
  await Promise.all(group.map(async r => {
    const {profile:a, revision, s:{p}} = r
    const party = p.team
    const canJoin = available(g,sender,r,plan)
    const situation = {
      kanal:'region', sprache:modelLanguages[languageOrDefault(sender.lang)], name:p.name, geschichte:a.story,
      persönlichkeit:a.traits, rolle:a.profile, haltung:a.ethic, aufgabe:r.intent,
      beziehung:relationship(a,sender.p.id,g.now)?.status, direktAngesprochen:direct,
      frage:plan.argument ? 'Bleibst du bei deiner Absage?' : 'Möchtest du mitkommen?',
      nachfrage:plan.argument, ziel:plan.name, gefahr:plan.goal?.level,
      entfernung:plan.goal && Math.round(dist(p,plan.goal)), rang:rank(p,p.weapon),
      lebenProzent:Math.round(100*p.hp/maxima(p).hp), ausdauer:Math.floor(p.sp),
      schlechteErfahrung:!!(plan.goal && danger(a,plan.goal,g.now)),
      anderesTeam:!!party && party !== team, bereitsVerabredet:!!r.mission,
      erlaubt:canJoin ? ['none','join'] : ['none'],
    }
    r.speaking = true
    try {
      const result = await askCompanion(model,situation)
      if (!result || result.silent || !current(r) || r.revision !== revision ||
          sender.p.team !== team || p.team !== party || !validGoal()) return
      const join = result.vote === 'join'
      if (join && !available(g,sender,r,plan)) return
      if (!reply(r,result.say)) return
      answered = true
      if (!join) {
        offer?.declined.add(r)
        return
      }
      r.mission = { caller:sender.p.id, team:party, channel:'region', kind:plan.kind,
        target:plan.id, until:g.now+300000, en }
      r.revision++
      r.restUntil = 0
      r.companion = null
      r.next = g.now
    } finally {
      r.speaking = false
    }
  }))
  if (!answered && g.online.get(sender.p.id) === sender && !sender.away && group.some(current)) note()
}

// A request to be invited is the reverse of asking companions to follow.
// Match the normalized, addressed body before generic destination planning.
export function asksForInvite(body) {
  const line = body.replace(/^(?:(?:hallo|hey|hi|leute|bitte|hello|please|bonjour|salut|hola|por favor) )+/,'')
  if (/\b(nicht|kein\w*|nie|spater|morgen|wenn|not|don t|dont|never|later|if|no|pas|jamais|nunca|sin)\b/.test(line)) return false
  if (/\b(?:aufnehmen|einladen)\b/.test(line) && !/\bmich\b/.test(line)) return false
  return [
    /^(?:(?:konnt|konntet|wollt|wurdet) ihr|(?:kannst|konntest|willst|wurdest) du|kann (?:mich )?(?:jemand|wer)) (?:bitte )?(?:mich )?(?:bitte )?(?:ins? |in (?:euer|dein|das|die) )?(?:(?:team|gruppe) )?(?:aufnehmen|einladen)\b/,
    /^(?:nehmt|nimm|lad(?:e|et|t)?|ladst|nimmst) (?:ihr |du )?(?:bitte )?mich (?:bitte )?(?:(?:in |ins |in die |in das |in euer |in dein |in eure |in deine )?(?:team|gruppe) )?(?:bitte )?(?:auf|ein)\b/,
    /^(?:kann|darf|konnte|durfte) ich (?:bitte )?(?:bei euch (?:mitmachen|mitspielen|mit ins team)|(?:mit )?(?:ins|in (?:euer|dein|das|die|eure|deine)|eurem|deinem|der) (?:team|gruppe))\b/,
    /^(?:nehmt|nimm|holt|hol) mich (?:bitte )?(?:mit )?(?:ins|in (?:euer|dein|das|die|eure|deine)) (?:team|gruppe)(?: bitte)?$/,
    /^(?:wer (?:nimmt|ladt) mich |ich mochte (?:gerne )?)(?:bitte )?(?:ins|in (?:euer|das|die|eure)) (?:team|gruppe)\b/,
    /^(?:(?:can|could|would) (?:you|someone|anyone) )?(?:please )?(?:invite me|add me to (?:the |your )?(?:party|team|group))\b|^(?:can|may|could) i (?:please )?join (?:you|your (?:party|team|group)|the (?:party|team|group))\b/,
    /^(?:invite[sz]? moi|(?:peux tu|pouvez vous) m inviter|(?:puis je|je peux) rejoindre (?:votre|ton|le|l) (?:groupe|equipe))\b/,
    /^(?:invita(?:d)?me|(?:puedes|podeis) invitarme|puedo (?:unirme|entrar) (?:al|en el|a vuestro|a tu) (?:equipo|grupo))\b/,
  ].some(re=>re.test(line))
}

export async function discussInvite(g,sender,candidates,current,reply) {
  const caller=sender.p
  const note=text=>{
    if (g.online.get(caller.id)===sender && !sender.away) g.note(caller,text,'sys')
  }
  const fallback=()=>note('Keine Einladung erhalten. Unter Team kannst du Gruppen in der Nähe anfragen.')
  if (caller.team) return note('Du bist bereits in einem Team.')
  if (sender.invite?.until>g.now) return note('Unter Team wartet bereits eine Einladung.')
  if (sender.nextRegionPlan>g.now) return note('Bitte warte kurz vor dem nächsten Regionsruf.')
  sender.nextRegionPlan=g.now+6000
  const canInvite=r=>{
    const {s}=r
    return current(r) && !concealed(g,caller) && g.teams.canInvite(s,sender) &&
      !(s.invitedAt>g.now) && !(s.invite?.until>g.now) && !g.teams.applications.has(s.p.id) &&
      (!s.p.team || g.teams.contact(sender,s.p.team)?.leader===s)
  }
  const nearby=candidates.filter(r=>current(r) && g.teams.canInvite(r.s,sender))
  const teams=nearby.filter(r=>r.s.p.team)
  const r=(teams.length?teams:nearby).find(r=>!r.speaking && canInvite(r))
  if (!r) {
    if (teams.length && teams.every(r=>g.teams.groups[r.s.p.team]?.length>=teamLimit))
      return note('Die angesprochenen Teams sind voll.')
    return fallback()
  }
  const model=g.agents.regionDecision || g.agents.converse
  if (!model) return fallback()
  const {s,profile:a,revision}=r
  const party=s.p.team
  r.speaking=true
  try {
    const result=await askCompanion(model,{
      kanal:'region',sprache:modelLanguages[languageOrDefault(sender.lang)],name:s.p.name,
      geschichte:a.story,persönlichkeit:a.traits,rolle:a.profile,haltung:a.ethic,aufgabe:r.intent,
      beziehung:relationship(a,caller.id,g.now)?.status,teamgröße:party?g.teams.groups[party].length:1,
      imKampf:!!combatTime(s.p,g.now),erlaubt:['none','team'],
      frage:'Eine Person in der Nähe bittet dich um Aufnahme. Möchtest du sie einladen?',
    })
    if (caller.team || sender.invite?.until>g.now) return
    if (!result || result.silent || !canInvite(r) || party!==s.p.team || revision!==r.revision) return fallback()
    if (result.vote==='team') {
      g.handle(s,{op:'team',action:'invite',id:caller.id})
      if (sender.invite?.owner!==s.p.id) return fallback()
      r.invitedAt=g.now
      g.agents.invited.set(caller.id,g.now+900000)
      reply(r,result.say)
    } else if (!reply(r,result.say)) fallback()
  } finally {
    r.speaking=false
  }
}
