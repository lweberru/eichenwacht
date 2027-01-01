import { spellMana, activeEnchants } from '../client/enchanting.js'
import { tuned } from '../client/spellBalance.js'
import { supportProblem } from './combat.js'
import { weatherText } from './regionalWeather.js'
import { contact } from '../client/reputation.js'
import { languageOrDefault } from '../client/languages.js'
import { bossConcern } from './agentHunts.js'
import { goalSummary } from './agentGoals.js'
import { relationship } from './agentBonds.js'
import { dist, safe, zone, weatherNames, names } from '../client/world.js'
import { events } from '../client/events.js'
import { depthAt, sight } from '../client/depths.js'
import { combatTime } from '../client/survival.js'
import { maxima, weapons } from '../client/progression.js'
import { gear, usable } from '../client/gear.js'
import { invisible } from './karma.js'
import { perform } from './performance.js'
import { sendChat } from './translation.js'
import { lastLesson } from './agentDefeat.js'
import { nextProject, shortages } from './agentGear.js'
import { halt } from './navigation.js'
import { teamLimit } from './teams.js'
import { remember, recall } from './memories.js'
import { memoryPrompt, personalNotes, proposeNote } from './personalMemory.js'
import { localDialogue, unavailable, voice } from './agentDialogue.js'
import { agentKnowledge } from './agentKnowledge.js'
import { asksInside, coming, doorway, inviteInside, visitFacts, visitObstacle } from './agentVisits.js'
import { t } from './language.js'

import { occasion, rally } from './agentChat.js'
import { parseReply } from './agentReply.js'
export { parseReply }

export function nearbyPlayer(g, p, q, radius = 12, requireSight = true) {
  const s = q && g.online.get(q.id)
  return (
    q &&
    q !== p &&
    s &&
    !s.match &&
    !s.away &&
    !q.room &&
    !q.trip &&
    !q.death &&
    !q.jail &&
    !depthAt(q) &&
    !invisible(q, g.now) &&
    !(q.hidden > g.now) &&
    dist(p, q) <= radius &&
    (!requireSight || sight(p, q))
  )
}
export function situation(g, r, a) {
  const { p } = r.s
  const project = r.project || nextProject(p, a)
  const party = g.teams.members(p)
  const event = g.events.data.active,
    boss = bossConcern(g,p,party) ? null : g.hunts.boss
  const near = g.players.filter((q) => nearbyPlayer(g, p, q, 18))
  const inventory = Object.entries(p.bag).filter(([, n]) => n > 0)
  return {
    name: p.name,
    story: a.story,
    ethic: a.ethic,
    profile: a.profile,
    Persönlichkeit: a.traits || r.profile.traits,
    Vorhaben: goalSummary(a,p),
    Arena: g.duels?.league?.agents?.story(p),
    Neigungen: a.weights,
    ranks: p.skills,
    health: p.hp,
    mana: p.mp,
    stamina: p.sp,
    maximum: maxima(p),
    ...visitFacts(g,r),
    location: zone(p),
    safe: safe(p),
    weather: weatherText(g,p,weatherNames),
    combat: !!combatTime(p, g.now),
    resting: r.restUntil > g.now,
    team: {
      size: party.length,
      leader: party[0] === p,
      nearby: near.filter((q) => p.team && q.team === p.team).length,
      recruiting: !!occasion(g, boss ? undefined : 'event') && (!party.length || (party[0] === p && party.length < teamLimit)),
    },
    nearbyPlayers: near.length,
    event: event && {
      name: events[event.kind].title,
      goal: events[event.kind].goal,
      next: g.events.snapshot(p)?.step,
      progress: event.progress,
      grade: event.grade,
      remaining: g.events.targets(event).length,
      distance: Math.round(dist(p, event)),
      seconds: Math.ceil((event.expires - g.now) / 1000),
    },
    boss: boss && {
      name: boss.title,
      health: boss.hp,
      distance: Math.round(dist(p, boss)),
      seconds: Math.ceil((boss.until - g.now) / 1000),
    },
    weapon: p.weapon,
    equipment: p.equipment,
    wear: p.wear || {},
    spells: p.book,
    inventory: Object.fromEntries(inventory.filter(([id]) => !gear[id])),
    gear: inventory
      .filter(([id]) => gear[id])
      .map(([id]) => ({ id, slot: gear[id].slot, tier: gear[id].tier, usable: usable(p, gear[id]) })),
    project,
    missing: shortages(p, project),
    localReputation: p.localFame, townStories:p.townStories,
    quests: p.quests?.map((q) => ({
      giver: contact(q)?.name || q.npc,
      adventure: q.scene?.kind, stage: q.scene?.step, ready: q.scene?.done,
      item: q.item,
      count: q.count,
      done: q.done,
      hunt: q.hunt?.type,
      visited: q.visited,
    })),
    lastDefeat: lastLesson(a, g.now),
    recoveringGear: !!a.retrieval,
    avoid: a.lessons?.filter((h) => h.until > g.now).map((h) => ({ place: h.place, cause: h.cause })),
    activity: r.task,
  }
}

