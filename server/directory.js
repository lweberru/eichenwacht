import { createHash, randomBytes } from 'node:crypto'
import { isIP } from 'node:net'

const TTL_MS = 180_000
const RATE_WINDOW_MS = 60_000
const RATE_LIMIT = 30
const MAX_EXTERNAL = 100

const cleanText = (value, max) =>
  typeof value === 'string'
    ? value
        .replace(/[\u0000-\u001f\u007f]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, max)
    : ''

function isPrivateHost(hostname) {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '')
  if (!host || host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal'))
    return true
  const ipType = isIP(host)
  if (ipType === 4) {
    const [a, b] = host.split('.').map(Number)
    if (a === 0 || a === 10 || a === 127) return true
    if (a === 169 && b === 254) return true
    if (a === 172 && b >= 16 && b <= 31) return true
    if (a === 192 && b === 168) return true
    if (a === 100 && b >= 64 && b <= 127) return true
    return false
  }
  if (ipType === 6) {
    if (host === '::' || host === '::1') return true
    if (host.startsWith('fc') || host.startsWith('fd') || host.startsWith('fe8') || host.startsWith('fe9') || host.startsWith('fea') || host.startsWith('feb'))
      return true
    if (host.startsWith('::ffff:')) return isPrivateHost(host.slice(7))
    return false
  }
  return !host.includes('.')
}

export function normalizeServerUrl(raw, { allowHttp = false } = {}) {
  if (typeof raw !== 'string') return null
  const trimmed = raw.trim()
  if (!trimmed || trimmed.length > 200) return null
  let parsed
  try {
    parsed = new URL(trimmed)
  } catch {
    return null
  }
  const okProto = parsed.protocol === 'https:' || (allowHttp && parsed.protocol === 'http:')
  if (!okProto) return null
  if (parsed.username || parsed.password) return null
  if (!allowHttp && isPrivateHost(parsed.hostname)) return null
  parsed.hash = ''
  return parsed
}

const hashToken = (token) => createHash('sha256').update(token).digest('hex')

