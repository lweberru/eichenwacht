import { authentic, digest, exactSteps } from './commands.mjs'
import { readFileSync, openSync, closeSync, fsyncSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { request } from 'node:https'
import { setTimeout as sleep } from 'node:timers/promises'
import { pathToFileURL } from 'node:url'

function preflight(order) {
  if (existsSync('/run/turmwache-pause')) return false
  const h = JSON.parse(readFileSync('/run/eichenwacht-ops/status.json'))
  return (
    h.started === order.spielstart &&
    h.version === order.version &&
    h.feedOK === true &&
    Math.abs(Date.now() - h.at) < 15000 &&
    Math.abs(Date.now() - h.saved) < 15000 &&
    Math.abs(Date.now() - h.tick) < 10000
  )
}
function reserve(hash) {
  const dir = process.env.STATE_DIRECTORY
  const fd = openSync(dir + '/' + hash, 'wx', 0o600)
  closeSync(fd)
  const folder = openSync(dir, 'r')
  try {
    fsyncSync(folder)
  } finally {
    closeSync(folder)
  }
}
function invoke([bin, ...args]) {
  try {
    execFileSync(bin, args, {
      shell: false,
      stdio: 'ignore',
      timeout: 20000,
      env: { LANG: 'C', PATH: '/usr/bin:/bin', SYSTEMD_PAGER: 'cat' },
    })
    return 0
  } catch (e) {
    return Number.isInteger(e.status) && e.status > 0 ? e.status : -1
  }
}
export async function execute(
  job,
  { call, key, clock = Date.now, ready = preflight, consume = reserve, run = invoke, log = console.log },
) {
  const { auftrag, signatur, lease, pruefsumme } = job
  if (!auftrag || !authentic(auftrag, signatur, key) || digest(auftrag) !== pruefsumme) return
  const steps = exactSteps(auftrag)
  const end = Math.min(Date.parse(auftrag.frist), clock() + 60000)
  const codes = []
  const ref = { lease, pruefsumme }
  try {
    if (!Number.isFinite(end) || clock() >= end) throw Error()
    consume(pruefsumme)
    for (const [index, args] of steps.entries()) {
      if (!ready(auftrag) || clock() >= end) break
      const { ok, bis } = await call('plan-schritt', { ...ref, index })
      if (!ok || !Number.isSafeInteger(bis) || !ready(auftrag) || clock() >= Math.min(end, bis)) break
      log('EW-' + auftrag.fall + ' · ' + pruefsumme + ' · ' + args.join(' '))
      const code = run(args)
      codes.push(code)
      log('EW-' + auftrag.fall + ' · Schritt ' + (index + 1) + ' · Ergebnis ' + code)
      if (code !== 0) break
    }
  } catch {
    log('Ausführung blockiert oder Verbindung unterbrochen.')
  }
  const ack = await call('plan-ergebnis', { ...ref, codes })
  if (!ack.ok) throw Error()
}

async function start() {
  const read = (name) => readFileSync(process.env.CREDENTIALS_DIRECTORY + '/' + name)
  const key = read('plan-public')
  const tls = {
    host: process.env.WATCH_IP,
    servername: 'turmwache.internal',
    port: 8844,
    method: 'POST',
    ca: read('ca'),
    cert: read('cert'),
    key: read('key'),
  }
  function call(op, body) {
    return new Promise((ok, fail) => {
      const req = request({ ...tls, path: '/' + op, signal: AbortSignal.timeout(4500) }, (res) => {
        let text = ''
        res.setEncoding('utf8')
        res.on('data', (s) => {
          text += s
          if (text.length > 8192) res.destroy(Error())
        })
        res.on('error', fail)
        res.on('end', () => {
          try {
            if (res.statusCode !== 200) throw Error()
            ok(JSON.parse(text))
          } catch {
            fail(Error())
          }
        })
      })
      req.on('error', fail).end(JSON.stringify(body))
    })
  }
  let online = false
  for (;;) {
    try {
      const job = await call('plan-abholen', {})
      if (!online) console.log('Auftragskanal verbunden.')
      online = true
      if (job.auftrag) await execute(job, { call, key })
    } catch {
      online = false
      console.warn('Auftragskanal oder Rückmeldung unklar. Keine Wiederholung.')
    }
    await sleep(5000)
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await start()
