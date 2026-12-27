import { readFileSync, openSync, closeSync, fstatSync, constants } from 'node:fs'

const messages = new Map([
  ['ReferenceError', 'JavaScript-Referenzfehler'],
  ['TypeError', 'JavaScript-Typfehler'],
  ['SyntaxError', 'JavaScript-Syntaxfehler'],
  ['javascript', 'JavaScript-Fehler'],
  ['webgl', 'WebGL 2 ließ sich im Spiel trotz erfolgreicher Kontrollprobe nicht starten'],
  ['grafikhinweis', 'WebGL-Hinweis auf der Ladeseite, Ursache unbestätigt'],
  ['modul', 'Skript oder Modul konnte nicht geladen werden'],
  ['formular', 'Anmeldeformular nicht rechtzeitig bedienbar'],
  ['seite', 'Spielseite nicht rechtzeitig geladen'],
  ['messgrafik', 'WebGL 2 schon auf leerer Kontrollseite nicht verfügbar'],
  ['browser', 'Prüf-Browser nicht verfügbar oder abgestürzt'],
  ['ok', 'Anmeldung erreichbar'],
])
const interval = 390000
const game = 'Spielstart im Browser',
  probe = 'Browsermessung'
function read() {
  // A separate account writes one atomic result. Never consume a browser log or arbitrary error text.
  const fd = openSync(
    '/run/ew-probe/status.json',
    constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK,
  )
  try {
    const stat = fstatSync(fd)
    if (!stat.isFile() || stat.size > 512) return null
    return JSON.parse(readFileSync(fd, 'utf8'))
  } finally {
    closeSync(fd)
  }
}
export function browserCheck(j, now = Date.now(), fetchResult = read) {
  let r
  try {
    r = fetchResult()
  } catch {
    /* A failed timer must not appear as a successful login. */
  }
  const prev = j.last('browser')
  if (
    !r ||
    !Number.isSafeInteger(r.time) ||
    r.time > now ||
    now - r.time > interval ||
    !Number.isInteger(r.dauerMs) ||
    r.dauerMs < 0 ||
    r.dauerMs > 105000 ||
    !messages.has(r.start) ||
    (r.start === 'ok' ? !messages.has(r.neu) : r.neu !== null)
  ) {
    j.check(probe, true, 'Keine aktuelle gültige Browserprobe. Spielstart unbekannt.', prev ? 30000 : 150000)
    return
  }
  if (prev && prev.time >= r.time) return
  const code = r.start === 'ok' ? r.neu : r.start
  const local = code === 'browser' || code === 'messgrafik'
  const version = j.last('extern')?.version
  const build = typeof version === 'string' && /^\d+\.\d+\.\d+$/.test(version) ? version : null
  const error = !local && code !== 'ok'
  const count = error
    ? prev?.fehlerfolge && prev.version === build && r.time - prev.time <= interval
      ? prev.fehlerfolge + 1
      : 1
    : 0
  j.sample('browser', {
    time: r.time,
    start: r.start,
    neu: r.neu,
    dauerMs: r.dauerMs,
    version: build,
    fehlerfolge: count,
  })
  j.check(probe, local, messages.get(code) + '. Keine Aussage über die Spielverfügbarkeit.')
  if (local) return
  const detail =
    (r.start === 'ok' ? 'Neuladen' : 'Erstaufruf') +
    ' · ' +
    messages.get(code) +
    (build ? ' · Version ' + build : '')
  if (!error) {
    if (prev?.fehlerfolge === 1 && !j.active(game)) j.event(null, 'Browserprobe wieder erfolgreich', detail)
    j.check(game, false)
    return
  }
  if (count === 1) {
    j.event(j.active(game)?.id ?? null, 'Browserprobe auffällig', detail + ' · Gegenprobe ausstehend.')
    return true
  }
  const active = j.active(game)
  if (active && (prev.start !== r.start || prev.neu !== r.neu))
    j.event(active.id, 'Browserbefund geändert', detail)
  j.check(
    game,
    true,
    detail + '. Wiederholt fehlgeschlagen. Möglicher Client-Bug, nur melden. Keine Reparatur.',
  )
}

// Wake the isolated probe on release changes or for one early confirmation.
// The periodic systemd timer continues even when the observer is restarted.
export function checkStartup(j, now = Date.now(), fetchResult = read) {
  return j.atomic(() => {
    const version = j.last('extern')?.version
    const changed =
      typeof version === 'string' &&
      /^\d+\.\d+\.\d+$/.test(version) &&
      j.memory('browser.version') !== version
    if (changed) j.remember('browser.version', version)
    return browserCheck(j, now, fetchResult) || changed
  })
}
