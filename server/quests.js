import { adventuresFor, jobFor, preview } from '../client/adventures.js'
import { wordsFor } from '../client/encounters.js'
import { concealed } from './karma.js'
import { localOrder, addFame, karmaFor, rememberOrder, signature } from './regionalOrders.js'
import { activeLimit } from '../client/reputation.js'
import { languageOrDefault } from '../client/languages.js'
import { recordAdventure } from './agentChronicle.js'
import { prepareQuests } from './language.js'
import { perform } from './performance.js'
import { questReward } from './rewards.js'
import { lore } from './lore.js'
import { changeKarma } from './karma.js'
import { record } from './journeys.js'
import { remember } from './memories.js'
import { createHash, randomUUID } from 'node:crypto'
import { patrons, supplies, describe, readyForReward } from '../client/quests.js'
import { depthAt, species, sight } from '../client/depths.js'
import { allied } from './teams.js'
import { dist, names, price, landmarks, safe } from '../client/world.js'

// A fixed roll per speaker and half hour survives cycling, abandoning and reconnecting.
function challengeFor(p, n, now, tier) {
  const seed = [p.id, n.id, Math.floor(now / 1800000)].join('/')
  const roll = createHash('sha256').update(seed).digest().readUInt32BE() / 2 ** 32
  return tier >= 2 && roll < 0.05 ? 'rare' : tier > 0 && roll < 0.3 ? 'hard' : 'normal'
}

const byId = (id) => patrons.find((n) => n.id === id)

function contract(n, choices, suggestion, completed) {
  const ai = suggestion && choices.includes(suggestion.item)
  const item = ai ? suggestion.item : choices[completed % choices.length]
  const [count, , title] = supplies[item]
  const visit = ai ? suggestion.visit : completed % 4 === 0 && completed > 0
  const reward = { gold: price[item] * count + 8 + (visit ? 12 : 0), [visit ? 'rune' : 'bandage']: 1 }
  return {
    id: randomUUID(),
    npc: n.id,
    item,
    count,
    visit,
    reward,
    done: 0,
    visited: false,
    ai: !!ai,
    title: ai ? suggestion.title : title,
    speech: ai
      ? suggestion.speech
      : 'Im Viertel wird es knapp. Bring mir bitte ' + names[item] + ' und ich teile meinen Vorrat mit dir.',
  }
}

