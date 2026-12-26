import { createHash, randomUUID, verify } from 'node:crypto'

export const commandAction = 'plan-befehle-v1'
const binary = '/usr/bin/systemctl'
const check = (unit) => [binary, 'is-active', '--quiet', unit]
const change = (verb, unit) => [binary, '--no-ask-password', '--job-mode=fail', verb, unit]
const web = 'nginx.service',
  mcp = 'eichenwacht-mcp.service',
  timer = 'eichenwacht-cert.timer'
const actions = new Map([
  [
    'tls_timer',
    {
      steps: [[binary, 'is-enabled', '--quiet', timer], change('start', timer), check(timer)],
      effect:
        'Den aktivierten, ausgefallenen TLS-Zeitgeber starten. Ein versäumter Zertifikatslauf kann sofort nachgeholt werden und nginx neu laden.',
    },
  ],
  [
    'tls_renew',
    {
      steps: [check(web), change('start', 'eichenwacht-cert.service'), check(web)],
      effect:
        'Zertifikatserneuerung prüfen und bei Fälligkeit durchführen. Certbot kann Zertifikate ersetzen und nginx über den vorhandenen Deploy-Hook neu laden.',
    },
  ],
  [
    'web_reload',
    {
      steps: [check(web), change('reload', web), check(web)],
      effect:
        'Die vorhandene nginx-Konfiguration neu laden. Eine fehlerhafte Konfiguration kann den Webzugang beeinträchtigen.',
    },
  ],
  [
    'mcp_restart',
    {
      steps: [check(mcp), change('restart', mcp), check(mcp)],
      effect:
        'Den laufenden MCP neu starten. DOT wird kurz getrennt, offene Anmeldungen und Links können ungültig werden.',
    },
  ],
])
const iso = (t) => new Date(t).toISOString()
export const digest = (order) => createHash('sha256').update(JSON.stringify(order)).digest('hex')
const lines = (ids) => ids.flatMap((id) => actions.get(id).steps.map((args) => args.join(' ')))
const validIds = (ids) =>
  Array.isArray(ids) &&
  ids.length > 0 &&
  ids.length <= 2 &&
  new Set(ids).size === ids.length &&
  ids.every((id) => actions.has(id)) &&
  !(ids.includes('tls_timer') && ids.includes('tls_renew'))
