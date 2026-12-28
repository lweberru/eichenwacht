import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { advanceEncounter, makeEncounter } from '../server/questEncounters.js'
import { patrons, readyForReward } from '../client/quests.js'
import { objectives, objectiveText } from '../client/encounters.js'
import { adventuresFor } from '../client/adventures.js'
import { questPins } from '../client/markers.js'
import { collectTrackedQuests } from '../client/questTracker.js'
import { reputationPanel } from '../client/regionalJournal.js'
import { setLanguage } from '../client/i18n.js'
import { clear, nearby, dist } from '../client/world.js'
import { itinerary } from '../client/reputation.js'

const move = (p, o) => Object.assign(p, { x: o.x, z: o.z })
function setup(db, generate) {
  const g = new Game(db, { adventures: true, martial: true, runecraft: true }, generate)
  const join = (id) => {
    const p = g.db.players[id] || g.create(id, 'Tester' + id)
    const s = g.login(id, () => {})
    g.handleOnboarding(s, { action: 'dismiss' })
    return s
  }
  const s = join('one'),
    p = s.p
  const send = (action, id, npc = 'mira', extra = {}) =>
    g.handle(s, { op: 'quest', action, id, npc, ...extra })
  function take(n = patrons[0]) {
    move(p, n)
    g.quests.offer(s, n)
    send('accept', s.offers.get(n.id).id, n.id)
    return p.quests.at(-1)
  }
  return { g, p, s, join, take, send }
}
function act(g, s, q, i) {
  g.now += 1000
  g.handle(s, { op: 'act', key: 0, id: 'scene/' + q.id + '/' + i })
}
test('Angebote, Markierungen, serverseitige Annahme und lokalisiertes Buch', () => {
  const { g, s, p, take, send } = setup()
  const n = patrons[0]
  move(p, n)
  g.quests.offer(s, n)
  const first = s.offers.get(n.id)
  assert.match(first.id, /lost/)
  assert.ok(questPins(g.snapshot(s)).some((o) => o.key === 'available' && o.title === n.name))
  send('accept', first.id + 'fake')
  assert.ok(!p.quests?.length)
  send('another', first.id)
  assert.notEqual(s.offers.get(n.id).id, first.id)
  const q = take()
  assert.ok(q.scene)
  for (const lang of ['en', 'fr', 'es', 'de']) {
    setLanguage(lang)
    const state = g.snapshot(s)
    assert.ok(reputationPanel(state).includes(objectiveText(q.scene, lang, g.now)))
    assert.ok(collectTrackedQuests(state).items.some((o) => o.detail === objectiveText(q.scene, lang, g.now)))
    assert.ok(questPins(state).some((o) => o.key === 'order'))
  }
  const second = take(patrons.find((n) => n.id === 'alrik'))
  assert.notEqual(second.id, q.id)
  assert.ok(!adventuresFor(p, n, g.now).length)
  send('cancel', q.id)
  assert.deepEqual(p.quests, [second])
})
test('Echte Teammitgliedschaft, Austritt, gleicher Fund, Neustart und einmalige Auszahlung', () => {
  const { g, s, p, take, join } = setup()
  const q = take()
  const mate = join('two')
  const node = q.scene.points[0]
  const seen = (session) => g.snapshot(session).entities.some((o) => o.type === 'encounter')
  act(g, s, q, 0)
  assert.equal(q.scene.step, 0)
  g.now += 1800
  move(p, node)
  move(mate.p, node)
  assert.ok(seen(s))
  assert.ok(!seen(mate))
  g.teams.handle(s, { action: 'invite', id: mate.p.id })
  assert.ok(!seen(mate))
  g.teams.handle(mate, { action: 'accept', id: mate.invite.id })
  assert.ok(seen(mate))
  assert.equal(g.snapshot(mate).sharedEncounters[0].name, p.name)
  g.teams.handle(mate, { action: 'leave' })
  assert.ok(!seen(mate))
  act(g, mate, q, 0)
  assert.equal(q.scene.step, 0)
  g.now += 1800
  g.teams.handle(s, { action: 'invite', id: mate.p.id })
  g.teams.handle(mate, { action: 'accept', id: mate.invite.id })
  act(g, mate, q, 0)
  act(g, s, q, 0)
  assert.equal(q.scene.step, 1)
  assert.ok(!seen(mate))
  assert.equal(mate.p.ordersDone || 0, 0)
  const next = setup(structuredClone(g.db))
  const before = next.p.bag.gold
  move(next.p, patrons[0])
  next.send('turnIn', q.id, 'mira', { donate: true })
  next.send('turnIn', q.id)
  assert.equal(next.p.bag.gold, before + Math.floor(q.reward.gold / 2))
  assert.equal(next.p.localFame.Lichtfurt, 45)
  assert.ok(next.p.skills.track > 0 || next.p.practice.track > 0)
  assert.ok(next.take().follow)
})
test('Alle Begegnungen an allen zehn Orten auf freiem Boden und ohne zweiten Spieler abschließbar', () => {
  const { g, p, s, take } = setup()
  const q = take()
  for (const n of [...new Map(patrons.map((n) => [n.city, n])).values()]) {
    for (const [index, kind] of Object.keys(objectives).entries()) {
      const e = (q.scene = makeEncounter(g, p, n, kind, index % 5))
      assert.ok(e, n.city + ' ' + kind)
      for (const o of e.points) assert.ok(clear(o, nearby(o, g.db.homes)), kind)
      if (e.seconds) {
        move(p, e.points[0])
        if (kind === 'watch') {
          const point = e.points[0]
          for (let j = 0; j < 20; j++) {
            p.x = point.x + Math.sin(j) * 5
            p.z = point.z + Math.cos(j) * 5
            advanceEncounter(g, p, 0.1)
            advanceEncounter(g, p, 0.1)
            if (e.progress) break
          }
        }
        for (let j = 0; j < 250; j++) advanceEncounter(g, p, 0.1)
      } else if (kind === 'escort') {
        move(p, e.points[0])
        act(g, s, q, 0)
        assert.ok(e.started)
        move(p, n)
        advanceEncounter(g, p, 0.1)
        assert.ok(!e.done, 'no teleport')
        move(e.points[0], n)
        advanceEncounter(g, p, 0.1)
      } else {
        const steps = e.code || e.points.map((o, i) => i)
        for (const i of steps) {
          move(p, e.points[i])
          act(g, s, q, i)
        }
      }
      assert.ok(readyForReward(q, p.bag), n.city + ' ' + kind)
    }
  }
})
test('Reisender folgt, wird verwundet und kann allein wieder aufgerichtet werden', () => {
  const { g, p, s, take } = setup()
  const q = take(),
    e = (q.scene = makeEncounter(g, p, patrons[0], 'escort', 0))
  const o = e.points[0]
  move(p, o)
  act(g, s, q, 0)
  const wolf = { ...o, type: 'wolf', hp: 50 }
  g.mobs = [wolf]
  for (let j = 0; j < 20; j++) {
    g.now += 1000
    advanceEncounter(g, p, 0.05)
  }
  assert.ok(e.down)
  act(g, s, q, 0)
  assert.ok(e.hp > 0 && !e.down)
  g.mobs = []
  p.x += 3
  const d = dist(p, o)
  for (let j = 0; j < 5; j++) advanceEncounter(g, p, 0.05)
  assert.ok(dist(p, o) < d)
})
test('Keine Mühlenschleife, alter Ruf bleibt, hohe Fertigkeiten sperren einfache Botengänge', () => {
  const { g, p, send, take } = setup()
  const recent = new Set()
  for (let i = 0; i < 8; i++) {
    const q = take()
    assert.ok(!recent.has(q.role))
    recent.add(q.role)
    send('cancel', q.id)
  }
  p.skills.magic = 85
  const jobs = adventuresFor(p, patrons[0], g.now)
  assert.ok(jobs.length && jobs.every((o) => o.tier >= 2 && !['lost', 'letter'].includes(o.role)))
  const places = new Set(Array.from({ length: 6 }, (_, i) => itinerary('Lichtfurt', 1, i, 0)[0].title))
  assert.ok(places.size > 2)
})
test('KI kann passende Worte vorschlagen, aber keine Auszahlungen oder Ziele erfinden', async () => {
  const { g, s, p, send } = setup(undefined, async (n, list) => ({
    item: list[0],
    title: 'Ein Brief',
    speech: 'Mein Siegel fehlt!',
    gold: 500000,
  }))
  const n = patrons[0]
  move(p, n)
  g.quests.offer(s, n)
  await new Promise((r) => setImmediate(r))
  const offer = s.offers.get(n.id)
  assert.equal(offer.speech, 'Mein Siegel fehlt!')
  assert.ok(offer.ai)
  send('accept', offer.id)
  const q = p.quests[0]
  assert.ok(q.reward.gold <= 70)
  assert.equal(q.speech, offer.speech)
  assert.ok(q.scene)
})
test('Falsche Reihenfolge, Fristablauf, Abbruch und missbräuchliche Fremdaktionen', () => {
  const { g, p, s, take, send } = setup()
  const q = take()
  let e = (q.scene = makeEncounter(g, p, patrons[0], 'puzzle', 1))
  const wrong = (e.code[0] + 1) % 3
  move(p, e.points[wrong])
  act(g, s, q, wrong)
  assert.equal(e.step, 0)
  e = q.scene = makeEncounter(g, p, patrons[0], 'beacon', 1)
  move(p, e.points[0])
  act(g, s, q, 0)
  assert.equal(e.step, 1)
  g.now += 40000
  advanceEncounter(g, p, 0.1)
  assert.equal(e.step, 0)
  send('cancel', q.id)
  assert.ok(!g.snapshot(s).entities.some((v) => v.type === 'encounter'))
  act(g, s, q, 0)
  assert.equal(e.step, 0)
})
test('Veteranen behalten anspruchsvolle Aufgaben in neuen Orten. Keine Materialabgabe für Jagden.', () => {
  const { g, s, p } = setup()
  p.ordersDone = 18
  p.skills.magic = 85
  const n = patrons.find((n) => n.id === 'alrik')
  const choices = adventuresFor(p, n, g.now)
  const hunt = choices.find((o) => o.role === 'hunt')
  assert.ok(hunt && !hunt.count)
  move(p, n)
  g.quests.offer(s, n)
  for (let i = 0; i < choices.length && s.offers.get(n.id).id !== hunt.key; i++)
    g.quests.handle(s, { action: 'another', npc: n.id, id: s.offers.get(n.id).id })
  g.quests.handle(s, { action: 'accept', npc: n.id, id: hunt.key })
  const q = p.quests[0]
  assert.ok(q.hunt && !q.visit && !q.count)
  assert.ok(Number.isFinite(q.reward.gold))
  q.hunt.kills = q.hunt.count
  g.quests.handle(s, { action: 'turnIn', id: q.id, npc: n.id }, () => assert.fail('keine Ware'))
  assert.equal(p.quests.length, 0)
})

