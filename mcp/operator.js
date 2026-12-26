import { readFileSync } from 'node:fs'
import { request } from 'node:https'
import { randomBytes } from 'node:crypto'
import { z } from 'zod'
import express from 'express'

// The ordinary reader grant cannot write. Only a separate, human POST can
// record a non-executable simulation. No HTTP path can request a repair.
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
        { ...tls, method: 'POST', path: '/' + op, signal: AbortSignal.timeout(4500) },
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
              if (data.modus !== 'Beobachtung' || data.ausfuehrung !== false) throw Error()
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
  return { reader, client, query }
}
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';')
const nonce = () => randomBytes(32).toString('base64url')
const route = '/mcp-consent/turmwache'
export function observer(app, origin, opts, valid) {
  if (!opts) return () => null
  const tickets = new Map()
  const check = (k) => {
    const v = tickets.get(k)
    if (v && Date.now() < v.expires && valid(v.grant)) return v
  }
  const header =
    '<html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Turmwache · Probeentscheidung</title><style>body{background:#102329;color:#faf4db;max-width:38rem;margin:6vh auto;padding:1rem;font:18px/1.5 system-ui}h1,strong{color:#e7c680}button{background:#e7c680;color:#102329;padding:1em;font:inherit;border:0;border-radius:8px;margin:.3rem}</style><h1>Turmwache</h1><p><strong>Beobachtungsmodus</strong> · Es wird keine Reparatur ausgeführt.</p>'
  app.get(route, (req, res) => {
    res.set('Referrer-Policy', 'strict-origin')
    const t = check(req.query.ticket)
    if (!t) return res.status(403).send(header + 'Link ungültig oder abgelaufen. Bitte DOT erneut fragen.')
    res.send(
      header +
        '<h2>EW-' +
        t.fall +
        ' · ' +
        esc(t.dienst) +
        '</h2><p>' +
        esc(t.befund) +
        '</p><p>' +
        esc(t.vorschlag) +
        '</p><p>Gültig bis ' +
        esc(t.frist) +
        '</p><form method="post" action="' +
        route +
        '"><input type="hidden" name="proof" value="' +
        t.proof +
        '"><button name="wahl" value="ja">Probeweise zustimmen</button><button name="wahl" value="nein">Ablehnen</button></form>',
    )
  })
  app.post(route, express.urlencoded({ extended: false, limit: '1kb' }), async (req, res) => {
    if (req.get('origin') !== origin || !['ja', 'nein'].includes(req.body?.wahl)) return res.sendStatus(403)
    const key = [...tickets].find(([, v]) => v.proof === req.body.proof)?.[0]
    const t = check(key)
    if (!t) return res.status(403).send(header + 'Diese Anfrage ist nicht mehr gültig.')
    tickets.delete(key)
    try {
      const result = await opts.query('entscheidung', {
        fall: t.fall,
        anfrage: t.anfrage,
        wahl: req.body.wahl,
      })
      if (!result.angenommen)
        return res.status(409).send(header + 'Die Anfrage ist bereits erledigt oder abgelaufen.')
      res.send(
        header +
          'EW-' +
          t.fall +
          ' · ' +
          (req.body.wahl === 'ja' ? 'Probeweise zugestimmt.' : 'Abgelehnt.') +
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
    const grant = { reader: auth.extra.reader, client: auth.clientId }
    const query = async (op, args) => {
      const data = await opts.query(op, args)
      if (!valid(grant)) throw Error()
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
      let key
      for (const [k, v] of tickets) {
        if (v.expires <= Date.now()) tickets.delete(k)
        else if (v.anfrage === i.anfrage && v.fall === i.fall) key = k
      }
      if (!key) {
        if (tickets.size >= 128) throw Error()
        key = nonce()
        tickets.set(key, { ...i, grant, expires: Date.parse(i.frist), proof: nonce() })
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
        vorschlag: i.vorschlag,
        frist: i.frist,
        bestaetigung: ticket(i),
      }
    }
    return { query, preview }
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
    'Neue Ereignisse und offene Fälle. Bei weiteren Seiten mit stand als seit fortsetzen. Nur Beobachtung.',
    { seit: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).optional() },
    (a) => ops.query('updates', a),
  )
  add('betrieb_vorfall', 'Befund, Verlauf und frühere Fälle eines Dienstes.', { fall: num }, (a) =>
    ops.query('vorfall', a),
  )
  add(
    'betrieb_verlauf',
    'Betriebsjournal rückwärts, optional vor Ereignisnummer.',
    { vor: num.optional() },
    (a) => ops.query('verlauf', a),
  )
  add(
    'betrieb_entscheiden',
    'Nur einen privaten Bestätigungslink für den Betreiber abrufen. Niemals selbst bestätigen. Probeentscheidung ohne Ausführung.',
    { fall: num },
    ops.preview,
  )
}
