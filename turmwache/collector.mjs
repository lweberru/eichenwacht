import { summarize, serviceSignals } from './log-summary.mjs'
import { backupState } from './backup-state.mjs'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { request } from 'node:https'
import { machine, filesystem } from './monitor.mjs'

const read = (k) => readFileSync(process.env.CREDENTIALS_DIRECTORY + '/' + k)
const options = {
  host: process.env.WATCH_IP,
  servername: 'turmwache.internal',
  port: 8844,
  ca: read('ca'),
  cert: read('cert'),
  key: read('key'),
}
const cmd = (name, ...args) =>
  execFileSync(name, args, { encoding: 'utf8', timeout: 3000, maxBuffer: 1048576 }).trim()
const world = '/var/lib/eichenwacht'
const logs = (since, pattern, ...args) => {
  let out
  try {
    out = cmd(
      'journalctl',
      '--no-pager',
      '-q',
      '-o',
      'short-unix',
      '--since',
      since,
      '--grep',
      pattern,
      ...args,
    )
  } catch (e) {
    if (e.status === 1 && !e.stderr) return []
    throw e
  }
  return out ? out.split('\n') : []
}
let cached,
  last = 0
function slow() {
  let os = null
  try {
    const data = cmd(
      'journalctl',
      '--no-pager',
      '-q',
      '--since',
      '5 min ago',
      '-p',
      'err',
      '-n',
      '201',
      '-o',
      'json',
      '--output-fields=MESSAGE',
    )
    os = summarize(data ? data.split('\n') : [])
  } catch {
    // Degraded journal access must not break the existing host telemetry.
  }
  const state = backupState()
  const b = logs('3 days ago', 'Backup hochgeladen:', '-u', 'eichenwacht-backup.service', '-n', '1')
  const repaired = logs(
    '3 days ago',
    'Turmwache Upload bestätigt [a-f0-9]{32}$',
    '-u',
    'turmwache-retry.service',
    '-n',
    '1',
  )
  const timestamp = (line) => Number(line?.split('.')[0]) || 0
  const uploaded = Math.max(timestamp(b.at(-1)), timestamp(repaired.at(-1)))
  const resolved = !!state.job && !!repaired.at(-1)?.endsWith(' ' + state.job)
  const failed = cmd('systemctl', '--failed', '--no-pager', '--plain', '--no-legend')
    .split('\n')
    .filter(Boolean)
  return {
    os,
    logTime: Date.now(),
    backup: uploaded ? new Date(uploaded * 1000).toISOString() : null,
    backupFailed: state.failed && !resolved,
    retryJob:
      !resolved &&
      state.job &&
      cmd('systemctl', 'show', '-p', 'ActiveState', '--value', 'turmwache-retry.service') === 'activating'
        ? state.job
        : null,
    starts: logs('10 min ago', 'Started eichenwacht.service', '-u', 'eichenwacht.service').length,
    ...serviceSignals(
      logs(
        '5 min ago',
        'Modelldienst nicht erreichbar|Sprach.*(Fehler|nicht verfügbar)',
        '-u',
        'eichenwacht.service',
      ),
    ),
    kernel: logs('5 min ago', 'Out of memory|oom-kill|I/O error|EXT4-fs error|segfault|Killed process', '-k')
      .length,
    failed: failed.filter((l) => !resolved || !/^eichenwacht-backup\.service\s/.test(l)).length,
  }
}
function sample() {
  if (!cached || Date.now() - last >= 55000) {
    cached = slow()
    last = Date.now()
  }
  const time = Date.now()
  const units = cmd(
    'systemctl',
    'show',
    '-p',
    'Id,ActiveState,ActiveEnterTimestamp,NRestarts',
    'eichenwacht.service',
    'eichenwacht-mcp.service',
    'nginx.service',
    'eichenwacht-cert.timer',
    'eichenwacht-backup.timer',
  )
    .split(/\n\n/)
    .map((x) => Object.fromEntries(x.split('\n').map((l) => l.split('='))))
  const unit = (n) => units.find((x) => x.Id === n)
  const game = unit('eichenwacht.service'),
    mcp = unit('eichenwacht-mcp.service')
  let pulse
  try {
    const p = JSON.parse(readFileSync('/run/eichenwacht-ops/status.json'))
    pulse = {}
    for (const k of [
      'at',
      'saved',
      'tick',
      'ticks',
      'saves',
      'slow',
      'peakMs',
      'logins',
      'errors',
      'disconnected',
      'snapshots',
      'started',
    ])
      if (Number.isFinite(p[k])) pulse[k] = p[k]
    if (!pulse.at || !pulse.saved || !pulse.tick) throw Error()
    pulse.overdue = !!p.overdue
    pulse.feedOK = !!p.feedOK
    pulse.version = /^\d+\.\d+\.\d+$/.test(p.version) ? p.version : null
  } catch {
    pulse = null
  }
  const age = (t) => (t ? Math.max(0, Math.floor((time - t) / 1000)) : null)
  const mounts = readFileSync('/proc/self/mountinfo', 'utf8')
    .trim()
    .split('\n')
    .map((x) => x.split(' '))
  const mount = mounts.find((x) => x[4] === world)
  return {
    time,
    ...machine(),
    ...cached,
    world: filesystem(world),
    releases: filesystem('/opt/eichenwacht'),
    mounted: !!mount && mount[2] !== mounts.find((x) => x[4] === '/')?.[2],
    readonly: !!mount?.at(-1).split(',').includes('ro'),
    game: game.ActiveState === 'active',
    nginx: unit('nginx.service').ActiveState === 'active',
    certTimer: unit('eichenwacht-cert.timer')?.ActiveState === 'active',
    timer: unit('eichenwacht-backup.timer').ActiveState === 'active',
    mcp: mcp.ActiveState === 'active',
    autoRestarts: game.NRestarts ? Number(game.NRestarts) : null,
    start: game.ActiveEnterTimestamp,
    mcpStart: mcp.ActiveEnterTimestamp,
    backupAge: age(Date.parse(cached.backup)),
    pulse,
    pulseAge: age(pulse?.at),
    saveAge: age(pulse?.saved),
    tickAge: age(pulse?.tick),
    exportAge: pulse?.feedOK ? age(pulse.at) : null,
    version: pulse?.version,
  }
}
async function cycle() {
  const begin = Date.now()
  try {
    const body = JSON.stringify(sample())
    await new Promise((ok, fail) => {
      const req = request(
        { ...options, path: '/host', method: 'POST', signal: AbortSignal.timeout(6000) },
        (res) => {
          res.resume()
          if (res.statusCode === 200) ok()
          else fail(Error())
        },
      )
      req.on('error', fail).end(body)
    })
  } catch (e) {
    console.warn('Messung fehlgeschlagen', e.code || e.name)
  }
  setTimeout(cycle, Math.max(1000, 10000 - (Date.now() - begin)))
}
cycle()
