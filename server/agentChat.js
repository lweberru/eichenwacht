import { combatTime } from '../client/survival.js'
import { blocked } from './contacts.js'
import { bossConcern, huntReady, sameDefeat } from './agentHunts.js'
import { teamLimit } from './teams.js'
import { supportProblem } from './combat.js'
import { agentKnowledge } from './agentKnowledge.js'
import { asksInside, doorway, visitFacts, inviteInside, visitObstacle, coming } from './agentVisits.js'
import { freeConversation } from './freeConversation.js'
import { t } from './language.js'
import { intentBody } from './intentLanguage.js'
import { modelLanguages, languageOrDefault } from '../client/languages.js'
import { campCall, regionPlan, discussRegion, asksForInvite, discussInvite } from './agentRegionPlans.js'
import { teamRole } from './teamRoles.js'
import { discussRoles } from './roleChat.js'
import { normalize, teamAddress } from './teamAddress.js'
import { teamQuestion, discussTeamPlan, recentDiscussion } from './agentTeamPlans.js'
import { halt } from './navigation.js'
import { letter } from './agentFriends.js'
import { greeting } from './agentBonds.js'
import { parseReply } from './agentReply.js'
import { maxima } from '../client/progression.js'
import { spellMana, activeEnchants } from '../client/enchanting.js'
import { dist, zone, spells } from '../client/world.js'
import { depthAt } from '../client/depths.js'
import { events } from '../client/events.js'
import { bosses } from '../client/finds.js'
import { english } from '../client/english.js'
import { hasCommand } from '../client/commands.js'
import { sameRegion } from './region.js'
import { concealed } from './karma.js'
import { sendChat } from './translation.js'

// Capture the group id, but check membership and distance again on delivery.
export function channelAudience(sender, channel) {
  const p = sender.p, id = p[channel]
  if (channel === 'team' || channel === 'guild')
    return (reader) => !!id && p[channel] === id && reader.p[channel] === id
  return reader => reader === sender || sameRegion(sender, reader)
}

export function occasion(g, kind) {
  const boss = g.hunts.boss
  if (kind !== 'event' && boss?.hp > 0 && boss.until > g.now)
    return { id: boss.id, name: 'Weltboss · ' + boss.title, goal: boss, boss: true }
  const e = g.events.data.active
  if (kind !== 'boss' && e && e.expires > g.now)
    return { id: e.id, name: events[e.kind].title, goal: e, event: e }
}

const namedGoals = [
  ...Object.values(events).map(({ title }) => ['event', title]),
  ...Object.values(bosses).map((title) => ['boss', title]),
].map(([kind, title]) => ({
  kind, title,
  names: [title, english[title] || t(title,'en'), t(title,'fr'), t(title,'es'),
    ...(kind === 'boss' ? ['fr','es'].map(lang => t('Weltboss · ' + title, lang).split(' · ').at(-1)) : []),
  ].filter(Boolean).map((s) => normalize(s).replace(/^(der |the |le |la |el )/, '')),
}))

