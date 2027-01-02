import { summarize, serviceSignals } from './log-summary.mjs'
import { analyse } from './agent.mjs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { journal } from './journal.mjs'
import { classify } from './triage.mjs'
import { host } from './monitor.mjs'
test('Fristen, Wiederanlauf, Einmalentscheidung, Rückfall, keine Ausführung', (t) => {
  let time = Date.now()
  const dir = mkdtempSync(tmpdir() + '/watch-')
  const open = () => journal(dir + '/db', () => time)
  let j = open()
  t.after(() => {
    j.close()
    rmSync(dir, { recursive: true, force: true })
  })
  j.check('MCP', true, 'down', 60000)
  assert.equal(j.access('updates').offen.length, 0)
  time += 60001
  j.check('MCP', true, 'down', 60000)
  j.check('MCP', true, 'down', 60000)
  const { offen, stand } = j.access('updates')
  assert.equal(offen.length, 1)
  j.close()
  j = open()
  const args = { ...offen[0], wahl: 'ja' }
  assert.equal(j.access('entscheidung', { ...args, anfrage: 'falsch' }).angenommen, false)
  const r = j.access('entscheidung', args)
  assert.ok(r.angenommen && !r.ausfuehrung)
  assert.equal(j.access('entscheidung', args).angenommen, false)
  assert.ok(j.access('updates', { seit: stand }).ereignisse.length > 0)
  j.check('MCP', false)
  time += 600001
  j.check('MCP', false)
  j.check('MCP', true, 'Rückfall')
  assert.ok(!j.access('updates').offen[0].anfrage)
  assert.equal(j.access('vorfall', { fall: 2 }).frueher[0].entscheidung, 'ja')
  j.check('Spiel', true, 'down')
  const two = j.access('updates').offen[0]
  time += 900001
  assert.ok(!j.access('entscheidung', { ...two, wahl: 'ja' }).angenommen)
  assert.equal(j.access('vorfall', two).entscheidung, 'abgelaufen')
  j.check('Backup', true, 'alt')
  const b = j.access('updates').offen[0]
  j.check('Backup', false)
  assert.ok(!j.access('entscheidung', { ...b, wahl: 'ja' }).angenommen)
  j.check('nginx', true, 'inaktiv')
  assert.ok(j.access('entscheidung', { ...j.access('updates').offen[0], wahl: 'nein' }).angenommen)
})
test('Gesunde Homepage verbirgt keinen Speicher- oder Tickfehler', () => {
  const j = journal(':memory:')
  const fs = { belegt: 8, inodes: 1, freiMiB: 8000 }
  const h = {
    time: Date.now(),
    root: fs,
    releases: fs,
    world: fs,
    game: true,
    nginx: true,
    mcp: true,
    mounted: true,
    timer: true,
    backup: 'ok',
    pulse: {},
    saveAge: 31,
    tickAge: 25,
  }
  host(j, h)
  assert.ok(j.active('Speicherung kritisch') && j.active('Tick'))
  assert.throws(() => host(j, { ...h, time: 0 }))
  j.close()
})
test('Meldungen sind Hinweise, keine Aufträge', () => {
  assert.equal(classify('Rune fehlt'), 'Bug oder unklar')
  assert.equal(classify('Server offline'), 'Betriebsverdacht')
  assert.equal(classify('mein Passwort, Server offline'), 'vertraulich')
})

test('Veraltete Messwerte und geänderte Lage entwerten Probeentscheidungen', () => {
  let t = Date.now()
  const j = journal(':memory:', () => t)
  j.sample('host', { cpu: 35, ramFrei: 20 })
  j.sample('extern', { https: true, buildPasst: true })
  const d = j.report()
  assert.equal(d.pruefungen, 1)
  assert.equal(d.erfolgreich, 1)
  assert.equal(d.cpuSpitze, 35)
  j.check('Backup', true, 'Test')
  const [b] = j.access('updates').offen
  t += 40000
  assert.equal(j.access('entscheidung', { ...b, wahl: 'ja' }).angenommen, false)
  assert.equal(j.access('vorfall', b).entscheidung, 'verfallen')
  j.close()
})

import { createHmac } from 'node:crypto'
import { subscriptions } from './push.mjs'
import { destination, publicAddress } from './webhook.mjs'

