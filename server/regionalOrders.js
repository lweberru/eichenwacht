import { makeEncounter } from './questEncounters.js'
import { adventuresFor, jobFor, trainingFor, bonusRate } from '../client/adventures.js'
import { finishPractice, exercises, pointsFor } from '../client/progression.js'
import { practicePreview } from '../client/recovery.js'
import { advanceDeed } from './deeds.js'
import { wordsFor } from '../client/encounters.js'
import { randomUUID } from 'node:crypto'
import { patrons, readyForReward } from '../client/quests.js'
import { dist, safe, price } from '../client/world.js'
import { species, depthAt } from '../client/depths.js'
import { danger } from '../client/frontier.js'
import { journeys, chapter } from '../client/journeys.js'
import { mayors } from '../client/council.js'
import { innStories } from '../client/tavern.js'
import { settlements } from '../client/provinces.js'
import {
  activeLimit,
  day,
  heroCount,
  contact,
  contactRange,
  regions,
  homeRegion,
  itinerary,
  storyRoute,
  localChoices,
  payouts,
  commissionValue,
  standing,
} from '../client/reputation.js'
import { remember } from './memories.js'
import { lore } from './lore.js'
import { changeKarma } from './karma.js'
import { questReward } from './rewards.js'
import { record } from './journeys.js'
import { recordAdventure } from './agentChronicle.js'

const byNpc = (id) => patrons.find((n) => n.id === id)?.city
const halfHour = 1800000
export function addFame(p, city, amount) {
  if (!city) return
  p.localFame ??= {}
  p.localFame[city] = Math.min(standing.at(-1), (p.localFame[city] || 0) + amount)
}

// Old saves retain a last delivery per person, not a count per person.
// Only credit facts that are still attributable to a particular town.
export function recoverFame(p) {
  if (p.localFame) return
  p.localFame = {}
  for (const id of Object.keys(p.lastOrder || {})) addFame(p, byNpc(id), 15)
  for (const m of mayors) {
    const count = Math.min(m.tasks.length, p.council?.[m.station]?.index || 0)
    if (count) addFame(p, m.city, 40 * count)
  }
  for (const s of journeys) {
    const state = p.journeys?.[s.id]
    for (let i = 0; i < Math.min(state?.step || 0, s.chapters.length); i++) {
      const ch = chapter(s, { ...state, step: i })
      if (ch) addFame(p, byNpc(ch.npc), i === s.chapters.length - 1 ? 80 : 30)
    }
  }
  innStories.forEach(({ steps }, i) => {
    if (p.innTales?.[i] >= steps.length) addFame(p, settlements[steps.at(-1)[0]].name, 50)
  })
}

export function rememberOrder(p, key, now) {
  p.orderWait ??= {}
  for (const id of Object.keys(p.orderWait)) if (p.orderWait[id] <= now) delete p.orderWait[id]
  p.orderWait[key] = now + halfHour
}
export const signature = (q) => [q.npc, q.item, q.hunt?.type || q.site?.title || ''].join('/')
export function karmaFor(p, tier, now) {
  if (tier) return payouts[tier][2]
  if (!(p.helpUntil > now)) {
    p.helpUntil = now + halfHour
    p.helpCount = 0
  }
  return ++p.helpCount <= 3 ? 2 : p.helpCount <= 6 ? 1 : 0
}