// A world call may wake up a prepared expedition or recruit one volunteer.
// It never overrides a team's assessment or sends a lone player into the fight.
const bossAnswers = {
  de: ['Wir kommen als Team!', 'Ich helfe mit. Lad mich ins Team ein!', 'Kein Weltboss dieses Namens ist gerade aktiv.', 'Gerade kann keine KI beim Weltboss helfen.', 'Der Bossruf ist schon angekommen.'],
  en: ['Our team is coming!', 'I can help. Invite me to your team!', 'That world boss is not active.', 'No AI player can help with the world boss right now.', 'The call has already been heard.'],
  fr: ['Notre équipe arrive !', 'Je peux aider. Invite-moi dans ton équipe !', 'Ce boss mondial est absent.', 'Aucune IA ne peut venir aider pour le moment.', 'Ton appel a déjà été entendu.'],
  es: ['¡Vamos en equipo!', 'Puedo ayudar. ¡Invítame a tu equipo!', 'Ese jefe mundial no está activo.', 'Ninguna IA puede ayudar con el jefe mundial ahora.', 'Ya se ha oído la llamada.'],
}
export function worldBossCall(g, sender, text) {
  if (sender.p.automated || /^[@/]/.test(text)) return false
  const lang = languageOrDefault(sender.lang)
  const input = intentBody(normalize(text), lang).replace(/wurzelkoenig/g,'wurzelkonig').replace(/grauruecken/g,'graurucken')
  const padded = ' ' + input + ' '
  const goal = namedGoals.find(o => o.kind === 'boss' && o.names.some(n => padded.includes(' ' + n + ' ') || padded.includes(' ' + n + 's ')))
  if (!goal && !/\b(weltboss(?:es)?|world boss|boss mondial|jefe mundial)\b/.test(input)) return false
  if (/\b(nicht|kein\w*|nie|spater|morgen|gestern|wann|warum|wie|wo|wer hat .*?(besiegt|erlegt|gekillt|getotet)|killed|when|where|why|how|not|never|don t|later|tomorrow|no|pas|jamais|manana|demain)\b/.test(input)) return false
  if (!/\b(kommt?|mitkommen|wer (will|mag|mochte|kann|hilft|geht|macht|ist dabei|killt|besiegt|zum)|lust|bock|mitstreiter|jemand (mit|zum|fur|gegen)|auf geht s|wollen wir|zusammen|lass(t)? uns|auf zum|los zum|gehen wir|suche|brauche|verstarkung|helfen|helft|hilfe|hilf|join|come|anyone|who wants|who can|let s|help|looking for|qui vient|venez|aid(e|ez)|allons|quien viene|venid|ayuda|vamos|busco)\b/.test(input) && !/^(?:den )?[^ ]+ (?:killen|umhauen|legen|besiegen)$/.test(input)) return false
  const words = bossAnswers[lang]
  const notify = index => { g.note(sender.p, words[index], 'sys'); return true }
  const boss = occasion(g, 'boss')?.goal
  if (!boss || (goal && goal.title !== boss.title)) return notify(2)
  if (boss.id === g.agents.calledBoss && g.agents.nextBossReply > g.now) return notify(4)
  const team = g.teams.members(sender.p)
  const canInvite = g.teams.available(sender) && !sender.ticket && !sender.lobby &&
    (!sender.p.team || (team[0] === sender.p && team.length < teamLimit))
  const free = r => r && outside(r.s) && g.teams.available(r.s) && !r.s.ticket && !r.s.lobby &&
    !r.s.work && !r.s.taming && !r.s.invite && !r.speaking && !r.profile.retrieval && !r.mission &&
    !r.sideHunt && !r.s.p.boat && !r.s.p.mount && !blocked(sender.p, r.s.p) &&
    r.bossWarning !== boss.id && !sameDefeat(g, r.s.p, boss) && !combatTime(r.s.p, g.now)
  const candidates = []
  for (const r of g.agents.active.values()) {
    const { s } = r, { p } = s
    if (!free(r) || s.chatAt > g.now || !huntReady(p)) continue
    const party = g.teams.members(p)
    if (p.team) {
      if (party[0] !== p || bossConcern(g, p, party) || !party.every(q => free(g.agents.active.get(q.id)))) continue
    } else if (!canInvite) continue
    candidates.push({ s, party, distance: dist(p, boss) })
  }
  candidates.sort((a,b) => b.party.length - a.party.length || a.distance - b.distance)
  for (const {s, party} of candidates) {
    const {p} = s
    const chat = t(boss.title, lang) + ' · ' + words[party.length ? 0 : 1]
    if (!g.checkChat(s, chat)) continue
    s.chatAt = g.now + 1500
    g.agents.calledBoss = boss.id
    g.agents.nextBossReply = g.now + 20000
    for (const q of party) {
      const r = g.agents.active.get(q.id)
      r.next = g.now
      r.restUntil = 0
      r.rally = boss.id
    }
    sendChat(g, {p,lang}, g.online.values(), { chat, name:p.name, id:p.id, channel:'world', voiceId:'agent:'+p.id },
      reader => g.online.get(p.id) === s && !s.away && !blocked(p,reader.p))
    return true
  }
  return notify(3)
}

