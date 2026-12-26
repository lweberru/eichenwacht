import { readFileSync } from 'node:fs'
import { request } from 'node:https'
import { createHash, randomBytes, sign } from 'node:crypto'
import { z } from 'zod'
import express from 'express'

// The ordinary reader grant cannot write. Only a separate, human POST can
// record a decision after a fresh login by the admin who issued the reader grant.
export function configuredOperator() {
  if (!process.env.WATCH_IP) return
  const read = (k) => readFileSync(process.env.CREDENTIALS_DIRECTORY + '/' + k)
  const { reader, client } = JSON.parse(read('binding'))
  const tls = {
    host: process.env.WATCH_IP,
    servername: 'turmwache.internal',
    port: 8844,
    ca: read('ca'),
    cert: read('cert'),
    key: read('key'),
  }
  function query(op, args) {
    return new Promise((ok, fail) => {
      const req = request(
        {
          ...tls,
          method: 'POST',
          path: '/' + op,
          signal: AbortSignal.timeout(op === 'push-subscribe' ? 10000 : 4500),
        },
        (res) => {
          let body = ''
          res.setEncoding('utf8')
          res.on('data', (s) => {
            body += s
            if (body.length > 262144) res.destroy(Error())
          })
          res.on('error', fail)
          res.on('end', () => {
            try {
              if (res.statusCode !== 200) throw Error()
              const data = JSON.parse(body)
              if (!['Beobachtung', 'Einzelfreigabe'].includes(data.modus) || data.ausfuehrung !== false)
                throw Error()
              ok(data)
            } catch {
              fail(Error())
            }
          })
        },
      )
      req.on('error', fail).end(JSON.stringify(args))
    })
  }
  const signingKey = process.env.SIGN_COMMANDS === '1' ? read('plan-signing') : null
  return { reader, client, query, signingKey }
}
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';')
const nonce = () => randomBytes(32).toString('base64url')
const route = '/mcp-consent/turmwache'
// Runs in the browser. Account credentials go only to the existing game login.
// The HTTP form has no named password or username field.
function login(challenge, seal) {
  history.replaceState(null, '', location.pathname)
  const form = document.querySelector('form')
  const msg = document.querySelector('[role=status]')
  const button = form.querySelector('button')
  const ws = new WebSocket(location.origin.replace(/^http/, 'ws') + '/welt')
  let key,
    busy = false
  ws.onclose = () => {
    button.disabled = true
    msg.textContent = 'Verbindung beendet. Bitte DOT-Link erneut öffnen.'
  }
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data)
    if (m.challenge) {
      key = Uint8Array.from(atob(m.challenge), (c) => c.charCodeAt(0))
      if (!busy) {
        button.disabled = false
        msg.textContent = ''
      }
    }
    if (m.accountError || m.traffic) {
      busy = false
      button.disabled = false
      msg.textContent = 'Anmeldung fehlgeschlagen. Prüfe Konto und Adminrechte.'
    }
    if (m.turmwache) {
      form.elements.code.value = m.turmwache
      form.submit()
    }
  }
  form.onsubmit = (e) => {
    e.preventDefault()
    if (busy || !key) return
    busy = true
    button.disabled = true
    msg.textContent = 'Anmeldung läuft …'
    const pw = document.querySelector('#password')
    ws.send(
      JSON.stringify(
        seal(
          {
            op: 'login',
            dashboard: true,
            turmwache: challenge,
            name: document.querySelector('#user').value.trim(),
            password: pw.value,
          },
          key,
        ),
      ),
    )
    pw.value = ''
  }
  window.onpagehide = () => ws.close()
}

const commandAction = 'plan-befehle-v1'
const commandHash = (order) => createHash('sha256').update(JSON.stringify(order)).digest('hex')
function commandText(i) {
  const p = i.plan,
    order = p?.auftrag
  if (
    !order ||
    order.typ !== commandAction ||
    order.fall !== i.fall ||
    order.revision !== p.revision ||
    order.ziel !== 'Spielserver' ||
    order.frist !== i.frist ||
    commandHash(order) !== p.pruefsumme ||
    p.umsetzung !== 'einmalig' ||
    p.status !== 'offen' ||
    p.ausfuehrungsstatus !== 'offen' ||
    !Array.isArray(order.befehle) ||
    ![3, 6].includes(order.befehle.length) ||
    !order.befehle.every(
      (s) => typeof s === 'string' && /^\/usr\/bin\/systemctl [a-z0-9. =-]{1,140}$/.test(s),
    )
  )
    throw Error()
  return [
    'EW-' + i.fall + ' · Fassung ' + p.revision + ' · Spielserver · einmalig',
    ...order.befehle,
    'SHA-256 ' + p.pruefsumme,
  ].join('\n')
}
const planAction = 'plan-manuell-v1'
function renderPlan(plan) {
  const p = plan.inhalt
  const part = (title, text) => '<h3>' + title + '</h3><p>' + esc(text) + '</p>'
  return (
    '<h3>Fassung ' +
    esc(plan.revision) +
    '</h3>' +
    part('Ziel', p.ziel) +
    part('Voraussetzung', p.voraussetzung) +
    '<h3>Schritte</h3><ol>' +
    p.schritte.map((step) => '<li>' + esc(step) + '</li>').join('') +
    '</ol>' +
    part('Risiko', p.risiko) +
    part('Abbruchkriterium', p.abbruch) +
    part('Rückweg', p.rueckweg) +
    part('Erfolgskontrolle', p.erfolg)
  )
}