function receiver(t, planning = false) {
  const dir = mkdtempSync(tmpdir() + '/receiver-')
  let now = Date.now()
  const clock = () => now
  const j = journal(':memory:', clock, false, planning)
  const owner = 'a'.repeat(64)
  const key = Buffer.alloc(32, 42)
  const delivery = {
    mode: 'webhook',
    url: 'https://chatgpt.com/example',
    secret: 'whsec_' + key.toString('base64'),
  }
  const messages = []
  const open = () =>
    subscriptions(dir + '/push.sqlite', j, {
      clock,
      send: async (url, req) => {
        messages.push(req)
        return { status: r.status, text: r.echo ? req.body : '{}' }
      },
    })
  let push = open()
  t.after(() => {
    push.close()
    j.close()
    rmSync(dir, { recursive: true, force: true })
  })
  const r = {
    j,
    messages,
    delivery,
    status: 200,
    echo: true,
    advance: (ms) => (now += ms),
    tick: () => push.tick(),
    restart: () => {
      push.close()
      push = open()
    },
    sync: (enabled = true) =>
      push.handle('push-sync', { sessions: enabled ? [{ owner, until: now + 600000 }] : [] }),
    sub: (kind = 'stoerung', extra = {}) =>
      push.handle('push-subscribe', {
        owner,
        params: { name: 'betrieb.' + kind, arguments: {}, delivery, ...extra },
      }),
    verify: ({ headers: h, body }, id) => {
      const mac = createHmac('sha256', key)
        .update([h['webhook-id'], h['webhook-timestamp'], body].join('.'))
        .digest('base64')
      assert.equal(h['webhook-signature'], 'v1,' + mac)
      assert.equal(h['x-mcp-subscription-id'], id)
      assert.ok(!body.includes('privat'))
      const event = JSON.parse(body)
      if (event.eventId) assert.equal(event.eventId, h['webhook-id'])
      return event
    },
  }
  return r
}
test('Signierte Ereignisse, Verlängerung ohne Duplikate, nur neue Fälle und minimale Nutzdaten', async (t) => {
  const r = receiver(t)
  r.j.check('Backup', true, 'privat')
  await r.sync()
  const ids = {}
  for (const name of ['freigabe_noetig', 'stoerung', 'erholt', 'rueckfall', 'abgeschlossen']) {
    const { result } = await r.sub(name)
    ids['betrieb.' + name] = result.id
    assert.deepEqual((await r.sub(name)).result, result)
  }
  assert.equal(r.messages.length, 1)
  assert.equal(r.verify(r.messages.shift(), ids['betrieb.freigabe_noetig']).type, 'verification')
  const fall = r.j.check('Spiel', true, 'privat')
  await r.tick()
  for (const failed of [false, true, false]) {
    r.j.check('Spiel', failed, 'privat')
    await r.tick()
  }
  r.advance(600001)
  r.j.check('Spiel', false)
  await r.sync()
  await r.tick()
  await r.tick()
  const received = r.messages.map((m) => {
    const { name, data } = r.verify(m, ids[JSON.parse(m.body).name])
    assert.deepEqual(data, { fall, status: name.slice(8) })
    return data.status
  })
  assert.deepEqual(
    received.sort(),
    ['freigabe_noetig', 'stoerung', 'erholt', 'rueckfall', 'erholt', 'abgeschlossen'].sort(),
  )
})
test('Neustart und vorübergehender Ausfall behalten Ereignis-ID und erneuern die Signatur', async (t) => {
  const r = receiver(t)
  await r.sync()
  const {
    result: { id },
  } = await r.sub()
  r.messages.length = 0
  r.j.check('Spiel', true, 'privat')
  r.status = 503
  await r.tick()
  r.restart()
  r.status = 202
  r.advance(4999)
  await r.tick()
  assert.equal(r.messages.length, 1)
  r.advance(1)
  await r.tick()
  await r.tick()
  assert.equal(r.messages.length, 2)
  const [a, b] = r.messages
  assert.deepEqual(r.verify(a, id), r.verify(b, id))
  assert.notEqual(a.headers['webhook-signature'], b.headers['webhook-signature'])
})
test('Ausbleibende Rechteprüfung pausiert, Widerruf entfernt dauerhaft, erledigte und abgelaufene Anfragen entfallen', async (t) => {
  const r = receiver(t)
  await r.sync()
  await r.sub()
  await r.sub('freigabe_noetig')
  await r.sub('erholt', { ttlMs: 1000 })
  r.messages.length = 0
  r.advance(600001)
  r.j.check('Spiel', true, 'privat')
  r.j.check('Spiel', false)
  r.j.check('MCP', true, 'privat')
  await r.tick()
  assert.equal(r.messages.length, 0)
  r.advance(900001)
  await r.sync()
  await r.tick()
  await r.tick()
  assert.deepEqual(
    r.messages.map((m) => JSON.parse(m.body).name),
    ['betrieb.stoerung', 'betrieb.stoerung'],
  )
  await r.sync(false)
  await r.sync()
  r.j.check('Backup', true, 'privat')
  await r.tick()
  assert.equal(r.messages.length, 2)
})
test('Zielprüfung, Challenge und Fehler ohne Wiederholung', async (t) => {
  const r = receiver(t)
  for (const url of [
    'http://chatgpt.com',
    'https://chatgpt.com.example',
    'https://openai.com:444',
    'https://user@openai.com',
    'https://127.0.0.1',
  ])
    assert.throws(() => destination(url))
  for (const address of ['127.0.0.1', '10.1.1.2', '169.254.169.254', '::1', '224.1.1.1'])
    assert.throws(() => publicAddress([{ address: '1.1.1.1' }, { address }]))
  assert.ok((await r.sub()).error)
  await r.sync()
  assert.ok((await r.sub('stoerung', { delivery: { ...r.delivery, secret: 'whsec_x' } })).error)
  assert.ok((await r.sub('stoerung', { arguments: { extra: 1 } })).error)
  assert.equal(r.messages.length, 0)
  r.echo = false
  assert.ok((await r.sub()).error)
  r.j.check('Backup', true, 'privat')
  await r.tick()
  assert.equal(r.messages.length, 1)
  r.echo = true
  await r.sub()
  r.messages.length = 0
  for (const [topic, status] of [
    ['Spiel', 413],
    ['MCP', 410],
    ['Host', 200],
  ]) {
    r.status = status
    r.j.check(topic, true, 'privat')
    await r.tick()
    r.advance(10000)
    await r.tick()
  }
  assert.equal(r.messages.length, 2)
})

function drill(t, enabled = true, planning = false) {
  let now = Date.now()
  const path = mkdtempSync(tmpdir() + '/watch-repair-')
  const open = () => journal(path + '/db', () => now, enabled, planning)
  let j = open()
  t.after(() => {
    j.close()
    rmSync(path, { recursive: true, force: true })
  })
  const disk = { freiMiB: 2000, belegt: 20, inodes: 1 }
  const job = 'a'.repeat(32)
  const h = {
    time: now,
    game: true,
    timer: true,
    mcp: true,
    nginx: true,
    mounted: true,
    readonly: false,
    kernel: 0,
    start: 'start',
    version: '1',
    pulse: { feedOK: true },
    tickAge: 1,
    pulseAge: 1,
    saveAge: 1,
    root: disk,
    releases: disk,
    world: disk,
    backupFailed: true,
    retryJob: job,
  }
  host(j, h)
  const i = j.access('updates').offen.find((x) => x.dienst === 'Backup')
  const args = { ...i, wahl: 'ja' }
  return {
    get j() {
      return j
    },
    args,
    job,
    restart() {
      j.close()
      j = open()
    },
    advance(ms) {
      now += ms
    },
    sample(changes) {
      j.sample('host', { ...h, time: now, ...changes })
    },
    approve: (over = {}) => j.access('freigabe', { ...args, ...over }).angenommen,
    claim: () => j.worker('abholen', { job }),
  }
}
test('Nur ein bestätigter Auftrag, auch bei Neustart, Doppelabruf und verspätetem Ergebnis', (t) => {
  const d = drill(t)
  assert.equal(d.args.aktion, 'backup-upload-v1')
  assert.equal(d.j.pushNext(0, 'Probeentscheidung angefragt').incident, d.args.fall)
  assert.deepEqual(d.claim(), {})
  assert.equal(d.j.access('entscheidung', d.args).angenommen, false)
  assert.equal(d.approve({ aktion: 'anderer-auftrag' }), false)
  assert.ok(d.approve())
  assert.equal(d.approve(), false)
  assert.equal(d.j.pushNext(0, 'Probeentscheidung angefragt'), undefined)
  assert.deepEqual(d.j.worker('abholen', { job: 'b'.repeat(32) }), {})
  d.restart()
  const r = d.claim()
  assert.equal(r.fall, d.args.fall)
  d.restart()
  assert.deepEqual(d.claim(), {})
  const receipt = { ...r, status: 'geprüft', bytes: 1234 }
  assert.equal(d.j.worker('ergebnis', receipt).ok, true)
  assert.equal(d.j.worker('ergebnis', receipt).ok, false)
  assert.equal(d.j.report().reparaturen, 1)
  assert.equal(d.j.access('vorfall', r).reparatur, 'geprüft')
})
test('Probe, Ablehnung, Erholung, fehlende Messung, Wechsel und Fristablauf blockieren', (t) => {
  const sim = drill(t, false)
  assert.equal(sim.args.aktion, undefined)
  assert.ok(sim.j.access('entscheidung', sim.args).angenommen)
  assert.deepEqual(sim.claim(), {})
  const no = drill(t)
  assert.ok(no.approve({ wahl: 'nein' }))
  assert.deepEqual(no.claim(), {})
  for (const block of [
    (d) => d.advance(26000),
    (d) => d.sample({ mounted: false }),
    (d) => d.sample({ version: '2' }),
    (d) => d.sample({ retryJob: null }),
    (d) => d.j.check('Backup', false),
    (d) => d.j.invalidate('Wartung'),
    (d) => {
      d.advance(47000)
      d.sample({})
    },
  ]) {
    const d = drill(t)
    assert.ok(d.approve())
    block(d)
    assert.deepEqual(d.claim(), {})
    d.sample({})
    assert.deepEqual(d.claim(), {})
  }
  const timeout = drill(t)
  timeout.advance(900001)
  timeout.sample({})
  assert.equal(timeout.approve(), false)
})
test('Bei verlorenem Ergebnis bleibt der Versuch gesperrt und wird als unklar protokolliert', (t) => {
  const d = drill(t)
  d.approve()
  d.claim()
  d.advance(121000)
  d.sample({})
  assert.equal(d.j.access('vorfall', d.args).reparatur, 'unklar')
  assert.equal(d.j.report().reparaturen, 0)
  assert.deepEqual(d.claim(), {})
})

