import { evidence, topic, phase } from './evidence.mjs'

// A trigger is an immutable event, not the incident number. A recurrence
// and an unsuccessful repair each get a separate investigation.
export function investigations(db, { get, rows, run, event, clock, atomic, planner }) {
  db.exec(`CREATE TABLE IF NOT EXISTS investigations(
    seq INTEGER PRIMARY KEY, incident INTEGER, t INTEGER, attempts INTEGER, state TEXT, result TEXT);
    CREATE INDEX IF NOT EXISTS investigations_time ON investigations(t);
    CREATE INDEX IF NOT EXISTS investigations_case ON investigations(incident,seq);`)
  const pending = `SELECT e.seq,e.t,e.kind,i.id,i.topic,i.stable,r.phase,
    a.t AS tried,a.attempts,a.state
    FROM incidents i JOIN events e ON e.seq=(SELECT max(seq) FROM events
      WHERE incident=i.id AND kind IN ('Erkannt','Rückfall','Reparatur · unklar','Reparatur · gestoppt','Reparatur · geprüft','Befehlsplan · ausgeführt','Befehlsplan · unklar','Befehlsplan · gestoppt'))
    LEFT JOIN repairs r ON r.incident=i.id LEFT JOIN investigations a ON a.seq=e.seq
    WHERE i.closed IS NULL AND i.topic NOT IN ('Spielstart im Browser','Browsermessung','KI-Modell','Sprachdienste')
    AND (i.stable IS NULL OR e.kind IN ('Reparatur · unklar','Reparatur · gestoppt'))`
  const current = (item) => {
    const row = get(pending + ' AND i.id=?', item.id)
    return row?.seq === item.seq && row.phase === item.phase && row.stable === item.stable
  }
  function next() {
    const now = clock()
    for (const unfinished of rows(
      "SELECT seq,incident FROM investigations WHERE state='läuft' AND t<=?",
      now - 120000,
    )) {
      run("UPDATE investigations SET state='Fehler' WHERE seq=?", unfinished.seq)
      event(unfinished.incident, 'KI-Diagnose · Fehler', 'Frühere Untersuchung unterbrochen.')
    }
    const budget = get(
      `SELECT count(*) AS day, count(*) FILTER(WHERE t>?) AS hour
      FROM events WHERE t>? AND kind='KI-Diagnose begonnen'`,
      now - 3600000,
      now - 86400000,
    )
    if (budget.hour >= 12 || budget.day >= 48) return
    const item = rows(pending + " ORDER BY (e.kind LIKE 'Reparatur%') DESC,e.seq").find(
      (x) =>
        (!x.state || (x.state === 'Fehler' && x.attempts < 2 && now - x.tried >= 120000)) &&
        (!['Reparatur · geprüft', 'Befehlsplan · ausgeführt'].includes(x.kind) || now - x.t >= 120000),
    )
    if (!item) return
    run(
      `INSERT INTO investigations(seq,incident,t,attempts,state) VALUES(?,?,?,1,'läuft')
         ON CONFLICT(seq) DO UPDATE SET t=excluded.t,attempts=attempts+1,state='läuft'`,
      item.seq,
      item.id,
      now,
    )
    const trigger =
      item.kind === 'Reparatur · geprüft'
        ? 'Upload geprüft, Signal nach zwei Minuten weiter auffällig'
        : item.kind
    event(item.id, 'KI-Diagnose begonnen', trigger + ' · Ereignis ' + item.seq)
    const input = {
      dienst: topic(item.topic),
      anlass: trigger,
      vorSek: Math.floor((now - item.t) / 1000),
      signal: item.stable ? 'stabilisiert' : 'auffällig',
      reparatur: phase(item.phase),
    }
    // After an attempt, collect fresh evidence without soliciting a repeat.
    const publishPlan = !item.kind.startsWith('Befehlsplan') && planner.prepare(item)
    return {
      input,
      publishPlan: !!publishPlan,
      choices: publishPlan ? planner.choices(item.topic) : [],
      current: () => current(item),
      request: (kind) => event(item.id, 'KI-Modellanfrage', kind),
      observed: (detail) => {
        if (detail) event(item.id, 'Diagnose · Messwerte und Prüfregeln', detail)
      },
      read(name, required = false) {
        const result = evidence({ get, rows, clock }, item.id, name)
        event(
          item.id,
          'KI-Leseabfrage',
          name + (required ? ' (Pflichtprüfung) ' : ' ') + JSON.stringify(result),
        )
        return result
      },
      finish: (result, error, plan, ids) =>
        atomic(() => {
          const state = !current(item) ? 'überholt' : result ? 'fertig' : 'Fehler'
          const text =
            state === 'überholt'
              ? 'Betriebslage geändert. Einschätzung verworfen.'
              : state === 'Fehler'
                ? error + ' · Manuell prüfen. Regelüberwachung bleibt aktiv.'
                : result
          run(
            'UPDATE investigations SET state=?,result=? WHERE seq=?',
            state,
            state === 'fertig' ? text : null,
            item.seq,
          )
          event(item.id, 'KI-Diagnose · ' + state, text)
          if (state === 'fertig') publishPlan?.(plan, ids)
          return state
        }),
    }
  }
  return {
    claim: () => atomic(next),
    latest: (id) => {
      const a = get(
        'SELECT t,state,result FROM investigations WHERE incident=? ORDER BY seq DESC LIMIT 1',
        id,
      )
      if (a) return { seit: new Date(a.t).toISOString(), status: a.state, hinweis: a.result }
    },
    clean: () => run('DELETE FROM investigations WHERE incident NOT IN (SELECT id FROM incidents)'),
  }
}