export function observer(app, origin, opts, valid, admin) {
  if (!opts) return () => null
  const tickets = new Map()
  const check = (k) => {
    const v = tickets.get(k)
    try {
      if (v && Date.now() < v.expires && valid(v.grant)) return v
    } catch {
      /* No current game export. Keep the page closed. */
    }
  }
  // Each browser gets its own challenge. A forwarded ticket alone never
  // discloses an incident and is insufficient even for a refusal.
  const sessions = new Map()
  const header =
    '<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Turmwache · Eichenwacht</title><style>body{background:#102329;color:#faf4db;max-width:36rem;margin:6vh auto;padding:1rem;font:18px/1.5 system-ui}h1,strong{color:#e7c680}input,button{box-sizing:border-box;font:inherit;border:0;border-radius:8px;padding:.65rem;margin:.5rem 0}input{display:block;width:100%}button{background:#e7c680;color:#102329;cursor:pointer}button+button{background:#dce1dc;margin-left:.5rem}</style><h1>Turmwache</h1>'
  const denied = (res) =>
    res.status(403).send(header + 'Zugang ungültig oder abgelaufen. Bitte den aktuellen Link in DOT öffnen.')
  const cookie = '__Host-ew-operator'
  app.get(route, (req, res) => {
    res.set('Referrer-Policy', 'strict-origin')
    const key = req.query.ticket
    const t = check(key)
    if (!t) return denied(res)
    for (const [k, v] of sessions) if (v.until <= Date.now()) sessions.delete(k)
    if (sessions.size >= 128) return res.sendStatus(429)
    const sid = nonce(),
      challenge = nonce(),
      script = nonce()
    sessions.set(sid, { key, challenge, until: Math.min(t.expires, Date.now() + 180000) })
    res.cookie(cookie, sid, { httpOnly: true, secure: true, sameSite: 'strict', path: '/', maxAge: 180000 })
    res.set(
      'Content-Security-Policy',
      "default-src 'none'; script-src 'nonce-" +
        script +
        "' 'strict-dynamic'; connect-src 'self' " +
        origin.replace(/^http/, 'ws') +
        "; frame-ancestors 'none'; form-action 'self'; base-uri 'none'; style-src 'unsafe-inline'",
    )
    res.send(
      header +
        '<p>Melde dich mit dem Admin-Konto an, das DOT eingerichtet hat. Danach kannst du den Vorschlag prüfen.</p>' +
        '<form method="post" action="' +
        route +
        '"><label>Kontoname<input id="user" autocomplete="username" required maxlength="24"></label>' +
        '<label>Passwort<input type="password" id="password" autocomplete="current-password" required maxlength="128"></label>' +
        '<input type="hidden" name="code"><button disabled>Anmelden</button><p role="status">Verbindung wird aufgebaut …</p></form>' +
        '<script nonce="' +
        script +
        '" src="/vendor/nacl.js"></script><script type="module" nonce="' +
        script +
        '">' +
        "import { sealAccountRequest } from '/accountRequest.js'\n" +
        `(${login})("${challenge}",sealAccountRequest)</script>`,
    )
  })
  app.post(route, express.urlencoded({ extended: false, limit: '1kb' }), async (req, res) => {
    res.set('Referrer-Policy', 'strict-origin')
    if (req.get('origin') !== origin) return denied(res)
    const sid = req.headers.cookie
      ?.split(/; */)
      .find((c) => c.startsWith(cookie + '='))
      ?.slice(cookie.length + 1)
    const s = sessions.get(sid)
    const t = check(s?.key)
    if (!s || !t || s.until <= Date.now()) return denied(res)
    if (!s.proof) {
      const code = req.body?.code
      if (typeof code !== 'string' || !/^[a-zA-Z0-9_-]{43}$/.test(code)) return denied(res)
      s.hash = createHash('sha256')
        .update(s.challenge + '.' + code)
        .digest('hex')
      if (!admin(t.grant, s.hash)) return denied(res)
      s.proof = nonce()
      const real = t.aktion === 'backup-upload-v1'
      const automatic = t.aktion === commandAction
      const manual = t.aktion === planAction
      if (t.aktion && !real && !manual && !automatic) return denied(res)
      const title = automatic
        ? 'Befehlsplan · Einmalige Ausführung'
        : manual
          ? 'KI-Reparaturplan · Manuelle Umsetzung'
          : real
            ? 'Echte Reparatur · Einmalige Freigabe'
            : 'Probeentscheidung · Keine Ausführung'
      return res.send(
        header +
          '<strong>' +
          title +
          '</strong><h2>EW-' +
          esc(t.fall) +
          ' · ' +
          esc(t.dienst) +
          '</h2><p>' +
          esc(t.befund) +
          '</p><p>' +
          esc(t.vorschlag) +
          '</p>' +
          (automatic || manual
            ? (t.diagnose?.hinweis ? '<p>' + esc(t.diagnose.hinweis) + '</p>' : '') + renderPlan(t.plan)
            : '') +
          (automatic
            ? '<h3>Exakte Befehle in Ausführungsreihenfolge</h3><pre style="white-space:pre-wrap;overflow-wrap:anywhere">' +
              esc(t.dotText) +
              '</pre><p>Mit DOT abgleichen. Auch bei unklarer Rückmeldung erfolgt kein zweiter Versuch.</p>'
            : '') +
          '<p>Fallfrist ' +
          esc(new Date(t.frist).toLocaleString('de-DE', { timeZone: 'Europe/Berlin' })) +
          ' Uhr (Berlin). Anmeldung für zwei Minuten gültig.</p><form method="post" action="' +
          route +
          '"><input type="hidden" name="proof" value="' +
          s.proof +
          '">' +
          '<button name="wahl" value="ja">' +
          (automatic
            ? 'Genau diese Befehle einmal ausführen'
            : manual
              ? 'Plan zur manuellen Umsetzung freigeben'
              : real
                ? 'Backup einmal hochladen'
                : 'Probeweise zustimmen') +
          '</button><button name="wahl" value="nein">Ablehnen</button></form>',
      )
    }
    const wahl = req.body?.wahl
    if (!['ja', 'nein'].includes(wahl) || s.proof !== req.body.proof || !admin(t.grant, s.hash))
      return denied(res)
    sessions.delete(sid)
    tickets.delete(s.key)
    res.clearCookie(cookie, { secure: true, path: '/' })
    try {
      const result = await opts.query(
        t.aktion === commandAction || t.aktion === planAction
          ? 'planentscheidung'
          : t.aktion
            ? 'freigabe'
            : 'entscheidung',
        {
          fall: t.fall,
          anfrage: t.anfrage,
          aktion: t.aktion,
          ...(t.aktion === planAction || t.aktion === commandAction ? { revision: t.plan.revision } : {}),
          ...(t.aktion === commandAction
            ? {
                pruefsumme: t.plan.pruefsumme,
                ...(wahl === 'ja'
                  ? {
                      signatur: sign(
                        null,
                        Buffer.from(JSON.stringify(t.plan.auftrag)),
                        opts.signingKey,
                      ).toString('base64url'),
                    }
                  : {}),
              }
            : {}),
          wahl,
        },
      )
      if (!result.angenommen)
        return res.status(409).send(header + 'Die Anfrage ist bereits erledigt oder ungültig.')
      res.send(
        header +
          'EW-' +
          esc(t.fall) +
          ' · ' +
          (wahl === 'nein'
            ? 'Abgelehnt.'
            : t.aktion === commandAction
              ? 'Exakte Befehlsliste einmal freigegeben. Ergebnis und Wirkung in DOT prüfen.'
              : t.aktion === planAction
                ? 'Planfassung ' +
                  esc(t.plan.revision) +
                  ' freigegeben. Die Umsetzung erfolgt manuell. Es wurde kein Auftrag gestartet.'
                : t.aktion
                  ? 'Einmal freigegeben. Die Turmwache prüft die Lage erneut. Ergebnis in DOT abrufen.'
                  : 'Probeweise zugestimmt. Keine Ausführung.') +
          ' Im Betriebsjournal vermerkt.',
      )
    } catch {
      res.status(503).send(header + 'Ergebnis unklar. Bitte in DOT den Verlauf prüfen.')
    }
  })
  return (auth) => {
    if (
      auth.extra.role !== 'mcp_reader' ||
      !opts.reader ||
      !opts.client ||
      auth.extra.reader !== opts.reader ||
      auth.clientId !== opts.client
    )
      return
    const grant = { reader: auth.extra.reader, client: auth.clientId, family: auth.extra.family }
    const query = async (op, args) => {
      const data = await opts.query(op, args)
      if (!valid(grant)) throw Error()
      if (data.host) delete data.host.retryJob
      // Cached clients may only know server_status. Return the very same
      // expiring link as the dedicated tool without making a decision.
      if (op === 'updates')
        for (const i of data.offen) {
          if (i.anfrage && Date.parse(i.frist) > Date.now()) i.bestaetigung = ticket(i)
          delete i.anfrage
        }
      return data
    }
    function ticket(i) {
      if (!i.anfrage || !Number.isFinite(Date.parse(i.frist)) || Date.parse(i.frist) <= Date.now())
        throw Error()
      if (
        i.aktion === planAction &&
        (i.plan?.status !== 'offen' ||
          i.plan.umsetzung !== 'manuell' ||
          !Number.isSafeInteger(i.plan.revision) ||
          i.plan.frist !== i.frist ||
          !Array.isArray(i.plan.inhalt?.schritte))
      )
        throw Error()
      if (i.aktion === commandAction) {
        if (!opts.signingKey) throw Error()
        i.dotText = commandText(i)
      }
      let key
      for (const [k, v] of tickets) {
        if (v.expires <= Date.now()) tickets.delete(k)
        else if (
          v.anfrage === i.anfrage &&
          v.fall === i.fall &&
          v.grant.family === grant.family &&
          v.aktion === i.aktion &&
          v.dotText === i.dotText
        )
          key = k
      }
      if (!key) {
        if (tickets.size >= 128) throw Error()
        key = nonce()
        tickets.set(key, { ...structuredClone(i), grant, expires: Date.parse(i.frist), proof: nonce() })
      }
      return origin + route + '?ticket=' + key
    }
    const preview = async ({ fall }) => {
      const i = await query('vorfall', { fall })
      if (i.fall !== fall) throw Error()
      return {
        fall,
        modus: i.modus,
        ausfuehrung: false,
        aktion: i.aktion,
        plan: i.plan,
        vorschlag: i.vorschlag,
        frist: i.frist,
        bestaetigung: ticket(i),
        dotText: i.dotText,
      }
    }
    return {
      query: async (op, args) => {
        const data = await query(op, args)
        if (op === 'vorfall' && data.anfrage && [planAction, commandAction].includes(data.aktion))
          data.bestaetigung = ticket(data)
        delete data.anfrage
        return data
      },
      preview,
    }
  }
}
export function registerObserver(mcp, ops, annotations) {
  const num = z.number().int().positive().max(Number.MAX_SAFE_INTEGER)
  function add(name, description, inputSchema, call) {
    mcp.registerTool(
      name,
      { description, inputSchema, annotations: { ...annotations, openWorldHint: true } },
      async (args) => {
        try {
          const data = await call(args)
          return { structuredContent: data, content: [{ type: 'text', text: JSON.stringify(data) }] }
        } catch {
          return {
            isError: true,
            content: [
              { type: 'text', text: 'Betriebsdaten oder Anfrage nicht verfügbar. Zustand unbekannt.' },
            ],
          }
        }
      },
    )
  }
  add(
    'betrieb_updates',
    'Neue Ereignisse und offene Fälle. Bei weiteren Seiten mit stand als seit fortsetzen. Keine Entscheidung per MCP.',
    { seit: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).optional() },
    (a) => ops.query('updates', a),
  )
  add(
    'betrieb_vorfall',
    'Befund, Verlauf und frühere Fälle eines Dienstes. Plan mit Wirkung und privatem Link vorlegen. Bei Befehlsplänen dotText vollständig und unverändert als Codeblock zeigen, einschließlich aller Prüfungen.',
    { fall: num },
    (a) => ops.query('vorfall', a),
  )
  add(
    'betrieb_verlauf',
    'Betriebsjournal rückwärts, optional vor Ereignisnummer.',
    { vor: num.optional() },
    (a) => ops.query('verlauf', a),
  )
  add(
    'betrieb_entscheiden',
    'Vorschlag und privaten Bestätigungslink abrufen. Bei Befehlsplänen dotText vollständig und unverändert als Codeblock zeigen. Keine Befehle ergänzen oder auslassen. Als klickbaren Link im privaten Chat anzeigen. Anmeldung und Entscheidung ausschließlich durch den Admin.',
    { fall: num },
    ops.preview,
  )
}