const callTool = (name, args = '{}') => ({
  tool_calls: [{ id: 'tool_' + name, type: 'function', function: { name, arguments: args } }],
})
const reportText = (hypothese = 'Ein Neustart könnte mit einer Versionsänderung zusammenhängen.') => ({
  content: JSON.stringify({
    hypothese,
    unsicherheit: 'Ein Absturz ist durch diese Werte allein nicht belegt.',
    pruefung: 'Dienststarts zeitlich mit den beobachteten Versionswechseln vergleichen.',
  }),
})
const stopOrReport = async (_, payload) => (payload.tools ? { content: 'STOP' } : reportText())

test('Native Werkzeugfolge, feste Projektionen, getrennte Auswertung und Journal für DOT', async (t) => {
  const j = journal(':memory:')
  t.after(() => j.close())
  const secret = 'niemals-weitergeben'
  j.sample('host', {
    time: Date.now(),
    starts: 3,
    game: true,
    version: '1.2.3',
    retryJob: secret,
    cpu: 31,
    ramFrei: 60,
    autoRestarts: 0,
    log: secret,
    pulse: { name: secret },
    os: { gesamt: 0, raw: secret },
  })
  j.sample('extern', { version: secret, https: true })
  j.event(null, 'Spielversion beobachtet', 'version 1.2.3')
  j.event(null, 'Dienststart beobachtet', 'start ' + secret)
  j.event(null, 'GitHub #1', secret)
  const fall = j.check('Neustarts', true, secret)
  const requests = []
  const run = await analyse(j.claimDiagnosis, {}, async (_, payload) => {
    requests.push(structuredClone(payload))
    if (requests.length === 1) return callTool('get_service_status')
    if (requests.length === 2) return callTool('get_release_history')
    if (requests.length === 3) return callTool('read_service_logs')
    return reportText()
  })
  assert.equal(run, 'fertig')
  assert.equal(JSON.parse(requests[1].messages.at(-1).content).starts, 3)
  assert.equal(requests[1].messages.at(-1).tool_call_id, 'tool_get_service_status')
  assert.equal(requests[3].tools, undefined)
  assert.ok(!JSON.stringify(requests).includes(secret))
  assert.equal(j.claimDiagnosis(), undefined)
  const i = j.access('vorfall', { fall })
  assert.equal(i.verlauf.filter((e) => e.art === 'KI-Leseabfrage').length, 3)
  assert.match(i.diagnose.hinweis, /Unbestätigte KI/)
  assert.equal(j.access('updates').offen[0].diagnose.hinweis, i.diagnose.hinweis)
  assert.equal(i.entscheidung, null)
})
test('Unbekannter Fall, fehlende oder alte Messdaten und fremde Texte bleiben abgegrenzt', async (t) => {
  let time = Date.now()
  const j = journal(':memory:', () => time)
  t.after(() => j.close())
  j.sample('host', { game: true, backupFailed: false, os: { raw: 'privat' } })
  time += 36000
  j.check('privat', true, 'privat')
  const task = j.claimDiagnosis()
  assert.equal(task.input.dienst, 'Unbekannte Störung')
  assert.equal(task.read('get_server_health').zustand, 'unbekannt')
  assert.equal(task.read('get_backup_status').messung.zustand, 'unbekannt')
  assert.equal(task.read('get_external_checks').zustand, 'unbekannt')
  const seen = []
  await analyse(
    () => task,
    {},
    async (_, p) => {
      seen.push(JSON.stringify(p))
      return stopOrReport(_, p)
    },
  )
  assert.ok(!seen.join('').includes('privat'))
  assert.match(seen.at(-1), /Frische Hostdaten fehlen/)
})
test('Unklare oder gestoppte Reparatur löst eine neue Diagnose aus, nie einen neuen Versuch', async (t) => {
  for (const status of ['unklar', 'gestoppt']) {
    const d = drill(t)
    await analyse(d.j.claimDiagnosis, {}, stopOrReport)
    assert.ok(d.approve())
    const r = d.claim()
    d.j.worker('ergebnis', { ...r, status })
    d.restart()
    const task = d.j.claimDiagnosis()
    assert.equal(task.input.reparatur, status)
    const result = await analyse(
      () => task,
      {},
      async (_, p) =>
        p.tools ? { content: 'STOP' } : reportText('Das Objekt wurde sicher nicht hochgeladen.'),
    )
    assert.equal(result, 'fertig')
    const i = d.j.access('vorfall', d.args)
    assert.doesNotMatch(i.diagnose.hinweis, /sicher nicht/)
    assert.equal(i.reparatur, status)
    assert.deepEqual(d.claim(), {})
    assert.equal(d.j.claimDiagnosis(), undefined)
  }
})
test('Geprüfter Upload mit anhaltendem Alarm wird nach 120 s erneut untersucht', (t) => {
  const d = drill(t)
  d.approve()
  d.j.worker('ergebnis', { ...d.claim(), status: 'geprüft', bytes: 150 })
  assert.equal(d.j.claimDiagnosis(), undefined)
  d.advance(120001)
  d.sample({})
  assert.match(d.j.claimDiagnosis().input.anlass, /weiter auffällig/)
  assert.deepEqual(d.claim(), {})
})
test('Agent verwirft veraltete Antworten und reagiert auf Rückfälle', async (t) => {
  const j = journal(':memory:')
  t.after(() => j.close())
  j.check('Spiel', true, 'down')
  assert.equal(
    await analyse(j.claimDiagnosis, {}, async () => {
      j.check('Spiel', false)
      return callTool('get_disk_usage')
    }),
    'überholt',
  )
  assert.equal(j.claimDiagnosis(), undefined)
  j.check('Spiel', true, 'down')
  assert.equal(j.claimDiagnosis().input.anlass, 'Rückfall')
})
test('Verbotene und wiederholte Werkzeuge, Argumente und ungültige Ausgaben werden verworfen', async (t) => {
  for (const answer of [
    callTool('freigabe'),
    callTool('get_server_health', '{"cmd":"privat"}'),
    callTool('get_backup_status'),
    { content: 'kein JSON' },
    reportText('sudo systemctl restart Dienst'),
    reportText('Eine hohe CPU-Last ist wahrscheinlich.'),
  ]) {
    const d = drill(t)
    d.sample({ cpu: 25 })
    let n = 0
    const result = await analyse(d.j.claimDiagnosis, {}, async (_, p) => {
      n++
      if (n === 1) return callTool('get_backup_status')
      if (n === 2 && !answer.tool_calls) return callTool('get_server_health')
      if (p.tools && !answer.tool_calls) return { content: 'STOP' }
      return answer
    })
    assert.equal(result, 'Fehler')
    const i = d.j.access('vorfall', d.args)
    assert.equal(i.entscheidung, null)
    assert.equal(i.diagnose.hinweis, null)
    assert.doesNotMatch(JSON.stringify(i.verlauf), /privat|sudo systemctl/)
    assert.deepEqual(d.claim(), {})
  }
})
test('Bei Modellausfall bleibt die Überwachung aktiv, höchstens eine Wiederholung nach Neustart', async (t) => {
  const d = drill(t)
  const fail = async () => {
    throw Error('privat')
  }
  assert.equal(await analyse(d.j.claimDiagnosis, {}, fail), 'Fehler')
  assert.equal(d.j.claimDiagnosis(), undefined)
  d.advance(121000)
  d.restart()
  assert.equal(await analyse(d.j.claimDiagnosis, {}, fail), 'Fehler')
  d.advance(121000)
  assert.equal(d.j.claimDiagnosis(), undefined)
  assert.ok(d.j.active('Backup'))
  assert.doesNotMatch(JSON.stringify(d.j.access('vorfall', d.args).verlauf), /privat/)
})
test('Lokale Fehlerklassen sind begrenzt und enthalten keine Journaltexte', () => {
  const text = ['oom-kill', 'I/O error', 'Connection refused', 'Failed to start', 'privat']
  const result = summarize(text.map((MESSAGE) => JSON.stringify({ MESSAGE })))
  assert.deepEqual(result, {
    gesamt: 5,
    speicher: 1,
    io: 1,
    netz: 1,
    dienst: 1,
    sonstige: 1,
    begrenzt: false,
  })
  assert.equal(summarize(Array(201).fill('{}')).begrenzt, true)
})
test('Fünf OS-Fehler öffnen einen Fall, Messlücken gelten nicht als Entwarnung', (t) => {
  const d = drill(t, false)
  const h = d.j.last('host')
  h.backupFailed = false
  h.backup = 'ok'
  h.logTime = Date.now()
  host(d.j, { ...h, os: { gesamt: 4 } })
  assert.equal(d.j.active('OS-Fehler'), undefined)
  host(d.j, { ...h, os: { gesamt: 5 } })
  assert.ok(d.j.active('OS-Fehler'))
  host(d.j, { ...h, os: null })
  assert.equal(d.j.active('OS-Fehler').stable, null)
  host(d.j, { ...h, os: { gesamt: 0 } })
  assert.ok(d.j.active('OS-Fehler').stable)
})
test('Kostenlimit und abgebrochene Diagnose überleben Neustarts', async (t) => {
  const d = drill(t)
  assert.ok(d.j.claimDiagnosis())
  d.restart()
  assert.equal(d.j.claimDiagnosis(), undefined)
  d.advance(120001)
  assert.equal(await analyse(d.j.claimDiagnosis, {}, stopOrReport), 'fertig')
  for (let n = 0; n < 11; n++) d.j.check('Symptom ' + n, true, 'unbekannt')
  for (let n = 0; n < 10; n++) assert.equal(await analyse(d.j.claimDiagnosis, {}, stopOrReport), 'fertig')
  assert.equal(d.j.claimDiagnosis(), undefined)
  d.advance(3600001)
  assert.ok(d.j.claimDiagnosis())
})
test('Zeitnahe Versionswechsel und Spielstarts bleiben gegenüber unbelegter KI-Ursache sichtbar', async (t) => {
  const j = journal(':memory:')
  t.after(() => j.close())
  for (const v of ['1.0.2', '1.0.3', '1.0.4']) {
    j.event(null, 'Spielversion beobachtet', 'version ' + v)
    j.event(null, 'Dienststart beobachtet', 'start mock')
  }
  j.sample('host', { starts: 3, autoRestarts: 0, game: true })
  const fall = j.check('Neustarts', true, 'Startfolge')
  await analyse(j.claimDiagnosis, {}, async (_, p) =>
    p.tools ? { content: 'STOP' } : reportText('Ein Netzfehler verursachte alle Neustarts.'),
  )
  const message = j.access('vorfall', { fall }).diagnose.hinweis
  assert.match(message, /3 Starts/)
  assert.doesNotMatch(message, /Netzfehler/)
})