// Invitations always go through Teams, including range, leadership, acceptance
// and the normal limit. A new event wakes the search but never clears a refusal.
export function recruit(controller, r, call, party) {
  const { g } = controller,
    { s } = r,
    { p } = s,
    { now } = g
  if (r.occasion !== call?.id) {
    r.occasion = call?.id
    r.restUntil = 0
    if (call) {
      if (call.boss || call.event) rally(g, r, call)
      r.inviteAt = now
      r.searchUntil = now + r.style.wait
    }
  }
  if (p.team && (party[0] !== p || party.length >= teamLimit)) return
  if (
    (!call || !(r.searchUntil > now)) &&
    p.team &&
    party.length === 1 &&
    now - (r.invitedAt || 0) > 50000
  ) {
    g.handle(s, { op: 'team', action: 'leave' })
    return
  }
  if (!call && p.team) return
  if (now < r.inviteAt || (!call && r.restUntil > now)) return
  r.inviteAt = now + (call ? 9000 : r.style.invite)
  const candidates = g.players.filter(
    (q) =>
      !q.team && !g.teams.applications.has(q.id) &&
      (call ? g.teams.canInvite(s, g.online.get(q.id)) : nearbyPlayer(g, p, q, 12)) &&
      !(controller.invited.get(q.id) > now) &&
      !(g.online.get(q.id).invite?.until > now),
  )
  const ranked = candidates.map(q => ({ q, value: relationship(r.profile, q.id, now)?.value || 0 }))
    .filter(o => o.value >= 0)
  ranked.sort((x, y) => Number(!!x.q.automated) - Number(!!y.q.automated) ||
    y.value - x.value || dist(p, x.q) - dist(p, y.q))
  const other = ranked[0]?.q
  if (!other) return
  g.handle(s, { op: 'team', action: 'invite', id: other.id })
  const invite = g.online.get(other.id).invite
  if (invite?.owner !== p.id) return
  if (call) invite.reason = call.name
  controller.invited.set(other.id, now + 900000)
  r.invitedAt = now
}

// A private call can reach someone outside the door. Never relay it to
// bystanders, other interiors or the regional audience.
function canSpeak(g, r, reader) {
  const p = r.s.p, q = reader.p
  if (reader.match || reader.away || r.s.match || r.s.away || !calm(g,p,true) || !calm(g,q,true)) return false
  if (!p.room && !q.room) return nearbyPlayer(g,p,q)
  const door = doorway(g,q)
  if (!door) return false
  if (p.room) return doorway(g,p)===door && dist(p,q)<=12
  return !depthAt(p) && dist(p,door)<=door.r+12
}
function calm(g, p, inside = false) {
  return (
    !p.death &&
    !p.jail &&
    (inside || !p.room) &&
    !p.trip &&
    !(p.hidden > g.now) &&
    !invisible(p, g.now) &&
    !combatTime(p, g.now)
  )
}
function localLine(g, r, a, question) {
  const p = r.s.p,
    call = occasion(g, bossConcern(g,p) ? 'event' : undefined)
  if (call && (!p.team || (g.teams.members(p)[0] === p && g.teams.members(p).length < teamLimit)))
    return 'Ich suche Verstärkung für ' + call.name + '. Kommst du mit?'
  const need = Object.keys(shortages(p, r.project || nextProject(p, a)))[0]
  if (need && names[need]) return 'Mir fehlt noch ' + names[need] + '. Wo würdest du danach suchen?'
  if (question) return 'Darüber muss ich erst nachdenken. Was führt dich nach ' + zone(p) + '?'
  return 'Ich verschnaufe gerade. Wie war dein Weg hierher?'
}

