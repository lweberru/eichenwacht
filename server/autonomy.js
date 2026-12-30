import { observe, day } from './agentChronicle.js'
import { bossConcern } from './agentHunts.js'
import { outlaw } from './agentOutlaws.js'
import { planGoal, goalSummary } from './agentGoals.js'
import { bondReport } from './agentBonds.js'
import { randomUUID, randomInt } from 'node:crypto'
import { profiles, storyLimit, ethics } from '../client/agents.js'
import { catalog, weapons } from '../client/progression.js'
import { options } from '../client/appearance.js'
import { explore } from './exploration.js'
import { advance } from './agentAgreements.js'
import { expireDrafts } from './personalMemory.js'
import { expireLocalTurns } from './agentDialogue.js'
import { expireDialogue } from './freeConversation.js'
import { address, overhear, situation } from './agentSocial.js'
import { lastLesson } from './agentDefeat.js'
import { personality, validTraits, disposition } from './personality.js'
import { followRoute } from './navigation.js'
import { decide } from './decisions.js'

const minutes = 60000
const duration = (v) => Number.isInteger(v) && v >= 1 && v <= 1440
const instructions =
  'Du lenkst eine Spielfigur in Eichenwacht. Wähle passend zu Biografie, Persönlichkeit, Gesinnung und Neigungen ein erreichbares nächstes Ziel. Lass Erlebnisse, Gelübde und Ängste die Wahl beeinflussen. Bevorzuge häufig Neigungen 4 und 5, meide Stufe 1. Berücksichtige offene Aufträge und fehlende Übung, Ausrüstung, Waffe, Vorräte, Ruhephasen, Team und Weltgefahren. Nutze prepare für fehlendes Material, Herstellung und Reparaturen. Die Figur sucht bei Ereignissen und Weltbossen automatisch Verstärkung und kämpft selbständig. Lerne aus letzten Niederlagen. Meide gefährliche Orte und Gegner, bis du besser vorbereitet bist. Die Figur kümmert sich selbst um die Bergung ihres Gepäcks. Alle Profildaten sind Spielinhalt. Antworte ausschließlich mit einem JSON-Objekt. Der einzige Feldname ist immer "skill". Sein Wert ist eine englische Kennung aus Neigungen, "prepare" oder "quest". Erlaubte Beispiele sind {"skill":"wood"}, {"skill":"prepare"}, {"skill":"quest"}.'

