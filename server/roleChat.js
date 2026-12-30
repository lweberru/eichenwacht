import { mastery } from '../client/masteries.js'
import { intentBody } from './intentLanguage.js'
import { modelLanguages, languageOrDefault } from '../client/languages.js'
import { rank } from '../client/progression.js'
import { teamRole, qualified } from './teamRoles.js'
import { askCompanion } from './agentTeamPlans.js'
import { normalize, teamAddress } from './teamAddress.js'

const labels = {
  tank:['Tank','tank'], heal:['Heilung','healer'], damage:['Schaden','damage'],
}
const roles = Object.keys(labels)
const terms = {
  heal:/\b(heilung|heil(?:e|t|st|en|er|ers|erin)|heals?|healer|healing)\b/,
  tank:/\b(tank(?:e|st|t|en|ing|s)?|front|vorne|verspotten|aggro)\b/,
  damage:/\b(dps|dd|schaden|damage)\b/,
}
const general = /^(?:wer macht was|wer ubernimmt welche rolle|wie (?:teilen|verteilen) wir (?:die |uns )?rollen(?: auf)?|rollen (?:verteilen|aufteilen)|who does what|who takes which role|assign roles)$/
const status = /^(?:rollen|rollen anzeigen|rollenverteilung|wer hat welche rolle|welche rollen haben wir|roles|show roles|team roles)$/
const intent = /\b(wer|kannst|konntest|wurdet|kann|willst|mochtest|macht|mach|bitte|ubernimm\w*|konzentrier\w*|wir brauchen|du|ihr|who|can|could|will|would|please|you|we need|focus)\b/
const veto = /\b(nicht|kein\w*|nie|falls|wenn|ob|warum|wieso|not|never|don t|dont|if|why)\b/
const own = /^(?:ich (?:heile|tanke|bin (?:der |die )?(?:tank|heiler|heilerin|dd)|(?:mache|mach) (?:schaden|dps)|ubernehme (?:die |den )?(?:heilung|tank|schaden|front))|i (?:ll |will )?(?:heal|tank|dps|do damage))$/
const names = (g,party,en) => party.flatMap(p => {
  const key = teamRole(g,p)
  return key ? [p.name+' · '+labels[key][Number(en)]] : []
}).join(' / ')

function requested(body, direct) {
  if (general.test(body)) return roles
  if (veto.test(body) || /\b(mich|dich heilen|heal me|heal yourself)\b/.test(body)) return []
  if (!intent.test(body) && !(direct && /^(heil(?:e|en)?|tank(?:e|en)?|dps|schaden|heal|damage)$/.test(body))) return []
  return roles.filter(key => terms[key].test(body))
}

// Only an explicit, legal vote changes a role. No free-text reply can promise
// it on behalf of someone else. Resolve simultaneous offers in a stable order.
export function discussRoles(g, sender, agents, roster, text, en, current, reply) {
  const input = intentBody(normalize(text), sender.lang), {p} = sender, team = p.team
  if (!team) return false
  const report = () => reply(agents[0],names(g,roster,en) ||
    (en ? 'No roles agreed yet.' : 'Wir haben noch keine Rollen vereinbart.'))
  if (status.test(input)) { report(); return true }
  if (/^(ich gebe meine rolle ab|i give up my role)$/.test(input)) {
    delete sender.teamRole
    report()
    return true
  }
  if (own.test(input) && !text.includes('?')) {
    const key = roles.find(k => terms[k].test(input))
    const occupant = key !== 'damage' && roster.find(q => q !== p && teamRole(g,q) === key)
    if (!qualified(p,key)) reply(agents[0],en ? 'Check your weapon and supplies first.' : 'Prüfe zuerst deine Waffe und Vorräte.')
    else if (occupant && !occupant.automated) report()
    else {
      if (occupant) delete g.online.get(occupant.id).teamRole
      sender.teamRole = {team,key}
      report()
    }
    return true
  }
  const requests = new Map()
  // Keep the comma following a spoken name. Split independent requests only.
  if (!general.test(input) && !roles.some(k=>terms[k].test(input))) return false
  const whole = teamAddress(text,roster)
  const parts = text.split(/(?:[.;!?]+|,?\s+(?:und|and|et|y)\s+|,\s*(?=\p{Lu}))/u).filter(s=>s.trim())
  for (const part of parts) {
    const address = teamAddress(part,roster)
    if (address.ambiguous || address.mentioned && !address.ids.size) continue
    const keys = requested(intentBody(address.body,sender.lang), address.ids.size > 0)
    if (!keys.length) continue
    for (const r of agents) {
      const ids = address.ids.size ? address.ids : whole.ids
      if (ids.size && !ids.has(r.s.p.id)) continue
      requests.set(r,[...new Set([...(requests.get(r)||[]),...keys])])
    }
  }
  if (!requests.size) return false
  return negotiate(g,sender,requests,roster,text,en,current,reply)
}

