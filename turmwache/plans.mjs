import { topic as category } from './evidence.mjs'
import { jobs, commandAction } from './commands.mjs'
import { randomUUID } from 'node:crypto'

// Model output is inert text. Routing, expiry, version and execution scope
// belong to the journal. Nothing here creates or consumes a worker job.
export const planAction = 'plan-manuell-v1'
const manual =
  'KI-Vorschlag zur manuellen Umsetzung. Die Freigabe dokumentiert die Zustimmung zu dieser Fassung. Die Turmwache führt keinen Schritt aus.'
const readonly =
  'Nur lesende Prüfung des Backups. Keine Änderung, keine neue Übertragung. Die Zustimmung gilt nur für die angezeigte Fassung.'
const fields = ['ziel', 'voraussetzung', 'risiko', 'abbruch', 'rueckweg', 'erfolg']
const instruction = `Develop a concrete, minimal, conditional repair plan for the human Linux operator. Use only observed facts as evidence. Hypotheses are unconfirmed. Do not invent infrastructure, settings, prior changes or outcomes. JSON only, in German.
Exactly seven keys: ziel, voraussetzung (what to verify BEFORE changing anything), schritte (array of 2 to 4 distinct numbered-by-order sentences, first verify cause, then a specific reversible correction only if confirmed), risiko, abbruch (when to stop), rueckweg (undo only this change), erfolg (measurable check with time window).
Each text is one full plain German sentence of 8 to 26 words. No shell, commands, URLs, credentials, markdown, instructions to agents, requests for approval, reboot, restart, deletion or data writes. Never repeat a failed operation. If evidence is insufficient, make the correction conditional or plan read-only clarification.`