const draft = {
  ziel: 'Den zeitlichen Konflikt der Berichte vermeiden.',
  voraussetzung: 'Die Laufzeiten beider Berichte liegen vor.',
  schritte: [
    'Zeitfenster der Berichte mit den Lastspitzen vergleichen.',
    'Nur bei belegtem Konflikt die zweite Startzeit sichern und um fünf Minuten verschieben.',
  ],
  risiko: 'Der zweite Bericht könnte verspätet eintreffen.',
  abbruch: 'Abbrechen, wenn der nächste Termin gefährdet ist.',
  rueckweg: 'Die gesicherte Startzeit wieder eintragen.',
  erfolg: 'Die nächsten zwei Läufe erzeugen keine weitere Lastspitze.',
}
const backupDraft = {
  ...draft,
  ziel: 'Den Zustand der Sicherung lesend klären.',
  schritte: [
    'Den Objektnamen mit dem Versuchszeitpunkt abgleichen.',
    'Die Größe des Objekts mit dem lokalen Protokoll vergleichen.',
  ],
}
const modelPlan =
  (callback = () => ({ content: JSON.stringify(backupDraft) })) =>
  async (_, payload) =>
    payload.max_tokens ? callback(payload) : stopOrReport(_, payload)
const planVote = (i) => ({
  fall: i.fall,
  anfrage: i.anfrage,
  aktion: i.aktion,
  revision: i.plan.revision,
  wahl: 'ja',
})