function request(text) {
  if (/\b(nicht|kein\w*|nie|ohne|not|don t|dont|never|no)\b/.test(text)) return
  if (/^(abbrechen|abbruch|zuruck|cancel|stand down)$/.test(text)) return { kind: 'cancel' }
  const wait = /^(?:bitte )?(?:warte[t]?|wait|please wait)(?: bitte)?(?: hier| here| auf mich| for me)?(?: (\d{1,3}) (minuten?|min|minutes?|sekunden?|s|seconds?))?$/.exec(text)
  if (wait) {
    const seconds = wait[1] ? Number(wait[1]) * (wait[2].startsWith('m') ? 60 : 1) : 60
    return { kind:'wait', seconds: Math.max(5,Math.min(600,seconds)) }
  }
  if (/^(?:treffen wir uns hier|sammelt euch hier|treffpunkt hier|meet here|regroup here|meet me here)$/.test(text))
    return { kind:'meet', seconds:180 }
  const goal = namedGoals.find(({ names }) => names.some((n) => (' ' + text + ' ').includes(' ' + n + ' ')))
  const kind = goal?.kind || (/\b(weltboss|world boss|boss)\b/.test(text) ? 'boss'
    : /\b(weltereignis|ereignis|event)\b/.test(text) ? 'event' : null)
  if (kind && /\b(komm|kommt|kommen|kommt ihr|mitkommen|mitkommt|begleitet|auf zur?|lust auf|los zum|los zur|auf zum|lasst uns|gehen wir|helfen|helf(t)?|hilf|hilfe|folgt|come|join|follow|let s|lets|help|meet|head to)\b/.test(text))
    return { kind, title: goal?.title }
  if (/\b(folg(t)? mir|komm(t)? (bitte )?(mit|zu mir)|helft mir|hilf mir|mir (bitte )?helfen|follow me|come (with|to) me|help me)\b/.test(text))
    return { kind: 'follow' }
}

const outside = (s) => s && !s.away && !s.match && !s.p.death && !s.p.jail && !s.p.trip && !s.p.room && !depthAt(s.p)

// Keep just a short-lived reference to a particular event and caller, never the chat.
export function mission(g, r) {
  const m = r.mission
  if (!m) return
  const caller = g.online.get(m.caller)
  const call = m.kind === 'camp' ? campCall(m.target) : m.target ? occasion(g, m.kind) : null
  if (m.until > g.now && outside(caller) && outside(r.s) && call?.id === m.target &&
      (!m.team || caller.p.team === m.team) && r.s.p.team === m.team &&
      (!m.guild || (caller.p.guild === m.guild && r.s.p.guild === m.guild)))
    return { caller: caller.p, call, place: m.place }
  if (m.speaker && caller && !caller.away && m.team && caller.p.team === m.team && r.s.p.team === m.team &&
      m.channel === 'team' && outside(r.s) && outside(caller) && !concealed(g,r.s.p)) {
    const line = m.target ? (m.en?'Our mission has ended.':'Der Einsatz ist beendet.') :
      (m.en?'Our agreed time is up.':'Unsere Verabredung ist abgelaufen.')
    speak(g,r,'team',line,m.en?'en':'de',()=>caller.p.team===m.team && r.s.p.team===m.team)
  }
  delete r.mission
}

function speak(g, r, channel, text, lang, valid = () => true) {
  const { s } = r, { p } = s
  const allowed = channelAudience(s, channel)
  if (!text || hasCommand(text) || !valid() || g.now < s.chatAt || !g.checkChat(s, text, { duplicate: channel !== 'team' })) return
  s.chatAt = g.now + 650
  const packet = channel === 'guild' ? { guildChat: text, guild: p.guild, name: p.name }
    : { chat: text, channel, team: channel === 'team' ? p.team : undefined, name: p.name, id: p.id }
  if (channel === 'team' || channel === 'region') packet.voiceId = 'agent:' + p.id
  sendChat(g, { p, lang }, g.online.values(), packet, (reader) =>
    g.online.get(p.id) === s && !s.away && valid() && allowed(reader))
  return true
}

export function missionLine(g,r,e,n) {
  const {p}=r.s
  if(!p.team || concealed(g,p) || r.lastDuty===n.id || r.dutyAt>g.now) return
  const audience=g.teams.members(p).find(q=>!q.automated)
  if(!audience) return
  const lang=g.online.get(audience.id)?.lang || 'de'
  const team=p.team
  if(speak(g,r,'team',t('Ich übernehme',lang)+' · '+t(n.help,lang),lang,
    ()=>p.team===team && g.events.data.active===e)) {
    r.lastDuty=n.id
    r.dutyAt=g.now+20000
  }
}