export function exactSteps(order) {
  if (
    !validIds(order?.aktionen) ||
    order.ziel !== 'Spielserver' ||
    order.typ !== commandAction ||
    JSON.stringify(lines(order.aktionen)) !== JSON.stringify(order.befehle)
  )
    throw Error('Auftrag ungültig')
  return order.aktionen.flatMap((id) => actions.get(id).steps)
}
export function authentic(order, signature, key) {
  try {
    return (
      typeof signature === 'string' &&
      verify(null, Buffer.from(JSON.stringify(order)), key, Buffer.from(signature, 'base64url'))
    )
  } catch {
    return false
  }
}
function options(topic, h, x, now) {
  if (
    !Number.isFinite(h?.time) ||
    !h?.game ||
    !h.mcp ||
    !h.nginx ||
    !h.version ||
    !Number.isSafeInteger(h.pulse?.started) ||
    !h.mounted ||
    h.readonly !== false ||
    h.kernel !== 0 ||
    h.saveAge == null ||
    h.saveAge > 15 ||
    h.tickAge == null ||
    h.tickAge > 10 ||
    !h.pulse.feedOK ||
    Math.abs(now - h.time) > 25000
  )
    return []
  const ids = []
  const external = x && now - Date.parse(x.at) <= 75000
  const cert = external && x.tlsTage != null && x.tlsTage < 21
  const net = external && [x.mcp, x.https, x.websocket, x.buildPasst].includes(false)
  if (topic === 'TLS-Zeitgeber' && h.certTimer === false) ids.push('tls_timer')
  if (['Zertifikat', 'TLS kritisch'].includes(topic) && cert) ids.push('tls_renew', 'web_reload')
  if (
    [
      'MCP extern',
      'Erreichbarkeit',
      'Verbindungen',
      'OS-Fehler',
      'Systemdienste',
      'Unbekannte Störung',
    ].includes(topic) &&
    net
  ) {
    ids.push('web_reload')
    if (x.mcp === false) ids.push('mcp_restart')
  }
  return ids
}
// The model can compose an ordered subset, never supply program text or arguments.
export async function selectCommands(task, diagnosis, send) {
  if (!task.choices?.length || !task.current()) return
  try {
    const reply = await send({
      messages: [
        {
          role: 'system',
          content:
            'Du erstellst einen Vorschlag für eine menschliche Einzelfreigabe. Wähle anhand des Befunds nur fachlich passende Maßnahmen in Ausführungsreihenfolge aus der Liste. Maximal zwei verschiedene IDs. Keine Kombination von tls_timer und tls_renew. Bei ausgefallenem TLS-Zeitgeber tls_timer bevorzugen. Wenn kein beobachteter Fehler zur Auswahl passt, keine Aktion. Bei extern fehlenden Metadaten trotz aktivem MCP zuerst den Webserver berücksichtigen. Antworte nur als JSON mit einem Feld "aktionen", einem Array der IDs oder einem leeren Array.',
        },
        {
          role: 'user',
          content: JSON.stringify({ fall: task.input, diagnose: diagnosis, auswahl: task.choices }),
        },
      ],
      response_format: { type: 'json_object' },
      max_tokens: 110,
    })
    const data = JSON.parse(reply.content)
    if (
      !reply.tool_calls?.length &&
      Object.keys(data).length === 1 &&
      validIds(data.aktionen) &&
      data.aktionen.every((id) => task.choices.some((c) => c.id === id))
    )
      return data.aktionen
  } catch {
    /* No command proposal on invalid output. */
  }
}
export function commandPlan(ids) {
  return {
    ziel: 'Den betroffenen Dienst mit dem folgenden einmaligen Ablauf stabilisieren.',
    voraussetzung: 'Frische Messwerte, unveränderte Spielinstanz und weiterhin offener Befund.',
    schritte: ids.map((id) => actions.get(id).effect),
    risiko: 'Die aufgeführten Dienstwirkungen können auch bei einem späteren Abbruch bestehen bleiben.',
    abbruch: 'Beim ersten Fehler, Zeitablauf oder Lagewechsel stoppen. Keine Wiederholung.',
    rueckweg:
      'Keine automatische Rücknahme. Bei Problemen den vorherigen Dienstzustand separat durch einen Admin prüfen lassen.',
    erfolg:
      'Rückgabecodes aller Schritte und anschließend das ursprüngliche Störungssignal im Journal prüfen.',
  }
}

