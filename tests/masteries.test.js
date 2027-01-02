import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import {
  paths,
  limits,
  validPlan,
  steps,
  bonuses,
  budget,
  rankPoints,
  nextUnlock,
  mastery,
  resetCost,
  newMagic,
} from '../client/masteries.js'
import { prime, spend } from '../server/masteryEffects.js'
import { spells } from '../client/world.js'
import { arts } from '../client/martial.js'
import { spread, footprint, insideField } from '../client/elements.js'
import { defaults, editBalance, zone, tuned } from '../client/spellBalance.js'
import { awaken, chooseAgent } from '../server/masteries.js'
import { observeBattle, observeMastery, masterySchema } from '../server/battleObservation.js'
import { masteryPanel } from '../client/masteryPanel.js'
function world(db = { spawns: [] }) {
  const g = new Game(db, { martial: true, runecraft: true })
  if (!db.players?.one) g.create('one', 'Saline')
  const messages = []
  const s = g.login('one', (m) => messages.push(m)),
    p = s.p
  const teacher = g.quests.people.find((n) => n.id === 'alrik')
  Object.assign(p, { x: teacher.x, z: teacher.z, weapon: 'magic', book: Object.keys(spells) })
  p.skills.magic = 100
  p.bag.gold ??= 5000
  awaken(p)
  const act = (action, plan, other = {}) => {
    g.now += 1000
    g.handle(s, { op: 'mastery', action, plan, revision: p.mastery.revision, ...other })
  }
  return { g, s, p, act, messages }
}
test('Nine paths with five distinct core actions and five thresholds, no extra points from off-weapons', () => {
  const keys = Object.values(paths).flatMap((v) => v[2].split(' '))
  assert.equal(new Set(keys).size, 45)
  for (const id of keys) assert.ok(arts[id] || spells[id], id)
  for (const k in paths) assert.equal(bonuses[k].length, steps.length)
  const p = { skills: { magic: 80, archery: 40 }, weapon: 'magic' }
  assert.equal(budget(p), 80)
  assert.equal(limits(p).ranged, 40)
  assert.ok(validPlan(p, { frost: 25, flame: 25, sniper: 30 }))
  for (const plan of [
    null,
    {},
    [],
    { frost: 45, sniper: 40 },
    { flame: 32 },
    { xxx: 25 },
    { sniper: 45 },
    { frost: 10, blood: 15, light: 10, storm: 10 },
  ]) {
    assert.ok(!validPlan(p, plan))
  }
  awaken(p)
  p.mastery.plan = { frost: 80 }
  p.skills.magic = 51
  assert.equal(budget(p), 80)
  assert.equal(mastery(p, 'frost'), 55)
  p.weapon = 'archery'
  assert.equal(mastery(p, 'frost'), 0)
  p.automated = true
  p.id = 'A'
  p.mastery.plan = {}
  chooseAgent(p)
  assert.equal(Object.values(p.mastery.plan)[0], 80)
})
test('Earned points, next unlock and combat thresholds agree for every rank and weapon group', () => {
  for (const [rank, cap] of [[0, 0], [9, 0], [10, 10], [10.9, 10], [11, 15], [49, 50], [78, 80], [95, 95], [96, 100], [100, 100]])
    assert.equal(rankPoints(rank), cap)
  for (let rank = 0; rank <= 100; rank++) {
    const cap = rankPoints(rank)
    const next = nextUnlock(cap)
    if (rank >= 96) assert.equal(next, null)
    else {
      assert.ok(next.rank > rank)
      assert.equal(rankPoints(next.rank - 1), cap)
      assert.equal(rankPoints(next.rank), cap + next.gain)
    }
    for (const [weapon, path] of [['magic', 'flame'], ['axe', 'guard'], ['crossbow', 'sniper']]) {
      const p = { weapon, skills: { [weapon]: rank }, mastery: { plan: { [path]: 100 } } }
      assert.equal(budget(p), cap)
      assert.equal(mastery(p, path), cap)
      prime(p, path, 1)
      assert.equal(spend(p, path, 2), rank >= 96)
    }
  }
})
test('Legacy allocations survive login, free points can be added without retraining and persist', () => {
  const { g, p } = world()
  Object.assign(p.skills, { magic: 78, blade: 49, archery: 49 })
  p.mastery = { high: { magic: 75, melee: 45, ranged: 45 }, plan: { frost: 75 }, revision: 1 }
  const login = (db) => {
    const game = new Game(structuredClone(db), { martial: true, runecraft: true })
    const s = game.login('one', () => {})
    return { game, s, p: s.p }
  }
  const a = login(g.db)
  assert.deepEqual(a.p.mastery.high, { magic: 80, melee: 50, ranged: 50 })
  assert.deepEqual(a.p.mastery.plan, { frost: 75 })
  assert.ok(!validPlan(a.p, { frost: 85 }))
  assert.ok(!validPlan(a.p, { sniper: 55 }))
  const html = masteryPanel().view(a.game.snapshot(a.s))
  assert.match(html, /Frei 5 \/ 80/)
  assert.match(html, /Magie 78 → 80 Punkte/)
  assert.match(html, /[+]5 ab Rang 81/)
  a.game.handle(a.s, { op: 'mastery', action: 'choose', revision: 1, plan: { frost: 80 } })
  const b = login(a.game.db)
  assert.equal(b.p.bag.gold, p.bag.gold)
  assert.deepEqual(b.p.mastery.plan, { frost: 80 })
  assert.equal(b.p.mastery.order, undefined)
  b.p.skills.magic = 96
  assert.match(masteryPanel().view(b.game.snapshot(b.s)), /Maximum erreicht/)
})
test('Reset keeps the old plan across login, charges once after the trials and rejects stale or early commits', () => {
  const a = world()
  a.p.bag.gold = 4000
  a.act('choose', { flame: 100 })
  assert.deepEqual(a.p.mastery.plan, { flame: 100 }, JSON.stringify(a.messages.at(-1)))
  a.act('choose', { frost: 100 })
  assert.equal(a.p.mastery.order.price, 2000)
  const { p, act, g, s } = world(structuredClone(a.g.db))
  assert.deepEqual(p.mastery.plan, { flame: 100 })
  assert.match(masteryPanel().view(g.snapshot(s)), /Meisterprüfung/)
  const order = p.mastery.order
  act('apply', null, { price: 2000 })
  assert.equal(p.bag.gold, 4000)
  for (let i = 0; i < 3; i++) {
    act('exam')
    const m = s.match
    assert.ok(m)
    g.now = m.start
    g.duels.tick(0.05)
    const { actor, foe, used } = m.training
    assert.notEqual(actor, p)
    assert.equal(actor.mastery.plan.frost, 100)
    actor.cooldowns = { ice: g.now + 5000 }
    g.now += 50
    g.duels.tick(0.05)
    assert.equal(used.size, 0)
    for (const key of ['ice', 'splinter', 'hail'].slice(0, i + 1)) m.arena.recordTrial(actor, key)
    const frame = g.snapshot(s)
    assert.equal(frame.duel.court, undefined)
    assert.deepEqual(frame.duel.training, { path: 'frost', stage: i, used: i + 1 })
    foe.hp = 0
    g.now += 50
    g.duels.tick(0.05)
    assert.equal(order.stage, i + 1)
    assert.ok(!s.match)
  }
  act('apply', null, { price: 2000 })
  assert.equal(p.bag.gold, 4000)
  g.now = order.ready
  act('apply', null, { price: 2000, revision: 0 })
  assert.equal(p.bag.gold, 4000)
  act('apply', null, { price: 2000 })
  act('apply', null, { price: 2000 })
  assert.deepEqual(p.mastery.plan, { frost: 100 })
  assert.equal(p.bag.gold, 2000)
  assert.equal(resetCost(p, g.now), 4000)
  act('choose', { blood: 100 })
  act('cancel')
  assert.equal(p.mastery.order, undefined)
  assert.equal(p.bag.gold, 2000)
})
test('Mastery practice is private, with real casts and independent league settings', () => {
  const { p, s, g, act } = world()
  const bag = structuredClone(p.bag)
  act('practice', { blood: 100 }, { mode: 'loan' })
  const m = s.match
  const { actor, foe, used } = m.training
  g.now = m.start
  g.duels.tick(0.05)
  g.handle(s, { op: 'cast', spell: 'bloodmark', id: foe.id })
  assert.equal(actor.bloodMark?.target, foe.id)
  assert.deepEqual([...used], ['bloodmark'])
  const f = m.training.entry.fighter
  const old = observeBattle(m.arena, f, [foe])
  const next = observeMastery(m.arena, f, [foe])
  assert.deepEqual([old.x.length, old.mask.length], [132, 43])
  assert.deepEqual([next.x.length, next.mask.length], [masterySchema.inputs, masterySchema.outputs])
  assert.ok(next.x.every(Number.isFinite))
  assert.ok(editBalance(g.rules, { id: 'fire', values: { ...defaults('fire'), mana: 22 }, revision: 0 }))
  assert.equal(tuned(actor, 'fire', m.arena.rules.spellBalance).mana, spells.fire.mana)
  assert.deepEqual(p.bag, bag)
  assert.deepEqual(p.mastery.plan, {})
})
test('Growing front matches actual first contact and cannot hit twice. Old field keeps original geometry.', () => {
  const { p, s, g } = world()
  Object.assign(p, { x: 0, z: -28, a: Math.PI })
  g.mobs = [0, 5, 6.1].map((x, i) => ({
    x,
    z: -32,
    id: 'mob' + i,
    hp: 500,
    max: 500,
    type: 'wolf',
    base: { x, z: -32 },
  }))
  const [center, edge, out] = g.mobs
  const create = () => g.fields.prepare(p, 'firewall', 16, { x: 0, z: -32 }, null, p.a)()
  create()
  const o = g.fields.active[0].area
  assert.equal(spread(o, g.now), 0.2)
  assert.equal(insideField(footprint(o, g.now), edge), false)
  assert.ok(center.hp < 500)
  assert.equal(edge.hp, 500)
  const hp = center.hp
  const values = { ...defaults('firewall'), grow: 600, r: 4, width: 2, duration: 7, damage: 5 }
  assert.ok(editBalance(g.rules, { id: 'firewall', revision: 0, values }))
  g.now += 400
  g.fields.tick()
  assert.equal(center.hp, hp)
  assert.ok(edge.hp < 500)
  assert.equal(out.hp, 500)
  assert.equal(o.r, 6)
  create()
  const next = g.fields.active[1].area
  assert.equal(next.r, 4)
  assert.equal(next.width, 2)
  assert.equal(next.until - next.start, 7000)
  assert.equal(next.grow, 600)
  assert.equal(zone(p, 'firewall', g.rules.spellBalance).damage, 5)
  assert.equal(g.snapshot(s).rules.balanceRevision, 1)
})
test('Arena self-healing setting applies only to the caster and honours the duel snapshot', () => {
  const stream = (percent) => {
    const { g, s, p, act } = world()
    const id = 'lifeflow'
    assert.ok(editBalance(g.rules, { id, values: { ...defaults(id), selfHeal: percent }, revision: 0 }))
    act('practice', { light: 100 }, { mode: 'loan' })
    const m = s.match
    g.now = m.start
    g.duels.tick(0.05)
    const { actor } = m.training
    g.handle(s, { op: 'cast', spell: id })
    assert.equal(p.lifeflow, undefined)
    return actor.lifeflow.power
  }
  assert.equal(stream(50), stream(100) / 2)
})
test('Tuning rejects stale, unknown and unsafe values and resets per spell', () => {
  for (const id of Object.keys(spells)) {
    assert.ok(editBalance({}, { id, values: defaults(id), revision: 0 }), id)
  }
  const r = {}
  const change = (values) =>
    editBalance(r, { id: 'hail', revision: 0, values: { ...defaults('hail'), ...values } })
  for (const values of [
    { grow: 0 },
    { r: 30 },
    { damage: Infinity },
    { unknown: 2 },
    { duration: 33 },
    { cooldown: 0 },
  ])
    assert.equal(change(values), false)
  assert.ok(change({ r: 7 }))
  assert.equal(change({ r: 3 }), false)
  assert.equal(zone({}, 'hail', r.spellBalance).r, 7)
  assert.ok(editBalance(r, { id: 'hail', revision: 1, reset: true }))
  assert.equal(zone({}, 'hail', r.spellBalance).r, 6)
  assert.equal(Object.keys(newMagic).length, 8)
})

