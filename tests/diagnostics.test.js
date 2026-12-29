import test from 'node:test'
import assert from 'node:assert/strict'
import { stallMonitor, hitchMeter, measurements, performanceMeter } from '../client/performanceMeter.js'
import { stepMeter } from '../server/diagnostics.js'

test('Server samples only on request, bounds echo frequency and keeps separate peaks', () => {
  let now = 0
  const meter = stepMeter(() => now)
  const a = {}, b = {}
  assert.equal(meter.begin(), undefined)
  for (const id of [null, 'secret', -1, 0, 0.5, {}, Infinity]) assert.equal(meter.probe(a, id), undefined)
  assert.equal(meter.begin(), undefined)
  assert.deepEqual(meter.probe(a, 1), { probe: 1 })
  const step = (at, cost) => {
    now = at
    const start = meter.begin()
    now += cost
    meter.finish(start)
  }
  step(50, 2)
  step(180, 39)
  assert.equal(meter.probe(a, 2), undefined)
  assert.deepEqual(meter.probe(b, 5), { probe: 5 })
  for (let t = 230; t <= 1980; t += 50) step(t, 3.14)
  assert.deepEqual(meter.probe(a, 2), { probe: 2, cost: 3.1, interval: 50, peakCost: 39, peakInterval: 130 })
  assert.deepEqual(meter.probe(b, 6), { probe: 6, cost: 3.1, interval: 50, peakCost: 3.1, peakInterval: 50 })
  step(2030, 42)
  now = 3200
  assert.deepEqual(meter.probe(b, 7, true), { probe: 7 })
  step(9300, 2)
  assert.equal(meter.begin(), undefined)
})

const stats = { calls: 100, triangles: 12345 }
test('Only visible gameplay probes, with a warmup, bounded retries and no stale replies', () => {
  const meter = measurements()
  const sent = []
  const send = msg => sent.push(msg)
  meter.world(0, send)
  meter.render(20000, stats, 'de')
  meter.world(20100, send)
  assert.equal(sent.length, 0)
  meter.render(21000, stats, 'de')
  for (let t = 21000; t < 29000; t += 50) meter.world(t, send)
  assert.deepEqual(sent, [{ op: 'probe', id: 1, restart: true }])
  meter.world(29000, send)
  assert.equal(sent.length, 2)
  meter.reset()
  meter.world(31000, send)
  meter.render(61000, stats, 'de')
  meter.render(62000, stats, 'de')
  meter.world(62000, send)
  assert.deepEqual(sent.at(-1), { op: 'probe', id: 3, restart: true })
  meter.echo(62010, { probe: 2, cost: 999 })
  meter.echo(62025, { probe: 3 })
  meter.world(62050, send)
  for (let t = 62050; t < 63000; t += 50) meter.render(t, stats, 'de')
  const text = meter.render(63000, stats, 'de')
  assert.match(text, /Bild 50\/50/)
  assert.match(text, /RTT 25\/25/)
  assert.match(text, /Server –\/–/)
})

test('Per-frame, network and server spikes stay readable for 30 s, in both languages', () => {
  const meter = measurements()
  let text
  const send = () => {}
  meter.render(0, stats, 'de')
  meter.render(1000, stats, 'de')
  meter.world(1000, send)
  meter.echo(1110, { probe: 1, cost: 1.5, peakCost: 15, interval: 50, peakInterval: 112 })
  for (let t = 1200; t <= 33000; t += 50) {
    meter.world(t, send)
    if (t % 2000 === 1050 && t >= 3050)
      meter.echo(t, { probe: (t + 950) / 2000, cost: 2, peakCost: 4, interval: 50, peakInterval: 51 })
    text = meter.render(t, stats, t < 3000 ? 'de' : 'en')
    if (t === 2000) {
      assert.match(text, /17 FPS · 12\.345 △ · 100 Calls/)
      assert.match(text, /Server 1,5\/15 · Takt 50\/112/)
    }
    if (t === 31000) {
      assert.match(text, /20 FPS · 12,345 △ · 100 Calls/)
      assert.match(text, /Frame 50\/200/)
      assert.match(text, /RTT 50\/110 · Updates 50\/200/)
      assert.match(text, /Server 2\/15 · Interval 50\/112/)
    }
  }
  assert.match(text, /Frame 50\/50/)
  assert.match(text, /RTT 50\/50 · Updates 50\/50/)
  assert.match(text, /Server 2\/4 · Interval 50\/51/)
})