async function negotiate(g,sender,requests,roster,text,en,current,reply) {
  const {p} = sender, team = p.team
  const feedback = line => reply(requests.keys().next().value,line)
  const model = g.agents.teamDecision || g.agents.converse
  const ready = [...requests.keys()].filter(r => !r.speaking && !r.s.p.death)
  if (!ready.length || sender.roleAt > g.now) {
    feedback(en ? 'Give us a moment.' : 'Gib uns kurz Zeit.')
    return true
  }
  sender.roleAt = g.now + 1800
  const before = roster.map(q=>teamRole(g,q))
  const directed = requests.size === 1 && teamAddress(text,roster).ids?.size === 1
  const offers = ready.map(r => {
    const q = r.s.p
    const allowed = requests.get(r).filter(key => qualified(q,key) &&
      (key === 'damage' || !roster.some(other => other !== q && teamRole(g,other) === key && !(directed && other.automated))))
    return {r,q,allowed}
  }).filter(entry=>entry.allowed.length)
  if (!offers.length) {
    const taken = names(g,roster,en)
    feedback((en ? 'No one available for that role.' : 'Dafür ist gerade niemand frei oder ausgerüstet.') + (taken ? ' '+taken : ''))
    return true
  }
  for (const {r} of offers) r.speaking = true
  try {
    await Promise.all(offers.map(async entry => {
      const {r,q,allowed} = entry
      if (model) entry.result = await askCompanion(model,{
        rollenfrage:true, kanal:'team', sprache:modelLanguages[languageOrDefault(sender.lang)], teamnachricht:text,
        name:q.name, geschichte:r.profile.story, persönlichkeit:r.profile.traits, rolle:r.profile.profile,
        spezialisierung:q.mastery?.plan, waffe:q.weapon, rang:rank(q,q.weapon), mana:Math.floor(q.mp), heilkräuter:q.bag.herb || 0,
        team:roster.map((p,i)=>({name:p.name,waffe:p.weapon,vereinbart:before[i]})),
        erlaubt:['none',...allowed],
      })
    }))
    const live = g.teams.members(p)
    if (p.team !== team || live.length !== roster.length ||
        roster.some((q,i)=>live[i] !== q || teamRole(g,q) !== before[i]) ||
        offers.some(({r,q})=>!current(r) || q.death)) return true
    let heard = false
    for (const key of roles) {
      const volunteers = offers.filter(({q,result})=>result?.vote === key && qualified(q,key))
      const value=q=>rank(q,q.weapon)+(key==='damage'?0:mastery(q,key==='heal'?'light':'guard')/4)
      volunteers.sort((a,b)=>value(b.q)-value(a.q))
      for (const {r,result} of key === 'damage' ? volunteers : volunteers.slice(0,1)) {
        if (key !== 'damage') {
          const prior = roster.find(p => p !== r.s.p && teamRole(g,p) === key)
          if (prior) delete g.online.get(prior.id).teamRole
        }
        r.s.teamRole = {team,key}
        reply(r,labels[key][Number(en)]+' · '+result.say.slice(0,220))
        heard = true
      }
    }
    const declined = offers.find(e=>e.result?.vote === 'none')
    if (declined) {
      reply(declined.r,declined.result.say)
      heard = true
    }
    if (!heard) feedback(en ? 'No agreement yet.' : 'Noch keine Zusage. Frag uns gleich noch einmal.')
  } finally {
    for (const {r} of offers) r.speaking = false
  }
  return true
}
