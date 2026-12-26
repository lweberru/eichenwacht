import { createServer } from 'node:https'
import { readFileSync } from 'node:fs'
import { journal } from './journal.mjs'
import { external, host, self } from './monitor.mjs'
import { github, analyse } from './triage.mjs'
const read = (k) => readFileSync(process.env.CREDENTIALS_DIRECTORY + '/' + k)
const j = journal(process.env.STATE_DIRECTORY + '/betrieb.sqlite')
const ai = JSON.parse(read('model'))
const app = createServer(
  {
    key: read('key'),
    cert: read('cert'),
    ca: read('ca'),
    requestCert: true,
    rejectUnauthorized: true,
    minVersion: 'TLSv1.3',
    requestTimeout: 8000,
    headersTimeout: 5000,
  },
  async (req, res) => {
    try {
      const peer = req.socket.getPeerCertificate().subject.CN
      const op = req.url.slice(1)
      if (
        req.method !== 'POST' ||
        !(
          (peer === 'collector' && op === 'host') ||
          (peer === 'dot' && ['updates', 'vorfall', 'verlauf', 'entscheidung'].includes(op))
        )
      )
        throw Error()
      let body = ''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        body += chunk
        if (body.length > 12000) throw Error()
      }
      const args = JSON.parse(body)
      let reply
      if (op === 'host') {
        j.atomic(() => host(j, args))
        reply = { ok: true }
      } else {
        reply = j.access(op, args)
        j.sample('DOT', { op })
      }
      res.setHeader('content-type', 'application/json')
      res.end(JSON.stringify(reply))
    } catch {
      res.writeHead(400).end()
    }
  },
)
app.listen(8844, process.env.WATCH_IP)
j.event(null, 'Turmwache gestartet', 'Beobachtung. Keine Reparaturfunktion vorhanden.')
function loop(label, seconds, fn) {
  async function cycle() {
    const t = Date.now()
    try {
      await fn()
    } catch (e) {
      console.error(label, e.code || e.name)
    }
    setTimeout(cycle, Math.max(1000, seconds * 1000 - (Date.now() - t)))
  }
  cycle()
}
loop('Selbstprüfung', 10, () => j.atomic(() => self(j)))
loop('Extern', 30, () => external(j))
loop('GitHub', 120, () => github(j))
loop('Analyse', 60, () => analyse(j, ai.token, ai.model))
loop('Journal', 3600, () => {
  j.clean()
  j.report()
  j.check(
    'KI-Zugang',
    Date.parse(ai.expires) - Date.now() < 7 * 86400000,
    'Modellzugang in weniger als sieben Tagen erneuern',
  )
})
loop('Fristen', 15, () => j.access('updates'))