import { builds, template, specialty, activeBonuses, pathForAction, themes } from '../client/specializations.js'
import { safe } from '../client/world.js'
import { instructors } from '../client/martialGrounds.js'
test('Templates respect every rank and preview never changes active effects', () => {
  const { p, s, g } = world()
  for (let n = 10; n <= 100; n++) {
    const figure = { skills: { magic: n, blade: n, archery: n } }
    for (const id in builds) assert.ok(validPlan(figure, template(figure, id)))
  }
  assert.deepEqual(template(p, 'healer'), { light: 75, frost: 25 })
  assert.equal(
    specialty({ ...p, look: { gender: 1 }, mastery: { plan: template(p, 'healer') } }),
    'Eisheilerin',
  )
  assert.deepEqual(activeBonuses({ ...p, mastery: { plan: { light: 75 } } }, 'heal'), ['Heilung +22,5 %', 'Heilung −80 ms'])
  const panel = masteryPanel(),
    state = g.snapshot(s),
    sent = []
  const click = (k) => panel.click(state, k, (m) => sent.push(m))
  click('build.healer')
  assert.match(panel.view(state), /Licht 75 · Frost 25/)
  click('choose')
  assert.equal(sent.length, 0)
  click('choose')
  assert.deepEqual(sent[0].plan, { light: 75, frost: 25 })
  assert.deepEqual(p.mastery.plan, {})
})
test('Assign in the wild, reset only in safety, no spending in combat or queue', () => {
  const { p, g, s, act } = world()
  Object.assign(p, { x: 110, z: -110 })
  assert.ok(!safe(p))
  act('seen')
  assert.ok(p.mastery.seen)
  p.lastHit = g.now
  act('choose', { flame: 25 })
  assert.deepEqual(p.mastery.plan, {})
  g.now += 13000
  s.ticket = {}
  act('choose', { flame: 25 })
  assert.deepEqual(p.mastery.plan, {})
  delete s.ticket
  act('choose', { flame: 25 })
  act('choose', { flame: 50 })
  assert.deepEqual(p.mastery.plan, { flame: 50 })
  act('choose', { light: 50 })
  assert.ok(!p.mastery.order)
  act('practice', { flame: 50 }, { mode: 'dummy' })
  assert.ok(!s.match)
  Object.assign(p, { x: 0, z: 0 })
  assert.ok(safe(p))
  act('choose', { light: 50 })
  assert.ok(p.mastery.order)
})
test('Real teacher prompt, fallback, locality, privacy and draft-only suggestion', async () => {
  const { p, g, s, act, messages } = world()
  let prompts = []
  g.dialogue.reply = async (m) => {
    prompts.push(m)
    return JSON.stringify({ id: 'healer', reason: 'Deine Heilung ergänzt die Frostlanze.' })
  }
  const ask = async (teacher) => {
    g.now += 13000
    act('advice', undefined, { teacher })
    await new Promise((resolve) => setImmediate(resolve))
    return messages.at(-1)?.masteryAdvice
  }
  const result = await ask('alrik')
  assert.equal(result?.id, 'healer')
  assert.ok(result.reason)
  assert.doesNotMatch(JSON.stringify(prompts), /Saline/)
  assert.ok(JSON.parse(prompts[0][1].content).info.light.known.includes('Heilung'))
  const panel = masteryPanel(),
    frame = g.snapshot(s)
  panel.click(frame, 'ask.alrik', () => {})
  assert.ok(panel.receive(frame, result))
  assert.match(panel.view(frame), /Vorschlag übernehmen/)
  assert.deepEqual(p.mastery.plan, {})
  await ask('elara')
  assert.equal(prompts.length, 1)
  g.dialogue.reply = async () => JSON.stringify({ id: '__proto__', reason: '<img onerror=abc>' })
  p.skills.blade = p.skills.archery = 100
  for (const i of instructors) {
    Object.assign(p, { x: i.x, z: i.z })
    const next = await ask(i.id)
    assert.ok(template(p, next.id))
    assert.equal(next.reason, undefined)
    assert.equal(paths[Object.keys(template(p, next.id))[0]][1], i.group)
  }
})