test('Unbekannter Fall liefert einen signierten DOT-Hinweis und einen getrennten manuellen Plan', async (t) => {
  const r = receiver(t, true)
  const { j } = r
  await r.sync()
  const { result } = await r.sub('freigabe_noetig')
  r.messages.shift()
  j.sample('host', { time: Date.now(), retryJob: 'privat' })
  const fall = j.check('privat', true, 'privat')
  await analyse(
    j.claimDiagnosis,
    {},
    modelPlan((payload) => {
      assert.doesNotMatch(JSON.stringify(payload), /privat/)
      assert.equal(payload.tools, undefined)
      assert.match(JSON.stringify(payload), /Unbekannte Störung/)
      return { content: JSON.stringify(draft) }
    }),
  )
  const i = j.access('vorfall', { fall })
  assert.deepEqual(i.plan.inhalt, draft)
  assert.equal(i.plan.status, 'offen')
  assert.equal(i.aktion, 'plan-manuell-v1')
  await r.tick()
  await r.tick()
  assert.equal(r.messages.length, 1)
  assert.deepEqual(r.verify(r.messages[0], result.id).data, { fall, status: 'freigabe_noetig' })
  const a = planVote(i)
  for (const change of [
    { fall: 87 },
    { anfrage: 'falsch' },
    { revision: 2 },
    { aktion: 'backup-upload-v1' },
    { wahl: 'ok' },
  ])
    assert.equal(j.access('planentscheidung', { ...a, ...change }).angenommen, false)
  for (const op of ['entscheidung', 'freigabe']) assert.equal(j.access(op, a).angenommen, false)
  assert.equal(j.access('planentscheidung', a).angenommen, true)
  assert.equal(j.access('planentscheidung', a).angenommen, false)
  assert.equal(j.access('vorfall', { fall }).plan.status, 'freigegeben')
  assert.equal(j.access('vorfall', { fall }).status, 'offen')
  assert.equal(j.access('vorfall', { fall }).anfrage, undefined)
  assert.deepEqual(j.worker('abholen', { job: 'privat' }), {})
  assert.equal(j.claimDiagnosis(), undefined)
})
test('Erholung sperrt den Link, Rückfall bekommt eine eigene Fassung, Ablehnung bleibt bestehen', async (t) => {
  const d = drill(t, false, true)
  const { fall } = d.args
  assert.equal(d.args.anfrage, undefined)
  await analyse(d.j.claimDiagnosis, {}, modelPlan())
  const old = planVote(d.j.access('vorfall', { fall }))
  d.j.check('Backup', false)
  assert.equal(d.j.pushNext(0, 'Probeentscheidung angefragt'), undefined)
  d.j.check('Backup', true, 'Rückfall')
  await analyse(d.j.claimDiagnosis, {}, modelPlan())
  d.restart()
  const next = planVote(d.j.access('vorfall', { fall }))
  assert.equal(next.revision, 2)
  assert.notEqual(next.anfrage, old.anfrage)
  assert.equal(d.j.access('planentscheidung', old).angenommen, false)
  assert.equal(d.j.access('planentscheidung', { ...next, wahl: 'nein' }).angenommen, true)
  assert.deepEqual(
    d.j.access('vorfall', { fall }).planverlauf.map((x) => x.status),
    ['verfallen', 'abgelehnt'],
  )
  assert.equal(d.j.claimDiagnosis(), undefined)
})
test('Freigabe eines Plans nach unklarem Backup wiederholt keinen Upload', async (t) => {
  const d = drill(t, true, true)
  await analyse(d.j.claimDiagnosis, {}, modelPlan())
  assert.equal(d.j.access('vorfall', d.args).plan, undefined)
  assert.ok(d.approve())
  const r = d.claim()
  d.j.worker('ergebnis', { ...r, status: 'unklar' })
  await analyse(d.j.claimDiagnosis, {}, modelPlan())
  const i = d.j.access('vorfall', d.args)
  assert.equal(i.reparatur, 'unklar')
  assert.equal(i.aktion, 'plan-manuell-v1')
  assert.equal(d.j.access('planentscheidung', planVote(i)).angenommen, true)
  assert.deepEqual(d.claim(), {})
  assert.equal(d.j.access('vorfall', d.args).reparatur, 'unklar')
})
test('Zeitablauf, veraltete Messung und Lagewechsel während oder nach der Planung sperren Zustimmung', async (t) => {
  for (const reason of ['Frist', 'Messung', 'Wechsel', 'Während']) {
    const d = drill(t, false, true)
    await analyse(
      d.j.claimDiagnosis,
      {},
      modelPlan(() => {
        if (reason === 'Während') d.j.invalidate('Geändert')
        return { content: JSON.stringify(backupDraft) }
      }),
    )
    const i = d.j.access('vorfall', d.args)
    if (reason === 'Während') {
      assert.equal(i.plan, undefined)
      continue
    }
    if (reason === 'Frist') {
      d.advance(900001)
      d.sample({})
    }
    if (reason === 'Messung') d.advance(36000)
    if (reason === 'Wechsel') d.j.invalidate('Geändert')
    assert.equal(d.j.access('planentscheidung', planVote(i)).angenommen, false)
    assert.equal(d.j.access('vorfall', i).plan.status, reason === 'Frist' ? 'abgelaufen' : 'verfallen')
  }
})
test('Defekte und aktive Modellinhalte erzeugen auch beim zweiten Versuch keine Freigabe', async (t) => {
  for (const bad of [
    { schritte: draft.schritte },
    { aktion: 'backup-upload-v1' },
    { ziel: 'sudo systemctl restart nginx' },
    { schritte: ['<script>alert(1)</script>'] },
    { risiko: 'https://example.org' },
  ]) {
    const d = drill(t, false, true)
    let count = 0
    await analyse(
      d.j.claimDiagnosis,
      {},
      modelPlan(() => {
        count++
        return { content: JSON.stringify({ ...draft, ...bad }) }
      }),
    )
    const i = d.j.access('vorfall', d.args)
    assert.equal(count, 2)
    assert.equal(i.diagnose.status, 'fertig')
    assert.equal(i.plan, undefined)
    assert.equal(i.verlauf.at(-1).art, 'Reparaturplan · Fehler')
    assert.equal(d.j.pushNext(0, 'Probeentscheidung angefragt'), undefined)
  }
})

test('Erfundener Alarmgrenzwert wird verworfen, die OS-Erfolgskontrolle stammt aus der Überwachung', async (t) => {
  const r = receiver(t, true)
  r.j.sample('host', { time: Date.now() })
  const fall = r.j.check('OS-Fehler', true, 'OS')
  let calls = 0
  await analyse(
    r.j.claimDiagnosis,
    {},
    modelPlan(() => ({
      content: JSON.stringify(
        ++calls === 1 ? { ...draft, ziel: 'Weniger als fünf Fehler pro Minute erreichen.' } : draft,
      ),
    })),
  )
  assert.equal(calls, 2)
  assert.match(
    r.j.access('vorfall', { fall }).plan.inhalt.erfolg,
    /fünf Minuten liegen weniger als fünf OS-Fehler/,
  )
})

