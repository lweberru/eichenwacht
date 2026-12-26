import fs from 'node:fs'
import { randomBytes, randomUUID, createHash } from 'node:crypto'
import { events } from '../client/events.js'

export function population(connections, accounts, now) {
  const logged = new Set(), playing = new Set(), recent = new Set()
  for (const c of connections) {
    if (!c.acc || c.dashboard || c.acc.blocked || c.sock.readyState !== 1) continue
    logged.add(c.acc)
    if (!c.inWorld()) continue
    playing.add(c.acc)
    if (c.inputAt > now - 300000) recent.add(c.acc)
  }
  return { registered: Object.keys(accounts).length, signedIn: logged.size,
    inWorld: playing.size, active5m: recent.size }
}

function write(path, data, mode) {
  fs.writeFileSync(path + '.tmp', JSON.stringify(data), { mode: 0o600 })
  fs.chmodSync(path + '.tmp', mode)
  fs.renameSync(path + '.tmp', path)
}

// One-way export. The reader process cannot open the game database or send game commands.
export function infoFeed({ file, directory, stats, game, output, clock = Date.now }) {
  const store = file + '.mcp-readers'
  let readers = [], damaged = false
  try {
    if (fs.existsSync(store)) {
      const parsed = JSON.parse(fs.readFileSync(store, 'utf8'))
      if (!Array.isArray(parsed) || !parsed.every(r => r && typeof r.name === 'string' && typeof r.id === 'string'))
        throw Error('Invalid reader storage')
      readers = parsed
    }
  } catch {
    damaged = true
    console.warn('Lesekonten beschädigt. MCP-Zugriff gesperrt.')
  }
  function enabled(r) {
    const owner = game.db.accounts[r.issuer]
    return owner && !owner.blocked && (r.role === 'mcp_player' || (r.role === 'mcp_reader' && owner.admin))
  }
  const list = () => readers.filter(r => enabled(r) && r.role === 'mcp_reader').map(r => r.name)
  function publish() {
    const event = game.events.snapshot()
    const {today, days} = stats.report()
    const servers = directory.list().servers.map(({ local, name, version, online, status }) =>
      ({ local, name, version, online, status }))
    const active = event && events[event.kind]
    const world = {
      weather: game.weather, pvp: game.rules.pvp, registration: game.rules.registration,
      automatic: game.events.data.enabled,
      event: active ? { title: active.title, objective: active.goal, expires: new Date(event.expires).toISOString(),
        wave: event.wave, waves: event.waves, remaining: event.remaining } : null,
    }
    const now = clock()
    const grants = readers.filter(enabled).map(({ id, role, hash, until }) =>
      ({ id, role, ...(until > now ? { hash, until } : {}) }))
    write(output, { schema: 1, at: now, grants, today, days, servers, world, players: latest }, 0o640)
  }
  let latest = null
  function sample(players) {
    latest = players
    stats.sample(players)
    try { publish(); return true } catch { console.warn('MCP-Export derzeit nicht verfügbar.'); return false }
  }
  function change(owner, action, name, role = 'mcp_reader') {
    const personal = role === 'mcp_player'
    if (damaged || !owner || game.db.accounts[owner.id] !== owner || (!personal && !owner.admin) || owner.blocked || !['issue','revoke'].includes(action) ||
        typeof name !== 'string' || !/^[a-zA-Z0-9_-]{1,32}$/.test(name)) throw Error('Invalid reader')
    const next = readers.filter(r => enabled(r) && (r.role !== role ||
      (personal ? r.issuer !== owner.id : r.name.toLowerCase() !== name.toLowerCase())))
    let code
    if (action === 'issue') {
      if (!personal && next.filter(r => r.role === role).length >= 20) throw Error('Limit')
      code = randomBytes(18).toString('base64url')
      next.push({ id: randomUUID(), role, issuer: owner.id, name, until: clock() + 600000,
        hash: createHash('sha256').update(code).digest('hex') })
    }
    write(store, next, 0o600)
    readers = next
    if (latest) publish()
    return personal ? { knowledgeAccess: true, code } : { readers: list(), code }
  }
  return { sample, list, change: (owner, action, name) => change(owner, action, name),
    personal: (owner, action) => change(owner, action, 'Spielwissen', 'mcp_player') }
}