test('Book identifies all core actions independently of unlocks and cross-path bonuses', () => {
  for (const [id, [, , keys]] of Object.entries(paths)) {
    assert.ok(themes[id])
    for (const key of keys.split(' ')) assert.equal(pathForAction(key), id)
  }
  assert.equal(Object.keys(spells).filter(pathForAction).length, 25)
  assert.equal(Object.keys(arts).filter(pathForAction).length, 20)
  for (const key of ['trap', 'portal', 'light', 'F02']) assert.equal(pathForAction(key), undefined)
  const hunter = { weapon: 'archery', skills: { archery: 100 }, mastery: { plan: { trapper: 100 } } }
  assert.ok(activeBonuses(hunter, 'F01').length)
  assert.equal(pathForAction('F01'), 'sniper')
})

test('Opening a book action selects its path and preview without spending or replacing the draft', () => {
  const panel = masteryPanel()
  const state = { me: { id: 'hero', skills: { magic: 100 }, book: [], bag: {}, x: 0, z: 0 }, now: 0 }
  panel.click(state, 'build.healer')
  panel.click(state, 'templates')
  panel.click(state, 'inspect.splinter')
  const view = panel.view(state)
  assert.match(view, /Licht 75 · Frost 25/)
  assert.match(view, /<h3>Frost · 25/)
  assert.match(view, /<b>Eissplitter · Rang 20 · Alrik<\/b>/)
  assert.equal(state.me.mastery, undefined)
})