export function createDirectory({ game, release, env = process.env, now = () => Date.now() }) {
  const allowHttp = env.DIRECTORY_ALLOW_HTTP === '1'
  const acceptExternal = env.DIRECTORY_ACCEPT !== '0'
  const entries = new Map()
  const rate = new Map()

  const localPublic = normalizeServerUrl(env.PUBLIC_URL, { allowHttp: true })
  const localOrigin = localPublic ? localPublic.origin : null

  function prune() {
    const t = now()
    for (const [key, item] of entries) if (t - item.lastSeen > TTL_MS) entries.delete(key)
    for (const [ip, bucket] of rate) if (t - bucket.start > RATE_WINDOW_MS) rate.delete(ip)
  }

  function localEntry(requestOrigin) {
    const origin = localOrigin || requestOrigin || ''
    const officialWorld = localOrigin === 'https://eichenwacht.klue.de'
    const language = cleanText(env.SERVER_LANGUAGE, 24)
    const description = cleanText(env.SERVER_DESCRIPTION, 180)
    return {
      id: 'local',
      name: cleanText(env.SERVER_NAME, 60) || 'Eichenwacht · Lichtfurt',
      description:
        (officialWorld ? description.replace('Offizielle deutschsprachige Spielwelt', 'Offizielle deutsch- und englischsprachige Spielwelt') : description) ||
        'Offizielle deutsch- und englischsprachige Spielwelt mit allen Provinzen, Dungeons, KI-Abenteurern, Sprachausgabe und Freihand-Spracheingabe.',
      region: cleanText(env.SERVER_REGION, 40) || 'Deutschland (EU)',
      language: !language || (officialWorld && language === 'Deutsch') ? 'Deutsch & Englisch' : language,
      url: origin || '/',
      playUrl: '/spielen',
      official: env.SERVER_OFFICIAL !== '0',
      local: true,
      pvp: Boolean(game.rules?.pvp ?? true),
      online: Number(game.onlineCount) || 0,
      version: release.version,
      status: 'online',
      lastSeen: new Date(now()).toISOString(),
    }
  }

  function register(body, clientIp = 'unknown') {
    if (!acceptExternal) return { status: 403, error: 'Externe Serverregistrierung ist deaktiviert.' }
    prune()
    const t = now()
    const bucket = rate.get(clientIp)
    if (bucket && t - bucket.start <= RATE_WINDOW_MS) {
      if (bucket.count >= RATE_LIMIT) return { status: 429, error: 'Zu viele Anfragen. Bitte warte einen Moment.' }
      bucket.count += 1
    } else {
      rate.set(clientIp, { start: t, count: 1 })
    }

    if (!body || typeof body !== 'object' || Array.isArray(body))
      return { status: 400, error: 'Ungültige JSON-Daten.' }

    const parsed = normalizeServerUrl(body.url, { allowHttp })
    if (!parsed)
      return {
        status: 400,
        error: allowHttp
          ? 'Ungültige Server-URL.'
          : 'Ungültige Server-URL (öffentliche HTTPS-Adresse erforderlich).',
      }

    if (localOrigin && parsed.origin === localOrigin)
      return { status: 400, error: 'Die Hauptadresse dieses Servers ist bereits lokal eingetragen.' }

    const token = typeof body.token === 'string' ? body.token.trim() : ''
    if (token.length < 16 || token.length > 128)
      return { status: 400, error: 'Ein Heartbeat-Token (16–128 Zeichen) ist erforderlich.' }

    const key = parsed.origin
    const digest = hashToken(token)
    const existing = entries.get(key)
    if (existing && existing.tokenHash !== digest)
      return { status: 403, error: 'Dieser Server ist bereits mit einem anderen Token registriert.' }

    if (body.status === 'offline') {
      entries.delete(key)
      return { status: 200, ok: true, removed: true }
    }

    if (!existing && entries.size >= MAX_EXTERNAL)
      return { status: 503, error: 'Das Serververzeichnis ist derzeit voll.' }

    const name = cleanText(body.name, 60)
    if (name.length < 2) return { status: 400, error: 'Servername (2–60 Zeichen) erforderlich.' }

    let playUrl
    if (typeof body.playUrl === 'string' && body.playUrl.trim()) {
      let resolved
      try {
        resolved = new URL(body.playUrl.trim(), parsed.origin)
      } catch {
        return { status: 400, error: 'Ungültige Spiel-URL (playUrl).' }
      }
      if (resolved.origin !== parsed.origin || resolved.username || resolved.password)
        return { status: 400, error: 'playUrl muss auf demselben Server liegen wie url.' }
      resolved.hash = ''
      playUrl = resolved.href
    } else {
      const pathPart = parsed.pathname && parsed.pathname !== '/' ? parsed.pathname : '/spielen'
      playUrl = new URL(pathPart, parsed.origin).href
    }

    const online = Number.isFinite(Number(body.online))
      ? Math.max(0, Math.min(10000, Math.floor(Number(body.online))))
      : 0
    const capRaw = body.capacity === undefined || body.capacity === null ? null : Number(body.capacity)
    const capacity =
      capRaw !== null && Number.isFinite(capRaw) && capRaw >= 1
        ? Math.min(10000, Math.floor(capRaw))
        : null

    const entry = {
      id: createHash('sha256').update(key).digest('hex').slice(0, 12),
      name,
      description: cleanText(body.description, 180) || 'Community-Spielwelt von Eichenwacht.',
      region: cleanText(body.region, 40) || 'EU',
      language: cleanText(body.language, 24) || 'Deutsch',
      url: parsed.origin,
      playUrl,
      official: false,
      local: false,
      pvp: body.pvp !== false,
      online,
      ...(capacity ? { capacity } : {}),
      version: cleanText(body.version, 24) || 'unbekannt',
      status: 'online',
      lastSeen: t,
      tokenHash: digest,
    }
    entries.set(key, entry)
    return { status: 200, ok: true, id: entry.id, ttlSeconds: Math.floor(TTL_MS / 1000) }
  }

  function list(requestOrigin) {
    prune()
    const primary = localEntry(requestOrigin)
    const external = [...entries.values()]
      .sort((a, b) => b.online - a.online || a.name.localeCompare(b.name, 'de'))
      .map(({ tokenHash: _hidden, lastSeen, ...pub }) => ({
        ...pub,
        lastSeen: new Date(lastSeen).toISOString(),
      }))
    const servers = [primary, ...external]
    const totalOnline = servers.reduce((sum, s) => sum + (Number(s.online) || 0), 0)
    return {
      updatedAt: new Date(now()).toISOString(),
      totalServers: servers.length,
      totalOnline,
      servers,
    }
  }

  return { register, list, ttlMs: TTL_MS }
}

export function startHeartbeat({ game, release, env = process.env, fetchImpl = fetch }) {
  const allowHttp = env.DIRECTORY_ALLOW_HTTP === '1'
  const target = normalizeServerUrl(env.DIRECTORY_URL, { allowHttp: true })
  const self = normalizeServerUrl(env.PUBLIC_URL, { allowHttp })
  if (!target || !self) return { stop() {} }

  const token =
    typeof env.DIRECTORY_TOKEN === 'string' && env.DIRECTORY_TOKEN.trim().length >= 16
      ? env.DIRECTORY_TOKEN.trim().slice(0, 128)
      : randomBytes(24).toString('hex')

  const payload = (status = 'online') => ({
    url: self.origin,
    playUrl: new URL('/spielen', self.origin).href,
    token,
    name: cleanText(env.SERVER_NAME, 60) || 'Eichenwacht · Community',
    description: cleanText(env.SERVER_DESCRIPTION, 180) || 'Freie Spielwelt von Eichenwacht.',
    region: cleanText(env.SERVER_REGION, 40) || 'EU',
    language: cleanText(env.SERVER_LANGUAGE, 24) || 'Deutsch & Englisch',
    version: release.version,
    online: Number(game.onlineCount) || 0,
    pvp: Boolean(game.rules?.pvp ?? true),
    status,
  })

  async function beat(status = 'online') {
    try {
      await fetchImpl(target.href, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload(status)),
        signal: AbortSignal.timeout(5000),
      })
    } catch {
      /* Transient directory outages never affect gameplay. */
    }
  }

  const initial = setTimeout(() => beat('online'), 3000)
  initial.unref?.()
  const timer = setInterval(() => beat('online'), 45_000)
  timer.unref?.()

  return {
    beat,
    stop() {
      clearTimeout(initial)
      clearInterval(timer)
    },
  }
}
