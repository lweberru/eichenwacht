import { DatabaseSync } from 'node:sqlite'
import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto'
import { destination, post, signed } from './webhook.mjs'

const kinds = new Map([
  [
    'betrieb.freigabe_noetig',
    [
      'Probeentscheidung angefragt',
      'Offene Entscheidung. Mit betrieb_vorfall prüfen und dem Betreiber den Vorschlag samt privatem Link aus betrieb_entscheiden vorlegen. Bei Befehlsplänen alle Befehle aus dotText unverändert anzeigen. Nie selbst bestätigen.',
    ],
  ],
  ['betrieb.stoerung', ['Erkannt', 'Die Turmwache hat eine neue Störung erkannt.']],
  ['betrieb.erholt', ['Erholung', 'Das Signal ist wieder normal. Keine Aussage über die Ursache.']],
  ['betrieb.rueckfall', ['Rückfall', 'Eine bereits stabilisierte Störung ist wieder aufgetreten.']],
  ['betrieb.abgeschlossen', ['Abgeschlossen', 'Der Fall ist nach zehn stabilen Minuten abgeschlossen.']],
])
const catalog = [...kinds].map(([name, [, description]]) => ({
  name,
  description,
  delivery: ['webhook'],
  inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  payloadSchema: {
    type: 'object',
    required: ['fall', 'status'],
    additionalProperties: false,
    properties: { fall: { type: 'integer', minimum: 1 }, status: { type: 'string', enum: [name.slice(8)] } },
  },
}))
const hash = (args) => createHash('sha256').update(JSON.stringify(args)).digest('hex')
const object = (value) => value && typeof value === 'object' && !Array.isArray(value)
const invalid = { error: { code: -32602, message: 'Ungültige Ereignisparameter' } }
const failed = (reason) => ({ error: { code: -32015, message: 'CallbackEndpointError', data: { reason } } })
const day = 86400000
function validKey(key) {
  if (typeof key !== 'string' || !/^whsec_[A-Za-z0-9+/]{32,86}={0,2}$/.test(key)) return false
  const bytes = Buffer.from(key.slice(6), 'base64')
  return (
    bytes.length >= 24 &&
    bytes.length <= 64 &&
    bytes.toString('base64').replace(/=+$/, '') === key.slice(6).replace(/=+$/, '')
  )
}