function applyAction(controller, r, a, reader, action) {
  const { g } = controller,
    { s } = r,
    { p } = s,
    listener = reader.p
  if (!action || action === 'none' || p.death || p.jail || a.retrieval) return false
  if (action === 'rest') {
    r.companion = null
    r.restUntil = Math.max(r.restUntil || 0, g.now + 35000)
    r.task = 'Macht eine Rast'
    halt(g, r)
    return true
  }
  if (action === 'follow') {
    r.restUntil = 0
    r.companion = { id: listener.id, until: g.now + 60000 }
    r.task = 'Begleitet einen Reisenden'
    return true
  }
  if (action === 'team') {
    if (s.invite?.owner === listener.id) {
      g.handle(s, { op: 'team', action: 'accept', id: s.invite.id })
      return true
    }
    if (!listener.team) {
      const party = g.teams.members(p)
      if (!p.team || (party[0] === p && party.length < teamLimit)) {
        g.handle(s, { op: 'team', action: 'invite', id: listener.id })
        r.invitedAt = g.now
        return true
      }
    }
    return false
  }
  if (action === 'heal') {
    if (
      !supportProblem(g, p, listener) &&
      (p.weapon === 'magic' || !combatTime(p, g.now)) &&
      p.book.includes('heal') &&
      p.bag.herb &&
      p.mp >= spellMana(tuned(p, 'heal', g.rules?.spellBalance), activeEnchants(p)) &&
      !(p.cooldowns?.heal > g.now)
    ) {
      g.handle(s, { op: 'weapon', item: 'magic' })
      g.handle(s, { op: 'cast', spell: 'heal', id: listener.id })
      return true
    }
    return false
  }
  if (action === 'music') {
    r.restUntil = 0
    g.handle(s, { op: 'skill', skill: 'music' })
    r.task = 'Musiziert'
    return true
  }
  const intentMap = {
    wood: 'wood',
    ore: 'ore',
    herb: 'herb',
    fish: 'fish',
    quest: 'quest',
    prepare: 'prepare',
    craft: 'craft',
    cook: 'cooking',
    hunt:
      Object.keys(weapons).sort((x, y) => (a.weights[y] || 1) - (a.weights[x] || 1))[0] || 'blade',
  }
  const next = intentMap[action]
  if (!next) return false
  r.restUntil = 0
  r.companion = null
  r.intent = next
  r.guided = true
  r.planAt = g.now + 45000
  return true
}

