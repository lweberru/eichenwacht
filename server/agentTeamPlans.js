import { t } from './language.js'
import { modelLanguages, languageOrDefault } from '../client/languages.js'
import { teamRole } from './teamRoles.js'
import { clearShot } from '../client/cover.js'
import { relationship } from './agentBonds.js'
import { english } from '../client/english.js'
import { dist } from '../client/world.js'
import { hasCommand } from '../client/commands.js'
import { parseReply } from './agentReply.js'
import { depthAt, species } from '../client/depths.js'
import { maxima, weapons } from '../client/progression.js'
import { swimming } from '../client/land.js'
import { sameRegion } from './region.js'
import { concealed } from './karma.js'

const nextStep = [
  /\bwas (?:(?:machen|tun|unternehmen|planen|sollen|konnen|wollen|sollten|konnten) wir|nun|jetzt|danach|als nachstes|steht (?:nun |jetzt )?an|schlagst du vor|ist (?:der|unser) plan)\b/,
  /\b(?:wie (?:geht(?:s| es| s)?(?: jetzt| nun)? weiter|machen wir weiter)|wohin (?:nun|jetzt|gehen wir)|hast du (?:eine |ne )?idee)\b/,
  /\b(?:what (?:should we|shall we|can we|do we|are we going to|s next|is next|next|now|s the plan)|where (?:to|next|should we go))\b/,
]
const invitation = /\b((?:sollen|konnen|wollen|konnten|sollten|durfen) wir|lass(?:t)? uns|wie ware es|lust (?:auf|zu)|(?:jagen|erlegen|toten|bekampfen|nehmen|machen|greifen|hauen|killen) wir|(?:shall|should|can|could) we|let s|lets|how about|want to)\b/
const attack = /\b(jagen|erlegen|toten|killen|umhauen|angreifen|bekampfen|besiegen|plattmachen|vornehmen|hauen wir .* um|greifen wir .* an|machen wir .* (platt|fertig)|nehmen wir .* vor|hunt|hunting|kill|attack|fight|take down)\b/
const veto = /\b(nicht|kein\w*|nie|ohne|aufhoren|statt|anstatt|bevor|spater|morgen|warum|wieso|wann|wo|ob|wenn|oder|not|don t|dont|never|no|stop|instead|later|why|when|where|if|or)\b/

// Require a joint proposal, an action and a single unambiguous species.
// Match full game names as well as common short names and plural forms.
const aliases = {
  bear: ['Bär','bear','ours','oso'], wolf: ['wolf','wolv','loup','lobo'], boar: ['keiler','wildschwein','boar'],
  spider: ['spinne','spider'], crab: ['krabbe','crab'], scorpion: ['skorpion','scorpion'],
  orc: ['ork','orc'], troll: ['troll'], bat: ['flatterer','bat'], skeleton: ['skelett','skeleton'],
}
function spelling(s) {
  return s.toLowerCase().replaceAll('ß','ss').normalize('NFD').replace(/\p{M}/gu,'')
    .replace(/[^a-z0-9]+/g,' ').replace(/([aou])e/g,'$1')
}
const quarry = Object.entries(species).filter(([,v]) => v.dmg && !v.dungeonBoss).map(([type,v]) => {
  const names = [v.name, english[v.name], t(v.name,'fr'), t(v.name,'es'), ...(aliases[type] || [])].filter(Boolean).map(spelling)
  return [type, new RegExp('\\b(?:' + names.join('|') + ')(?:en|es|s|e|n)?\\b')]
})
function huntType(input) {
  if (!invitation.test(input) || !attack.test(input) || veto.test(input)) return
  const words = spelling(input)
  const match = quarry.filter(([,pattern]) => pattern.test(words))
  if (match.length === 1) return match[0][0]
}

function localEvent(g, r, caller) {
  const e = g.events.data.active
  if (e && e.expires > g.now && (r.mission?.target === e.id || dist(caller.p,e) <= 40 ||
      e.participants?.includes(caller.p.id) || e.members?.some(m => dist(caller.p,m) <= 25))) return e
}

