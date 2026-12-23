import { t, addPhrases } from '../client/i18n.js'
import { manuscript } from './english.js'

addPhrases(manuscript)
export { t }

// Public pages and the game shell share the same two explicit language codes.
export function validLanguage(lang) {
  return lang === 'de' || lang === 'en'
}
export function languageQuery(req) {
  const value = new URLSearchParams((req.url || '').split('?')[1]).get('lang')
  return validLanguage(value) ? value : undefined
}
export function requestLanguage(req) {
  const explicit = languageQuery(req) || req.headers?.cookie?.match(/(?:^|;\s*)ew_lang=(de|en)(?:;|$)/)?.[1]
  if (explicit) return explicit
  const preferences = (req.headers?.['accept-language'] || '')
    .toLowerCase()
    .split(',')
    .map((part) => {
      const [tag, q = '1'] = part.trim().split(/;\s*q=/)
      return { lang: tag.split('-')[0], weight: Number(q) }
    })
  return (
    preferences
      .filter(({ lang, weight }) => validLanguage(lang) && weight > 0 && weight <= 1)
      .sort((a, b) => b.weight - a.weight)[0]?.lang || 'de'
  )
}

export function preferences(account, fallback) {
  return {
    lang: validLanguage(account.lang) ? account.lang : validLanguage(fallback) ? fallback : 'de',
    translateChat: account.translateChat !== false,
  }
}

const translating = new WeakSet()
export async function prepareQuests(game, session) {
  const lang = session.lang
  if (!lang || !game.translateQuest) return
  const quests = new Set([...(session.p.quests || []), ...(session.offers?.values() || [])])
  // One quest at a time to leave capacity for other players. The authoritative
  // ID, reward and objectives do not change when a different device logs in.
  for (const q of quests) {
    if (session.lang !== lang || session.away) break
    if (!q.ai || (q.lang || 'de') === lang || q.translated || translating.has(q)) continue
    translating.add(q)
    try {
      const [title, speech] = await Promise.all(
        [q.title, q.speech].map((s) => game.translateQuest(s, q.lang || 'de', lang))
      )
      if (speech) q.translated = { title: title || t(q.title, lang), speech }
    } catch {
      // The original quest must remain playable even during a service outage.
    } finally {
      translating.delete(q)
    }
  }
}

function displayQuest(q, lang) {
  const { translated, ...original } = q
  if (translated && (q.lang || 'de') !== lang) return { ...original, ...translated }
  return translated ? original : q
}
const metadata = new Set(['id','speaker','voice','stage','ending','done','gift','turn','back'])
const localize = (value) => {
  if (typeof value === 'string') return t(value, 'en')
  if (Array.isArray(value)) return value.map(localize)
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, metadata.has(k) ? v : localize(v)])
    )
  return value
}
export function localPacket(packet, lang) {
  if (!lang) return packet
  let m = packet
  if (m.quest?.ai) m = { ...m, quest: displayQuest(m.quest, lang) }
  if (m.me?.quests?.some((q) => q.translated))
    m = { ...m, me: { ...m.me, quests: m.me.quests.map((q) => displayQuest(q, lang)) } }
  if (lang === 'en') {
    // Stay within the chapter and dialogue already selected by the server.
    if (m.folio) m = { ...m, folio: localize(m.folio) }
    if (m.errand) m = { ...m, errand: t(m.errand, lang) }
    if (m.voyage) m = { ...m, voyage: localize(m.voyage) }
  }
  return m
}
