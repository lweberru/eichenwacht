import { greeting } from './agentBonds.js'
import { parseReply } from './agentReply.js'
import { maxima } from '../client/progression.js'
import { dist, zone } from '../client/world.js'
import { depthAt } from '../client/depths.js'
import { events } from '../client/events.js'
import { bosses } from '../client/finds.js'
import { english } from '../client/english.js'
import { hasCommand } from '../client/commands.js'
import { samePlane } from './instances.js'
import { concealed } from './karma.js'
import { sendChat } from './translation.js'

// Capture the group id, but check membership and distance again on delivery.
export function channelAudience(sender, channel) {
  const p = sender.p, id = p[channel]
  if (channel === 'team' || channel === 'guild')
    return (reader) => !!id && p[channel] === id && reader.p[channel] === id
  return (reader) => {
    const q = reader.p
    return reader === sender || (!p.trip && !q.trip && !sender.match && !reader.match && !p.jail && !q.jail &&
      !!p.room === !!q.room && p.room?.id === q.room?.id && p.room?.venue === q.room?.venue &&
      p.room?.royal === q.room?.royal && samePlane(p, q) && dist(p, q) <= 40)
  }
}

export function occasion(g, kind) {
  const boss = g.hunts.boss
  if (kind !== 'event' && boss?.hp > 0 && boss.until > g.now)
    return { id: boss.id, name: 'Weltboss · ' + boss.title, goal: boss, boss: true }
  const e = g.events.data.active
  if (kind !== 'boss' && e && e.expires > g.now)
    return { id: e.id, name: events[e.kind].title, goal: e, event: e }
}

const normalize = (s) => s.toLowerCase().replaceAll('ß', 'ss').normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, ' ').trim()
const namedGoals = [
  ...Object.values(events).map(({ title }) => ['event', title]),
  ...Object.values(bosses).map((title) => ['boss', title]),
].map(([kind, title]) => ({
  kind, title,
  names: [title, english[title]].filter(Boolean).map((s) => normalize(s).replace(/^(der |the )/, '')),
}))

function request(text) {
  if (/\b(nicht|kein\w*|nie|ohne|not|don t|dont|never|no)\b/.test(text)) return
  if (/^(abbrechen|abbruch|zuruck|cancel|stand down)$/.test(text)) return { kind: 'cancel' }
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
  const call = m.kind === 'follow' ? null : occasion(g, m.kind)
  if (m.until > g.now && outside(caller) && outside(r.s) && call?.id === m.target &&
      (!m.team || caller.p.team === m.team) && r.s.p.team === m.team &&
      (!m.guild || (caller.p.guild === m.guild && r.s.p.guild === m.guild)))
    return { caller: caller.p, call }
  delete r.mission
}