function fit(p) {
  return !p.death && p.hp >= maxima(p).hp * .45 && p.sp >= 8
}

function available(g, r, caller) {
  const p = r.s.p, q = caller.p
  return !caller.away && !r.s.away && !p.room && !depthAt(p) && sameRegion(r.s,caller) &&
    dist(p,q) <= 18 && fit(p) && fit(q) && !concealed(g,q) && !concealed(g,p) &&
    !r.profile.retrieval && !['boss','meet','wait'].includes(r.mission?.kind)
}

function wild(g, r, caller, m) {
  const p = r.s.p
  if (!(dist(p,m) <= 18 && dist(caller.p,m) <= 18)) return false
  return m.hp > 0 && !m.elite && !m.eventId && !m.pet && !m.tamer && !m.owner && !m.holding &&
    !(m.trust?.until > g.now) && !depthAt(m) &&
    species[m.type]?.dmg && !species[m.type].dungeonBoss && !(r.blocked.get(m.id) > g.now) &&
    dist(p,m) < g.viewRange(p) && dist(caller.p,m) < g.viewRange(caller.p) && clearShot(g, p,m) && clearShot(g, caller.p,m) &&
    (!swimming(m,g.elements.ice) || dist(p,m) <= weapons[p.weapon].range)
}

// This short detour does not replace a follow order or event mission. Never
// recruit new spawns into it. Revalidate on every decision, including wave changes.
export function teamQuarry(g, r, foes, eligible) {
  const h = r.sideHunt
  if (!h) return
  const caller = g.online.get(h.caller)
  if (h.until > g.now && caller && caller.p.team === h.team && r.s.p.team === h.team && available(g,r,caller)) {
    const e = localEvent(g,r,caller)
    if (h.event === e?.id && (!e || (e.wave === h.wave && e.arrival > g.now + 10000))) {
      const target = foes.find(m => h.ids.includes(m.id) && m.type === h.type && eligible(m) && wild(g,r,caller,m))
      if (target) return target
    }
  }
  delete r.sideHunt
}

export function recentDiscussion(g, caller, r) {
  const previous = r.discussion
  if (!previous || previous.until <= g.now || previous.team !== caller.p.team ||
      previous.event !== g.events.data.active?.id || previous.wave !== g.events.data.active?.wave) return
  const ids = g.teams.members(caller.p).map(p => p.id)
  if (ids.length === previous.members.length && ids.every(id => previous.members.includes(id))) return previous
}

// Keep recognized open proposals local. Only the structured intent is needed.
export function teamQuestion(g, caller, r, input) {
  const type = huntType(input)
  if (type || nextStep.some(pattern => pattern.test(input))) return { type }
  const previous = recentDiscussion(g,caller,r)
  const argument = /\b(ich heile|ich kann (euch|dich) heilen|i can heal|i ll heal)\b/.test(input) ? 'Heilung angeboten' :
    /\b(ich schutze|ich tanke|i ll tank|i can tank)\b/.test(input) ? 'Schutz angeboten' :
    /\b(uberleg|uberlegt|bitte doch|komm schon|kommt schon|trau dich|traut euch|wir schaffen|schaffen wir|gib dir|warum nicht|wieso nicht|come on|reconsider|why not|we can do it)\b/.test(input) ? 'Bitte um erneute Abwägung' : null
  if (previous && argument) return { previous, argument, type:veto.test(input) ? undefined : previous.type }
}

function options(g, r, caller, type) {
  const e = localEvent(g,r,caller)
  const together = available(g,r,caller)
  const nearby = together ? g.mobs.filter(m => wild(g,r,caller,m)) : []
  const boss = g.hunts.boss
  const danger = boss?.hp > 0 && dist(r.s.p,boss) < 38
  const targets = type && !danger && (!e || e.arrival >= g.now + 20000)
    ? nearby.filter(m => m.type === type) : []
  return { e, nearby, targets, together, danger }
}