import { maxima } from '../client/progression.js'
import { spellDamage, fieldDamage, healingPower } from '../client/vitals.js'
import { actionPower } from '../client/masteries.js'

test('Jeder Punkt verstärkt nur den eigenen Weg, einschließlich Feldern, Lichtlanze und Heilwellen', () => {
  const { p, g } = world()
  const patient = g.create('two', 'Mira')
  const damage = (key, pvp) => spellDamage(p, tuned(p, key), g.now, 0, pvp)
  const pulse = (key, pvp) => fieldDamage(p, zone(p, key), g.now, pvp)
  const base = Object.fromEntries(['heal', 'lifeflow', 'spring', 'chorus'].map(key =>
    [key, healingPower(p, key, patient)]))
  const before = [true, false].map(pvp => [damage('ice', pvp), pulse('hail', pvp), damage('ray', pvp), damage('fire', pvp)])
  p.mastery.plan = { frost: 60, light: 40 }
  for (const [i, pvp] of [true, false].entries()) {
    const [ice, hail, ray, fire] = before[i]
    assert.ok(Math.abs(damage('ice', pvp) - ice * 1.18) <= 1)
    assert.equal(pulse('hail', pvp), Math.round(hail * 1.18))
    assert.ok(Math.abs(damage('ray', pvp) - ray * 1.12) <= 1)
    assert.equal(damage('fire', pvp), fire)
  }
  for (const key of ['heal', 'lifeflow', 'spring'])
    assert.equal(healingPower(p, key, patient), base[key] * 1.12)
  assert.equal(healingPower(p, 'chorus', patient), base.chorus)
  const old = zone(p, 'hail')
  p.mastery.plan = { flame: 100 }
  assert.equal(old.schoolPower, 1.18)
  assert.equal(zone(p, 'hail').schoolPower, 1)
  assert.equal(tuned(p, 'fire', { fire: { power: 42 } }).power, 42)
  assert.equal(tuned(p, 'fire', { fire: { power: 42 } }).schoolPower, 1.3)
})