// Only send a hunter to a concrete, permanent spawn. Select another species
// before repeating the last hunt. A single spawn never requires a respawn.
export function variation(game, p, n, q, slot) {
  const phase = slot % 4
  const active = p.quests || []
  if (phase === 1 || phase === 3) {
    const avoid = new Set([...active.map((v) => v.hunt?.type), p.lastHunt])
    const sites = game.db.spawns.filter(
      (o) => species[o.type]?.dmg && !depthAt(o) && !safe(o) && o.count > 0 && o.type !== 'warden',
    )
    const cost = (o) =>
      dist(n, o) + (avoid.has(o.type) ? 200 : 0) + Math.max(0, species[o.type].hp - 70) * 1.6
    const target = sites.sort((a, b) => cost(a) - cost(b))[0]
    if (target) {
      const { x, z, type } = target
      const count = Math.min(
        3,
        sites.filter((o) => o.type === type && dist(o, target) < 30).reduce((a, b) => a + b.count, 0),
      )
      q.hunt = { type, name: species[type].name, x, z, r: 45, count, kills: 0 }
      q.speech +=
        q.lang === 'fr'
          ? ' Aide aussi nos gardes à chasser. J’ai marqué la zone sur ta carte.'
          : q.lang === 'es'
            ? ' Ayuda también a nuestros guardias a cazar. He marcado la zona en tu mapa.'
            : q.lang === 'en'
              ? ' Help our guards hunt, too. I have marked the area on your map.'
              : ' Hilf auch unserer Wache auf der Jagd. Ich habe das Revier auf deiner Karte markiert.'
      q.visit = false
      q.reward = { gold: price[q.item] * q.count + 12 + count * 16, bandage: 2 }
      return
    }
  }
  if (phase !== 0 && q.visit) {
    q.visit = false
    q.reward = { gold: price[q.item] * q.count + 8, bandage: 1 }
  }
  if (!q.visit) return
  const recent = new Set([
    ...(p.lastSites || []),
    ...active.filter((v) => v.visit).map((v) => v.site?.title || byId(v.npc)?.site.title),
  ])
  const candidates = landmarks.filter((o) => !recent.has(o.title)).sort((a, b) => dist(n, a) - dist(n, b))
  const pool = candidates.slice(0, Math.min(candidates.length, 6))
  const place =
    !recent.has(n.site.title) && slot === 0
      ? n.site
      : pool.length
        ? pool[(slot + n.id.charCodeAt(0)) % pool.length]
        : !recent.has(n.site.title)
          ? n.site
          : undefined
  if (place) q.site = { title: place.title, x: place.x, z: place.z }
  else {
    q.visit = false
    q.reward = { gold: price[q.item] * q.count + 8, bandage: 1 }
  }
}
export class Quests {
  constructor(game, generate) {
    this.game = game
    this.generate = generate
    this.cooldown = new WeakMap()
    this.people = patrons.map(({ id, name, x, z, color }) => ({
      id,
      name,
      x,
      z,
      color,
      type: 'npc',
      r: 0.25,
      a: 0,
      phase: 0,
    }))
  }
  tick(dt) {
    for (const n of this.people) {
      const guest = this.game.players.find((p) => dist(p, n) < 2.6)
      if (guest) {
        n.a = Math.atan2(guest.x - n.x, guest.z - n.z)
        continue
      }
      n.phase += dt * 0.48
      const patron = byId(n.id)
      n.z = patron.z + Math.sin(n.phase) * patron.walkRadius
      n.a = Math.cos(n.phase) > 0 ? 0 : Math.PI
    }
  }
  adventure(s, n, other = false) {
    const { p, send } = s
    const g = this.game
    const available = adventuresFor(p, n, g.now).filter((o) => !o.story)
    s.offers ??= new Map()
    const old = s.offers.get(n.id)
    const index = available.findIndex((o) => o.key === old?.id)
    const selected = available.length
      ? available[(index < 0 ? 0 : index + Number(other)) % available.length]
      : undefined
    if (!selected) {
      s.offers.delete(n.id)
      return send({ conversation: n.id })
    }
    if (!other && index >= 0) return send({ conversation: n.id, quest: old })
    const lang = s.lang || 'de'
    const challenge = challengeFor(p, n, g.now, selected.tier)
    const offer = {
      id: selected.key,
      npc: n.id,
      challenge,
      title: wordsFor(selected.kind, lang) || n.name,
      speech: preview(selected, lang),
      lang,
      adventure: true,
    }
    const proposed = other && s.suggestions?.get(n.id)
    if (proposed && proposed.id !== old.id && available.some((o) => o.key === proposed.id))
      Object.assign(offer, proposed)
    s.suggestions?.delete(n.id)
    s.offers.set(n.id, offer)
    send({ conversation: n.id, quest: offer, update: other })
    if (other || p.automated || !this.generate || this.cooldown.get(p) > g.now) return
    this.cooldown.set(p, g.now + 20000)
    const list = available.slice(0, selected.follow ? 1 : 3)
    const info = {
      ruf: p.localFame?.[n.city] || 0,
      zuletzt: (p.encounterHistory || []).slice(-4).map((h) => h.kind),
      auswahl: list.map((o) => ({ item: o.key, aufgabe: preview(o, 'de'), rang: o.tier, folge: !!o.follow })),
    }
    this.generate(
      n,
      list.map((o) => o.key),
      g.weatherAt(n),
      lang,
      info,
    )
      .then((answer) => {
        if (
          !answer ||
          g.online.get(p.id) !== s ||
          g.guiding(p) ||
          s.offers.get(n.id) !== offer ||
          !list.some((o) => o.key === answer.item) ||
          jobFor(p, n.id)
        )
          return
        // Only enrich the already displayed job. A click must never accept a swapped objective.
        if (answer.item !== offer.id) {
          s.suggestions ??= new Map()
          s.suggestions.set(n.id, {
            ...offer,
            id: answer.item,
            challenge: challengeFor(p, n, g.now, list.find((o) => o.key === answer.item).tier),
            ai: true,
            speech: answer.speech,
            title: answer.title,
          })
          return
        }
        Object.assign(offer, { ai: true, speech: answer.speech, title: answer.title })
        send({ conversation: n.id, quest: offer, update: true })
      })
      .catch(() => {})
  }
  offer(s, n) {
    const { p, send } = s
    if (this.game.guiding(p)) return send({ conversation: n.id })
    const patron = byId(n.id)
    if (this.game.adventures) {
      const current = jobFor(p, n.id)
      if (current) return send({ conversation: n.id, quest: current })
      return this.adventure(s, patron)
    }
    const existing = p.quests?.find((q) => q.npc === n.id) || s.offers?.get(n.id)
    if (existing) return send({ conversation: n.id, quest: existing })
    if (s.waiting) return this.game.note(p, 'Ein Gespräch läuft noch.')
    const last = p.lastOrder?.[n.id]
    const choices = patron.items.filter((k) => k !== last)
    const complete = p.ordersDone || 0
    const lang = s.lang || 'de'
    const finish = (answer) => {
      s.waiting = false
      if (this.game.online.get(p.id) !== s || this.game.guiding(p)) return
      let q = contract(patron, choices, answer, complete)
      s.offers ??= new Map()
      if (q.ai && languageOrDefault(lang) !== 'de') q.lang = lang
      variation(this.game, p, patron, q, complete + (p.quests?.length || 0) + s.offers.size)
      // If the same work just paid out, rotate to another product or destination.
      for (let i = 0; p.orderWait?.[signature(q)] > this.game.now && i < choices.length * 2; i++) {
        q = contract(patron, choices, null, i)
        q.visit = i >= choices.length
        q.reward = { gold: price[q.item] * q.count + 8, bandage: 1 }
        if (q.visit) {
          q.reward = { gold: price[q.item] * q.count + 20, rune: 1 }
          variation(this.game, p, patron, q, (complete + i + 1) * 4)
        }
      }
      if (p.orderWait?.[signature(q)] > this.game.now) {
        const place = landmarks
          .filter((o) => !depthAt(o) && !(p.orderWait[signature({ ...q, site: o })] > this.game.now))
          .sort((a, b) => dist(n, a) - dist(n, b))[0]
        if (place) {
          q.visit = true
          q.site = { title: place.title, x: place.x, z: place.z }
          q.reward = { gold: price[q.item] * q.count + 20, rune: 1 }
        }
      }
      // Preserve the advertised terms of previously accepted jobs.
      if (q.visit) q.reward.gold += Math.max(0, Math.round((dist(n, q.site) - 40) / 4))
      q.fame = q.hunt ? 25 : q.visit ? 20 : 15
      s.offers.set(n.id, q)
      if (lang !== s.lang && s.lang) void prepareQuests(this.game, s)
      send({ conversation: n.id, quest: q, update: true })
    }
    send({ conversation: n.id })
    if (!this.generate || this.cooldown.get(p) > this.game.now) return finish(null)
    this.cooldown.set(p, this.game.now + 20000)
    s.waiting = true
    this.generate(patron, choices, this.game.weatherAt(n), lang).then(finish, () => finish(null))
  }
  handle(s, m, pay) {
    const { p } = s
    const fail = (text) => this.game.note(p, text, 'bad')
    if (this.game.adventures && (m.action === 'accept' || m.action === 'another')) {
      const speaker = this.people.find((n) => n.id === m.npc)
      const offer = s.offers?.get(m.npc)
      if (
        !speaker ||
        dist(p, speaker) > 2.6 ||
        p.death ||
        this.game.guiding(p) ||
        !offer ||
        offer.id !== m.id
      )
        return
      if (m.action === 'another') return this.adventure(s, byId(m.npc), true)
      return localOrder(this.game, s, { ...m, action: 'commission' }, pay)
    }
    if (m.action === 'commission' || p.quests?.some((q) => q.region && q.id === m.id))
      return localOrder(this.game, s, m, pay)
    const n = this.people.find((n) => n.id === m.npc)
    if (!n) return
    const active = p.quests?.find((q) => q.id === m.id && q.npc === n.id)
    if (m.action === 'cancel' && active) {
      p.quests.splice(p.quests.indexOf(active), 1)
      this.game.note(p, 'Auftrag aufgegeben.')
      s.send({ conversation: n.id, finished: true })
      return
    }
    if (dist(p, n) > (s.talkNpc === n.id ? 6.5 : 2.6)) return fail('Sprich vor Ort mit ' + n.name + '.')
    if (m.action === 'accept') {
      const q = s.offers?.get(n.id)
      if (!q || q.id !== m.id || p.quests?.some((a) => a.npc === n.id))
        return fail('Dieses Angebot gilt nicht mehr.')
      if (p.orderWait?.[signature(q)] > this.game.now) return fail('Dieses Angebot gilt nicht mehr.')
      if (p.quests?.length >= activeLimit) return fail('Höchstens fünf Aufträge gleichzeitig.')
      p.quests ??= []
      p.quests.push(q)
      s.offers.delete(n.id)
      perform(this.game, p, 'read', n)
      this.game.note(p, 'Angenommen · ' + q.title + ' · Sieh im Auftragsbuch nach')
      return s.send({ conversation: n.id, accepted: true, update: true })
    } else if (m.action === 'turnIn' && active) {
      if (!readyForReward(active, p.bag) || !pay(p, { [active.item]: active.count }))
        return fail('Auftrag oder Lieferung noch unvollständig.')
      p.quests.splice(p.quests.indexOf(active), 1)
      p.ordersDone = (p.ordersDone || 0) + 1
      recordAdventure(this.game, p, 'order')
      if (active.hunt) p.lastHunt = active.hunt.type
      if (active.visit)
        p.lastSites = [...(p.lastSites || []), active.site?.title || byId(active.npc).site.title].slice(-7)
      p.lastOrder ??= {}
      p.lastOrder[n.id] = active.item
      remember(
        this.game,
        p.id,
        'npc:' + n.id,
        'Half beim Auftrag (' + (names[active.item] || active.item) + ')',
      )
      questReward(this.game, p, active.reward, 'order', 'Auftrag bei ' + n.name)
      addFame(p, byId(n.id).city, active.fame || 15)
      rememberOrder(p, signature(active), this.game.now)
      changeKarma(
        this.game,
        p,
        active.fame ? karmaFor(p, active.hunt ? 1 : 0, this.game.now) : 4,
        'Auftrag erfüllt',
      )
      record(this.game, p, 'order', n.id)
      this.game.event(p, 'craft', p, undefined, { activity: 'handover' })
      this.game.note(p, n.name + ' · ' + lore[n.id].thanks + ' · ' + describe(active.reward))
    } else return
    s.send({ conversation: n.id, finished: true, thanks: lore[n.id].thanks })
  }
  collect(p, item, count) {
    if (this.game.guiding(p)) return
    record(this.game, p, 'goods', item, count)
    for (const q of p.quests || []) {
      if (q.item !== item || q.done >= q.count) continue
      q.done = Math.min(q.count, q.done + count)
      this.game.note(p, (q.region || byId(q.npc).name) + ' · ' + names[item] + ' ' + q.done + '/' + q.count)
    }
  }
  victory(killer, m) {
    if (species[m.type]?.dmg > 0) this.game.completeOnboarding(killer, 'combat')
    if (depthAt(m)) return
    const g = this.game
    for (const p of killer.team ? g.players : [killer]) {
      if (p !== killer && (!allied(killer, p) || !g.connected(p.id) || dist(m, p) > 18 || !sight(p, m)))
        continue
      if (g.guiding(p)) continue
      for (const q of p.quests || []) {
        const h = q.hunt
        if (!h || h.kills >= h.count || h.type !== m.type || dist(h, m) > h.r) continue
        h.kills++
        g.note(p, q.title + ' · ' + h.name + ' ' + h.kills + '/' + h.count)
      }
    }
  }
  explore(p) {
    if (!p.quests?.length || this.game.guiding(p)) return
    for (const q of p.quests || []) {
      if (!q.visit || q.visited || (q.region && (p.room || p.trip || p.boat))) continue
      const site = q.site || byId(q.npc).site
      if (dist(p, site) < 6) {
        if (q.region) p.lastSites = [...(p.lastSites || []), site.title].slice(-7)
        if (q.unseen && !concealed(this.game, p)) q.unseen = false
        if (q.route?.length) q.site = q.route.shift()
        else q.visited = true
        this.game.note(p, site.title + ' erkundet · ' + q.title)
      }
    }
  }
}
