import { modelFinding, recentStatus } from './provider.mjs'
import { plans } from './plans.mjs'
import { investigations } from './investigations.mjs'
import { repairs, action, proposal } from './repair.mjs'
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
export function journal(
  path,
  clock = Date.now,
  enabled = false,
  planning = false,
  verificationKey,
  stackit = false,
) {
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
    CREATE TABLE IF NOT EXISTS repairs(incident INTEGER PRIMARY KEY, job TEXT UNIQUE, version TEXT, start TEXT,
      phase TEXT, approved INTEGER, claimed INTEGER);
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
  const publicKey = planning && verificationKey
  const planner = plans(db, { get, rows, run, event, clock, last, planning, publicKey })
  const agent = investigations(db, { get, rows, run, event, clock, atomic, planner })
  const repair = repairs({ get, run, rows, event, last, clock, enabled })
  function expire() {
    const data = last('host')
    if (data && clock() - Date.parse(data.at) > 35000) invalidate('Messwerte veraltet')
    for (const i of rows('SELECT id FROM incidents WHERE vote IS NULL AND until<=?', clock())) {
      run("UPDATE incidents SET vote='abgelaufen' WHERE id=?", i.id)
      event(i.id, 'Frist abgelaufen', 'Keine Ausführung')
    }
    repair.expire()
    planner.expire()
  }
  const provider = () => (stackit ? recentStatus(last('stackit'), clock()) : null)
  function checkServices(h) {
    // Older sensors supplied a combined counter. Do not assign those errors to STACKIT.
    if (!Number.isSafeInteger(h.speechErrors)) {
      check(
        'Sprachdienste',
        h.modelErrors > 0,
        'Modell- oder Sprachdienst meldet Fehler (älterer Sensor)',
        30000,
      )
      return
    }
    check('Sprachdienste', h.speechErrors > 0, 'Fehlermeldung des Sprachdienstes im Spieljournal', 30000)
    check('KI-Modell', h.modelErrors > 0, h.modelErrors > 0 ? modelFinding(h, provider()) : '', 30000)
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
        planner.expire('Erholung', i.id)
        event(
          i.id,
          'Erholung',
          topic === 'KI-Modell'
            ? 'Seit fünf Minuten keine neue Modellfehlermeldung. Ein erfolgreicher Modellaufruf ist damit nicht belegt.'
            : 'Signal wieder normal. Maßnahmen siehe Verlauf.',
        )
      } else if (t - i.stable >= 600000) {
        run('UPDATE incidents SET closed=? WHERE id=?', t, i.id)
        event(i.id, 'Abgeschlossen', 'Zehn Minuten stabil')
      }
      return
    }
    const since = Number(memory(key)) || t
    if (!Number(memory(key))) remember(key, t)
    if (i) {
      if (topic === 'KI-Modell' && reason !== i.reason) {
        run('UPDATE incidents SET reason=? WHERE id=?', reason, i.id)
        if (!i.stable) event(i.id, 'Modellbefund aktualisiert', reason)
      }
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
    if (request && !(topic === 'Backup' && repair.propose(id))) {
      if (planning) run('UPDATE incidents SET request=NULL,until=NULL WHERE id=?', id)
      else event(id, 'Probeentscheidung angefragt', playbooks[topic])
    }
    return id
  }
  function describe(i) {
    if (!i) throw Error('Unbekannter Fall')
    const r = repair.find(i.id)
    return {
      ...(r ? { aktion: action, reparatur: r.phase } : {}),
      ...planner.describe(i.id, i.topic),
      diagnose: agent.latest(i.id),
      fall: i.id,
      dienst: i.topic,
      seit: iso(i.opened),
      befund: i.reason,
      ende: i.closed ? iso(i.closed) : null,
      status: i.closed ? 'geschlossen' : i.stable ? 'stabilisiert' : 'offen',
      entscheidung: i.vote,
      ...(i.request && !i.vote && i.until > clock()
        ? { anfrage: i.request, frist: iso(i.until), vorschlag: r ? proposal : playbooks[i.topic] }
        : {}),
    }
  }
  function invalidate(reason) {
    planner.expire(reason)
    repair.expire(reason)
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
      reparaturen: get("SELECT count(*) n FROM repairs WHERE claimed>=? AND phase='geprüft'", now - day).n,
    }
    sample('bericht', d)
    return d
  }
  function access(op, args = {}) {
    return atomic(() => {
      expire()
      const base = {
        planfreigabe: planning,
        befehlsfreigabe: !!publicKey,
        befehlsdienst: planner.online(),
        modus: enabled ? 'Einzelfreigabe' : mode,
        zeit: iso(clock()),
        ausfuehrung: false,
      }
      const { fall, anfrage, wahl } = args
      if (op === 'planentscheidung') return { ...base, ...planner.decide(args) }
      if (op === 'entscheidung' || op === 'freigabe') {
        const i = get('SELECT * FROM incidents WHERE request=? AND id=?', anfrage, fall)
        const r = i && repair.find(i.id)
        const valid = r
          ? op === 'freigabe' && args.aktion === action && r.phase === 'offen'
          : op === 'entscheidung' && !args.aktion
        if (
          !valid ||
          !i ||
          i.closed ||
          i.vote ||
          i.stable ||
          i.until <= clock() ||
          !['ja', 'nein'].includes(wahl)
        ) {
          event(i?.id ?? null, 'Abgewiesen', 'Ungültige oder erledigte Entscheidung')
          return { ...base, angenommen: false }
        }
        run('UPDATE incidents SET vote=? WHERE id=?', wahl, fall)
        if (r) repair.decide(fall, wahl === 'ja')
        else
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
          planverlauf: planner.history(i.id),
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
        tagesbericht: {
          ...last('bericht'),
          ...(stackit ? { stackitModelServing: provider() } : {}),
          letzterModellfehler:
            get(
              "SELECT id AS fall,reason AS befund,CASE WHEN closed IS NOT NULL THEN 'geschlossen' WHEN stable IS NOT NULL THEN 'stabilisiert' ELSE 'offen' END AS status FROM incidents WHERE topic='KI-Modell' AND (closed IS NULL OR opened>=?) ORDER BY id DESC LIMIT 1",
              clock() - day,
            ) ?? null,
        },
        host: last('host'),
        extern: last('extern'),
        browser: last('browser'),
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
      run(
        'DELETE FROM repairs WHERE incident IN (SELECT id FROM incidents WHERE closed<?)',
        clock() - 180 * day,
      )
      run('DELETE FROM incidents WHERE closed<?', clock() - 180 * day)
      agent.clean()
      planner.clean()
    })
  }
  return {
    claimDiagnosis: agent.claim,
    commandWorker: (op, args) => atomic(() => planner.worker(op, args)),
    revalidate: () => repair.expire(),
    worker: (op, args) => atomic(() => repair.worker(op, args)),
    pushHead: () => get('SELECT max(seq) n FROM events').n || 0,
    pushNext: (seq, kind) =>
      get(
        `SELECT e.seq,e.t,e.incident FROM events e
      JOIN incidents i ON i.id=e.incident WHERE e.seq>? AND (e.kind=? OR (?='Probeentscheidung angefragt' AND e.kind IN ('Freigabe angefragt','Reparaturplan angefragt')))
      AND (e.kind!='Reparaturplan angefragt' OR (i.stable IS NULL AND i.closed IS NULL AND EXISTS
        (SELECT 1 FROM plans p WHERE p.notice=e.seq AND p.state='offen' AND p.deadline>?)))
      AND (e.kind NOT IN ('Probeentscheidung angefragt','Freigabe angefragt') OR
        (i.request IS NOT NULL AND i.vote IS NULL AND i.until>? AND i.stable IS NULL AND i.closed IS NULL))
      ORDER BY e.seq LIMIT 1`,
        seq,
        kind,
        kind,
        clock(),
        clock(),
      ),
    atomic,
    remember,
    invalidate,
    report,
    memory,
    event,
    sample,
    last,
    check,
    checkServices,
    active,
    access,
    clean,
    close: () => db.close(),
  }
}