test('Alle neun Wege folgen dem aktiven Waffenrang. Fremde und allgemeine Aktionen bleiben neutral', () => {
  for (const [path, [, group, keys]] of Object.entries(paths)) {
    const weapon = { melee: 'blade', ranged: 'archery', magic: 'magic' }[group]
    const p = { weapon, skills: { [weapon]: 55 }, mastery: { plan: { [path]: 100 } } }
    for (const key of keys.split(' ')) {
      assert.equal(actionPower(p, key), path === 'guard' ? 1 : 1.165)
      assert.ok(activeBonuses(p, key).length > 0)
      assert.equal(actionPower({ ...p, weapon: group === 'magic' ? 'axe' : 'magic' }, key), 1)
    }
    assert.equal(actionPower(p, 'portal'), 1)
    assert.equal(actionPower(p, 'chorus'), 1)
  }
})

test('Verteidigung trägt verwundete Figuren anteilig durch Waffenwechsel, ohne Heilung oder Stapeln', () => {
  const { g, p, s } = world()
  p.skills.blade = 100
  p.mastery.plan = { guard: 100 }
  const base = maxima(p).hp
  p.hp = base * 0.6
  for (let i = 0; i < 5; i++) {
    for (const weapon of ['blade', 'magic']) {
      g.now += 3000
      g.handle(s, { op: 'weapon', item: weapon })
      assert.equal(p.weapon, weapon)
      const active = weapon === 'blade'
      assert.equal(maxima(p).hp, active ? Math.round(base * 1.25) : base)
      assert.equal(g.war.mitigation(p, 1, true), active ? 0.84 : 1)
      assert.ok(Math.abs(p.hp / maxima(p).hp - 0.6) < 1e-8)
    }
  }
})