test('Without explicit opt-in the renderer keeps its defaults and needs no DOM', () => {
  const original = globalThis.location
  try {
    const renderer = { info: { autoReset: true } }
    for (const search of ['', '?leistung=0', '?leistung=true']) {
      globalThis.location = { search }
      assert.equal(performanceMeter(renderer), undefined)
      assert.equal(renderer.info.autoReset, true)
    }
  } finally {
    if (original === undefined) delete globalThis.location
    else globalThis.location = original
  }
})

test('Opt-in hooks the renderer and ignores suspended frames and state packets', async t => {
  const ui = await import('../client/performanceMeter.js?test')
  const original = { location: globalThis.location, document: globalThis.document }
  t.after(() => {
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete globalThis[key]
      else globalThis[key] = value
    }
  })
  let now = 0, label, visibility
  t.mock.method(performance, 'now', () => now)
  globalThis.location = { search: '?lang=de&leistung=1' }
  globalThis.document = {
    hidden: false,
    createElement: () => ({ remove() { label = undefined } }),
    getElementById: () => ({ append: el => { label = el } }),
    addEventListener(event, fn) {
      assert.equal(event, 'visibilitychange')
      visibility = fn
    },
    removeEventListener(event, fn) {
      assert.equal(event, 'visibilitychange')
      assert.equal(visibility, fn)
      visibility = undefined
    },
  }
  const renderer = { info: { autoReset: true, render: stats } }
  const draw = ui.performanceMeter(renderer)
  ui.diagnostics.effects = () => ({ voices: 2, peak: 12, bytes: 5242880 })
  assert.equal(renderer.info.autoReset, false)
  assert.ok(label.hidden)
  draw()
  for (now = 1000; now <= 2000; now += 20) draw()
  assert.match(label.textContent, /50 FPS/)
  assert.match(label.textContent, /Effekte 2\/12 · 5 MiB/)
  document.hidden = true
  visibility()
  now = 80000
  draw()
  ui.diagnostics.world(now, assert.fail)
  assert.ok(label.hidden)
  document.hidden = false
  visibility()
  draw()
  for (now = 81000; now <= 82000; now += 20) draw()
  assert.match(label.textContent, /Bild 20\/20/)
  assert.equal(label.hidden, false)
  assert.equal(ui.performanceMeter(renderer, false), undefined)
  assert.equal(label, undefined)
  assert.equal(visibility, undefined)
  assert.equal(renderer.info.autoReset, true)
  assert.equal(ui.diagnostics, undefined)
  globalThis.location.search = ''
  assert.equal(typeof ui.performanceMeter(renderer, true), 'function')
  assert.ok(label.hidden)
  ui.performanceMeter(renderer, false)
})

test('A slow frame retains its own timings, including the gap before the next callback', () => {
  const meter = hitchMeter()
  meter.begin(0, false)
  meter.begin(1000, true)
  meter.phase('scene', 1023, true)
  meter.phase('gl', 1065)
  meter.phase('hud', 1070)
  meter.phase('sound', 1071)
  meter.packetWork(7)
  meter.begin(1160, false)
  meter.phase('scene', 1220)
  meter.begin(1240, false)
  const report = meter.summary(4160, 'de')
  assert.match(report, /Kampf 160 ms · vor 3 s · WS 7 · Rest 82/)
  assert.match(report, /Szene 23 · GL 42 · HUD 5 · Ton 1/)
  assert.match(report, /Timer 160 ms · Pakete 0 · Schatten/)
  assert.match(meter.summary(31161, 'en'), /Frame 80 ms/)
  assert.equal(meter.summary(31240, 'en'), '')
})

test('Paired arrival and game clocks reveal delayed packets even with regular frames', () => {
  const meter = hitchMeter()
  meter.begin(0)
  meter.packet(900, 0)
  meter.begin(1000)
  meter.packet(1005, 40000)
  meter.packet(1145, 40050)
  meter.packet(1150, 40100)
  meter.correction(1148, .26)
  meter.correction(1151, .02)
  assert.match(meter.summary(1200, 'de'), /Empfang\/Welt 140\/50 · Korr 0,26 m/)
  meter.packet(1350, 40300)
  assert.match(meter.summary(1400, 'en'), /Receive\/world 200\/200 · Corr 0.26 m/)
  meter.reset()
  meter.begin(90000)
  meter.begin(91000)
  meter.packet(91002, 130000)
  assert.equal(meter.summary(91005, 'de'), '')
  meter.correction(91006, .48)
  assert.match(meter.summary(91010, 'de'), /Korr 0,48 m/)
  assert.equal(meter.summary(121006, 'de'), '')
})

