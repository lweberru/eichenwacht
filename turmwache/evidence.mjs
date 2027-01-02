// Fixed projections only. No raw lines, paths, account data, keys, tickets,
// GitHub or free-form event details cross the model boundary.
const topics = new Set([
  'root',
  'world',
  'releases',
  'Weltplatte',
  'CPU',
  'RAM',
  'Eingabe/Ausgabe',
  'Kernel',
  'Systemdienste',
  'Backup',
  'nginx',
  'MCP',
  'MCP-Export',
  'Spiel',
  'Neustarts',
  'Sprachdienste',
  'KI-Modell',
  'Spielmessung',
  'Speicherung',
  'Speicherung kritisch',
  'Tick',
  'Ticklast',
  'Weltereignis',
  'Verbindungen',
  'Anmeldung',
  'Erreichbarkeit',
  'MCP extern',
  'Zertifikat',
  'TLS-Zeitgeber',
  'TLS kritisch',
  'Turmwache Speicher',
  'Turmwache RAM',
  'Messkanal',
  'KI-Zugang',
  'GitHub',
  'OS-Fehler',
  'Journalmessung',
])
export const topic = (name) => (topics.has(name) ? name : 'Unbekannte Störung')
const value = (x) => (Number.isFinite(x) || typeof x === 'boolean' ? x : null)
const pick = (obj, keys) => Object.fromEntries(keys.split(' ').map((k) => [k, value(obj?.[k])]))
const version = (s) => (typeof s === 'string' && /^\d{1,5}\.\d{1,5}\.\d{1,5}$/.test(s) ? s : null)
const disk = (d) => pick(d, 'belegt freiMiB inodes')
const ago = (now, t) => (Number.isFinite(t) ? Math.round((now - t) / 1000) : null)
const phases = [
  'offen',
  'freigegeben',
  'abgelehnt',
  'reserviert',
  'geprüft',
  'gestoppt',
  'unklar',
  'verfallen',
]
export const phase = (p) => (phases.includes(p) ? p : null)
function period(data, key, fn = Math.max) {
  const values = data.map((d) => d[key]).filter(Number.isFinite)
  return values.length ? fn(...values) : null
}

const definitions = {
  get_server_health: 'Spielschritte, Speichern, Fehler, CPU, RAM, IO und Spitzen der letzten 15 Minuten.',
  get_service_status: 'Zustand der Dienste, Neustarts, MCP-Export, systemd und Spielversion.',
  read_service_logs: 'Zähler aus Betriebssystem- und Dienstjournal, Kernel, Fehlerklassen, keine Rohtexte.',
  get_disk_usage: 'Welt-Mount, Schreibschutz, Platz und Inodes auf den drei Datenträgern.',
  get_backup_status: 'Timer, Alter des bestätigten Uploads, Jobfehler und letzte Reparaturphase.',
  get_release_history:
    'Beobachtete Spielversionen und Dienststarts im Zeitverlauf, keine Aussage zum Anlass.',
  get_incident_history:
    'Frühere Fälle derselben Kategorie, Reparaturergebnisse und parallele aktive Störungen.',
  get_external_checks: 'HTTPS, WebSocket, Buildabgleich, TLS, öffentliche MCP-Metadaten und Antwortzeit.',
  get_observer_health: 'Eigene Last, Speicherplatz der Turmwache und Alter der Datenquellen.',
}
export const tools = Object.entries(definitions).map(([name, description]) => ({
  type: 'function',
  function: {
    name,
    description,
    parameters: { type: 'object', properties: {}, additionalProperties: false },
  },
}))