async function talk(controller, r, a, reader, question, overheard = false) {
  const { g } = controller,
    { p } = r.s
  const revision = r.revision
  const listener = reader.p
  const personal = !!question && !overheard
  const noteRevision = reader.noteRevision
  let proposal
  const door = personal && doorway(g,listener)
  const withinReach = (s) => personal ? s===reader && canSpeak(g,r,s) && doorway(g,s.p)===door :
    nearbyPlayer(g,p,s.p) && calm(g,p) && calm(g,s.p)
  const audienceKey = () => overheard
    ? JSON.stringify([...g.online.values()].filter(s=>!s.p.automated && withinReach(s)).map(s=>s.p.id).sort())
    : ''
  const scope = audienceKey()
  const thread = question && localDialogue(reader,r,overheard?'local':'private',scope,g.now)
  r.speaking = true
  r.restUntil = Math.max(r.restUntil || 0, g.now + 18000)
  r.task = 'Unterhält sich'
  halt(g, r)
  let line = ''
  const lang = languageOrDefault(reader.lang)
  let action = 'none'
  try {
    if (!controller.converse && door && !p.room && asksInside(question)) {
      action = 'enter'
      line = t(coming,lang)
    } else if (controller.converse) {
      const response = await controller.converse([
        {
          role: 'system',
          content: voice(a.traits) + ' Sprich ' + ({de:'Deutsch',en:'Englisch',fr:'Französisch',es:'Spanisch'})[lang] +
            '. Deine Figur steht in situation. Reagiere auf anrede. Ohne Anrede beginne selbst eine Unterhaltung. ' +
            'Antworte als JSON {"say":"direkte Rede in ein bis drei Sätzen, insgesamt höchstens 220 Zeichen","action":"none"' + (personal ? ',"memory":null' : '') + '}. ' +
            'Nutze handbuchWissen für Regeln und besuch für die aktuelle Tür. Ein fehlender Besuchsnachweis heißt nur, dass du dich nicht sicher erinnerst. Bei einer ausdrücklichen oder höflich indirekten Einladung hinein (z. B. Willst du nicht mit rein?) kannst du enter wählen, sofern besuch.zugang und kein Hindernis. Bei einem Hindernis erkläre es. ' +
            'Bei einem Gespräch, einer Frage oder Ablehnung ist action immer none. Nur bei einer konkreten Bitte um eine Handlung, die du selbst ausführen willst, wähle stattdessen enter (hineingehen), follow (begleiten), team (einladen oder beitreten), heal (heilen), wood, ore, herb, fish, quest, hunt, prepare, craft, cook, music oder rest.' + (personal ? memoryPrompt : ''),
        },
        {
          role: 'user',
          content: JSON.stringify({
            situation: situation(g, r, a),
            beziehung: question && !overheard ? relationship(a, listener.id, g.now) : undefined,
            erinnerungenAnSpieler: question && !overheard ? recall(g, listener.id, 'agent:' + p.id)
              .filter(fact=>!fact.startsWith('Sprach über:')) : undefined,
            besuch: personal ? visitFacts(g,r,reader).besuch : undefined,
            gleicheGilde: personal && !!p.guild && p.guild===listener.guild,
            handbuchWissen: agentKnowledge(question,thread?.history),
            bisher: thread?.history,
            persönlicheNotizen: personal ? personalNotes(g, reader, p.id) : undefined,
            anrede: question,
            mitgehoert: overheard || undefined,
          }),
        },
      ])
      const parsed = parseReply(response)
      if (personal && parsed.say) proposal = response
      line = parsed.say
      action = parsed.action
    }
  } catch {
    /* If the model is unavailable the character can still greet travellers. */
  } finally {
    r.speaking = false
  }
  if (
    controller.active.get(p.id) !== r ||
    r.revision !== revision ||
    g.online.get(listener.id) !== reader ||
    !withinReach(reader) ||
    !(r.restUntil > g.now)
  )
    return
  if (scope !== audienceKey() || (personal && reader.noteRevision !== noteRevision)) return
  if (!line && question && controller.converse) {
    if (!overheard) g.note(listener,unavailable,'sys')
    return
  }
  if (door && !p.room && (action==='enter' || action==='follow')) {
    const obstacle = visitObstacle(g,r,reader,door)
    if (obstacle) line = t(obstacle,lang)
    else inviteInside(g,r,reader,door,'private')
  }
  if (line && thread) thread.add(question,line,g.now)
  const spoken = line ? lang : 'de'
  line ||= localLine(g, r, a, question)
  if (!door || p.room) p.a = Math.atan2(listener.x - p.x, listener.z - p.z)
  r.talkingUntil = g.now + 10000
  r.restUntil = Math.max(r.restUntil, g.now + 10000)
  r.task = 'Unterhält sich'
  perform(g, p, 'speak')
  const packet = { chat: line, id: p.id, name: p.name, local: true, voiceId: 'agent:' + p.id }
  const audience = question ? [reader] : []
  if (!question || overheard) {
    for (const s of g.online.values()) {
      if (s.p.automated || !withinReach(s)) continue
      if (overheard ? s === reader : controller.greeted.get(s.p.id) > g.now) continue
      audience.push(s)
      if (!overheard) controller.greeted.set(s.p.id, g.now + 150000)
    }
  }
  sendChat(g, {p,lang:spoken}, audience, packet, withinReach)
  if (proposal) proposeNote(g, reader, p, proposal)
  if (question) {
    if (!door && !p.room && action && action !== 'none' && action !== 'enter') {
      const acted = applyAction(controller, r, a, reader, action)
      if (acted) {
        const note =
          action === 'follow'
            ? 'Begleitete ' + listener.name + ' auf Wunsch'
            : action === 'team'
              ? 'Bildete ein Team mit ' + listener.name
              : action === 'heal'
                ? 'Heilte ' + listener.name + ' unterwegs'
                : ''
        if (note) remember(g, listener.id, 'agent:' + p.id, note)
      }
    }
  }
}