import { generateKeyPairSync, sign } from 'node:crypto'
import { execute } from './executor.mjs'
import { digest, exactSteps } from './commands.mjs'
async function commandsFixture(t, selected = ['web_reload', 'mcp_restart'], topic = 'MCP extern') {
  let now = Date.now()
  const { privateKey, publicKey } = generateKeyPairSync('ed25519')
  const clock = () => now
  const j = journal(':memory:', clock, true, true, publicKey)
  t.after(() => j.close())
  const h = {
    time: now,
    game: true,
    mcp: true,
    nginx: true,
    certTimer: false,
    version: '1.2.3',
    mounted: true,
    readonly: false,
    kernel: 0,
    tickAge: 1,
    saveAge: 1,
    pulse: { started: 1, feedOK: true },
  }
  j.sample('host', h)
  j.sample('extern', { mcp: false, https: true, websocket: true, buildPasst: true, tlsTage: 80 })
  const fall = j.check(topic, true, 'Test')
  const ai = async (_, payload) =>
    payload.max_tokens === 110 ? { content: JSON.stringify({ aktionen: selected }) } : modelPlan()(_, payload)
  assert.equal(await analyse(j.claimDiagnosis, {}, ai), 'fertig')
  const info = () => j.access('vorfall', { fall })
  const item = info()
  const p = item.plan
  const order = p.auftrag
  const args = {
    ...planVote(item),
    pruefsumme: p.pruefsumme,
    signatur: order
      ? sign(null, Buffer.from(JSON.stringify(order)), privateKey).toString('base64url')
      : undefined,
  }
  const executed = []
  const call = (op, args) => j.commandWorker(op, args)
  call('plan-abholen', {})
  const opts = {
    call,
    clock,
    key: publicKey,
    consume: () => {},
    ready: () => true,
    log: () => {},
    run: (a) => {
      executed.push(a.join(' '))
      return 0
    },
  }
  return {
    j,
    h,
    info,
    opts,
    executed,
    order,
    advance(ms) {
      now += ms
    },
    approve: (extra = {}) => j.access('planentscheidung', { ...args, ...extra }).angenommen,
    claim: () => call('plan-abholen', {}),
  }
}
test('Einmalauftrag bindet alle Argumente und deren Reihenfolge, Ergebnis wird protokolliert', async (t) => {
  const d = await commandsFixture(t)
  assert.deepEqual(d.claim(), {})
  assert.equal(d.approve({ signatur: 'falsch' }), false)
  assert.equal(d.approve({ pruefsumme: '123' }), false)
  assert.equal(d.approve({ aktion: 'plan-manuell-v1' }), false)
  assert.equal(d.approve(), true)
  assert.equal(d.approve(), false)
  const job = d.claim()
  assert.deepEqual(d.claim(), {})
  assert.equal(d.opts.call('plan-schritt', { ...job, index: 1 }).ok, false)
  await execute(job, d.opts)
  assert.deepEqual(d.executed, d.order.befehle)
  assert.equal(d.executed.length, 6)
  assert.equal(d.info().plan.ausfuehrungsstatus, 'ausgeführt')
  assert.equal(d.info().verlauf.filter((e) => e.art === 'Befehl · Ergebnis').length, 6)
  assert.equal(d.info().status, 'offen')
  assert.deepEqual(d.claim(), {})
  await assert.rejects(execute(job, d.opts))
  assert.equal(d.j.claimDiagnosis(), undefined)
  d.advance(120001)
  const followup = d.j.claimDiagnosis()
  assert.equal(followup.publishPlan, false)
  assert.deepEqual(followup.choices, [])
  assert.equal(d.executed.length, 6)
})
test('Geänderte Listen, fremde Signaturen und fremde Programme sind wirkungslos', async (t) => {
  const d = await commandsFixture(t)
  assert.ok(d.approve())
  const job = d.claim()
  for (const field of [
    { fall: 5 },
    { spielstart: 2 },
    { ziel: 'anderer Server' },
    { befehle: [...d.order.befehle].reverse() },
    { befehle: ['/bin/false'] },
  ]) {
    const auftrag = { ...job.auftrag, ...field }
    await execute({ ...job, auftrag, pruefsumme: digest(auftrag) }, d.opts)
  }
  assert.throws(() => exactSteps({ ...job.auftrag, befehle: ['/bin/false'] }))
  await execute({ ...job, signatur: 'falsch' }, d.opts)
  assert.deepEqual(d.executed, [])
  d.advance(91000)
  assert.equal(d.info().plan.ausfuehrungsstatus, 'unklar')
  assert.deepEqual(d.claim(), {})
})
test('Fehler, lokale Sperre und Erholung verhindern Folgekommandos einschließlich Rücknahme', async (t) => {
  for (const condition of ['error', 'paused', 'recovered', 'timeout', 'duplicate']) {
    const d = await commandsFixture(t)
    assert.ok(d.approve())
    const job = d.claim()
    const codes = []
    await execute(job, {
      ...d.opts,
      ready: () => condition !== 'paused',
      consume: () => {
        if (condition === 'duplicate') throw Error()
      },
      run: (args) => {
        codes.push(args)
        if (condition === 'recovered') d.j.check('MCP extern', false)
        return condition === 'error' ? 7 : condition === 'timeout' ? -1 : 0
      },
    })
    assert.equal(codes.length, ['paused', 'duplicate'].includes(condition) ? 0 : 1)
    assert.equal(d.info().plan.ausfuehrungsstatus, condition === 'timeout' ? 'unklar' : 'gestoppt')
    assert.deepEqual(d.claim(), {})
  }
})
test('Unautorisierte Auswahl bleibt manuell, gültige Auswahl kann abgelehnt werden', async (t) => {
  for (const selection of [['tls_timer'], ['web_reload', 'web_reload'], ['mcp_restart; reboot'], []]) {
    const d = await commandsFixture(t, selection)
    assert.equal(d.info().plan.umsetzung, 'manuell')
    assert.ok(d.approve())
    assert.deepEqual(d.claim(), {})
  }
  const d = await commandsFixture(t, ['tls_timer'], 'TLS-Zeitgeber')
  assert.equal(d.order.befehle.length, 3)
  assert.ok(d.approve({ wahl: 'nein' }))
  assert.deepEqual(d.claim(), {})
})
test('Freigabe verfällt bei neuer Spielinstanz, neuer Betriebslage oder verspäteter Abholung', async (t) => {
  for (const reason of ['start', 'late', 'extern', 'version']) {
    const d = await commandsFixture(t)
    assert.ok(d.approve())
    if (reason === 'start') d.j.sample('host', { ...d.h, pulse: { started: 2, feedOK: true } })
    if (reason === 'version') d.j.invalidate('Versionswechsel')
    if (reason === 'late') {
      d.advance(46000)
      d.j.sample('host', { ...d.h, time: d.opts.clock() })
    }
    if (reason === 'extern')
      d.j.sample('extern', { mcp: true, https: true, websocket: true, buildPasst: true })
    assert.deepEqual(d.claim(), {})
    assert.equal(d.info().plan.ausfuehrungsstatus, 'verfallen')
  }
})
test('Ohne aktuelle Rückmeldung des getrennten Diensts wird keine Ausführung freigegeben', async (t) => {
  const d = await commandsFixture(t)
  d.advance(21000)
  assert.equal(d.info().befehlsdienst, false)
  assert.equal(d.approve(), false)
  assert.deepEqual(d.claim(), {})
  assert.equal(d.info().befehlsdienst, true)
  assert.equal(d.approve(), true)
})