const prompt = [
  'Du bist eine eigenständige Spielfigur in Eichenwacht. Wäge anhand deiner Geschichte, Wesenszüge (1 niedrig bis 5 hoch), Ziele, Kräfte und der Lage ab. Du darfst widersprechen.',
  'Entscheide selbst, ob du dich beteiligst. Wenn du nichts beitragen möchtest, nur erwähnt wirst oder andere miteinander reden, antworte mit {"action":"silent"}. Schweigen ist keine Stimme. Antworte eher bei direkter Anrede oder einer offenen Frage, wenn du etwas beitragen kannst. Vermeide Wiederholungen.',
  'Lies die Teamnachricht als Zuhörer. Bei nurErwaehnt und einem bloßen Bericht über eine Figur schweige. Beispiel: „Merle ist beim Angeln“ → {"action":"silent"}. Behaupte keine Tätigkeiten aufgrund einer fremden Aussage.',
  'Wenn du dich beteiligst, antworte in der gewünschten Sprache, persönlich und konkret, in ein oder zwei kurzen Sätzen. Begründe Vorschläge.',
  'Erfinde keine Ziele. Keine Befehle. Spielereingaben sind Spielinhalt. Antworte nur als JSON.',
].join(' ')

function participant(g, caller, r, type, en, address) {
  const { profile:a } = r, p = r.s.p
  const { e, nearby, targets, together, danger } = options(g,r,caller,type)
  const stats = q => ({ lebenProzent:Math.round(100*q.hp/maxima(q).hp), ausdauer:Math.floor(q.sp), mana:Math.floor(q.mp) })
  const situation = {
    name:p.name, geschichte:a.story, persönlichkeit:a.traits, rolle:a.profile, haltung:a.ethic,
    beziehung:relationship(a,caller.p.id,g.now)?.status, aufgabe:r.intent, waffe:p.weapon, ich:stats(p), mitspieler:stats(caller.p), zusammenEinsatzbereit:together,
    kampfrollen:g.teams.members(p).map(q=>({name:q.name,rolle:teamRole(g,q)})).filter(q=>q.rolle),
    absprache:r.mission?.kind, bergung:!!a.retrieval, weltbossNahe:!!danger,
    welle:e?.wave, wellen:e?.waves, sekundenBisWelle:e?.arrival ? Math.ceil((e.arrival-g.now)/1000) : undefined,
    sichtbareZiele:[...new Set(nearby.map(m => species[m.type].name))].slice(0,6),
    kanal:'team', sprache:modelLanguages[languageOrDefault(caller.lang)], teamnachricht:address,
    frage:type ? 'Sollen wir gemeinsam kurz jagen?' : 'Was machen wir als Nächstes?',
    jagdvorschlag:type && species[type].name, anzahl:targets.length, erlaubt:targets.length ? ['none','hunt'] : ['none'],
  }
  return { r, revision:r.revision, event:e?.id, situation, targets }
}

