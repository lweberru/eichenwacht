import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import { join } from 'node:path'
import { knowledgeStore, knowledge } from './knowledge.js'
import { pack, validate } from './bundle.js'

const base = JSON.parse(fs.readFileSync(new URL('./knowledge.json', import.meta.url)))
const id = 'a'.repeat(64), next = 'b'.repeat(64)
test('Public game data and integrity checks', () => {
  validate(base)
  assert.ok(base.rows.some(r => r.text.includes('Kräuterbuch')))
  assert.ok(base.rows.some(r => r.text.includes('Feuerkugel') && r.text.includes('Glutsalz')))
  assert.ok(!base.rows.some(r => /Adminbefehle|Wiederherstellungscode/i.test(r.section + r.text)))
  assert.throws(() => validate({ ...base, version: '2.0.0' }))
  assert.throws(() => pack(id, '1.2.3', base.names, []))
  assert.throws(() => pack(id, '1.2.3', base.names, [...base.rows, { section: 'Kapitel' }]))
})
test('Hot swap, damaged or premature packages, restart and rollback with the same tools', t => {
  const root = fs.mkdtempSync(join(os.tmpdir(), 'ew-wissen-'))
  t.after(() => fs.rmSync(root, { recursive: true, force: true }))
  const cache = join(root, 'last.json')
  fs.mkdirSync(join(root, 'knowledge'))
  const link = join(root, 'current')
  const publish = (build, raw) => {
    fs.rmSync(link, { force: true })
    fs.symlinkSync(join(root, build), link)
    const file = join(root, 'knowledge', build + '.json')
    fs.writeFileSync(file + '.tmp', raw)
    fs.renameSync(file + '.tmp', file)
  }
  let live = '1.2.3', store = knowledgeStore(root, cache)
  const tools = {}
  knowledge({ registerTool(name, _, handler) { tools[name] = handler } }, {}, () => store(live))
  const status = () => tools.wissensstand({}).structuredContent
  const find = name => tools[name]({ suche: 'Probeschwert', offset: 0, limit: 5 }).structuredContent
  assert.equal(status().aktuell, false)
  const first = JSON.stringify(pack(id, live, base.names, base.rows))
  publish(id, first)
  assert.equal(status().aktuell, true)
  const second = JSON.stringify(pack(next, '1.2.4', [...base.names, { name: 'Probeschwert', en: 'Practice sword' }],
    [...base.rows, { section: 'Rezepte', text: 'Probeschwert', item: true }]))
  publish(next, second)
  assert.equal(status().aktuell, false)
  assert.equal(status().spielversion, live)
  live = '1.2.4'
  for (const name of ['spielregeln', 'gegenstaende', 'gegenstand_details']) {
    assert.equal(find(name).gesamt, 1)
    assert.equal(find(name).aktuell, true)
  }
  for (const bad of ['{', first, second.replace('Practice sword', 'broken')]) {
    publish(next, bad)
    assert.equal(status().aktuell, false)
    assert.equal(find('spielregeln').gesamt, 1)
    store = knowledgeStore(root, cache)
    assert.equal(find('gegenstaende').gesamt, 1)
  }
  live = '1.2.3'
  publish(id, first)
  assert.equal(status().aktuell, true)
  assert.equal(find('gegenstand_details').gesamt, 0)
})

test('PvP-Suche liefert Magiervergleich, Stabbonus und Feldimpulse aus dem veröffentlichten Handbuch', () => {
  const store = knowledgeStore('/nonexistent/arena-guide')
  const tools = {}
  knowledge({ registerTool(name, _, handler) { tools[name] = handler } }, {}, () => store(base.version))
  const search = suche => tools.spielregeln({ suche, offset: 0, limit: 8 }).structuredContent.treffer.map(r => r.inhalt).join('\n')
  assert.match(search('beste PvP Angriffe als Magier'), /Supernova \d+ .*Sternlanze \d+/)
  for (const name of ['Sternlanze', 'Eisblüte', 'Supernova']) {
    assert.match(search(name + ' PvP'), /zeitabhängigen Schaden.*Beispielschaden vor Abwehr/)
  }
  assert.match(search('Frostlanze PvP'), /1,9 s langsam/)
  assert.match(search('Feuerwand PvP'), /Erster Impuls vor Abwehr/)
})