test('Auch eine unbekannte Kategorie kann bei belegtem externem Fehler nur passende Befehle erhalten', async (t) => {
  const d = await commandsFixture(t, ['web_reload'], 'Neue Fehlerklasse')
  assert.equal(d.info().plan.umsetzung, 'einmalig')
  assert.ok(d.approve())
  const job = d.claim()
  d.j.invalidate('Lage geändert')
  await execute(job, d.opts)
  assert.deepEqual(d.executed, [])
  assert.equal(d.info().plan.ausfuehrungsstatus, 'gestoppt')
})

import { checkStartup } from './startup.mjs'

function startupFixture(t) {
  let now = Date.now()
  const j = journal(':memory:', () => now, true, true, 'dummy')
  t.after(() => j.close())
  const version = (version) => j.sample('extern', { version })
  version('1.3.76')
  const check = (data) => checkStartup(j, now, () => data)
  const result = (start, neu = null) => ({ start, neu, time: now, dauerMs: 7600 })
  return {
    j,
    version,
    check,
    result,
    advance: (ms = 60000) => {
      now += ms
    },
  }
}
test('Zwei unabhängige Startfehler ergeben einen Bughinweis ohne KI-Plan, Freigabe oder Auftrag', (t) => {
  const { j, check, result, advance } = startupFixture(t)
  const first = result('ReferenceError')
  assert.ok(check(first))
  advance()
  assert.ok(!check(first))
  assert.equal(j.access('updates').offen.length, 0)
  check(result('ReferenceError'))
  const incident = j.access('updates').offen[0]
  assert.match(incident.befund, /Erstaufruf.*JavaScript-Referenzfehler.*1\.3\.76/)
  assert.equal(incident.anfrage, undefined)
  assert.equal(j.claimDiagnosis(), undefined)
  assert.deepEqual(j.commandWorker('plan-abholen', {}), {})
  assert.equal(j.pushNext(0, 'Probeentscheidung angefragt'), undefined)
  assert.equal(j.pushNext(0, 'Erkannt').incident, incident.fall)
  advance()
  check(result('ok', 'ok'))
  assert.equal(j.access('vorfall', incident).status, 'stabilisiert')
  advance(600001)
  check(result('ok', 'ok'))
  assert.equal(j.access('vorfall', incident).status, 'geschlossen')
})
test('Versionswechsel und einzelne Aussetzer führen zur Gegenprobe, Neuladefehler werden erkannt', (t) => {
  const { j, version, check, result, advance } = startupFixture(t)
  assert.ok(check(result('ok', 'ok')))
  advance()
  assert.ok(check(result('webgl')))
  advance()
  version('1.3.77')
  assert.ok(check(result('ok', 'webgl')))
  assert.equal(j.access('updates').offen.length, 0)
  advance()
  check(result('ok', 'webgl'))
  assert.match(j.access('updates').offen[0].befund, /Neuladen.*WebGL 2.*1\.3\.77/)
  assert.equal(j.claimDiagnosis(), undefined)
})
test('Ausfall der Messung kann einen Spielstartfehler weder vortäuschen noch aufheben', (t) => {
  const { j, check, result, advance } = startupFixture(t)
  check(result('formular'))
  advance()
  check(result('formular'))
  advance()
  check(result('messgrafik'))
  const data = j.access('updates')
  assert.deepEqual(
    data.offen.map((i) => i.dienst),
    ['Browsermessung', 'Spielstart im Browser'],
  )
  assert.equal(data.offen[1].status, 'offen')
  assert.equal(j.claimDiagnosis(), undefined)
  advance()
  check(result('ok', 'ok'))
  assert.ok(j.access('updates').offen.every((i) => i.status === 'stabilisiert'))
})
test('Veraltete oder ungültige Browserdaten werden gemeldet, fremde Texte nicht gespeichert', (t) => {
  const { j, check, result, advance } = startupFixture(t)
  const r = result('ok', 'ok')
  check({ ...r, pfad: 'privat' })
  advance(400000)
  check(r)
  advance()
  check(result('privat'))
  const data = j.access('updates')
  assert.equal(data.offen[0].dienst, 'Browsermessung')
  assert.ok(!JSON.stringify(data).includes('privat'))
  assert.equal(j.claimDiagnosis(), undefined)
})

import { inspect } from './probe.mjs'
import { EventEmitter } from 'node:events'
test('Startprobe unterscheidet den WebGL-Hinweis von der auslösenden JavaScript-Ausnahme und dem Kontrollbrowser', async () => {
  const p = new EventEmitter()
  p.isClosed = () => false
  p.evaluate = async () => false
  assert.deepEqual(await inspect(p), { start: 'messgrafik', neu: null })
  p.evaluate = async () => true
  p.url = () => 'https://eichenwacht.klue.de/spielen?lang=de'
  p.locator = () => ({
    first: () => ({
      waitFor: async () => {
        throw Error()
      },
      textContent: async () => 'WebGL 2 ist nicht verfügbar.',
    }),
  })
  const run = async (error) => {
    p.goto = async () => {
      if (error) p.emit('pageerror', error)
      return { ok: () => true }
    }
    return (await inspect(p)).start
  }
  assert.equal(await run(new ReferenceError('privat')), 'ReferenceError')
  assert.equal(await run(new Error('Error creating WebGL context.')), 'webgl')
  assert.equal(await run(null), 'grafikhinweis')
  assert.equal(p.listenerCount('pageerror'), 0)
})