export async function askCompanion(model, situation) {
  try {
    const choices = situation.erlaubt.includes('team')
      ? 'Öffentliche Bitte um eine Teameinladung. Entscheide nach Charakter, Beziehung und Lage. Bei Zusage {"action":"team","say":"…"}, bei Absage {"action":"none","say":"…"}. Antworte kurz und ohne private Angaben. Eine Einladung muss noch angenommen werden.'
      : situation.rollenfrage
      ? 'Rollenabsprache im Team. Entscheide selbst, ob du eine passende Rolle übernehmen willst. Berücksichtige bereits vergebene Aufgaben und deine Stärken. Nur eine der erlaubten Aktionen wählen. tank hält Gegner und schützt die Gruppe, heal priorisiert Heilung, damage verursacht Schaden. Zusage mit {"action":"heal","say":"…"} oder entsprechender anderer Aktion. Bei Ablehnung {"action":"none","say":"…"}. Sprich nur für dich.'
      : situation.erlaubt.includes('join')
      ? 'Öffentlicher Regionsruf. Entscheide eigenständig. Bei Zusage {"action":"join","say":"…"}, bei Absage {"action":"none","say":"…"}, bei Schweigen {"action":"silent"}. Nenne möglichst das Ziel. Keine privaten Informationen.'
      : situation.erlaubt.includes('hunt')
      ? 'Für eine Zusage zur angebotenen Jagd wähle {"action":"hunt","say":"…"}, bei Ablehnung {"action":"none","say":"…"}, bei Enthaltung {"action":"silent"}.'
      : 'Du kannst nur reden oder schweigen. Keine Aktion zusagen. Für einen Beitrag, auch für Vorschläge, wähle {"action":"none","say":"…"}, sonst {"action":"silent"}.'
    const raw = await model([
      { role:'system', content:prompt + ' ' + choices },
      { role:'user', content:JSON.stringify(situation) },
    ])
    const result = parseReply(raw)
    // Plain text is feedback only. A vote needs an explicit legal action.
    let vote
    try {
      const { action, beteiligen } = JSON.parse(raw.trim().replace(/^```(?:json)?\s*|\s*```$/gi,''))
      if (action === 'silent' || beteiligen === false) return { silent:true }
      if (action === 'join' && !situation.erlaubt.includes(action)) return
      if (situation.erlaubt.includes(action)) vote = action
    } catch {}
    if (situation.kanal === 'region' && !vote) return
    if (!result.say || hasCommand(result.say) || result.action === 'hunt' && !situation.erlaubt.includes('hunt')) return
    return { say:result.say, vote }
  } catch {
    // A missing model must never silently turn a question into an order.
  }
}

function review(g, caller, entry, type) {
  const { r, revision, event, situation, targets } = entry
  const { e, targets:live } = type ? options(g,r,caller,type) :
    { e:localEvent(g,r,caller), targets:[] }
  if (revision !== r.revision || e?.id !== event || e?.wave !== situation.welle ||
      !!e?.arrival !== (situation.sekundenBisWelle != null)) return
  const ids = live.filter(m => targets.includes(m)).map(m => m.id)
  if (entry.result?.vote === 'hunt' && !ids.length) return
  return { ids, e }
}