test('A blocked browser timer and missed display frames have different signatures at the same FPS', () => {
  const meter = hitchMeter()
  meter.begin(0)
  meter.begin(1000, true)
  meter.musicWork(5)
  meter.timer(1024)
  meter.timer(4486)
  meter.packet(4487, 1000)
  meter.begin(4490)
  for (let t = 4500; t < 4690; t += 24) meter.timer(t)
  for (let t = 4500; t < 4690; t += 50) meter.packet(t, t)
  meter.begin(4690)
  assert.match(meter.summary(4800, 'de'), /Ton 5\nTimer 3462 ms · Pakete 1/)
  assert.match(meter.summary(34500, 'en'), /Timer 24 ms · Updates 4/)
})

test('Auch ohne Leistungsanzeige bleibt ein Hänger nach Tod und Tabwechsel ablesbar', () => {
  const meter = stallMonitor()
  meter.frame(0, false)
  meter.frame(850, true)
  assert.equal(meter.summary('de'), '')
  meter.packet(1280, 10000)
  meter.frame(1300, true)
  meter.packet(2200, 10050)
  meter.frame(2210, false)
  meter.reset()
  meter.frame(56000, false)
  meter.packet(56010, 62000)
  assert.match(meter.summary('de', 56020), /Kampf · Bild 910 ms · Empfang\/Welt 920\/50 ms/)
  meter.fault(64000, 'webgl')
  assert.match(meter.summary('en', 65000), /WebGL context lost/)
  meter.fault(65000, 'frame')
  assert.match(meter.summary('de', 66000), /Bildfehler/)
})

import { opsPulse } from '../server/opsPulse.js'
import { mkdtempSync, readFileSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { setTimeout as tickWait } from 'node:timers/promises'

test('Betriebsdaten bleiben vom Spielstand und vom MCP-Lesezugang getrennt',async()=>{
  const dir=mkdtempSync(tmpdir()+'/ops-')
  try {
    let now=1000
    const p=opsPulse(dir+'/p','1.2.3',()=>now)
    p.step(101,14)
    p.snapshot()
    p.saved()
    p.add('logins')
    now+=25
    const game={events:{snapshot:()=>({secret:'private'})}}
    p.publish(game,false)
    for(let i=0;i<80 && !existsSync(dir+'/p');i++) await tickWait(10)
    const result=JSON.parse(readFileSync(dir+'/p'))
    assert.equal(result.saved,1000)
    assert.equal(result.at,1025)
    assert.equal(result.slow,100)
    assert.equal(result.logins,1)
    assert.equal(result.feedOK,false)
    assert.equal(result.snapshots,1)
    assert.ok(!JSON.stringify(result).includes('private'))
    opsPulse(dir+'/bad/p','1').publish(game,true)
    assert.equal(opsPulse(undefined),undefined)
  } finally { rmSync(dir,{recursive:true,force:true}) }
})

import { correctionFactor } from '../client/locomotion.js'

test('Korrekturen verteilen sich auf mehrere Schritte, kleine Fehler bleiben unverändert', () => {
  for (const moving of [false, true]) {
    assert.equal(correctionFactor(.02, moving, .03), 1 - Math.exp(-.02 * (moving ? 5 : 20)))
    let distance = 1.8
    for (let i=0; i<80; i++) {
      const dt = i===0 ? .085 : .016
      const step = correctionFactor(dt, moving, distance) * distance
      assert.ok(step <= .18001 && step <= distance)
      distance -= step
    }
    assert.ok(distance < .01)
  }
})
test('Diagnose zählt verzögerte Bilder, Schatten und blockierte Timer separat', () => {
  const meter = hitchMeter()
  meter.begin(0)
  meter.begin(1000)
  meter.phase('scene', 1002, true)
  meter.uploads(39, 23)
  for(const ms of [1024,1048,1072,1096])meter.timer(ms)
  meter.begin(1121)
  meter.begin(1202)
  assert.match(meter.summary(1300,'de'),/ΔProg 39 · ΔTex 23/)
  assert.match(meter.summary(1300,'de'),/≥75 ms 2 · Schatten 1 · Timer ≥75 1/)
  assert.match(meter.summary(31122,'de'),/≥75 ms 1 · Schatten 0 · Timer ≥75 1/)
  meter.reset()
  assert.equal(meter.summary(31123,'de'),'')
})
