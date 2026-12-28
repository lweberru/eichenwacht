import { encounterOffers, objectives, wordsFor } from './encounters.js'
import { activeLimit, contact, localChoices, workSkill } from './reputation.js'
import { names } from './world.js'
import { t } from './i18n.js'
import { patrons, readyForReward } from './quests.js'

export const ownerOf = (q) => q.giver || contact(q)?.id || q.npc
export const jobFor = (p, id) => p.quests?.find((q) => ownerOf(q) === id)
export function jobInstruction(state,id) {
  const p = state.me
  const job = jobFor(p,id)
  if (job) return readyForReward(job,p.bag) ? 'Abgeben' : 'Auftrag erledigen'
  if (p.quests?.length>=activeLimit) return 'Erst Auftragsplatz freimachen'
  return !state.adventures || hasOffer(p,patrons.find(n=>n.id===id),state.now)
    ? 'Auftrag annehmen' : 'Später nach einem Auftrag fragen'
}
export const lesson = {
  lost: 'track',
  heist: 'stealth',
  rescue: 'locks',
  escort: 'tactics',
  trail: 'track',
  trap: 'tinker',
  remedy: 'vet',
  beacon: 'firemaking',
  puzzle: 'evaluate',
  watch: 'lore',
  wheel: 'craft',
  letter: 'map',
  ward: 'focus',
  scout: 'map',
  peace: 'trade',
}
export const trainingFor = (choice, p) =>
  lesson[choice.role] ||
  (choice.role === 'hunt' || choice.role === 'patrol' ? p.weapon : workSkill(choice.item))
export const bonusRate = (q, paidTier = q.tier) =>
  paidTier === 4 ? 80 : q.challenge === 'rare' ? 60 : q.challenge === 'hard' ? 40 : 25

// NPCs have their own preferences. Recent jobs are excluded across all towns.
const specialties = {
  mira: 'lost',
  alrik: 'puzzle',
  tilda: 'letter',
  arvo: 'wheel',
  jorik: 'escort',
  senn: 'trail',
  nele: 'beacon',
  ida: 'remedy',
  lene: 'letter',
  kuno: 'rescue',
  brann: 'trap',
  silja: 'watch',
  levin: 'ward',
  yrsa: 'rescue',
  samir: 'remedy',
  ivar: 'beacon',
}
export function hasOffer(p, n, now) {
  if (!n?.items || jobFor(p, n.id) || p.quests?.length >= 5) return false
  // At least ten possible stories, at most four other active jobs.
  const prefix = 'scene/' + n.id + '/'
  if (!Object.keys(p.orderWait || {}).some((k) => k.startsWith(prefix) && p.orderWait[k] > now)) return true
  return adventuresFor(p, n, now).length > 0
}
export function adventuresFor(p, n, now) {
  if (!n?.items || jobFor(p, n.id) || (p.quests?.length || 0) >= 5) return []
  const scenes = encounterOffers(p, n, now)
  const follow = p.nextAdventure?.[n.id]
  const favorite = follow || specialties[n.id]
  const last = p.encounterHistory?.slice(-2) || []
  const regional = localChoices(p, n.city).filter(
    (o) =>
      o.eligible &&
      !(o.until > now) &&
      contact({ region: n.city, role: o.role })?.id === n.id &&
      !p.quests?.some((q) => q.key === o.key),
  )
  const jobs = regional
    .filter(
      (o) =>
        !o.story &&
        !last.some((h) => h.kind === o.role) &&
        (o.role === 'hunt' || o.tier > 0) &&
        !regional.some((other) => other.role === o.role && other.tier > o.tier),
    )
    .filter((o) => o.tier >= Math.min(2, scenes[0]?.tier || 0))
    .map((o) => (['hunt', 'scout'].includes(o.role) ? { ...o, count: 0, item: undefined } : o))
  const result = scenes.sort((a, b) => Number(b.kind === favorite) - Number(a.kind === favorite))
  // The courier can offer a heist as her second suggestion, subject to normal rotation.
  const heist = result.findIndex(o => o.kind === 'heist')
  if (n.id === 'tilda' && heist > 1) result.splice(1,0,...result.splice(heist,1))
  if (follow && result[0]?.kind === follow) result[0].follow = true
  if (p.ordersDone >= 3 && jobs.length) result.splice(p.ordersDone % 3 === 0 && !follow ? 0 : 1, 0, ...jobs)
  return result.concat(regional.filter((o) => o.story))
}

export function preview(choice, lang) {
  if (choice.kind) return [...new Set(objectives[choice.kind])].map((k) => wordsFor(k, lang)).join(' → ')
  const parts = []
  if (choice.count) parts.push(choice.count + ' × ' + t(names[choice.item], lang))
  if (['hunt', 'patrol'].includes(choice.role)) parts.push(t('Jagd', lang))
  if (choice.role !== 'hunt' && (choice.tier || choice.role === 'scout'))
    parts.push(t('Erkundung', lang) + ' · ' + (choice.tier + Number(choice.role === 'scout')))
  return parts.join(' · ')
}