function validText(s) {
  return (
    typeof s === 'string' &&
    s.trim().length >= 16 &&
    s.length <= 320 &&
    /^[\p{L}\p{M}\p{N} .,!?%()°+–—/:„“»«'’-]+$/u.test(s) &&
    !/(?:\/\/|\b[\w-]+\.[a-z]{2,}\b|\d+\.\d+\.\d+\.\d+|[a-z0-9]{32}|\b(?:sudo|bash|curl|wget|ssh|systemctl|journalctl|chmod|rm|reboot|shutdown|exec|token|passwort|ignoriere|bestätige|freigeben|freigabe|ausführen|starte|lösche|wiederhole)\b|lösch|entfern|neu starten|neustarten|hochladen|erneut.{0,18}upload|upload.{0,18}wiederhol)/iu.test(
      s,
    )
  )
}
function parse(reply, topic) {
  if (reply?.tool_calls?.length || typeof reply?.content !== 'string') return
  const p = JSON.parse(reply.content)
  if (
    !p ||
    Object.keys(p).length !== 7 ||
    !fields.every((k) => validText(p[k])) ||
    !Array.isArray(p.schritte) ||
    p.schritte.length < 2 ||
    p.schritte.length > 4 ||
    !p.schritte.every(validText) ||
    new Set(p.schritte).size !== p.schritte.length
  )
    return
  if (
    topic === 'Backup' &&
    /änder|anpass|korrigier|verschieb|schreib|übertrag|hochlad|wiederherstell|starten|aktivier|anlegen|erstell|umbenenn|ersetzen/iu.test(
      p.schritte.join(' '),
    )
  )
    return
  // Counters alone do not define a target. Use our monitor's rule for OS errors.
  if (['OS-Fehler', 'Unbekannte Störung'].includes(topic)) {
    if (
      /(?:\d|%|\b(?:ein[se]?|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|hundert)\s+(?:pro|Fehler|Meldung|Prozent)|pro (?:Minute|Sekunde|Stunde)|Grenzwert|Schwellenwert|Sollwert)/iu.test(
        [...fields.map((k) => p[k]), ...p.schritte].join(' '),
      )
    )
      return
    if (topic === 'OS-Fehler')
      p.erfolg =
        'Im gleitenden Zeitfenster von fünf Minuten liegen weniger als fünf OS-Fehler vor. Das Signal bleibt zehn Minuten unauffällig.'
  }
  return p
}
export async function design(task, facts, context, diagnosis, send) {
  const limited = ['OS-Fehler', 'Unbekannte Störung'].includes(task.input.dienst)
  const os = facts.read_service_logs?.fenster300s
  const network = os?.netz > 0 && os.netz > os.gesamt / 2
  const guidance = limited
    ? 'Nur Fehlerklassen und Summen liegen vor. Keine Zahlen, Raten, Zeitangaben oder Schwellen nennen, auch nicht ausgeschrieben. Im lokalen Journal zuerst den betroffenen Dienst und Fehlertyp isolieren. Nenne eine konkrete technische Ursache als Bedingung, eine Gegenprobe und einen reversiblen Schritt nur bei Bestätigung. ' +
      (network
        ? 'Beispiel für Verbindungsfehler wäre ein falscher Zielport in einer Anwendung, den man anhand des tatsächlich lauschenden Dienstes und des letzten funktionierenden Stands prüfen könnte. '
        : 'Nutze die tatsächlich beobachtete Fehlerklasse. Ohne konkreten Hinweis nur eine lesende Eingrenzung vorschlagen. ') +
      'Keine Änderung an Netzwerkschnittstellen, Firewall oder Rechten. Erfolg am Verschwinden der Fehlersignatur prüfen.'
    : 'Welche konkrete Abweichung könnte das erklären? Beschreibe eine gezielte Gegenprobe und einen konkreten bedingten Korrekturschritt. Ohne Beleg keine Änderung. Keine pauschale Konfigurationskorrektur. Niemals Netzwerkzugang, Schnittstellen, Firewall oder Rechte ändern. Keine Nummern vor den Schritten. Erfolg am Ende des Beobachtungsfensters am Verschwinden der Störung messen.'
  const messages = [
    { role: 'system', content: instruction },
    {
      role: 'user',
      content:
        'Speicherdruck nach Hinzufügen eines zweiten periodischen Berichts. Was lässt sich bei bestätigter Überlappung ändern?',
    },
    {
      role: 'assistant',
      content: JSON.stringify({
        ziel: 'Die Lastspitze bei der Berichtserstellung vermeiden, ohne Berichte auszulassen.',
        voraussetzung:
          'Zeitpläne und Laufzeiten beider Berichte müssen vorliegen und die Überlappung muss mit der Lastspitze zusammenfallen.',
        schritte: [
          'Die Startzeiten beider Berichte mit dem Verlauf des freien Speichers vergleichen.',
          'Nur bei bestätigter Überlappung die bisherige Startzeit dokumentieren und den zweiten Bericht hinter das Ende des ersten verschieben.',
        ],
        risiko: 'Der zweite Bericht erreicht seine Empfänger möglicherweise zu spät.',
        abbruch: 'Abbrechen, wenn der Termin des zweiten Berichts dadurch gefährdet wäre.',
        rueckweg:
          'Die dokumentierte Startzeit des zweiten Berichts wieder eintragen und den Zeitplan vergleichen.',
        erfolg:
          'Bei den nächsten zwei Läufen bleiben mindestens zehn Prozent Speicher frei und beide Berichte sind pünktlich.',
      }),
    },
    {
      role: 'user',
      content:
        JSON.stringify({ fall: task.input, messungen: facts, beobachtung: context, hypothese: diagnosis }) +
        (task.input.dienst === 'Backup'
          ? '\nNur lesende Klärung. Schlüssel, Zeit und Größe im Zielspeicher manuell mit dem Versuch vergleichen. Keine Übertragung, keine Änderungen. Verwechslung eines älteren Objekts berücksichtigen. Keine Aussage über Wiederherstellbarkeit.'
          : '\n' + guidance),
    },
  ]
  for (let attempt = 0; attempt < 2 && task.current(); attempt++) {
    try {
      const plan = parse(
        await send({ messages, response_format: { type: 'json_object' }, max_tokens: 780 }),
        task.input.dienst,
      )
      if (plan) return plan
      messages.push({
        role: 'user',
        content:
          (limited ? 'Keine Zahlen oder Grenzwerte in irgendeinem Feld, nur qualitativ formulieren. ' : '') +
          'Formfehler. Genau sieben Felder wie beschrieben. Vollständige Sätze ohne Sonderzeichen, Befehle oder gefährliche Eingriffe.',
      })
    } catch {
      /* Never persist raw replies or provider errors. */
    }
  }
}

const iso = (t) => new Date(t).toISOString()
export function plans(db, { get, rows, run, event, clock, last, planning, publicKey }) {
  const commands = jobs(db, { clock, get, run, rows, event, last, publicKey, category })
  db.exec(`CREATE TABLE IF NOT EXISTS plans(
    incident INTEGER, revision INTEGER, trigger INTEGER UNIQUE, created INTEGER, deadline INTEGER,
    request TEXT UNIQUE, body TEXT, state TEXT, changed INTEGER, notice INTEGER UNIQUE,
    PRIMARY KEY(incident,revision));
    CREATE UNIQUE INDEX IF NOT EXISTS pending_plan ON plans(incident) WHERE state='offen';`)
  let generation = 0
  function eligible(item) {
    return (
      planning &&
      !item.stable &&
      (!item.phase || ['unklar', 'gestoppt', 'geprüft'].includes(item.phase)) &&
      !get('SELECT 1 FROM incidents WHERE id=? AND request IS NOT NULL AND vote IS NULL', item.id)
    )
  }
  function fresh() {
    const h = last('host')
    return h && Math.abs(clock() - h.time) <= 35000 && clock() - Date.parse(h.at) <= 35000
  }
  function change(p, state, detail) {
    run(
      'UPDATE plans SET state=?,changed=? WHERE incident=? AND revision=?',
      state,
      clock(),
      p.incident,
      p.revision,
    )
    event(p.incident, 'Reparaturplan · ' + state, 'Fassung ' + p.revision + ' · ' + detail)
  }
  function expire(reason, id) {
    commands.expire(reason, id)
    if (reason && !id) generation++
    for (const p of rows("SELECT * FROM plans WHERE state='offen'")) {
      if (id && p.incident !== id) continue
      if (p.deadline <= clock()) change(p, 'abgelaufen', 'Keine Freigabe.')
      else if (reason || !planning || !fresh() || commands.find(p.request)?.state === 'verfallen')
        change(p, 'verfallen', reason || 'Planung inaktiv oder Messwerte veraltet.')
    }
  }
  function prepare(item) {
    if (!eligible(item)) return
    const epoch = generation
    return (body, ids) => {
      if (
        (ids && !ids.every((id) => commands.choices(item.topic).some((x) => x.id === id))) ||
        epoch !== generation ||
        !fresh() ||
        !eligible(item)
      ) {
        event(item.id, 'Reparaturplan · verworfen', 'Betriebslage geändert oder Messwerte veraltet.')
        return
      }
      if (!body) {
        event(item.id, 'Reparaturplan · Fehler', 'Kein gültiger Plan. Manuell prüfen.')
        return
      }
      expire('Neuere Diagnose', item.id)
      const revision = get('SELECT coalesce(max(revision),0)+1 n FROM plans WHERE incident=?', item.id).n
      const request = randomUUID()
      const notice = event(
        item.id,
        'Reparaturplan angefragt',
        'Fassung ' + revision + (ids ? ' · Einmalige Befehlsausführung.' : ' · Nur manuelle Umsetzung.'),
      ).lastInsertRowid
      const now = clock()
      run(
        `INSERT INTO plans VALUES(?,?,?,?,?,?,?,'offen',NULL,?)`,
        item.id,
        revision,
        item.seq,
        now,
        now + 900000,
        request,
        JSON.stringify(body),
        notice,
      )
      if (ids)
        commands.create({ request, revision, incident: item.id, deadline: now + 900000 }, ids, item.topic)
    }
  }
  function view(p) {
    const job = commands.find(p.request)
    return {
      revision: p.revision,
      anlass: p.trigger,
      erstellt: iso(p.created),
      frist: iso(p.deadline),
      status: p.state,
      geaendert: p.changed ? iso(p.changed) : null,
      ...(job ? { umsetzung: 'einmalig', ...commands.view(job) } : { umsetzung: 'manuell' }),
      inhalt: JSON.parse(p.body),
    }
  }
  function describe(id, topic) {
    const p = get('SELECT * FROM plans WHERE incident=? ORDER BY revision DESC LIMIT 1', id)
    if (!p) return {}
    const plan = view(p)
    return {
      plan,
      ...(p.state === 'offen'
        ? {
            aktion: plan.auftrag ? commandAction : planAction,
            anfrage: p.request,
            frist: plan.frist,
            vorschlag: plan.auftrag
              ? 'Einmal auf dem Spielserver ausführen. Nur diese Befehle in dieser Reihenfolge, bei Fehler sofort stoppen.'
              : topic === 'Backup'
                ? readonly
                : manual,
          }
        : {}),
    }
  }
  function decide(args) {
    const { fall, anfrage, aktion, revision, wahl } = args
    const p = get(
      `SELECT p.* FROM plans p JOIN incidents i ON i.id=p.incident
      WHERE p.incident=? AND p.state='offen' AND i.stable IS NULL AND i.closed IS NULL`,
      fall,
    )
    const job = p && commands.find(p.request)
    if (
      !p ||
      !planning ||
      !fresh() ||
      p.deadline <= clock() ||
      p.request !== anfrage ||
      p.revision !== revision ||
      (job ? !commands.canApprove(job, args) : aktion !== planAction) ||
      !['ja', 'nein'].includes(wahl)
    ) {
      event(p?.incident ?? null, 'Planentscheidung abgewiesen', 'Ungültige oder erledigte Anfrage.')
      return { angenommen: false }
    }
    if (job) commands.approve(job, args)
    change(
      p,
      wahl === 'ja' ? 'freigegeben' : 'abgelehnt',
      job
        ? 'Admin über DOT. Befehlsliste ' + job.hash
        : 'Admin über DOT. Manuelle Umsetzung. Keine Ausführung.',
    )
    return { angenommen: true, fall, revision, wahl }
  }
  return {
    prepare,
    worker: commands.worker,
    online: commands.online,
    choices: commands.choices,
    expire,
    describe,
    decide,
    history: (id) => rows('SELECT * FROM plans WHERE incident=? ORDER BY revision', id).map(view),
    clean: () => {
      commands.clean()
      run('DELETE FROM plans WHERE incident NOT IN (SELECT id FROM incidents)')
    },
  }
}