export function jobs(db, { clock, get, run, rows, event, last, publicKey, category }) {
  db.exec(`CREATE TABLE IF NOT EXISTS command_jobs(
 request TEXT PRIMARY KEY,incident INTEGER,manifest TEXT,hash TEXT,state TEXT,signature TEXT,
 changed INTEGER,step INTEGER DEFAULT 0,lease TEXT,stopped INTEGER DEFAULT 0);
 CREATE INDEX IF NOT EXISTS command_state ON command_jobs(state);`)
  let poll = 0
  const online = () => !!publicKey && poll > 0 && clock() - poll < 20000
  const find = (request) => get('SELECT * FROM command_jobs WHERE request=?', request)
  const available = (topic) =>
    publicKey ? options(category(topic), last('host'), last('extern'), clock()) : []
  const current = (j, order) => {
    const h = last('host')
    const i = get('SELECT * FROM incidents WHERE id=?', j.incident)
    return (
      i &&
      !i.closed &&
      !i.stable &&
      h?.version === order.version &&
      h?.pulse?.started === order.spielstart &&
      order.aktionen.every((id) => available(i.topic).includes(id)) &&
      digest(order) === j.hash &&
      Date.parse(order.frist) > clock()
    )
  }
  function transition(j, state, detail) {
    run('UPDATE command_jobs SET state=?,changed=? WHERE request=?', state, clock(), j.request)
    event(j.incident, 'Befehlsplan · ' + state, 'Fassung ' + JSON.parse(j.manifest).revision + ' · ' + detail)
  }
  function create(p, ids, topic) {
    const h = last('host')
    if (!validIds(ids) || !ids.every((id) => available(topic).includes(id))) throw Error('Lage geändert')
    const order = {
      typ: commandAction,
      ziel: 'Spielserver',
      fall: p.incident,
      revision: p.revision,
      kennung: randomUUID(),
      frist: iso(p.deadline),
      version: h.version,
      spielstart: h.pulse.started,
      aktionen: ids,
      befehle: lines(ids),
    }
    const hash = digest(order)
    run(
      "INSERT INTO command_jobs(request,incident,manifest,hash,state,changed) VALUES(?,?,?,?,'offen',?)",
      p.request,
      p.incident,
      JSON.stringify(order),
      hash,
      clock(),
    )
    event(p.incident, 'Befehlsliste', hash + ' · ' + order.befehle.join(' → '))
  }
  function canApprove(j, args) {
    const order = JSON.parse(j.manifest)
    return (
      j.state === 'offen' &&
      args.aktion === commandAction &&
      args.pruefsumme === j.hash &&
      current(j, order) &&
      (args.wahl === 'nein' ||
        (online() &&
          authentic(order, args.signatur, publicKey) &&
          !get("SELECT 1 FROM command_jobs WHERE state IN ('freigegeben','reserviert')")))
    )
  }
  function approve(j, args) {
    if (args.wahl === 'ja')
      run('UPDATE command_jobs SET signature=? WHERE request=?', args.signatur, j.request)
    transition(j, args.wahl === 'ja' ? 'freigegeben' : 'abgelehnt', j.hash)
  }
  function expire(reason, id) {
    for (const j of rows("SELECT * FROM command_jobs WHERE state IN ('offen','freigegeben','reserviert')")) {
      if (id && j.incident !== id) continue
      const order = JSON.parse(j.manifest)
      if (j.state === 'reserviert') {
        if (reason) run('UPDATE command_jobs SET stopped=1 WHERE request=?', j.request)
        if (clock() - j.changed >= 90000) transition(j, 'unklar', 'Rückmeldung fehlt. Nicht wiederholen.')
        continue
      }
      if (reason || !current(j, order) || (j.state === 'freigegeben' && clock() - j.changed > 45000)) {
        transition(j, 'verfallen', reason || 'Frist oder Betriebslage geändert.')
      }
    }
  }
  function worker(op, args) {
    if (!publicKey) return {}
    expire()
    if (op === 'plan-abholen') {
      poll = clock()
      const j = get("SELECT * FROM command_jobs WHERE state='freigegeben'")
      if (!j) return {}
      const order = JSON.parse(j.manifest)
      exactSteps(order)
      if (!authentic(order, j.signature, publicKey)) return {}
      const lease = randomUUID()
      run('UPDATE command_jobs SET lease=? WHERE request=?', lease, j.request)
      transition(j, 'reserviert', 'Einmalauftrag verbraucht. ' + j.hash)
      return { auftrag: order, signatur: j.signature, pruefsumme: j.hash, lease }
    }
    const j = get("SELECT * FROM command_jobs WHERE state='reserviert' AND lease=?", args.lease)
    if (!j || args.pruefsumme !== j.hash) return { ok: false }
    const order = JSON.parse(j.manifest)
    if (
      op === 'plan-schritt' &&
      !j.stopped &&
      args.index === j.step &&
      j.step < order.befehle.length &&
      current(j, order)
    ) {
      run('UPDATE command_jobs SET step=step+1 WHERE request=?', j.request)
      event(j.incident, 'Befehl reserviert', j.step + 1 + ' · ' + order.befehle[j.step])
      return { ok: true, bis: Math.min(Date.parse(order.frist), clock() + 5000) }
    }
    if (
      op !== 'plan-ergebnis' ||
      !Array.isArray(args.codes) ||
      args.codes.length > j.step ||
      !args.codes.every((n) => Number.isInteger(n) && n >= -1 && n <= 255)
    )
      return { ok: false }
    args.codes.forEach((code, i) =>
      event(
        j.incident,
        'Befehl · Ergebnis',
        order.befehle[i] + ' · ' + (code < 0 ? 'unklar' : 'Exit ' + code),
      ),
    )
    const ok = args.codes.length === order.befehle.length && args.codes.every((n) => n === 0)
    const status = ok ? 'ausgeführt' : args.codes.includes(-1) ? 'unklar' : 'gestoppt'
    transition(
      j,
      status,
      ok ? 'Alle Befehle mit Exit 0. Wirkung separat prüfen.' : 'Keine weiteren Befehle. Manuell prüfen.',
    )
    return { ok: true }
  }
  return {
    online,
    find,
    create,
    expire,
    canApprove,
    approve,
    worker,
    choices: (topic) => available(topic).map((id) => ({ id, wirkung: actions.get(id).effect })),
    view: (j) => ({ auftrag: JSON.parse(j.manifest), pruefsumme: j.hash, ausfuehrungsstatus: j.state }),
    clean: () => run('DELETE FROM command_jobs WHERE incident NOT IN (SELECT id FROM incidents)'),
  }
}