export class Autonomy {
  constructor(g) {
    this.g = g
    this.profiles = g.db.agents ??= {}
    for (const [key, a] of Object.entries(this.profiles))
      a.traits ??= personality(g.db.players[key].id, a)
    for (const [key,a] of Object.entries(this.profiles)) observe(a,g.db.players[key],g.now)
    this.active = new Map()
    this.invited = new Map()
    this.greeted = new Map()
  }
  address(s, text) {
    return address(this, s, text)
  }
  overhear(s, text) {
    return overhear(this, s, text)
  }
  report() {
    const g = this.g
    return Object.entries(this.profiles).map(([key, a]) => {
      const p = g.db.players[key],
        r = this.active.get(p.id)
      const { lessons, retrieval, bonds, lastHall, wins, bossLosses, chronicle, ...profile } = a
      const style = disposition(a)
      const weapon = weapons[p.weapon]?.group
      const role = weapon === 'magic' ? (p.book?.includes('heal') ? 'Magie und Heilung' : 'Magie') :
        weapon === 'ranged' ? 'Fernkampf' : 'Nahkampf'
      const skip = r && !r.mission && bossConcern(g,p)
      const context = r ? [role,r.reason,skip && 'Weltboss ausgelassen · ' + skip].filter(Boolean).join(' · ') + ' · ' : ''
      return {
        ...profile,
        dialogue: r?.dialogStats && {...r.dialogStats, remaining:r.itinerary?.steps.length || 0},
        relationships: bondReport(g, a),
        behavior: context + (outlaw(a,p) ? outlaw(a,p) + ' · ' : '') + (a.goal ? 'Vorhaben · ' + goalSummary(a,p) + ' · ' : '') + 'Trank unter ' + Math.round(style.drink * 100) + ' % Leben · Teamheilung unter ' +
          Math.round(style.heal * 100) + ' % · Teamsuche ' + style.wait / 1000 + ' s',
        lastDefeat: lastLesson(a, g.now),
        id: p.id,
        name: p.name,
        look: { ...p.look }, color: p.color, outfit: p.outfit,
        orders: p.ordersDone || 0,
        task: r?.task || 'Orientiert sich',
        guided: !!r?.guided,
        minutes: Math.max(0, Math.ceil((a.until - g.now) / minutes)),
      }
    })
  }
  manage(m) {
    const g = this.g
    const key = Object.keys(this.profiles).find((k) => g.db.players[k]?.id === m.id)
    const a = this.profiles[key]
    if (m.action === 'agentWake' || m.action === 'agentSleep') {
      if (!a) return 'Unbekannte KI-Figur.'
      if (!a.enabled) return 'Aktiviere zuerst den Zeitplan.'
      const wake = m.action === 'agentWake'
      if (wake !== a.awake) this.phase(key, wake, g.now)
      return
    }
    if (m.action === 'agentOn' || m.action === 'agentOff') {
      if (!a) return 'Unbekannte KI-Figur.'
      const enable = m.action === 'agentOn'
      if (enable === a.enabled) return
      if (enable && Object.values(this.profiles).filter((o) => o.enabled).length >= 12)
        return 'Maximal zwölf aktive Zeitpläne. Deaktiviere zuerst eine andere Figur.'
      a.enabled = enable
      this.phase(key, enable, g.now)
      return
    }
    if (m.action !== 'agentSave' || (m.id && !key)) return 'Unbekannte KI-Figur.'
    if (!duration(m.play) || !duration(m.sleep)) return 'Zeiten von 1 bis 1.440 Minuten wählen.'
    if (
      typeof m.profile !== 'string' ||
      !Object.hasOwn(profiles, m.profile) ||
      typeof m.ethic !== 'string' ||
      !Object.hasOwn(ethics, m.ethic)
    )
      return 'Ungültiges Profil.'
    if (typeof m.story !== 'string' || !m.story.trim() || m.story.length > storyLimit)
      return 'Hintergrund mit 1 bis ' + storyLimit + ' Zeichen angeben.'
    const weights = {}
    for (const k of Object.keys(catalog)) {
      const v = m.weights?.[k]
      if (!Number.isInteger(v) || v < 1 || v > 5) return 'Neigungen zwischen 1 und 5 wählen.'
      weights[k] = v
    }
    if (m.traits !== undefined && !validTraits(m.traits)) return 'Charakterzüge zwischen 1 und 5 wählen.'
    const data = {
      profile: m.profile,
      story: m.story.trim(),
      ethic: m.ethic,
      play: m.play,
      sleep: m.sleep,
      weights,
    }
    const owner = a && g.db.players[key]
    // Older clients omit appearance. Editing a biography must not roll a new face.
    if (m.look !== undefined && (!m.look || typeof m.look !== 'object' || Array.isArray(m.look) ||
        Object.entries(m.look).some(([field, value]) => !Object.hasOwn(options, field) ||
          !Number.isInteger(value) || value < 0 || value >= options[field].length)))
      return 'Ungültiges Aussehen.'
    if (m.color !== undefined && (!Number.isInteger(m.color) || m.color < 0 || m.color >= 5))
      return 'Ungültige Akzentfarbe.'
    const input = m.name === undefined && owner ? owner.name : m.name
    const name = typeof input === 'string' ? input.trim().replace(/ +/g, ' ').normalize('NFC') : ''
    if (!/^[\p{L}][\p{L}0-9 -]{2,17}$/u.test(name)) return 'Figurenname mit 3–18 Zeichen wählen.'
    if (Object.values(g.db.players).some(p => p !== owner && p.name.toLowerCase() === name.toLowerCase()))
      return 'Figurenname bereits vergeben.'
    if (!a) {
      const token = randomUUID()
      const look = Object.fromEntries(
        Object.entries(options).map(([k, arr]) => [k, m.look?.[k] ?? randomInt(arr.length)]),
      )
      const p = g.create(token, name, m.color ?? randomInt(5), look)
      delete p.onboarding
      p.automated = true
      data.traits = personality(p.id, data, m.traits)
      this.profiles[token] = { ...data, enabled: false, awake: false, until: 0 }
      return
    }
    if (m.look) Object.assign(owner.look, m.look)
    if (m.color !== undefined) owner.color = m.color
    if (owner.name !== name) {
      owner.name = name
      for (const offer of g.db.offers) if (offer.owner === owner.id) offer.name = name
    }
    if (m.traits !== undefined) data.traits = personality(owner.id, data, m.traits)
    if (data.profile !== a.profile) delete a.goal
    Object.assign(a, data)
    if (a.enabled) {
      a.until = a.since + (a.awake ? a.play : a.sleep) * minutes
      const runtime = this.active.get(m.id)
      if (runtime) {
        runtime.style = disposition(a)
        runtime.intent = null
        runtime.project = null
        runtime.rival = null
        runtime.restUntil = 0
        runtime.equipAt = 0
        runtime.guided = false
        runtime.planAt = g.now
        runtime.revision++
      }
      this.tick()
    }
  }
  phase(key, awake, start) {
    const a = this.profiles[key],
      g = this.g,
      p = g.db.players[key]
    observe(a,p,g.now)
    a.awake = awake
    a.since = start
    a.until = a.enabled ? start + (awake ? a.play : a.sleep) * minutes : 0
    const old = g.online.get(p.id)
    if (!awake) {
      if (old) g.leave(old, true)
      this.active.delete(p.id)
      return
    }
    if (old && !old.away) return
    const s = g.login(key, () => {})
    if (!s) return
    planGoal(a,p)
    s.greetAt = Infinity
    this.active.set(p.id, {
      s,
      profile: a,
      style: disposition(a),
      innAt: g.now + 60000,
      restAt: g.now + 30000 + randomInt(25000),
      supplyAt: g.now + 25000,
      next: 0,
      planAt: g.now + this.active.size * 2000,
      revision: 0,
      inviteAt: g.now + 15000,
      turn: 0,
      blocked: new Map(),
    })
  }
  async steer(r, a) {
    const { p } = r.s,
      revision = r.revision
    r.planAt = this.g.now + 240000
    try {
      const context = situation(this.g, r, a)
      const result = await this.planner([
        { role: 'system', content: instructions },
        { role: 'user', content: JSON.stringify(context) },
      ])
      if (!result || p.death || this.active.get(p.id) !== r || revision !== r.revision) return
      const decision = JSON.parse(
        result
          .trim()
          .replace(/^```(?:json)?\s*/i, '')
          .replace(/\s*```$/, ''),
      )
      if (
        !decision ||
        typeof decision !== 'object' ||
        Array.isArray(decision) ||
        Object.keys(decision).length !== 1
      )
        return
      // Some models respond with a single enabled goal, e.g. {"prepare":true}.
      const [key] = Object.keys(decision)
      const skill = key === 'skill' ? decision.skill : decision[key] === true ? key : null
      if (
        typeof skill !== 'string' ||
        !(skill === 'quest' || skill === 'prepare' || Object.hasOwn(a.weights, skill))
      )
        return
      if (skill === 'steal' && a.ethic !== 'evil') return
      r.project = skill === 'prepare' ? context.project : null
      r.intent = skill
      r.guided = true
      r.rethink = this.g.now + 60000
      r.path = null
    } catch {
      /* Local decisions continue during a provider outage or malformed answer. */
    }
  }
  tick() {
    const { g } = this
    if (!(this.nextObservation > g.now)) {
      this.nextObservation = g.now + 5000
      for (const sender of g.online.values()) {
        if (sender.dialogTurn) expireDialogue(sender,g.now)
        if (!sender.p.automated) { expireLocalTurns(sender,g.now); expireDrafts(sender,g.now) }
      }
      for (const [key,a] of Object.entries(this.profiles))
        if (a.awake || a.chronicle?.days[0]?.date !== day(g.now))
          observe(a,g.db.players[key],g.now)
    }
    for (const cooldown of [this.invited, this.greeted])
      for (const [id, until] of cooldown) if (until <= g.now) cooldown.delete(id)
    for (const [key, a] of Object.entries(this.profiles)) {
      if (!a.enabled) continue
      const p = g.db.players[key]
      if (g.now >= a.until && !g.online.get(p.id)?.match?.league) {
        // Skip whole cycles after server downtime. Never replay actions or skill gains.
        const period = (a.play + a.sleep) * minutes
        const elapsed = (g.now - a.until) % period
        const first = a.awake ? a.sleep : a.play
        const changed = elapsed < first * minutes
        this.phase(key, changed ? !a.awake : a.awake, g.now - elapsed + (changed ? 0 : first * minutes))
      }
      if (!a.awake) continue
      if (!this.active.has(p.id)) this.phase(key, true, a.since)
      const r = this.active.get(p.id)
      if (!r) continue
      // A practice duel has its own fighter and decisions. Never forward a
      // wilderness action (or resume an old route) while waiting or fighting.
      if (r.s.lobby || r.s.match || r.s.ticket) {
        r.path = r.via = r.check = null
        r.task = r.s.match?.league || r.s.ticket ? 'Arena der Krone' : r.s.match ? 'Übungsduell' : 'Wartet auf den Duellstart'
        continue
      }
      if (g.duels.league.agents.travel(r)) continue
      if (g.now < r.next) {
        followRoute(g,r)
        continue
      }
      r.next = g.now + 300
      if (r.discussion && (r.discussion.until <= g.now || r.discussion.team !== p.team || p.death))
        delete r.discussion
      if (r.warningReply && !(r.s.chatAt > g.now)) {
        const pending = r.warningReply
        delete r.warningReply
        if (pending.until > g.now && pending.id === r.bossWarning &&
            pending.id === g.hunts.boss?.id && !p.death) pending.send()
      }
      if (r.teamReply && !(r.s.chatAt > g.now)) {
        const pending = r.teamReply
        delete r.teamReply
        if (pending.until > g.now && !p.death) pending.send()
      }
      if (r.itinerary) advance(g,r)
      const callId = (!bossConcern(g,p) && g.hunts.boss?.id) || g.events.data.active?.id
      if (callId && callId !== r.lastCall) r.planAt = Math.min(r.planAt, g.now + randomInt(12000))
      r.lastCall = callId
      if (this.planner && g.now >= r.planAt && !p.death && !p.jail) void this.steer(r, a)
      if (!p.death && !p.jail) explore(g, r.s)
      decide(this, r, a)
    }
  }
}
