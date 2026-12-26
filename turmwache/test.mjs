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