test('Nur der eigene aktive Giftpfeil öffnet das Schussfenster, ohne Doppelbonus durch Kontrolle', () => {
  const { g, p } = world()
  p.weapon = 'archery'
  p.skills.archery = 100
  p.mastery.plan = { trapper: 75 }
  const foe = { x: p.x, z: p.z + 10 }
  g.war.add('F07', {}, foe, 4000, { total: 10 })
  assert.equal(g.war.power(p, true, foe), 1)
  g.war.add('F07', p, foe, 1000, { total: 10 })
  assert.equal(g.war.power(p, true, foe), 1.225)
  assert.equal(g.war.power(p, false, foe), 1.225)
  assert.equal(g.war.power(p, true), 1)
  foe.cloudUntil = g.now + 1000
  assert.equal(g.war.power(p, true, foe), 1.225)
  g.now += 900
  g.war.flash('F07', p, foe, true)
  g.now += 100
  assert.equal(g.war.power(p, true, foe), 1)
})

test('Schützen belohnen Position und Kontrolle je einmal, allgemeine Schläge bleiben neutral', () => {
  const { g, p } = world()
  p.weapon = 'archery'
  p.skills.archery = 100
  p.mastery.plan = { sniper: 60, trapper: 40 }
  const foe = { x: p.x, z: p.z + 11 }
  const power = () => g.war.power(p, true, foe)
  assert.equal(power(), 1)
  foe.z++
  assert.equal(power(), 1.18)
  foe.stunnedUntil = foe.rootUntil = g.now + 500
  assert.equal(power(), 1.3)
  assert.equal(g.war.power(p, false), 1)
  foe.z--
  assert.equal(power(), 1.12)
  g.now += 500
  assert.equal(power(), 1)
})

test('Spezialisierungszeichen zeigt nur führende Wege und Stufe, auch für KI und niemals in Tarnung', () => {
  const { g, s, p } = world()
  const other = g.create('guest', 'Zora')
  g.login('guest', () => {})
  Object.assign(other, { x: p.x, z: p.z, automated: true })
  const mark = q => g.snapshot(s).entities.find(v => v.id === q.id)?.pathGlow
  for (const q of [p, other]) {
    for (const n of [0,20,25,45,50,70,75,95,100]) {
      q.mastery = { plan: { frost: n } }
      assert.deepEqual(mark(q), n < 25 ? undefined : { stage: Math.floor(n / 25), paths: ['frost'] })
    }
    q.mastery.plan = { frost: 60, light: 40 }
    assert.deepEqual(mark(q), { stage: 2, paths: ['frost'] })
    q.mastery.plan = { frost: 50, light: 50 }
    assert.deepEqual(mark(q), { stage: 2, paths: ['frost','light'] })
    q.hidden = g.now + 1000
    assert.equal(mark(q), undefined)
    delete q.hidden
  }
  other.x += 25
  assert.equal(mark(other), undefined)
})
