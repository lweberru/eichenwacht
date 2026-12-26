import { DatabaseSync } from 'node:sqlite'
import { randomUUID } from 'node:crypto'

export const mode = 'Beobachtung'
export const playbooks = {
  Spiel:
    'Nach Prüfung von Mount, Sicherung und Sitzungen einen kontrollierten Spielneustart erwägen. Verbindungen und ungespeicherte Fortschritte sind gefährdet.',
  nginx: 'nginx-Konfiguration und lokalen Port prüfen. Ein Neustart könnte Verbindungen trennen.',
  MCP: 'Nach Prüfung von Export und Startlimit einmaligen Start des ausgefallenen Zusatzdienstes erwägen.',
  Backup: 'Uploadstatus prüfen. Kein erneuter Lauf mit Löschfunktion.',
}
const iso = (n) => new Date(n).toISOString()
const day = 86400000
export function journal(path, clock = Date.now) {
  const db = new DatabaseSync(path)
  db.exec(`
    PRAGMA journal_mode=WAL;
    PRAGMA synchronous=FULL;
    CREATE TABLE IF NOT EXISTS samples(t INTEGER, source TEXT, data TEXT);
    CREATE INDEX IF NOT EXISTS samples_time ON samples(t);
    CREATE INDEX IF NOT EXISTS latest ON samples(source,t);
    CREATE TABLE IF NOT EXISTS incidents(id INTEGER PRIMARY KEY AUTOINCREMENT, topic TEXT, opened INTEGER,
      closed INTEGER, reason TEXT, request TEXT UNIQUE, until INTEGER, vote TEXT, stable INTEGER);
    CREATE UNIQUE INDEX IF NOT EXISTS current ON incidents(topic) WHERE closed IS NULL;
    CREATE TABLE IF NOT EXISTS events(seq INTEGER PRIMARY KEY AUTOINCREMENT,t INTEGER,incident INTEGER,kind TEXT,detail TEXT);
    CREATE INDEX IF NOT EXISTS timeline ON events(incident,seq);
    CREATE TABLE IF NOT EXISTS state(k TEXT PRIMARY KEY, v TEXT);
  `)
  const run = (sql, ...args) => db.prepare(sql).run(...args)
  const get = (sql, ...args) => db.prepare(sql).get(...args)
  const rows = (sql, ...args) => db.prepare(sql).all(...args)
  function atomic(fn) {
    db.exec('BEGIN IMMEDIATE')
    try {
      const result = fn()
      db.exec('COMMIT')
      return result
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }
  }
  const memory = (k) => get('SELECT v FROM state WHERE k=?', k)?.v
  const remember = (k, v) => run('INSERT OR REPLACE INTO state VALUES(?,?)', k, String(v))
  const event = (id, kind, detail) =>
    run('INSERT INTO events(t,incident,kind,detail) VALUES(?,?,?,?)', clock(), id, kind, detail)
  const sample = (source, data) =>
    run('INSERT INTO samples VALUES(?,?,?)', clock(), source, JSON.stringify(data))
  function last(source) {
    const row = get('SELECT * FROM samples WHERE source=? ORDER BY t DESC,rowid DESC LIMIT 1', source)
    return row && { at: iso(row.t), ...JSON.parse(row.data) }
  }
  const active = (topic) => get('SELECT * FROM incidents WHERE topic=? AND closed IS NULL', topic)
  function expire() {
    const data = last('host')
    if (data && clock() - Date.parse(data.at) > 35000) invalidate('Messwerte veraltet')
    for (const i of rows('SELECT id FROM incidents WHERE vote IS NULL AND until<=?', clock())) {
      run("UPDATE incidents SET vote='abgelaufen' WHERE id=?", i.id)
      event(i.id, 'Frist abgelaufen', 'Keine Ausführung')
    }
  }
  function check(topic, failure, reason, delay = 0, context = '') {
    const t = clock(),
      key = 'since:' + topic
    let i = active(topic)
    if (!failure) {
      remember(key, 0)
      if (!i) return
      if (!i.stable) {
        run(
          "UPDATE incidents SET stable=?, vote=CASE WHEN request IS NOT NULL AND vote IS NULL THEN 'erledigt' ELSE vote END WHERE id=?",
          t,
          i.id,
        )
        event(i.id, 'Erholung', 'Signal wieder normal. Keine Reparatur ausgeführt.')
      } else if (t - i.stable >= 600000) {
        run('UPDATE incidents SET closed=? WHERE id=?', t, i.id)
        event(i.id, 'Abgeschlossen', 'Zehn Minuten stabil')
      }
      return
    }
    const since = Number(memory(key)) || t
    if (!Number(memory(key))) remember(key, t)
    if (i) {
      if (i.stable) {
        run('UPDATE incidents SET stable=NULL WHERE id=?', i.id)
        event(i.id, 'Rückfall', reason)
      }
      return
    }
    if (t - since < delay) return
    const recent = get(
      'SELECT id FROM incidents WHERE topic=? AND closed>? ORDER BY id DESC LIMIT 1',
      topic,
      t - day,
    )
    const request = playbooks[topic] && !recent ? randomUUID() : null
    const id = run(
      'INSERT INTO incidents(topic,opened,reason,request,until) VALUES(?,?,?,?,?)',
      topic,
      t,
      reason,
      request,
      request ? t + 900000 : null,
    ).lastInsertRowid
    event(id, 'Erkannt', reason)
    if (context) event(id, 'Kontext', context)
    if (recent) event(id, 'Eskalation', 'Wiederholung von EW-' + recent.id + ' binnen 24 h. Manuell prüfen.')
    if (request) event(id, 'Probeentscheidung angefragt', playbooks[topic])
    return id
  }
  function describe(i) {
    if (!i) throw Error('Unbekannter Fall')
    return {
      fall: i.id,
      dienst: i.topic,
      seit: iso(i.opened),
      befund: i.reason,
      ende: i.closed ? iso(i.closed) : null,
      status: i.closed ? 'geschlossen' : i.stable ? 'stabilisiert' : 'offen',
      entscheidung: i.vote,
      ...(i.request && !i.vote && i.until > clock()
        ? { anfrage: i.request, frist: iso(i.until), vorschlag: playbooks[i.topic] }
        : {}),
    }
  }
  function invalidate(reason) {
    for (const i of rows('SELECT id FROM incidents WHERE request IS NOT NULL AND vote IS NULL')) {
      run("UPDATE incidents SET vote='verfallen' WHERE id=?", i.id)
      event(i.id, 'Anfrage ungültig', reason)
    }
  }
  function report() {
    // One rolling summary per hour, including the observation window. Never
    // extrapolate successful checks into availability during missing coverage.
    const now = clock()
    const probes = get(
      `SELECT count(*) AS anzahl, min(t) AS von,
      count(*) FILTER(WHERE json_extract(data,'$.buildPasst')=1 AND json_extract(data,'$.https')=1) AS erfolgreich
      FROM samples WHERE source='extern' AND t>=?`,
      now - day,
    )
    const peak = get(
      `SELECT max(json_extract(data,'$.cpu')) AS cpuSpitze,
      min(json_extract(data,'$.ramFrei')) AS ramFreiMinimum
      FROM samples WHERE source='host' AND t>=?`,
      now - day,
    )
    const cases = get('SELECT count(*) AS anzahl FROM incidents WHERE opened>=?', now - day)
    const d = {
      bis: iso(now),
      ab: probes.von ? iso(probes.von) : null,
      pruefungen: probes.anzahl,
      erfolgreich: probes.erfolgreich,
      ...peak,
      neueFaelle: cases.anzahl,
      letzterUpload: last('host')?.backup ?? null,
      reparaturen: 0,
    }
    sample('bericht', d)
    return d
  }
  function access(op, args = {}) {
    return atomic(() => {
      expire()
      const base = { modus: mode, zeit: iso(clock()), ausfuehrung: false }
      const { fall, anfrage, wahl } = args
      if (op === 'entscheidung') {
        const i = get('SELECT * FROM incidents WHERE request=? AND id=?', anfrage, fall)
        if (!i || i.closed || i.vote || i.stable || i.until <= clock() || !['ja', 'nein'].includes(wahl)) {
          event(i?.id ?? null, 'Abgewiesen', 'Ungültige oder erledigte Probeentscheidung')
          return { ...base, angenommen: false }
        }
        run('UPDATE incidents SET vote=? WHERE id=?', wahl, fall)
        event(
          fall,
          'Probeentscheidung über DOT',
          wahl === 'ja' ? 'Zustimmung zur Simulation. Keine Ausführung.' : 'Abgelehnt. Keine Ausführung.',
        )
        return { ...base, angenommen: true, fall, wahl }
      }
      const history = (condition, values) =>
        rows('SELECT * FROM events WHERE ' + condition, ...values).map((e) => ({
          nummer: e.seq,
          zeit: iso(e.t),
          fall: e.incident,
          art: e.kind,
          detail: e.detail,
        }))
      if (op === 'vorfall') {
        const i = get('SELECT * FROM incidents WHERE id=?', fall)
        return {
          ...base,
          ...describe(i),
          verlauf: history('incident=? ORDER BY seq', [fall]),
          frueher: rows(
            'SELECT * FROM incidents WHERE topic=? AND id<? ORDER BY id DESC LIMIT 5',
            i.topic,
            fall,
          ).map(describe),
        }
      }
      if (op === 'verlauf')
        return {
          ...base,
          ereignisse: history('seq<? ORDER BY seq DESC LIMIT 60', [args.vor ?? Number.MAX_SAFE_INTEGER]),
        }
      if (op !== 'updates') throw Error('Unbekannte Abfrage')
      const head = get('SELECT max(seq) n FROM events').n || 0
      const events = history('seq>? ORDER BY seq LIMIT 51', [args.seit ?? Math.max(0, head - 15)])
      const more = events.length > 50
      if (more) events.pop()
      return {
        ...base,
        stand: events.at(-1)?.nummer ?? head,
        weitere: more,
        luecke: args.seit != null && (args.seit > head || events[0]?.nummer > args.seit + 1),
        offen: rows('SELECT * FROM incidents WHERE closed IS NULL ORDER BY id DESC').map(describe),
        ereignisse: events,
        tagesbericht: last('bericht'),
        host: last('host'),
        extern: last('extern'),
        github: last('github'),
        turmwache: last('self'),
      }
    })
  }
  function clean() {
    atomic(() => {
      expire()
      run('DELETE FROM samples WHERE t<?', clock() - 30 * day)
      run(
        'DELETE FROM events WHERE t<? AND (incident IS NULL OR incident IN (SELECT id FROM incidents WHERE closed<?))',
        clock() - 180 * day,
        clock() - 180 * day,
      )
      run('DELETE FROM incidents WHERE closed<?', clock() - 180 * day)
    })
  }
  return {
    atomic,
    remember,
    invalidate,
    report,
    memory,
    event,
    sample,
    last,
    check,
    active,
    access,
    clean,
    close: () => db.close(),
  }
}