function huntingGround(g, origin, tier, recent) {
  const level = [1, 2, 3, 4, 4][tier]
  const score = (o) =>
    dist(o, origin) +
    (recent?.some((r) => dist(r, o) < 24) ? 90 : 0) +
    Math.abs(danger(o) - level) * (tier < 2 ? 10 : 140) +
    Math.abs(species[o.type].hp - [50, 65, 90, 135, 170][tier]) * 2
  let best,
    cost = Infinity
  for (const o of g.db.spawns) {
    if (!o.count || !species[o.type]?.dmg || o.type === 'warden' || depthAt(o) || safe(o)) continue
    // Travel alone must not exceed the beginner time budget for a wolf.
    // Avoid sending new characters to a stronger monster just because it is close.
    const value = score(o) + (tier < 2 && (dist(origin, o) > 165 || species[o.type].hp > 85) ? 2000 : 0)
    if (value < cost) {
      best = o
      cost = value
    }
  }
  if (!best) return
  const { x, z, type } = best
  const count = g.db.spawns.reduce((n, o) => n + (o.type === type && dist(o, best) < 32 ? o.count : 0), 0)
  return { x, z, type, name: species[type].name, count: Math.min(count, 2 + tier * 2), kills: 0, r: 45 }
}
function terms(p, q, now) {
  const tier = q.tier === 4 && heroCount(p, now) >= 3 ? 3 : q.tier
  const [, , , fame, lo, hi] = payouts[tier]
  return { tier, fame, lo, hi, gold: commissionValue(q, tier, now) }
}
// Only anonymous totals. Wall time includes breaks. Separate long interruptions.
function recordOrder(g, p, q, event, gold = 0) {
  if (!q.startedAt) return
  const key = [p.automated ? 'KI' : 'Spieler', q.region, q.tier, q.role].join('/')
  const data = (g.db.regionalStats ??= {})
  const row = (data[key] ??= { started: 0, cancelled: 0, finished: 0, timed: 0, ms: 0, gold: 0 })
  row[event]++
  const elapsed = g.now - q.startedAt
  if (event === 'finished' && elapsed > 0 && elapsed <= 3600000) {
    row.timed++
    row.ms += elapsed
    row.gold += gold - (q.count ? q.count * price[q.item] : 0)
  }
}
export function localOrder(g, s, m, pay) {
  const { p } = s,
    now = g.now
  const city = homeRegion(p)
  const fail = (text) => g.note(p, text, 'bad')
  function present(q) {
    const n = contact(q)
    const speaker = g.quests.people.find((o) => o.id === n?.id)
    if (speaker && speaker.id === m.npc && dist(p, speaker) <= contactRange && !p.death) return speaker
    if (n) fail('Sprich vor Ort mit ' + n.name + '.')
  }
  const current = g.adventures
    ? m.action === 'commission'
      ? jobFor(p, m.npc)
      : p.quests?.find((q) => q.region && m.id === q.id)
    : p.quests?.find((q) => q.region)
  if (m.action === 'commission') {
    if (!city || current || g.guiding(p) || p.trip || p.death) return
    if (p.quests?.length >= activeLimit) return fail('Höchstens fünf Aufträge gleichzeitig.')
    const patron = patrons.find((n) => n.id === m.npc && n.city === city)
    if (!patron || dist(p, g.quests.people.find((o) => o.id === patron.id) || patron) > contactRange)
      return fail('Sprich vor Ort mit ' + (patron?.name || city) + '.')
    const offer = s.offers?.get(patron.id)
    const choice = (g.adventures ? adventuresFor(p, patron, now) : localChoices(p, city)).find(
      (o) => o.key === m.id,
    )
    if (g.adventures && !choice?.story && (!offer || offer.id !== m.id || !choice)) {
      g.quests.adventure(s, patron)
      return fail('Dieses Angebot gilt nicht mehr.')
    }
    if (!choice?.eligible || choice.until > now) return
    const { key, tier, role, count, item } = choice
    const q = {
      id: randomUUID(),
      startedAt: now,
      npc: 'local/' + city,
      region: city,
      key,
      tier,
      role,
      count,
      item,
      title: city,
      speech: '',
      done: 0,
    }
    if (g.adventures) {
      q.giver = patron.id
      q.lesson = trainingFor(choice, p)
      q.challenge = offer?.id === key ? offer.challenge : 'normal'
      if (offer?.ai && offer.id === key)
        Object.assign(q, { ai: true, title: offer.title, speech: offer.speech, lang: offer.lang })
      if (choice.follow) q.follow = true
    }
    const speaker = present(q)
    if (!speaker) return
    q.giver = speaker.id
    const origin = regions.find((o) => o.name === city)
    if (choice.kind) {
      q.scene = makeEncounter(
        g,
        p,
        patron,
        choice.kind,
        tier + (q.challenge === 'rare' ? 2 : q.challenge === 'hard' ? 1 : 0),
      )
      if (!q.scene) return fail('Dieses Angebot gilt nicht mehr.')
      if (!q.ai) q.title = wordsFor(choice.kind, 'de')
    }
    if (choice.story) q.story = true
    if (role === 'hunt' || role === 'patrol') {
      q.hunt = huntingGround(g, origin, tier, p.encounterHistory?.slice(-6))
      if (!q.hunt) return fail('Kein Jagdgebiet verfügbar.')
      q.danger = danger(q.hunt)
    }
    const legs = q.scene || (g.adventures && role === 'hunt') ? 0 : tier + (role === 'scout' ? 1 : 0)
    const recent = [
      ...(p.lastSites || []),
      ...(p.quests || []).flatMap((q) => [q.site, ...(q.route || [])].map((o) => o?.title)),
    ]
    if (g.adventures && city === 'Lichtfurt') recent.push('Westmühle')
    const route = q.story ? storyRoute(city) : itinerary(city, legs, p.ordersDone || 0, tier, recent)
    if (route.length !== legs) return
    if (legs) {
      q.visit = true
      q.site = route.shift()
      q.route = route
    }
    const stops = [origin, q.hunt, q.site, ...route, ...(q.scene?.points || []), origin].filter(Boolean)
    q.metres = Math.round(stops.slice(1).reduce((d, to, i) => d + dist(stops[i], to), 0))
    if (role === 'craft') q.expressUntil = now + 90000 * (tier + 1)
    if (role === 'scout') q.unseen = true
    q.reward = { gold: terms(p, q, now).gold }
    p.quests ??= []
    p.quests.push(q)
    if (g.adventures) {
      p.encounterHistory = [
        ...(p.encounterHistory || []),
        {
          kind: role,
          ...(q.scene?.area ||
            (q.hunt && { x: q.hunt.x, z: q.hunt.z }) ||
            (origin && { x: origin.x, z: origin.z })),
        },
      ].slice(-12)
      s.offers?.clear()
      s.suggestions?.clear()
      s.send({ conversation: speaker.id, accepted: true, update: true })
    }
    recordOrder(g, p, q, 'started')
    g.note(p, 'Angenommen · ' + speaker.name + ' · ' + city, 'gold')
    return
  }
  if (!current || m.id !== current.id) return
  if (m.action === 'cancel') {
    recordOrder(g, p, current, 'cancelled')
    p.quests.splice(p.quests.indexOf(current), 1)
    return g.note(p, 'Auftrag aufgegeben.')
  }
  if (m.action !== 'turnIn' || current.region !== city || !readyForReward(current, p.bag) || g.guiding(p))
    return
  const q = current
  const speaker = present(q)
  if (!speaker || (q.story && p.townStories?.[city])) return
  if (q.count && !pay(p, { [q.item]: q.count })) return
  p.quests.splice(p.quests.indexOf(q), 1)
  const { tier, lo, hi, ...payment } = terms(p, q, now)
  const donate = q.scene && ['rescue', 'lost', 'escort', 'remedy'].includes(q.role) && m.donate === true
  const gold = donate ? Math.floor(payment.gold / 2) : payment.gold
  const fame = payment.fame + (donate ? 25 : 0)
  if (q.follow && p.nextAdventure) delete p.nextAdventure[speaker.id]
  if (donate) (p.nextAdventure ??= {})[speaker.id] = 'trail'
  if (q.lesson && (p.skills[q.lesson] || 0) < 100) {
    const rank = p.skills[q.lesson] || 0
    const points =
      pointsFor(q.lesson, rank) *
      (2 + tier) *
      (q.scene ? 1 + bonusRate(q, tier) / 100 : bonusRate(q, tier) / 100)
    finishPractice(p, q.lesson, Math.min(exercises(rank), points) * practicePreview(p, q.lesson))
    g.note(p, wordsFor('skill', s.lang || 'de') + ' · +' + bonusRate(q, tier) + ' %')
  }
  if (q.scene?.kind === 'heist' && q.scene.done && q.scene.unseen && !q.scene.spotted)
    advanceDeed(g,p,'heists')
  recordOrder(g, p, q, 'finished', gold)
  if (q.tier === 4) {
    p.heroCount = heroCount(p, now) + 1
    p.heroDay = day(now)
  }
  const dust = g.runecraft ? lo + Math.floor(Math.random() * (hi - lo + 1)) : 0
  if (dust) p.runeDust = (p.runeDust || 0) + dust
  p.ordersDone = (p.ordersDone || 0) + 1
  if (q.story) {
    p.townStories ??= {}
    p.townStories[city] = q.role
  } else rememberOrder(p, q.key, now)
  addFame(p, city, fame)
  recordAdventure(g, p, 'order')
  record(g, p, 'order', speaker.id)
  remember(g, p.id, 'npc:' + speaker.id, 'Half mir beim Ortsauftrag in ' + city + '.')
  questReward(g, p, { gold }, payouts[tier][6], city)
  changeKarma(g, p, karmaFor(p, tier, now), city)
  if (g.adventures) s.send({ conversation: speaker.id, finished: true, thanks: lore[speaker.id].thanks })
  g.note(
    p,
    speaker.name +
      ' · ' +
      lore[speaker.id].thanks +
      ' · +' +
      gold +
      ' Gold' +
      (dust ? ' · +' + dust + ' Runenstaub' : ''),
    'gold',
  )
}