// Explicit @-address always targets one named AI character privately.
export function address(controller, s, text) {
  if (!text.startsWith('@') || s.p.automated) return false
  const { g } = controller
  const target = Object.keys(controller.profiles)
    .map((key) => g.db.players[key])
    .filter(
      (q) =>
        q.automated &&
        (text.slice(1).toLowerCase() === q.name.toLowerCase() ||
          text.toLowerCase().startsWith('@' + q.name.toLowerCase() + ' ')),
    )
    .sort((a, b) => b.name.length - a.name.length)[0]
  if (!target) {
    g.note(
      s.p,
      'Keine KI-Figur mit diesem Namen. Nutze @Name gefolgt von einem Leerzeichen und deiner Frage.',
      'sys',
    )
    return true
  }
  const r = controller.active.get(target.id)
  if (
    !r ||
    (r.onMission && !s.p.room) ||
    !canSpeak(g,r,s) ||
    (r.s.work?.until > g.now && !(g.spent[r.s.work.id] > g.now))
  ) {
    g.note(s.p, target.name + ' ist gerade beschäftigt oder zu weit entfernt.', 'sys')
    return true
  }
  const question = text.slice(target.name.length + 1).trim()
  if (!question || r.speaking || s.nextAgentTalk > g.now) {
    g.note(s.p, !question ? 'Schreibe deine Frage nach dem Namen.' : 'Einen Moment, bitte.', 'sys')
    return true
  }
  s.nextAgentTalk = g.now + 2500
  s.send({ chat: text, id: s.p.id, name: s.p.name, local: true })
  void talk(controller, r, r.profile, s, question, false)
  return true
}

// Nearby calm AI characters within 12 m sight can overhear local speech and reply naturally.
export function overhear(controller, s, text) {
  if (!text || text.startsWith('@') || text.startsWith('/') || s.p.automated) return false
  const { g } = controller
  if (s.nextAgentTalk > g.now || !calm(g, s.p)) return false
  const low = text.toLowerCase()
  const listeners = [...controller.active.values()].filter(
    (r) =>
      !r.speaking &&
      !r.onMission &&
      nearbyPlayer(g, r.s.p, s.p, 12) &&
      calm(g, r.s.p) &&
      !(r.s.work?.until > g.now && !(g.spent[r.s.work.id] > g.now)),
  )
  if (!listeners.length) return false
  const named = listeners.find((r) => {
    const first = r.s.p.name.split(' ')[0].toLowerCase()
    return low.includes(r.s.p.name.toLowerCase()) || (first.length >= 3 && low.includes(first))
  })
  const chosen =
    named || listeners.sort((a, b) => dist(a.s.p, s.p) - dist(b.s.p, s.p))[0]
  s.nextAgentTalk = g.now + 6000
  void talk(controller, chosen, chosen.profile, s, text, true)
  return true
}

export function pause(controller, r, a, call) {
  const { g } = controller,
    { p } = r.s
  if (!calm(g, p)) return false
  if (!call && !p.team && r.afterFight > g.now && !(r.restUntil > g.now) && !r.guided &&
      !a.retrieval && !r.companion && !(r.s.work?.until > g.now) && p.hp < maxima(p).hp * 0.75) {
    r.afterFight = 0
    r.restUntil = g.now + 2500 + a.traits.patience * 500
    r.restAt = r.restUntil + 65000
  }
  if (r.restUntil > g.now) {
    r.task = r.speaking || r.talkingUntil > g.now ? 'Unterhält sich' : 'Macht eine Rast'
    halt(g, r)
    return true
  }
  if (
    (call && r.searchUntil > g.now) ||
    g.now < r.restAt ||
    (r.s.work?.until > g.now && !(g.spent[r.s.work.id] > g.now))
  )
    return false
  r.restUntil = g.now + 12000 + Math.floor(Math.random() * 15000)
  r.restAt = r.restUntil + 65000 + Math.floor(Math.random() * 55000)
  r.task = 'Macht eine Rast'
  halt(g, r)
  const reader = [...g.online.values()].find(
    (s) =>
      !s.p.automated &&
      nearbyPlayer(g, p, s.p) &&
      calm(g, s.p) &&
      !(controller.greeted.get(s.p.id) > g.now),
  )
  if (reader && !r.speaking) {
    // Nearby groups can rest at the same time. Reserve this listener until
    // the request finishes so only one greeting needs to be generated.
    if (reader.greeting) return true
    reader.greeting = true
    void talk(controller, r, a, reader).finally(() => {
      reader.greeting = false
    })
  }
  return true
}
