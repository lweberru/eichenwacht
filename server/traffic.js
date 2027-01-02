import { exchangeKey, trialForDay } from './trafficExchange.js'
import fs from 'node:fs'
import { gameDirectories, gameSource } from '../client/gameDirectories.js'

// Only fixed categories ever reach disk. Never retain URLs, IPs, account IDs or user agents.
const channels = {
  ...Object.fromEntries(Object.entries(gameDirectories).map(([id, host]) => [id, [host]])),
  instagram: ['instagram.com'], youtube: ['youtube.com', 'youtu.be'],
  reddit: ['reddit.com', 'redd.it'], google: ['google.com', 'google.de'],
  facebook: ['facebook.com', 'fb.com'], bing: ['bing.com'],
}
const campaigns = ['vorstellung', 'spielwelt', 'musik', 'magie', 'team', 'chat', 'fertigkeiten', 'haus', 'bosse', 'aldren']
export const shortcuts = new Map([
  ['/insta', 'instagram'], ['/youtube', 'youtube'], ['/reddit', 'reddit'],
  ['/insta/welt', 'instagram&utm_campaign=spielwelt'],
])
function source(req, tagged) {
  const params = new URLSearchParams(req.url.split('?')[1])
  const tag = params.get('utm_source')?.toLowerCase()
  if (tagged && tag === exchangeKey) return exchangeKey
  if (Object.hasOwn(channels, tag)) return tag
  for (const [id, host] of Object.entries(gameDirectories)) if (tag === host) return id
  try {
    const host = new URL(req.headers.referer).hostname
    if (host === req.headers.host?.split(':')[0]) return 'internal'
    for (const [channel, names] of Object.entries(channels))
      if (names.some(name => host === name || host.endsWith('.' + name))) return channel
    return 'other'
  } catch { return 'unknown' }
}

const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' })
const day = 86400000
export function traffic(file, clock = Date.now, config = {}) {
  let days = {}, dirty = false, returns
  function includeReturns(read) { returns = read }
  try {
    if (fs.existsSync(file)) days = JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch { console.warn('Statistik nicht lesbar. Neue Zählung beginnt.') }
  function today() {
    const key = date.format(clock())
    if (!days[key]) {
      const first = new Date(Date.parse(key) - 59 * day).toISOString().slice(0, 10)
      for (const k of Object.keys(days)) if (k < first || k > key) delete days[k]
      days[key] = {}
      dirty = true
    }
    return days[key]
  }
  function count(key, amount=1) {
    const row = today()
    row[key] = (row[key] || 0) + amount
    dirty = true
  }
  const trial = () => trialForDay(config, date.format(clock()))
  function resolveSource(key) {
    return key === exchangeKey && trial()?.tagged ? exchangeKey : gameSource(key)
  }
  function markCoverage(row) {
    row.play_reddit ??= 0
    row.play_gameballot ??= 0
    row.play_browsergamestopcom ??= 0
    const active = trial()
    if (active) {
      row.exchangeDay = active.day
      row.exchangeClicks ??= 0
      if (active.tagged) row.play_browsergamestop_exchange ??= 0
    }
  }
  function exchangeClick(req) {
    if (!trial() || req.method !== 'POST' || req.headers['sec-fetch-site'] !== 'same-origin' ||
        /bot|crawler|spider|preview/i.test(req.headers['user-agent'])) return
    const row = today()
    markCoverage(row)
    count('exchangeClicks')
  }
  function visit(req, page) {
    if (req.method !== 'GET' || /bot|crawler|spider|preview|facebookexternalhit/i.test(req.headers['user-agent']) ||
        /prefetch/i.test(req.headers['sec-purpose'] || req.headers.purpose)) return
    count('page_' + page)
    markCoverage(today())
    if (page !== 'home' && page !== 'spielen') return
    const channel = source(req, trial()?.tagged)
    const directory = resolveSource(channel)
    if (page === 'spielen') {
      // A local play link carries only the source key, never a visitor identifier.
      const via = resolveSource(new URLSearchParams(req.url.split('?')[1]).get('via'))
      const local = req.headers['sec-fetch-site'] === 'same-origin' || channel === 'internal'
      const origin = directory || (local ? via : undefined)
      if (origin) count('play_' + origin)
      return origin
    }
    count('src_' + channel)
    const campaign = new URLSearchParams(req.url.split('?')[1]).get('utm_campaign')
    if (campaigns.includes(campaign)) count('tag_' + campaign)
    return directory
  }
  function flush() {
    today()
    if (!dirty) return
    try {
      fs.writeFileSync(file + '.tmp', JSON.stringify(days), { mode: 0o600 })
      fs.renameSync(file + '.tmp', file)
      dirty = false
    } catch { console.warn('Statistik konnte nicht gespeichert werden.') }
  }
  function report() {
    today()
    // Older versions counted these metrics directly in the traffic file.
    // Merge on read only, including the day of the upgrade, without ever
    // copying the new totals into the separately flushed traffic file.
    const combined = { ...days }
    for (const [key, totals] of Object.entries(returns?.() || {})) {
      const row = combined[key] = { ...days[key] }
      for (const metric of ['started', 'return1', 'return7']) {
        const name = 'playtime_human_' + metric
        if (totals[metric]) row[name] = (row[name] || 0) + totals[metric]
      }
    }
    return { today: date.format(clock()), days: combined }
  }
  function sample({ signedIn, inWorld, active5m }) {
    const row = today()
    markCoverage(row)
    row.samples = (row.samples || 0) + 1
    row.sumPlaying = (row.sumPlaying || 0) + inWorld
    row.peakSignedIn = Math.max(row.peakSignedIn || 0, signedIn)
    if (row.peakPlaying === undefined || inWorld > row.peakPlaying) {
      row.peakPlaying = inWorld
      row.peakPlayingAt = new Date(clock()).toISOString()
    }
    row.peakActive = Math.max(row.peakActive || 0, active5m)
    dirty = true
  }
  return { visit, count, flush, report, sample, includeReturns, trial, exchangeClick, resolveSource }
}