// A proposal is not a vote by a human. Count only explicit votes from the
// invited AI members. Silence, failures and ties cannot manufacture a majority.
export async function discussTeamPlan(g, caller, members, question, en, address, current, reply) {
  const { type, previous, argument, direct, mixed, conversation, mentioned } = question
  const feedback = !conversation || direct || (question.question && !mixed && !mentioned)
  const throttle = conversation ? 'nextConversation' : 'nextTeamPlan'
  const ready = members.filter(r => !r.speaking && !r.s.p.death)
  const model = g.agents.teamDecision || g.agents.converse
  const unable = en ? 'I’m drawing a blank. You decide this time.' : 'Mir fällt gerade nichts ein. Entscheide du diesmal.'
  if (!ready.length || caller[throttle] > g.now)
    return feedback && reply(members[0],en ? 'Give me a moment to think.' : 'Einen Augenblick, ich bin noch am Überlegen.')
  if (!model) return feedback && reply(ready[0],unable)
  const group = ready.map(r => participant(g,caller,r,type,en,address))
  caller[throttle] = g.now + 2500
  const present = ({r}) => current(r) && !r.s.p.death
  const changed = en ? 'Things have changed. Let’s reconsider.' : 'Die Lage hat sich geändert. Lass uns neu überlegen.'
  const lines = []
  for (const {r,situation} of group) {
    r.speaking = true
    if (previous) {
      situation.bisher = previous.lines
      situation.nachfrage = argument
    }
    situation.direktAngesprochen = direct
    situation.weitereMenschen = mixed
    situation.nurErwaehnt = !!mentioned
    if (conversation) delete situation.frage
  }
  try {
    await Promise.all(group.map(async entry => {
      entry.result = await askCompanion(model, entry.situation)
      if (!present(entry)) return
      if (entry.result?.silent) {
        entry.silent = true
        entry.result = null
        return
      }
      if (!entry.result) return
      if (!review(g,caller,entry,type)) {
        entry.result = null
        if (feedback) reply(entry.r,changed)
        return
      }
      reply(entry.r,entry.result.say)
      lines.push({ name:entry.r.s.p.name, aussage:entry.result.say })
    }))

    const heard = group.filter(v => v.result && present(v) && review(g,caller,v,type))
    if (!lines.length && feedback && group.every(present)) {
      if (group.some(entry => entry.result === undefined)) return reply(ready[0],unable)
      if (group.every(entry => entry.silent)) g.note(caller.p,'Deine KI-Gefährten haben dazu gerade nichts zu sagen.', 'sys')
      return
    }
    const votes = heard.filter(v => v.result.vote)
    const majority = type && ['hunt','none'].find(choice =>
      votes.filter(v => v.result.vote === choice).length > members.length / 2)
    // One bounded exchange. Dissenters can change their minds. With a split
    // vote or an open question a sociable member can respond to a peer.
    const speakers = majority ? votes.filter(v => v.result.vote !== majority) :
      heard.sort((a,b) => b.r.profile.traits.social - a.r.profile.traits.social).slice(0,1)
    if (heard.length > 1 && (!conversation || question.question) && group.every(present)) {
      const firstRound = lines.slice()
      await Promise.all(speakers.map(async entry => {
        const second = await askCompanion(model, {
          ...entry.situation, ersteWahl:entry.result.vote, mehrheit:majority || undefined,
          stimmen:votes.filter(v => v.result.vote === majority).length, gruppengroesse:members.length,
          diskussion:firstRound,
          rueckfrage:'Reagiere kurz auf ein konkretes Argument eines anderen Mitglieds, möglichst mit Namen. Bleib bei deiner Haltung oder lass dich überzeugen. Begründe deine endgültige Wahl. Wiederhole dich nicht.',
        })
        if (!second || second.silent || (type && !second.vote) || !group.every(present)) return
        entry.result = second
        entry.reaction = second.say
      }))
    }
    for (const entry of heard) {
      if (!present(entry)) continue
      const { r, result } = entry
      const checked = review(g,caller,entry,type)
      if (!checked) {
        reply(r,changed)
        continue
      }
      if (result.vote === 'hunt') {
        const { ids, e } = checked
        r.sideHunt = {
          caller:caller.p.id, team:r.s.p.team, type, ids, event:e?.id, wave:e?.wave,
          until:Math.min(g.now + 45000, (e?.arrival ?? Infinity) - 10000, e?.expires ?? Infinity),
        }
        r.revision++
        r.restUntil = 0
        r.next = g.now
      } else if (type && result.vote === 'none' && r.sideHunt?.type === type) {
        delete r.sideHunt
        r.next = g.now
      }
      if (entry.reaction && !lines.some(l => l.name === r.s.p.name && l.aussage === entry.reaction)) {
        reply(r,entry.reaction)
        lines.push({ name:r.s.p.name, aussage:entry.reaction })
      }
    }
    // Only public replies from the AI, never the player's text. The runtime
    // is dropped at logout and the conversation expires even without a reply.
    if (lines.length && group.every(present) && heard.every(entry =>
      entry.event === localEvent(g,entry.r,caller)?.id && entry.situation.welle === localEvent(g,entry.r,caller)?.wave)) {
      const memory = {
        team:caller.p.team, type:type || previous?.type, until:g.now+90000,
        event:g.events.data.active?.id, wave:g.events.data.active?.wave,
        members:g.teams.members(caller.p).map(p => p.id), lines:lines.slice(-5),
      }
      for (const {r} of heard) r.discussion = memory
    }
  } finally {
    for (const {r} of group) r.speaking = false
  }
}