function speak(g, r, channel, text, lang, valid = () => true) {
  const { s } = r, { p } = s
  const allowed = channelAudience(s, channel)
  if (!text || hasCommand(text) || !valid() || g.now < s.chatAt || !g.checkChat(s, text, { duplicate: channel !== 'team' })) return
  s.chatAt = g.now + 650
  const packet = channel === 'guild' ? { guildChat: text, guild: p.guild, name: p.name }
    : { chat: text, channel, team: channel === 'team' ? p.team : undefined, name: p.name, id: p.id }
  sendChat(g, { p, lang }, g.online.values(), packet, (reader) =>
    g.online.get(p.id) === s && !s.away && valid() && allowed(reader))
  return true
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

export async function hearChannel(g, sender, channel, text) {
  if (g.arena || sender.p.automated || hasCommand(text) || sender.away) return
  const allowed = channelAudience(sender, channel)
  const eligible = (r) => g.agents.active.get(r.s.p.id) === r && g.online.get(r.s.p.id) === r.s &&
    !r.s.away && !r.s.match && !r.s.p.jail && allowed(r.s) && !concealed(g, r.s.p)
  const agents = [...g.agents.active.values()].filter(eligible)
  if (!agents.length) return
  const input = normalize(text)
  const address = input.replace(/^(hallo|hey|hi|hello|liebe|lieber) /, '') + ' '
  const named = agents.find(({ s }) => address.startsWith(normalize(s.p.name) + ' ')) ||
    agents.find(({ s }) => {
      const first = normalize(s.p.name).split(' ')[0]
      return first.length >= 3 && address.startsWith(first + ' ')
    })
  if (!named && text.startsWith('@')) return
  const candidates = named ? [named] : agents.sort((a, b) => dist(sender.p, a.s.p) - dist(sender.p, b.s.p))
  const en = sender.lang === 'en'
  const current = (r) => g.online.get(sender.p.id) === sender && !sender.away && eligible(r)
  const busy = (r) => {
    if (channel === 'team' && current(r))
      g.note(sender.p, 'Dein KI-Teammitglied ist gerade beschäftigt. Versuche es gleich noch einmal.', 'sys')
  }
  const reply = (r, line) => {
    if (!speak(g, r, channel, line, en ? 'en' : 'de', () => current(r))) busy(r)
  }
  const order = request(input)
  if (order) {
    const call = order.kind === 'event' || order.kind === 'boss' ? occasion(g, order.kind) : null
    if (order.kind !== 'cancel' && order.kind !== 'follow' &&
        (!call || (order.title && order.title !== (call.boss ? call.goal.title : call.name))))
      return reply(candidates[0], en ? 'That target is not active.' : 'Dieses Ziel ist gerade nicht aktiv.')
    const available = candidates.filter((r) => outside(r.s) && outside(sender) && !r.profile.retrieval &&
      (!r.s.p.team || r.s.p.team === sender.p.team) &&
      (!r.mission || r.mission.caller === sender.p.id || channel === 'team'))
    const ready = channel === 'team' ? available : available.slice(0, 1)
    if (!ready.length) return reply(candidates[0], en ? 'I cannot join you right now.' : 'Ich kann gerade nicht mitkommen.')
    for (const r of ready) {
      r.revision++
      r.restUntil = 0
      r.companion = null
      r.next = g.now
      r.mission = order.kind === 'cancel' ? null : {
        caller: sender.p.id, team: r.s.p.team, guild: channel === 'guild' ? sender.p.guild : undefined,
        target: call?.id, kind: order.kind, until: g.now + 300000,
      }
    }
    const title = call && (call.boss ? call.goal.title : call.name)
    const who = ready.length > 1 ? (en ? 'We are coming' : 'Wir kommen mit') : (en ? 'I am coming' : 'Ich komme mit')
    const speaker = ready.find((q) => !(q.s.chatAt > g.now)) || ready[0]
    return reply(speaker, order.kind === 'cancel' ? (en ? 'Understood, standing down.' : 'Verstanden, wir brechen ab.')
      : who + (title ? ' · ' + (en ? english[title] || title : title) : '') + '!')
  }
  const team = channel === 'team'
  const where = /\b(wo (bist du|seid ihr|steckst du|steckt ihr)|where are you)\b/.test(input)
  const hello = /^(hallo|hi|hey|grusse|gruss dich|moin|servus|hello|greetings)\b/.test(input)
  const ready = /\b(bereit|ready|jemand da|bist du da|seid ihr da|horst du mich|hort ihr mich|kannst du mich (horen|lesen)|anyone there|are you there|can you (hear|read) me)\b/.test(input)
  const well = team && /\b(wie geht( es| s)? (dir|euch)|wie gehts( dir| euch)?|wie geht es$|how are you)\b/.test(input)
  const local = where || ready || well || (hello && (!named || !text.includes('?')))
  if (!named && !local) {
    // No implicit model calls, even in a two-person party.
    if (team && text.includes('?') && g.teams.members(sender.p).every(q => q === sender.p || q.automated))
      g.note(sender.p, 'Tippe im Teamchat auf den Namen mit @, um deiner KI eine freie Frage zu stellen.', 'sys')
    return
  }
  const r = candidates.find(r => !r.speaking && !r.s.p.death && !(r.s.chatAt > g.now))
  if (!r) return busy(candidates[0])
  // Simple team questions already share the normal chat rate limit. Do not
  // consume the separate model budget or block a follow-up after a greeting.
  if (!team || !local) {
    if (sender.nextAgentTalk > g.now) return busy(r)
    sender.nextAgentTalk = g.now + 6000
  }
  if (where) return reply(r, (en ? 'I am in ' : 'Ich bin in ') + zone(r.s.p) + '.')
  if (ready) return reply(r, en ? 'I am here!' : 'Ich bin da!')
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
        sprache: en ? 'English' : 'Deutsch', anrede: text }) },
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