export function evidence({ get, rows, clock }, id, name) {
  const now = clock()
  function samples(source, n = 1) {
    return rows(
      'SELECT t,data FROM samples WHERE source=? AND t>=? ORDER BY t DESC,rowid DESC LIMIT ?',
      source,
      now - 900000,
      n,
    ).map((row) => ({ ...JSON.parse(row.data), alterSek: ago(now, row.t) }))
  }
  const status = get(
    'SELECT i.topic,r.phase,r.claimed FROM incidents i LEFT JOIN repairs r ON r.incident=i.id WHERE i.id=?',
    id,
  )
  const h = samples('host', name === 'get_server_health' ? 100 : 1)
  const host = h[0]
  const stale = (s, limit) => !s || s.alterSek < 0 || s.alterSek > limit
  const unknown = (s) => ({ zustand: 'unbekannt', alterSek: s?.alterSek ?? null })
  switch (name) {
    case 'get_incident_history':
      return {
        frueher: rows(
          `SELECT i.opened,i.closed,r.phase FROM incidents i LEFT JOIN repairs r ON r.incident=i.id
          WHERE i.topic=? AND i.id<? ORDER BY i.id DESC LIMIT 5`,
          status.topic,
          id,
        ).map((i) => ({
          vorSek: ago(now, i.opened),
          dauerSek: i.closed ? ago(i.closed, i.opened) : null,
          reparatur: phase(i.phase),
        })),
        parallel: rows(
          'SELECT topic FROM incidents WHERE closed IS NULL AND stable IS NULL AND id!=? ORDER BY id DESC LIMIT 8',
          id,
        ).map((i) => topic(i.topic)),
      }
    case 'get_release_history':
      return {
        letzte24h: rows(
          `SELECT t,kind,detail FROM events WHERE incident IS NULL AND t>=?
        AND kind IN ('Spielversion beobachtet','Dienststart beobachtet') ORDER BY seq DESC LIMIT 10`,
          now - 86400000,
        ).map((e) => ({
          vorSek: ago(now, e.t),
          art:
            e.kind === 'Spielversion beobachtet'
              ? 'Version'
              : e.detail.startsWith('mcpStart ')
                ? 'MCP-Start'
                : 'Spielstart',
          version: version(e.detail.replace(/^version /, '')),
        })),
      }
    case 'get_observer_health': {
      const data = samples('self')[0]
      return {
        hostAlterSek: host?.alterSek ?? null,
        externAlterSek: samples('extern')[0]?.alterSek ?? null,
        github: pick(samples('github')[0], 'alterSek ok'),
        beobachter: stale(data, 35)
          ? unknown(data)
          : { ...pick(data, 'alterSek cpu ramFrei ioWait'), root: disk(data.root) },
      }
    }
    case 'get_external_checks': {
      const data = samples('extern')[0]
      return stale(data, 90)
        ? unknown(data)
        : {
            ...pick(data, 'alterSek https websocket buildPasst tlsTage mcp dauerMs'),
            version: version(data.version),
          }
    }
    case 'get_backup_status':
      return {
        reparatur: phase(status.phase),
        reserviertVorSek: ago(now, status.claimed),
        messung: stale(host, 35) ? unknown(host) : pick(host, 'alterSek timer backupFailed backupAge'),
      }
  }
  if (stale(host, 35)) return unknown(host)
  switch (name) {
    case 'get_server_health':
      return {
        jetzt: pick(host, 'alterSek game cpu ramFrei ioWait pulseAge saveAge tickAge exportAge'),
        spiel: pick(host.pulse, 'slow peakMs errors logins disconnected overdue feedOK'),
        verlauf: {
          messungen: h.length,
          seitSek: h.at(-1).alterSek,
          spitzeCPU: period(h, 'cpu'),
          minRamFrei: period(h, 'ramFrei', Math.min),
          spitzeIO: period(h, 'ioWait'),
          maxTickAlter: period(h, 'tickAge'),
          maxSpeicheralter: period(h, 'saveAge'),
        },
      }
    case 'get_service_status':
      return {
        ...pick(host, 'alterSek game nginx mcp timer certTimer failed starts autoRestarts exportAge'),
        version: version(host.version),
      }
    case 'get_disk_usage':
      return {
        ...pick(host, 'alterSek mounted readonly'),
        root: disk(host.root),
        welt: disk(host.world),
        releases: disk(host.releases),
      }
    case 'read_service_logs':
      return {
        ...pick(host, 'alterSek kernel modelErrors speechErrors starts'),
        fenster300s: pick(host.os, 'gesamt speicher io netz dienst sonstige begrenzt'),
        abfrageVorSek: ago(now, host.logTime),
      }
    default:
      throw Error('Unbekanntes Werkzeug')
  }
}
