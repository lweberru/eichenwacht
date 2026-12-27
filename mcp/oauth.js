import { DatabaseSync } from 'node:sqlite'
import { randomBytes, createHash } from 'node:crypto'
import {
  InvalidGrantError,
  InvalidScopeError,
  InvalidTokenError,
  InvalidClientMetadataError,
} from '@modelcontextprotocol/sdk/server/auth/errors.js'

// Each authorization must survive another tab starting a separate flow.
const cookieName = (id) => '__Host-ewgrant-' + id
const token = () => randomBytes(32).toString('base64url')
const digest = (value) => createHash('sha256').update(value).digest('hex')
const now = () => Math.floor(Date.now() / 1000)
const escape = (s) => s.replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';')
export const scope = 'mcp:read'
function checkScope(scopes) {
  if (scopes?.length && (scopes.length !== 1 || scopes[0] !== scope))
    throw new InvalidScopeError('Only mcp:read')
}
function safeCallback(value) {
  const url = new URL(value)
  return (
    !url.hash &&
    !url.username &&
    !url.password &&
    (url.protocol === 'https:' ||
      (url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)))
  )
}

export function oauth(path, resource, read) {
  const db = new DatabaseSync(path)
  db.exec(`CREATE TABLE IF NOT EXISTS clients(id TEXT PRIMARY KEY, data TEXT, until INTEGER);
    CREATE TABLE IF NOT EXISTS tokens(hash TEXT PRIMARY KEY, kind TEXT, client TEXT, reader TEXT, until INTEGER, family TEXT);
    CREATE TABLE IF NOT EXISTS used(reader TEXT PRIMARY KEY, until INTEGER);`)
  const pending = new Map(),
    codes = new Map()
  function clean() {
    for (const map of [pending, codes]) for (const [k, v] of map) if (v.until <= now()) map.delete(k)
    for (const table of ['clients', 'tokens', 'used'])
      db.prepare('DELETE FROM ' + table + ' WHERE until <= ?').run(now())
  }
  clean()
  const timer = setInterval(clean, 60000).unref()
  const store = {
    getClient(id) {
      const row = db.prepare('SELECT data FROM clients WHERE id=? AND until>?').get(id, now())
      return row && JSON.parse(row.data)
    },
    registerClient(client) {
      if (
        !client.redirect_uris.length ||
        client.redirect_uris.length > 10 ||
        !client.redirect_uris.every(safeCallback) ||
        !['none', 'client_secret_post'].includes(client.token_endpoint_auth_method ?? 'client_secret_post') ||
        JSON.stringify(client).length > 8192 ||
        db.prepare('SELECT count(*) AS n FROM clients').get().n >= 2000
      )
        throw new InvalidClientMetadataError('Use HTTPS or loopback redirects and PKCE.')
      db.prepare('INSERT INTO clients VALUES(?,?,?)').run(
        client.client_id,
        JSON.stringify(client),
        now() + 90 * 86400,
      )
      return client
    },
  }
  function allowed(id) {
    return read().grants.find((g) => g.id === id && ['mcp_player', 'mcp_reader'].includes(g.role))?.role
  }
  function credentials(client, reader, family = token()) {
    const access_token = token(),
      refresh_token = token()
    const insert = db.prepare('INSERT INTO tokens VALUES(?,?,?,?,?,?)')
    insert.run(digest(access_token), 'access', client, reader, now() + 900, family)
    insert.run(digest(refresh_token), 'refresh', client, reader, now() + 30 * 86400, family)
    return { access_token, refresh_token, token_type: 'Bearer', expires_in: 900, scope }
  }
  function get(raw) {
    return db.prepare('SELECT * FROM tokens WHERE hash=? AND until>?').get(digest(raw), now())
  }
  function getCode(client, raw) {
    const grant = codes.get(digest(raw))
    if (!grant || grant.client !== client.client_id || grant.until <= now()) throw new InvalidGrantError()
    return grant
  }
  const provider = {
    clientsStore: store,
    authorize(client, params, res) {
      checkScope(params.scopes)
      if (
        (params.resource && params.resource.href !== resource.href) ||
        !/^[A-Za-z0-9_-]{43}$/.test(params.codeChallenge) ||
        pending.size >= 500
      )
        throw new InvalidGrantError()
      const id = token(),
        cookie = token()
      pending.set(id, { ...params, client: client.client_id, cookie, until: now() + 600 })
      res.cookie(cookieName(id), cookie, {
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 600000,
      })
      // no-referrer makes browsers send Origin: null on the consent form POST.
      // Keep the origin for the CSRF check without forwarding the OAuth query.
      res.set('Referrer-Policy', 'strict-origin')
      res.type('html').send(`<!doctype html><html lang="de"><meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1"><title>Eichenwacht · Zugriff erlauben</title>
        <style>body{background:#102329;color:#f5ebd4;font:17px/1.6 system-ui;max-width:34rem;margin:6vh auto;padding:1.2rem;overflow-wrap:anywhere}
        h1,a,strong{color:#e7c680}input,button{box-sizing:border-box;font:inherit;padding:.7rem;border-radius:.5rem;border:0}
        input{width:100%;margin:.5rem 0 1rem}button{background:#e7c680;cursor:pointer;margin:.3rem}</style>
        <h1>Eichenwacht</h1><h2>Lesezugriff erlauben?</h2>
        <p>Empfänger der Freigabe<br><strong>${escape(params.redirectUri)}</strong></p>
        <p>Nur bei einem selbst gestarteten Verbindungsversuch bestätigen. Deine KI kann Spielregeln, Gegenstände und Rezepte nachschlagen. Sie kann keine Spielaktionen ausführen.</p>
        <p>Für Spielwissen erstelle unter <a href="/spielen" target="_blank" rel="noopener noreferrer">Anmelden → Figurenwahl → KI verbinden · MCP</a> einen Einmalcode. Bei einem Code aus der Homepage-Statistik aktiviere unten den erweiterten Lesezugang. Das Formular gilt zehn Minuten. Niemals das Spielpasswort hier eingeben.</p>
        <form method="post" action="/mcp-consent"><input type="hidden" name="request" value="${id}">
        <label>Einmalcode<input name="pair" autocomplete="one-time-code" maxlength="24" required></label>
        <details><summary>Erweiterter Lesezugang für Admins</summary>
          <p>Nur mit einem separaten Code aus <a href="/statistik" target="_blank" rel="noopener noreferrer">Homepage-Statistik → MCP · Lesezugänge</a>.</p>
          <label><input style="width:auto" type="checkbox" name="extended" value="yes"> Auch Homepage- und Spielerstatistiken, Server, Weltereignisse, Empfehlungsstatistik, Feedbackbewertungen und freigegebene Kommentare freigeben</label></details>
        <button name="choice" value="allow">Lesen erlauben</button><button name="choice" value="deny" formnovalidate>Abbrechen</button></form></html>`)
    },
    challengeForAuthorizationCode(client, raw) {
      return getCode(client, raw).codeChallenge
    },
    exchangeAuthorizationCode(client, raw, verifier, redirect, target) {
      const grant = getCode(client, raw)
      if (
        grant.redirectUri !== redirect ||
        (target && target.href !== resource.href) ||
        !allowed(grant.reader)
      )
        throw new InvalidGrantError()
      codes.delete(digest(raw))
      return credentials(grant.client, grant.reader)
    },
    exchangeRefreshToken(client, raw, scopes, target) {
      checkScope(scopes)
      const row = get(raw)
      if (!row || row.client !== client.client_id || (target && target.href !== resource.href))
        throw new InvalidGrantError()
      if (row.kind === 'spent') db.prepare('DELETE FROM tokens WHERE family=?').run(row.family)
      if (row.kind !== 'refresh' || !allowed(row.reader)) throw new InvalidGrantError()
      db.prepare("UPDATE tokens SET kind='spent' WHERE hash=?").run(row.hash)
      return credentials(row.client, row.reader, row.family)
    },
    verifyAccessToken(raw) {
      const row = get(raw)
      const role = row?.kind === 'access' && allowed(row.reader)
      if (!role) throw new InvalidTokenError('Invalid or revoked')
      return {
        token: raw,
        clientId: row.client,
        scopes: [scope],
        expiresAt: row.until,
        resource,
        extra: { role, reader: row.reader, family: row.family },
      }
    },
    revokeToken(client, request) {
      const row = get(request.token)
      if (row?.client === client.client_id) db.prepare('DELETE FROM tokens WHERE family=?').run(row.family)
    },
  }
  function consent(req, res) {
    const fail = (id, message, status = 403) =>
      res
        .status(status)
        .type('text')
        .send(
          `Eichenwacht · ${id}\n\n${message}\n\nBei Rückfragen reicht die Fehlerkennung. Bitte keine Codes oder Links weitergeben.`,
        )
    const grant = pending.get(req.body?.request)
    if (!grant || grant.until <= now())
      return fail(
        'MCP-01',
        'Diese Freigabe ist abgelaufen oder bereits abgeschlossen. Starte die Verbindung in deiner KI neu. Das Formular gilt zehn Minuten.',
      )
    if (req.get('origin') !== resource.origin)
      return fail(
        'MCP-02',
        'Die Herkunft des Formulars konnte nicht bestätigt werden. Öffne die Freigabe direkt in einem normalen Browserfenster auf eichenwacht.klue.de und starte die Verbindung neu.',
      )
    const name = cookieName(req.body.request)
    if (!req.headers.cookie?.split(/; */).includes(name + '=' + grant.cookie))
      return fail(
        'MCP-03',
        'Das Sitzungscookie fehlt oder passt nicht. Erlaube Cookies für eichenwacht.klue.de und starte die Verbindung neu. Bleibe bis zur Bestätigung im selben Browserfenster.',
      )
    const target = new URL(grant.redirectUri)
    if (grant.state) target.searchParams.set('state', grant.state)
    if (req.body.choice === 'deny') target.searchParams.set('error', 'access_denied')
    else {
      const raw = req.body.pair
      if (req.body.choice !== 'allow' || typeof raw !== 'string' || raw.length !== 24)
        return fail(
          'MCP-04',
          'Der Einmalcode muss 24 Zeichen lang sein. Gehe zurück und kopiere den vollständigen Code.',
          400,
        )
      const role = req.body.extended === 'yes' ? 'mcp_reader' : 'mcp_player'
      const reader = read().grants.find(
        (g) => g.role === role && g.until > Date.now() && g.hash === digest(raw),
      )
      if (!reader)
        return fail(
          'MCP-05',
          role === 'mcp_reader'
            ? 'Für den erweiterten Zugang brauchst du einen aktuellen Code aus der Homepage-Statistik. Gehe zurück und verwende den neuesten Code für diesen Zugang.'
            : 'Prüfe den Code und die Zugangsart. Bei einem Code aus der Homepage-Statistik musst du unter „Erweiterter Lesezugang für Admins“ das Kästchen aktivieren. Für reines Spielwissen nutze den Code aus der Figurenwahl.',
        )
      if (!db.prepare('INSERT OR IGNORE INTO used VALUES(?,?)').run(reader.id, now() + 1200).changes)
        return fail(
          'MCP-06',
          'Dieser Code wurde schon eingelöst. Für eine neue Verbindung erstelle einen neuen Einmalcode.',
        )
      const code = token()
      codes.set(digest(code), { ...grant, reader: reader.id, until: now() + 90 })
      target.searchParams.set('code', code)
    }
    pending.delete(req.body.request)
    res.clearCookie(cookieName(req.body.request), { secure: true, path: '/' })
    res.redirect(303, target.href)
  }
  return {
    provider,
    eventSessions({ reader, client }) {
      // Token revocation is authoritative even when the game export is stale.
      const sessions = db
        .prepare(
          `SELECT t.family, min(t.until,c.until) AS until
        FROM tokens t JOIN clients c ON t.client=c.id WHERE t.reader=? AND t.client=?
        AND t.kind='refresh' AND t.until>? AND c.until>?`,
        )
        .all(reader, client, now(), now())
      if (!sessions.length) return []
      try {
        return allowed(reader) === 'mcp_reader' ? sessions : []
      } catch {
        return null
      }
    },
    activeReader({ reader, client, family }) {
      return (
        allowed(reader) === 'mcp_reader' &&
        !!db
          .prepare(
            "SELECT 1 FROM tokens t JOIN clients c ON c.id=t.client WHERE t.reader=? AND t.client=? AND t.family=? AND t.kind='refresh' AND min(t.until,c.until)>?",
          )
          .get(reader, client, family, now())
      )
    },
    consent,
    close() {
      clearInterval(timer)
      db.close()
    },
  }
}