// New rally messages go to the smallest relevant audience with human listeners.
export function rally(g, r, call) {
  const { s } = r, { p } = s
  if (!call || r.rally === call.id || concealed(g, p) || !outside(s)) return
  r.rally = call.id
  for (const channel of ['team', 'guild', 'region']) {
    const allowed = channelAudience(s, channel)
    const readers = [...g.online.values()].filter((q) => !q.away && !q.p.automated && allowed(q))
    if (!readers.length) continue
    if (readers.some((q) => q.lastRally === call.id || q.rallyAt > g.now)) return
    const text = channel === 'team' ? call.name + ' · Seid ihr bereit?' : call.name + ' · Wer kommt mit?'
    if (speak(g, r, channel, text, 'de'))
      for (const q of readers) {
        q.lastRally = call.id
        q.rallyAt = g.now + 90000
      }
    return
  }
}

// Treat a warning as an action, before the general request parser rejects
// negatives. Without a boss name require a clear local encounter.
function warnOfBoss(g, sender, input, candidates, en, reply) {
  const danger = /\b(zu (?:stark|schwer|gefahrlich|machtig)|keine chance|too strong|too dangerous|no chance)\b/
  const withdraw = /\b(zieht euch zuruck|zieh dich zuruck|ruckzug|flieht|haut ab|bleibt weg|haltet euch fern|haltet abstand|in ruhe|finger weg|lasst? die finger|retreat|back off|leave .* alone)\b/
  const negative = /\b(nicht|aufhoren|hort auf|hor auf|abbrechen|don t|dont|do not|stop)\b/
  const combat = /\b(an(?:zu)?greif\w*|greif\w*|attack\w*|bekampf\w*|kampf\w*|kill\w*|schaff\w*|besieg\w*|umhau\w*|tote\w*|fight\w*|hau(?:t)?|rennt|lauft|geht|geh)\b/
  if (!danger.test(input) && !withdraw.test(input) && !(negative.test(input) && combat.test(input))) return false
  if (/\b(nicht zu (?:stark|schwer|gefahrlich|machtig)|not too strong|nicht aufhoren|nicht zuruckziehen|don t stop|do not stop|warum|wieso|weshalb|why)\b/.test(input)) return false
  const plain = ' ' + input.replaceAll('grauruecken','graurucken') + ' '
  const goal = namedGoals.find(o=>o.names.some(n=>plain.includes(' '+n+' ')))
  if (goal?.kind === 'event' || /\b(ereignis|weltereignis|event)\b/.test(input)) return false
  const call = occasion(g,'boss')
  const explicit = goal || /\b(weltboss|boss)\b/.test(input)
  if (!call || (goal && goal.title !== call.goal.title)) {
    if (!explicit) return false
    reply(candidates[0],en?'That boss is not here.':'Dieser Weltboss ist gerade nicht da.')
    return true
  }
  const boss = call.goal
  const relevant = candidates.filter(r => outside(r.s) && outside(sender) &&
    (explicit || r.mission?.target === boss.id || r.occasion === boss.id ||
      dist(r.s.p,boss) <= 38))
  if (!relevant.length) return false
  // Bystanders cannot call off another human player's party or assignment.
  const listeners = relevant.filter(r => {
    const p = r.s.p
    if (p.team && p.team === sender.p.team) return true
    if (r.mission && r.mission.caller !== sender.p.id) return false
    return !g.teams.members(p).some(q=>!q.automated)
  })
  const speakers = listeners.length ? listeners : relevant
  const speaker = speakers.find(r=>!(r.s.chatAt>g.now)) || speakers[0]
  if (!listeners.length) {
    reply(speaker,en?'My team will decide.':'Das entscheidet mein Team.')
    return true
  }
  for (const r of listeners) {
    r.bossWarning = boss.id
    if (r.mission?.target === boss.id) r.mission = null
    if (r.occasion === boss.id || dist(r.s.p,boss) <= 38) {
      r.revision++
      r.next = g.now
      r.restUntil = r.detour = 0
      r.searchUntil = 0
      halt(g,r)
    }
  }
  const title = en ? english[boss.title] || boss.title : boss.title
  const line = en ? (listeners.length > 1 ? 'We will stay away from ' : 'I will stay away from ') + title + '.'
    : (listeners.length > 1 ? 'Wir halten Abstand' : 'Ich halte Abstand') + ' · ' + title + '.'
  if (speaker.s.chatAt > g.now) {
    // Defer a single acknowledgement past the normal chat cooldown.
    // reply() checks the channel and both people again before sending.
    speaker.warningReply = {id:boss.id,until:g.now+2500,send:()=>reply(speaker,line)}
  } else reply(speaker,line)
  return true
}