test('Andere Vorschläge und neue Gespräche behalten die Schwierigkeit bei gleichem Rang', () => {
  const { g, p, s } = setup()
  const n = patrons[0]
  move(p, n)
  p.skills.magic = 50
  g.quests.offer(s, n)
  const first = s.offers.get(n.id)
  for (let i = 0; i < 30; i++) {
    if (i === 15) s.offers.clear()
    g.quests.adventure(s, n, i !== 15)
    assert.equal(s.offers.get(n.id).challenge, first.challenge)
  }
})

test('Schmugglerbuch · nur selbst unentdeckt geborgen und abgegeben zählt',()=>{
  for (const mode of ['watched','turned','hidden','approach','helper']) {
    const {g,p,s,send,join}=setup()
    const n=patrons.find(n=>n.id==='tilda')
    move(p,n)
    g.quests.offer(s,n)
    for(let i=0;i<20&&!s.offers.get(n.id).id.includes('/heist/');i++) send('another',s.offers.get(n.id).id,n.id)
    send('accept',s.offers.get(n.id).id,n.id)
    const q=p.quests.at(-1), e=q.scene
    assert.equal(e.kind,'heist')
    move(p,e.points[0])
    let actor=s
    if(mode==='helper'){
      actor=join('two')
      move(actor.p,p)
      g.teams.handle(s,{action:'invite',id:actor.p.id})
      g.teams.handle(actor,{action:'accept',id:actor.invite.id})
    }
    if(mode==='approach') advanceEncounter(g,p,.1)
    if(mode==='hidden') p.hidden=g.now+5000
    if(mode!=='watched' && mode!=='hidden') g.now=e.start+7000
    act(g,actor,q,0)
    assert.ok(e.done,mode)
    assert.equal(!!p.deeds?.heists,false)
    move(p,n)
    send('turnIn',q.id,n.id)
    send('turnIn',q.id,n.id)
    assert.ok(!p.quests.includes(q))
    assert.equal(p.deeds?.heists||0,['turned','hidden'].includes(mode)?1:0,mode)
  }
})