// The journal itself is the durable queue. A subscription advances its own
// sequence only after receipt, permanent failure, or exhaustion of retries.
export function subscriptions(path, journal, { clock = Date.now, send = post } = {}) {
  const db = new DatabaseSync(path)
  db.exec(`PRAGMA secure_delete=ON;
    CREATE TABLE IF NOT EXISTS subs(
      id TEXT PRIMARY KEY, owner TEXT, name TEXT, url TEXT, secret TEXT, expires INTEGER,
      lease INTEGER, seq INTEGER, tries INTEGER DEFAULT 0, due INTEGER DEFAULT 0
    );`)
  const run = (sql, ...args) => db.prepare(sql).run(...args)
  const get = (sql, ...args) => db.prepare(sql).get(...args)
  const verified = new Map(),
    pending = new Map(),
    sending = new Map()
  let sessions = new Map()
  function remove(id) {
    sending.get(id)?.abort()
    pending.get(id)?.abort()
    run('DELETE FROM subs WHERE id=?', id)
  }
  function sync(items) {
    if (
      !Array.isArray(items) ||
      items.some((s) => !s || !/^[a-f0-9]{64}$/.test(s.owner) || !Number.isSafeInteger(s.until))
    )
      return invalid
    sessions = new Map(items.map((s) => [s.owner, Math.min(s.until, clock() + 600000)]))
    for (const [id, controller] of pending)
      if (!(sessions.get(controller.owner) > clock())) controller.abort()
    for (const { id, owner } of db.prepare('SELECT id,owner FROM subs').all()) {
      if (!(sessions.get(owner) > clock())) remove(id)
      else run('UPDATE subs SET lease=? WHERE id=?', sessions.get(owner), id)
    }
    return { result: {} }
  }
  async function handle(op, args) {
    if (op === 'push-sync') return sync(args.sessions)
    const { owner, params: p } = args
    if (!object(p) || typeof owner !== 'string' || !/^[a-f0-9]{64}$/.test(owner)) return invalid
    if (op === 'push-list') return { result: { events: catalog } }
    if (
      !['push-subscribe', 'push-unsubscribe'].includes(op) ||
      !kinds.has(p.name) ||
      (p.arguments !== undefined && (!object(p.arguments) || Object.keys(p.arguments).length)) ||
      p.delivery?.mode !== 'webhook' ||
      p.cursor != null
    )
      return invalid
    let url
    try {
      url = destination(p.delivery.url).href
    } catch {
      return failed('invalid_url')
    }
    const id = 'sub_' + hash([owner, url, p.name, {}])
    if (op === 'push-unsubscribe') {
      remove(id)
      return { result: {} }
    }
    const ttl = p.ttlMs ?? day
    const secret = p.delivery.secret
    if (!validKey(secret) || !Number.isSafeInteger(ttl) || ttl <= 0 || !(sessions.get(owner) > clock()))
      return invalid
    const expires = clock() + Math.min(ttl, day)
    if (
      pending.has(id) ||
      pending.size >= 8 ||
      (!get('SELECT id FROM subs WHERE id=?', id) &&
        get('SELECT count(*) n FROM subs').n + pending.size >= 32)
    )
      return failed('busy')
    const controller = new AbortController()
    controller.owner = owner
    pending.set(id, controller)
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(6500)])
    const cacheKey = hash([owner, url, secret])
    const start = journal.pushHead()
    try {
      if (!(verified.get(cacheKey) > clock())) {
        const challenge = randomBytes(32).toString('base64url')
        const req = signed(
          { id, secret },
          'verify_' + randomUUID(),
          { type: 'verification', challenge },
          clock(),
        )
        const { status, text } = await send(url, req, signal)
        if (status < 200 || status >= 300) return failed('challenge_failed')
        const echoed = JSON.parse(text)?.challenge
        if (
          typeof echoed !== 'string' ||
          Buffer.byteLength(echoed) !== challenge.length ||
          !timingSafeEqual(Buffer.from(echoed), Buffer.from(challenge))
        )
          return failed('challenge_failed')
        if (verified.size >= 128) verified.clear()
        verified.set(cacheKey, clock() + 300000)
      }
      if (signal.aborted || !(sessions.get(owner) > clock()) || expires <= clock()) return failed('timeout')
      run('DELETE FROM subs WHERE id=? AND expires<=?', id, clock())
      run(
        `INSERT INTO subs(id,owner,name,url,secret,expires,lease,seq) VALUES(?,?,?,?,?,?,?,?)
        ON CONFLICT(id) DO UPDATE SET secret=excluded.secret, expires=excluded.expires, lease=excluded.lease`,
        id,
        owner,
        p.name,
        url,
        secret,
        expires,
        sessions.get(owner),
        start,
      )
      return {
        result: { id, refreshBefore: new Date(expires).toISOString(), cursor: null, truncated: false },
      }
    } catch {
      return failed(signal.aborted ? 'timeout' : 'challenge_failed')
    } finally {
      pending.delete(id)
    }
  }
  async function deliver(sub) {
    const { id, name, seq, tries } = sub
    const event = journal.pushNext(seq, kinds.get(name)[0])
    if (!event || sending.has(id)) return
    const budget = Math.min(8000, sub.expires - clock(), sub.lease - clock())
    if (budget <= 0) return
    const controller = new AbortController()
    sending.set(id, controller)
    const eventId = 'evt_' + hash([id, event.seq, event.t])
    const body = {
      eventId,
      name,
      timestamp: new Date(event.t).toISOString(),
      data: { fall: event.incident, status: name.slice(8) },
      cursor: null,
    }
    let status = 0
    try {
      const result = await send(
        sub.url,
        signed(sub, eventId, body, clock()),
        AbortSignal.any([controller.signal, AbortSignal.timeout(budget)]),
      )
      status = result.status
    } catch {
      /* Retry without logging callback URLs or response bodies. */
    } finally {
      sending.delete(id)
    }
    if (controller.signal.aborted) return
    if (status === 410) return remove(id)
    const ok = status >= 200 && status < 300
    const transient = !status || [408, 425, 429].includes(status) || status >= 500
    if (transient && tries < 6) {
      run('UPDATE subs SET tries=tries+1,due=? WHERE id=?', clock() + 5000 * 2 ** tries, id)
      return
    }
    run('UPDATE subs SET seq=?,tries=0,due=0 WHERE id=?', event.seq, id)
    console.log('MCP Event', name, ok ? 'zugestellt' : 'fehlgeschlagen', status)
  }
  async function tick() {
    const t = clock()
    run('DELETE FROM subs WHERE expires<=?', t)
    for (const [k, v] of verified) if (v <= t) verified.delete(k)
    const rows = db.prepare('SELECT * FROM subs WHERE lease>? AND due<=? ORDER BY due').all(t, t)
    await Promise.all(rows.map(deliver))
  }
  return { handle, tick, close: () => db.close() }
}