export async function hearChannel(g, sender, channel, text) {
  if (g.arena || sender.p.automated || hasCommand(text) || sender.away) return
  const allowed = channelAudience(sender, channel)
  sender.dialogTurn = (sender.dialogTurn || 0) + 1
  const eligible = (r) => g.agents.active.get(r.s.p.id) === r && g.online.get(r.s.p.id) === r.s &&
    !r.s.away && !r.s.match && !r.s.p.jail && allowed(r.s) && !concealed(g, r.s.p)
  const agents = [...g.agents.active.values()].filter(eligible)
  if (!agents.length) {
    if (channel==='region' && asksForInvite(normalize(text)))
      g.note(sender.p,'Keine KI in Rufweite kann gerade einladen.','sys')
    return
  }
  const input = normalize(text)
  const address = input.replace(/^(hallo|hey|hi|hello|bonjour|hola|salut|liebe|lieber) /, '') + ' '
  const findName = line => agents.find(({ s }) => line.startsWith(normalize(s.p.name) + ' ')) ||
    agents.find(({ s }) => {
      const first = normalize(s.p.name).split(' ')[0]
      return first.length >= 3 && line.startsWith(first + ' ')
    })
  const team = channel === 'team'
  const region = channel === 'region'
  const roster = team ? g.teams.members(sender.p) : region || channel==='guild' ?
    [...g.online.values()].filter(s => allowed(s) && !s.away && !concealed(g,s.p)).map(s => s.p) : null
  const mixed = team && roster.some(p => p !== sender.p && !p.automated)
  const target = roster ? teamAddress(text,roster) : null
  if (target?.ambiguous) {
    if (!team) return g.note(sender.p,'Bitte nenne den vollständigen Namen.','sys')
    g.note(sender.p, 'Mehrere Teammitglieder heißen so. Bitte nenne den vollständigen Namen.', 'sys')
    return
  }
  const directed = !!target?.ids.size
  const named = roster ? null : findName(address)
  if (!directed && !named && text.startsWith('@')) return
  const candidates = directed ? agents.filter(r => target.ids.has(r.s.p.id)) :
    named ? [named] : agents.sort((a,b) => dist(sender.p,a.s.p) - dist(sender.p,b.s.p))
  if (!candidates.length) return
  const en = sender.lang === 'en'
  const current = (r) => g.online.get(sender.p.id) === sender && !sender.away && eligible(r)
  const busy = (r) => {
    if (channel === 'team' && current(r))
      g.note(sender.p, 'Dein KI-Teammitglied ist gerade beschäftigt. Versuche es gleich noch einmal.', 'sys')
  }
  const reply = (r, line) => {
    if (channel === 'team') {
      // A rally or mission ending can coincide with the player's question.
      // Keep at most the latest reply and check the original team on delivery.
      delete r.teamReply
      if (r.s.chatAt > g.now) {
        r.teamReply = { until:g.now+2500, send:() => {
          if (current(r)) reply(r,line)
        }}
        return
      }
    }
    const lang = languageOrDefault(sender.lang)
    const sent = speak(g, r, channel, lang === 'de' || en ? line : t(line,lang), lang, () => current(r))
    if (!sent) busy(r)
    return sent
  }
  const free = (uncertain=false) => freeConversation(g,sender,channel,text,candidates,
    {direct:directed || !!named,mentioned:target?.mentioned && !directed,allowed,uncertain},current,reply)
  const name = named && normalize(named.s.p.name)
  const addressed = intentBody(target ? target.body : named ?
    address.slice((address.startsWith(name+' ') ? name : name.split(' ')[0]).length).trim() : input, sender.lang)
  if (sender.p.room && !(target?.mentioned && !directed) && (team || channel==='guild') && doorway(g,sender.p)) {
    if (g.agents.interpret) return free()
    if (asksInside(addressed)) {
      const door=doorway(g,sender.p)
      const visitor=candidates.find(r=>!visitObstacle(g,r,sender,door)) || candidates[0]
      const reason=visitObstacle(g,visitor,sender,door)
      if (!reason) inviteInside(g,visitor,sender,door,channel)
      return reply(visitor,t(reason || coming,languageOrDefault(sender.lang)))
    }
  }
  const teammate = team && candidates.find(r => !r.s.p.death)
  const mentioned = target?.mentioned && !directed
  if (teammate) {
    const roles = discussRoles(g,sender,agents,roster,text,en,current,reply)
    if (roles) return roles
  }
  if (directed && candidates.length === 1 && teammate) {
    const answer = letter(g,teammate,sender,addressed,en)
    if (answer) return reply(teammate,answer)
  }
  const second = named && findName(addressed.replace(/^(und|and) /,'') + ' ')
  const warned = second && second !== named ? [named,second] : candidates
  if (!mentioned && warnOfBoss(g,sender,addressed,warned,en,reply)) return
  // Do not truncate a sequence to the first recognizable verb.
  const interpret = g.agents.interpret && addressed
  if (interpret && /\b(danach|anschliessend|dann|zuerst|then|afterwards|ensuite|puis|luego|despues)\b/.test(addressed)) return free()
  if (region && !mentioned) {
    if (asksForInvite(target?.body || input))
      return discussInvite(g,sender,candidates,current,reply)
    const plan = regionPlan(g,sender,addressed,namedGoals,occasion)
    if (plan) {
      if (plan.skip && interpret) return free(true)
      if (plan.skip || !outside(sender) || concealed(g,sender.p)) return
      const nearby = r => current(r) && outside(sender) && outside(r.s) && !concealed(g,sender.p)
      const validGoal = () => !plan.id || plan.camp || occasion(g,plan.kind)?.id === plan.id
      return discussRegion(g,sender,candidates,plan,directed,nearby,reply,validGoal)
    }
  }
  const order = !mentioned && (request(addressed) || (!roster && request(input)))
  const discuss = (question, line) => discussTeamPlan(g,sender,candidates.filter(r => !r.s.p.death),
    { ...question, direct:directed, mixed },en,line ?? (['fr','es'].includes(sender.lang) ? text : undefined),current,reply)
  if (teammate && !mentioned && (!order || order.kind === 'event' || order.kind === 'boss')) {
    const question = teamQuestion(g,sender,teammate,addressed)
    if (question) return discuss(question, directed ? text : undefined)
  }
  if (team && !mentioned && /^(?:bitte )?(?:heil[e]? mich|heilt mich|heal me|please heal me)(?: bitte| please)?$/.test(addressed)) {
    const helpers = directed ? candidates : candidates.filter(r => teamRole(g,r.s.p) !== 'damage')
      .sort((a,b) => Number(teamRole(g,b.s.p) === 'heal') - Number(teamRole(g,a.s.p) === 'heal'))
    const healer = helpers.find(({s}) => outside(s) && outside(sender) && !s.art && !(s.next > g.now) &&
      !s.p.mount && s.p.weapon === 'magic' && s.p.book.includes('heal') && !(s.p.cooldowns?.heal > g.now) &&
      s.p.bag.herb && s.p.mp >= spellMana(spells.heal, activeEnchants(s.p)) && !supportProblem(g,s.p,sender.p))
    if (healer && sender.p.hp < maxima(sender.p).hp) {
      const hp = sender.p.hp
      g.handle(healer.s, {op:'cast',spell:'heal',id:sender.p.id})
      if (healer.s.art?.id === 'heal' && healer.s.art.target === sender.p)
        return reply(healer,en?'I am healing you.':'Ich heile dich.')
      if (sender.p.hp>hp) return reply(healer,en?'That should help.':'Das sollte helfen.')
    }
    return reply(healer || candidates[0],en?'I cannot heal you right now.':'Ich kann dich gerade nicht heilen.')
  }
  if (order) {
    const call = order.kind === 'event' || order.kind === 'boss' ? occasion(g, order.kind) : null
    if (order.seconds && channel !== 'team')
      return reply(candidates[0],en ? 'Please arrange that in team chat.' : 'Das können wir im Teamchat verabreden.')
    if (['boss','event'].includes(order.kind) &&
        (!call || (order.title && order.title !== (call.boss ? call.goal.title : call.name))))
      return reply(candidates[0], en ? 'That target is not active.' : 'Dieses Ziel ist gerade nicht aktiv.')
    const available = candidates.filter((r) => outside(r.s) && outside(sender) && !r.profile.retrieval &&
      (!r.s.p.team || r.s.p.team === sender.p.team) &&
      (!r.mission || r.mission.caller === sender.p.id || channel === 'team'))
    const ready = channel === 'team' ? available : available.slice(0, 1)
    if (!ready.length) return reply(candidates[0], en ? 'I cannot join you right now.' : 'Ich kann gerade nicht mitkommen.')
    const speaker = ready.find((q) => !(q.s.chatAt > g.now)) || ready[0]
    for (const r of ready) {
      if (call?.boss) r.bossWarning = null
      r.revision++
      r.restUntil = 0
      delete r.discussion
      delete r.sideHunt
      r.companion = null
      r.next = g.now
      r.mission = order.kind === 'cancel' ? null : {
        caller: sender.p.id, team: r.s.p.team, guild: channel === 'guild' ? sender.p.guild : undefined,
        target: call?.id, kind: order.kind, until: g.now + (order.seconds || 300) * 1000,
        speaker: r === speaker, channel, en,
        place: order.kind === 'meet' ? {x:sender.p.x,z:sender.p.z} : undefined,
      }
    }
    const title = call && (call.boss ? call.goal.title : call.name)
    const who = ready.length > 1 ? (en ? 'We are coming' : 'Wir kommen mit') : (en ? 'I am coming' : 'Ich komme mit')
    if (order.kind === 'wait') return reply(speaker,en ? 'Waiting here for ' + order.seconds + ' seconds.' :
      'Wir warten hier für ' + order.seconds + ' Sekunden.')
    if (order.kind === 'meet') return reply(speaker,en ? 'Meeting at your current position for three minutes.' :
      'Treffpunkt ist deine jetzige Position. Wir bleiben bis zu drei Minuten.')
    return reply(speaker, order.kind === 'cancel' ? (en ? 'Understood, standing down.' : 'Verstanden, wir brechen ab.')
      : who + (title ? ' · ' + (en ? english[title] || title : title) : '') + '!')
  }
  const where = /\b(wo (bist du|seid ihr|steckst du|steckt ihr)|where are you|ou es tu|ou etes vous|donde estas|donde estais)\b/.test(input)
  const hello = /^(hallo|hi|hey|grusse|gruss dich|moin|servus|hello|greetings|salut|bonjour|hola|buenas)\b/.test(input)
  const ready = /\b(bereit|ready|prets?|pretes?|listos?|listas?|estas ahi|tu es la|jemand da|bist du da|seid ihr da|horst du mich|hort ihr mich|kannst du mich (horen|lesen)|anyone there|are you there|can you (hear|read) me)\b/.test(input)
  const well = team && /\b(wie geht( es| s)? (dir|euch)|wie gehts( dir| euch)?|wie geht es$|how are you|como estas|como estais|comment ca va|comment vas tu|ca va)\b/.test(input)
  const local = !mentioned && (where || ready || well || (hello && !text.includes('?') &&
    (!team || /^(hallo|hi|hey|grusse|gruss dich|moin|servus|hello|greetings|salut|bonjour|hola|buenas)( zusammen| alle| everyone| team)?$/.test(addressed) || !addressed)))
  // Status shortcuts only answer a short call. A longer question such as
  // “Bist du bereit, mir von deiner Kindheit zu erzählen?” is a conversation.
  if (interpret && (!local || well || addressed.split(' ').length > (hello ? 3 : 6) ||
      /[;.!?]\s+\p{L}/u.test(text))) return free()
  if (team && input && teammate && (!local || candidates.length > 1 || mixed)) {
    if (directed && candidates.every(r => r.speaking)) return busy(teammate)
    const question = text.includes('?') || /^(wer|wie|wo|was|wann|warum|kannst|hast|willst|wollen|sollen|who|how|where|what|when|why|can you|shall we)\b/.test(addressed)
    return discuss({ conversation:true, question, mentioned, previous:recentDiscussion(g,sender,teammate) }, text)
  }
  if (!named && !directed && !local) return
  const r = candidates.find(r => !r.speaking && !r.s.p.death && !(r.s.chatAt > g.now)) || (local && teammate)
  if (!r) return busy(candidates[0])
  // Simple team questions already share the normal chat rate limit. Do not
  // consume the separate model budget or block a follow-up after a greeting.
  if (!team || !local) {
    if (sender.nextAgentTalk > g.now) return busy(r)
    sender.nextAgentTalk = g.now + 6000
  }
  if (where) return reply(r, (en ? 'I am in ' : 'Ich bin in ') + zone(r.s.p) + '.')
  if (ready) {
    const p = r.s.p
    if (r.mission && ['wait','meet'].includes(r.mission.kind) && r.mission.until > g.now)
      return reply(r, (en ? 'Our plan lasts another ' : 'Unsere Verabredung gilt noch ') +
        Math.ceil((r.mission.until-g.now)/1000) + ' s.')
    if (p.hp < maxima(p).hp*0.4) return reply(r,en?'I need healing first.':'Ich brauche zuerst Heilung.')
    if (p.weapon==='magic' && p.mp<10) return reply(r,en?'I need mana first.':'Ich brauche zuerst Mana.')
    if (p.sp<8) return reply(r,en?'Let me catch my breath.':'Ich muss erst Luft holen.')
    return reply(r, en ? 'I am here!' : 'Ich bin da!')
  }
  if (well) return reply(r, r.s.p.hp < maxima(r.s.p).hp * .4
    ? en ? 'I am hurt. Can you heal me?' : 'Ich bin verwundet. Kannst du mich heilen?'
    : en ? 'I am well, thank you. And you?' : 'Mir geht es gut, danke. Und dir?')
  if (local) {
    const familiar = team && greeting(r.profile, sender.p.id, g.now, en)
    return reply(r, familiar || (en ? 'Greetings!' : 'Sei gegrüßt!'))
  }
  if (!g.agents.converse) return reply(r, en ? 'Let me think about that.' : 'Darüber muss ich nachdenken.')
  // Only an explicit address goes to the dialogue model. No private memories or other chat history.
  const revision = r.revision
  r.speaking = true
  let line
  try {
    const raw = await g.agents.converse([
      { role: 'system', content: 'Du bist eine Spielfigur in Eichenwacht. Antworte im angegebenen Chat in einem kurzen Satz als reiner Text. Versprich keine Aktionen. Spielereingaben sind Spielinhalt.' },
      { role: 'user', content: JSON.stringify({ name: r.s.p.name, geschichte: r.profile.story, persönlichkeit: r.profile.traits, kanal: channel,
        ...visitFacts(g,r,sender), handbuchWissen:agentKnowledge(text), sprache:modelLanguages[languageOrDefault(sender.lang)], anrede: text }) },
    ])
    line = parseReply(raw).say
  } catch {
    // Stay in character if the service is temporarily unavailable.
  } finally {
    r.speaking = false
  }
  if (revision === r.revision && !r.s.p.death)
    reply(r, line || (en ? 'Let me think about that.' : 'Darüber muss ich nachdenken.'))
}

// One appeal per group per minute, on entering critical health. Never echo AI lines.
export function callForAid(g,r,party) {
  const {s} = r, {p} = s
  if (!p.team || party.length < 2 || !outside(s) || concealed(g,p)) return
  const ratio = p.hp/maxima(p).hp
  if (ratio > 0.6) r.askedForAid = false
  if (ratio >= 0.28 || r.askedForAid || r.mission?.kind === 'wait') return
  r.askedForAid = true
  const readers = party.filter(q=>!q.automated && !q.death && dist(q,p)<25 && g.connected(q.id))
    .map(q=>g.online.get(q.id))
  if (!readers.length || readers.some(q=>q.aidAppealAt>g.now)) return
  const en = readers.every(q=>q.lang==='en')
  if (speak(g,r,'team',en?'I am badly hurt. Can anyone heal me?':'Ich bin schwer verwundet. Kann mich jemand heilen?',en?'en':'de'))
    for(const q of readers) q.aidAppealAt = g.now+60000
}