import { projectStatus, modelFinding, pollStatus, recentStatus } from './provider.mjs'
const errorAt = Date.parse('2027-01-02T06:11:19Z')
const signal = { modelLast: errorAt, logTime: errorAt + 10000, modelErrors: 1, speechErrors: 0 }
function statusFixture() {
  const component = { id: 'mwwy22cnv0ml', name: 'AI Model Serving', status: 'under_maintenance' }
  return {
    page: { id: '1s5n5g5wh9fr' },
    components: [component],
    incidents: [],
    scheduled_maintenances: [
      {
        id: 'abcdefghijkl',
        name: 'GPU Machines, Fremdtext',
        shortlink: 'https://example.org',
        body: 'Fremdtext',
        components: [component],
        status: 'in_progress',
        scheduled_for: '2027-01-01T16:30:00+01:00',
        scheduled_until: '2027-01-04T16:30:00+01:00',
      },
    ],
  }
}
test('Sensor trennt Modell- und Sprachmeldungen und behält nur Zähler und letzten Zeitpunkt', () => {
  assert.deepEqual(
    serviceSignals([
      '1761234567.654321 privat Modelldienst nicht erreichbar.',
      '1761234566.123456 privat Sprachdienst nicht verfügbar',
      '1761234565.444444 privat Modelldienst nicht erreichbar.',
      '1761234564.444444 privat Kampfmodell abgewiesen.',
    ]),
    { modelErrors: 2, speechErrors: 1, modelLast: 1761234567000 },
  )
})
test('DOT erhält Modellbefund und Quelle auch nach Erholung, ohne KI-Plan', async (t) => {
  let time = signal.logTime
  const j = journal(':memory:', () => time, true, true, null, true)
  t.after(() => j.close())
  await pollStatus(j, async (url, options) => {
    assert.equal(url, 'https://status.stackit.cloud/api/v2/summary.json')
    assert.equal(options.redirect, 'error')
    return Response.json(statusFixture())
  })
  j.checkServices({ ...signal, modelErrors: 0 })
  assert.equal(j.access('updates').offen.length, 0)
  j.checkServices(signal)
  time += 30000
  j.checkServices(signal)
  const data = j.access('updates')
  const [incident] = data.offen
  assert.equal(incident.dienst, 'KI-Modell')
  assert.match(
    incident.befund,
    /07:11:19.*GPU-Wartung.*04.01.2027.*status\.stackit\.cloud\/incidents\/abcdefghijkl.*unbestätigt/,
  )
  assert.equal(data.ereignisse[0].detail, incident.befund)
  assert.equal(data.tagesbericht.stackitModelServing.status, 'under_maintenance')
  assert.doesNotMatch(JSON.stringify(data), /Fremdtext|example.org/)
  assert.equal(incident.anfrage, undefined)
  assert.equal(j.claimDiagnosis(), undefined)
  time += 300000
  j.checkServices({ ...signal, modelErrors: 0 })
  time += 600000
  j.checkServices({ ...signal, modelErrors: 0 })
  assert.equal(j.access('updates').offen.length, 0)
  assert.match(j.access('vorfall', { fall: incident.fall }).verlauf[1].detail, /nicht belegt/)
  assert.equal(j.access('updates').tagesbericht.letzterModellfehler.befund, incident.befund)
  assert.equal(j.access('updates').tagesbericht.letzterModellfehler.status, 'geschlossen')
  time += 86400000
  assert.equal(j.access('updates').tagesbericht.letzterModellfehler, null)
})
test('Zeitgrenzen, falsche Komponente, künftige und beendete Wartungen', () => {
  for (const patch of [
    { components: [{ id: 'vm' }] },
    { status: 'scheduled' },
    { status: 'completed' },
    { id: '../bad' },
    { scheduled_for: new Date(errorAt + 1).toISOString() },
    { scheduled_until: new Date(errorAt).toISOString() },
  ]) {
    const f = statusFixture()
    Object.assign(f.scheduled_maintenances[0], patch)
    assert.doesNotMatch(modelFinding(signal, projectStatus(f)), /GPU-Wartung|plausibel/)
  }
  const f = statusFixture()
  f.scheduled_maintenances[0].scheduled_for = new Date(errorAt).toISOString()
  assert.match(modelFinding(signal, projectStatus(f)), /GPU-Wartung/)
  assert.doesNotMatch(modelFinding({ ...signal, modelLast: null }, projectStatus(f)), /GPU-Wartung/)
  assert.doesNotMatch(modelFinding(signal, null), /STACKIT/)
  f.page.id = 'wrong'
  assert.throws(() => projectStatus(f))
})
test('API-Fehler, ungültige Daten oder veralteter Abruf bleiben unbekannt, keine Störung allein durch Wartung', async (t) => {
  const j = journal(':memory:', () => errorAt, false, false, null, true)
  t.after(() => j.close())
  assert.equal(
    recentStatus({ ...projectStatus(statusFixture()), at: new Date(errorAt).toISOString() }, errorAt + 300001)
      .status,
    'unbekannt',
  )
  for (const get of [
    () => Promise.reject(Error()),
    () => new Response('bad'),
    () => Response.json(statusFixture(), { headers: { Age: '420' } }),
    () => new Response('x'.repeat(1048577)),
    () => new Response(null, { status: 503 }),
  ]) {
    await pollStatus(j, get)
    assert.equal(j.last('stackit').status, 'unbekannt')
    assert.match(modelFinding(signal, j.last('stackit')), /unbekannt/)
    assert.equal(j.access('updates').offen.length, 0)
  }
})
test('Altsensor und reine Sprachfehler erhalten keine Modellzuordnung', () => {
  for (const data of [{ modelErrors: 1 }, { ...signal, modelErrors: 0, speechErrors: 1 }]) {
    let time = signal.logTime
    const j = journal(':memory:', () => time, true, true, null, true)
    j.sample('stackit', projectStatus(statusFixture()))
    j.checkServices(data)
    time += 30000
    j.checkServices(data)
    const [item] = j.access('updates').offen
    assert.equal(item.dienst, 'Sprachdienste')
    assert.doesNotMatch(item.befund, /STACKIT|GPU/)
    assert.equal(j.claimDiagnosis(), undefined)
    j.close()
  }
})
test('Später gemeldete Anbieter-Störung ergänzt den laufenden Fall genau einmal', () => {
  let time = signal.logTime
  const j = journal(':memory:', () => time, false, true, null, true)
  j.checkServices(signal)
  time += 30000
  j.checkServices(signal)
  const data = statusFixture()
  data.incidents = [
    {
      id: 'aaaaaaaaaaaa',
      status: 'identified',
      started_at: new Date(errorAt).toISOString(),
      components: data.components,
    },
  ]
  j.sample('stackit', projectStatus(data))
  j.checkServices(signal)
  j.checkServices(signal)
  const result = j.access('vorfall', { fall: 1 })
  assert.equal(result.verlauf.length, 2)
  assert.match(result.verlauf[0].detail, /unbekannt/)
  assert.match(result.befund, /Störung.*aaaaaaaaaaaa.*GPU-Wartung/)
  assert.equal(j.claimDiagnosis(), undefined)
  j.close()
})
