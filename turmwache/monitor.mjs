import { readFileSync, statfsSync } from 'node:fs'
import { cpus } from 'node:os'
import { connect } from 'node:tls'

export function filesystem(path) {
  const x = statfsSync(path)
  return {
    belegt: Math.ceil(100 * (1 - x.bavail / x.blocks)),
    freiMiB: Math.floor((x.bavail * x.bsize) / 1048576),
    inodes: x.files ? Math.ceil(100 * (1 - x.ffree / x.files)) : 0,
  }
}
let previous
export function machine() {
  const mem = Object.fromEntries(
    readFileSync('/proc/meminfo', 'utf8')
      .trim()
      .split('\n')
      .map((l) => l.split(/:\s+| /)),
  )
  const ticks = readFileSync('/proc/stat', 'utf8').split('\n')[0].trim().split(/\s+/).slice(1, 9).map(Number)
  const total = ticks.reduce((a, b) => a + b),
    idle = ticks[3],
    io = ticks[4]
  const dt = total - previous?.total
  const cpu = dt ? Math.round(100 * (1 - (idle + io - previous.idle - previous.io) / dt)) : null
  const ioWait = dt ? Math.round((100 * (io - previous.io)) / dt) : null
  previous = { total, idle, io }
  return {
    cpu,
    ioWait,
    cores: cpus().length,
    ramFrei: Math.round((100 * mem.MemAvailable) / mem.MemTotal),
    swapMiB: Math.round((mem.SwapTotal - mem.SwapFree) / 1024),
    root: filesystem('/'),
  }
}
function storage(j, key, x) {
  j.check(
    key,
    x.belegt >= 80 || x.inodes >= 80 || x.freiMiB < 1024,
    'Speicher ' + x.belegt + ' %, Inodes ' + x.inodes + ' %, frei ' + x.freiMiB + ' MiB',
    x.belegt >= 90 || x.inodes >= 90 || x.freiMiB < 1024 ? 0 : 60000,
  )
}
export function host(j, h) {
  const age = Math.abs(Date.now() - h.time)
  if (!Number.isFinite(age) || age > 30000) throw Error('Zeitabweichung')
  const prev = j.last('host')
  if (
    prev &&
    (prev.start !== h.start ||
      (prev.version && h.version && h.version !== prev.version) ||
      prev.mounted !== h.mounted ||
      prev.readonly !== h.readonly ||
      h.time - prev.time > 35000)
  )
    j.invalidate('Betriebslage geändert')
  j.sample('host', h)
  j.check('Messkanal', false)
  for (const name of ['root', 'world', 'releases']) storage(j, name, h[name])
  j.check('Weltplatte', !h.mounted || h.readonly, 'Weltplatte fehlt oder ist schreibgeschützt')
  j.check('CPU', h.cpu > 85, 'CPU über 85 %', 600000)
  j.check('RAM', h.ramFrei < 10, 'Unter 10 % RAM verfügbar', 300000)
  j.check('Eingabe/Ausgabe', h.ioWait > 30, 'Hohe I/O-Wartezeit', 120000)
  j.check('Kernel', h.kernel > 0, 'Kernel-Fehler, OOM oder I/O-Fehler in den letzten fünf Minuten')
  if (h.logTime) {
    j.check('Journalmessung', !h.os, 'Fehlerzählung im Systemjournal nicht verfügbar', 90000)
    if (h.os)
      j.check('OS-Fehler', h.os.gesamt >= 5, 'Mindestens fünf Fehler im Systemjournal in fünf Minuten')
  }
  j.check('Systemdienste', h.failed > 0, h.failed + ' fehlgeschlagene Units', 30000)
  j.check(
    'Backup',
    !h.timer || !h.backup || h.backupAge > 26 * 3600 || h.backupFailed,
    'Timer, Job oder letzter bestätigter Upload auffällig',
  )
  if (typeof h.certTimer === 'boolean')
    j.check('TLS-Zeitgeber', !h.certTimer, 'Zeitgeber für die Zertifikatserneuerung inaktiv', 30000)
  j.check('nginx', !h.nginx, 'Webserver inaktiv', 30000)
  j.check('MCP', !h.mcp, 'MCP-Dienst inaktiv', 60000)
  if (h.pulse)
    j.check('MCP-Export', h.exportAge == null || h.exportAge > 30, 'Export fehlt oder ist veraltet', 15000)
  j.check('Spiel', !h.game, 'Spielprozess inaktiv', 30000)
  j.check('Neustarts', h.starts >= 3, 'Mindestens drei Dienststarts in zehn Minuten')
  j.check('Sprachdienste', h.modelErrors > 0, 'Modell- oder Sprachdienst meldet Fehler', 30000)
  j.check(
    'Spielmessung',
    !h.pulse || h.pulseAge > 15,
    'Status der Spielschleife fehlt oder ist veraltet',
    30000,
  )
  if (h.pulse) {
    const p = h.pulse
    j.check('Speicherung', h.saveAge > 15, 'Letzte Speicherbestätigung älter als 15 Sekunden')
    j.check('Speicherung kritisch', h.saveAge > 30, 'Letzte Speicherbestätigung älter als 30 Sekunden')
    j.check('Tick', h.tickAge > 10, 'Letzter fertiger Spielschritt älter als 10 Sekunden')
    if (h.pulseAge <= 15) {
      j.check('Ticklast', p.slow >= 5, 'Mindestens 5 % der Tickabstände über 100 ms', 300000)
      j.check('Weltereignis', p.overdue, 'Weltereignis seit über einer Minute abgelaufen')
      j.check('Verbindungen', p.disconnected >= 5, 'Mindestens fünf unerwartete Abbrüche im Messfenster')
      j.check('Anmeldung', p.logins >= 10 && p.errors / p.logins > 0.3, 'Technische Anmeldefehler über 30 %')
    }
  }
  for (const k of ['start', 'backup', 'version', 'mcpStart']) {
    if (h[k] && j.memory(k) !== String(h[k])) {
      j.event(
        null,
        k === 'backup'
          ? 'Upload bestätigt'
          : k === 'version'
            ? 'Spielversion beobachtet'
            : 'Dienststart beobachtet',
        k + ' ' + h[k],
      )
      j.remember(k, h[k])
    }
  }
}
const domain = 'eichenwacht.klue.de'
function cert() {
  return new Promise((ok, fail) => {
    const s = connect({ host: domain, servername: domain, port: 443 }, () => {
      const expires = Date.parse(s.getPeerCertificate().valid_to)
      s.end()
      ok(Math.floor((expires - Date.now()) / 86400000))
    })
    s.on('error', fail).setTimeout(5000, () => s.destroy(Error('timeout')))
  })
}
function handshake() {
  return new Promise((ok, fail) => {
    const socket = new WebSocket('wss://' + domain + '/welt')
    const timer = setTimeout(() => {
      fail(Error('Timeout'))
      socket.close()
    }, 6000)
    socket.onerror = () => {
      clearTimeout(timer)
      fail(Error('WebSocket'))
    }
    socket.onmessage = ({ data }) => {
      clearTimeout(timer)
      socket.close()
      try {
        const { challenge, build } = JSON.parse(data)
        if (!challenge || !build) throw Error()
        ok(build)
      } catch {
        fail(Error('Begrüßung'))
      }
    }
  })
}
async function request(path) {
  const r = await fetch('https://' + domain + path, { redirect: 'error', signal: AbortSignal.timeout(6000) })
  if (!r.ok) throw Error()
  return r.json()
}
export async function external(j) {
  const t = Date.now()
  const [http, ws, tls, discovery] = await Promise.allSettled([
    request('/version.json'),
    handshake(),
    cert(),
    request('/.well-known/oauth-protected-resource/mcp'),
  ])
  const h = {
    https: !!http.value?.version,
    version: http.value?.version ?? null,
    websocket: !!ws.value,
    buildPasst: !!ws.value && ws.value === http.value?.build,
    tlsTage: tls.value ?? null,
    mcp: discovery.value?.resource === 'https://' + domain + '/mcp',
    dauerMs: Date.now() - t,
  }
  j.atomic(() => {
    j.sample('extern', h)
    j.check('Erreichbarkeit', !h.https || !h.buildPasst, 'HTTPS oder WebSocket-Gruß fehlerhaft', 55000)
    j.check('MCP extern', !h.mcp, 'Öffentliche MCP-Metadaten fehlen', 55000)
    j.check('Zertifikat', h.tlsTage == null || h.tlsTage < 21, 'Zertifikat prüfen', 30000)
    j.check('TLS kritisch', h.tlsTage != null && h.tlsTage < 7, 'Unter sieben Tage Restlaufzeit')
  })
}
export function self(j) {
  const data = machine()
  j.sample('self', data)
  storage(j, 'Turmwache Speicher', data.root)
  j.check('Turmwache RAM', data.ramFrei < 10, 'Unter 10 % RAM frei', 60000)
  const h = j.last('host')
  if ((!h && process.uptime() > 60) || (h && Date.now() - Date.parse(h.at) > 35000))
    j.check('Messkanal', true, 'Keine frischen Hostdaten', 20000)
}
