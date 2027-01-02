import { checkStartup } from './startup.mjs'
import { subscriptions } from './push.mjs'
import { createServer } from 'node:https'
import { readFileSync, writeFileSync } from 'node:fs'
import { pollStatus } from './provider.mjs'
import { journal } from './journal.mjs'
import { external, host, self } from './monitor.mjs'
import { analyse } from './agent.mjs'
import { github } from './triage.mjs'
const read = (k) => readFileSync(process.env.CREDENTIALS_DIRECTORY + '/' + k)
const enabled = process.env.BACKUP_RETRY === '1'
const planning = process.env.AI_PLANS === '1' && process.env.AI_DIAGNOSIS !== '0'
const verificationKey = process.env.AI_COMMANDS === '1' ? read('plan-public') : null
const stackit = process.env.STACKIT_MODEL_STATUS === '1'
const j = journal(
  process.env.STATE_DIRECTORY + '/betrieb.sqlite',
  Date.now,
  enabled,
  planning,
  verificationKey,
  stackit,
)
let push
try {
  push = subscriptions(process.env.STATE_DIRECTORY + '/push.sqlite', j)
} catch {
  console.error('MCP Events nicht verfügbar. Beobachtung läuft weiter.')
}
const pushOps = new Set(['push-sync', 'push-list', 'push-subscribe', 'push-unsubscribe'])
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
          (peer === 'executor' && ['plan-abholen', 'plan-schritt', 'plan-ergebnis'].includes(op)) ||
          (peer === 'repair' && ['abholen', 'ergebnis'].includes(op)) ||
          (peer === 'dot' &&
            (pushOps.has(op) ||
              ['updates', 'vorfall', 'verlauf', 'entscheidung', 'freigabe', 'planentscheidung'].includes(op)))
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
      if (peer === 'executor') reply = j.commandWorker(op, args)
      else if (peer === 'repair') reply = j.worker(op, args)
      else if (op === 'host') {
        j.atomic(() => {
          host(j, args)
          j.revalidate()
        })
        reply = { ok: true }
      } else if (pushOps.has(op) && push) {
        reply = {
          modus: enabled ? 'Einzelfreigabe' : 'Beobachtung',
          ausfuehrung: false,
          ...(await push.handle(op, args)),
        }
      } else {
        if (pushOps.has(op)) throw Error()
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
j.event(null, 'Turmwache gestartet', enabled ? 'Backup-Upload mit Adminfreigabe aktiviert.' : 'Beobachtung.')
if (planning)
  j.event(
    null,
    'KI-Planung aktiviert',
    verificationKey
      ? 'Signierte Befehlspläne mit Einzelfreigabe.'
      : 'Manuelle Umsetzung mit separater Planfreigabe.',
  )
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
if (process.env.BROWSER_CHECK === '1')
  loop('Browserprobe', 15, () => {
    if (checkStartup(j)) writeFileSync(process.env.STATE_DIRECTORY + '/browser-trigger', '')
  })
if (stackit) loop('STACKIT', 120, () => pollStatus(j))
loop('Extern', 30, () => external(j))
loop('GitHub', 120, () => github(j))
if (process.env.AI_DIAGNOSIS !== '0') loop('Analyse', 15, () => analyse(j.claimDiagnosis, ai))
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

if (push) loop('MCP Events', 2, push.tick)
