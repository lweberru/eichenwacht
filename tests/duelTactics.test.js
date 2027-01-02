import test from 'node:test'
import assert from 'node:assert/strict'
import { healingPower } from '../client/vitals.js'
import { finishFlights } from './flights.js'
import { advanceArt } from '../server/martial.js'
import { preparing, castEnd, castTime } from '../client/combat.js'
import { artPvpFactor, duelDamageFactors } from '../client/martial.js'
import { Game } from '../server/game.js'
import { betaStart } from '../server/beta.js'
import { battleOptions, books } from '../server/battleObservation.js'
import { duelAction } from '../server/duelTactics.js'
import { duelStep } from '../server/duelFootwork.js'
import { duelTurn } from '../server/agentDuel.js'
import { sidestepChance } from '../server/projectiles.js'
import { clearShot } from '../client/cover.js'
import { fits } from '../client/arenaRooms.js'
import { dist, spells } from '../client/world.js'
import { defaults, editBalance } from '../client/spellBalance.js'
import { duelRefund } from '../client/vitals.js'

function court(type = 'magic', size = 1, opponentWeapon = 'blade') {
  const world = new Game({ spawns: [] }, { martial: true, runecraft: true })
  const teams = [type, opponentWeapon].map((weapon, i) =>
    Array.from({ length: size }, (_, j) => {
      const key = 'Fighter' + i + j
      const p = world.create(key, key)
      p.weapon = weapon
      betaStart(world, p, '75')
      const s = world.login(key, () => {})
      s.p.automated = true
      return s
    }),
  )
  world.duels.start(
    { mode: 'sides', id: 'test', league: { teams, court: 0 } },
    teams.flatMap((side, i) => side.map((s) => [s, { side: i }])),
  )
  const match = teams[0][0].match,
    g = match.arena
  g.now = match.start
  const agents = teams.map((side) => side.map((s) => match.players.get(s).agent))
  const [[r, other], [opponent]] = agents
  const s = r.s,
    p = s.p,
    q = opponent.s.p,
    ally = other?.s.p
  Object.assign(p, { x: 3995, z: 303, a: Math.PI / 2 })
  Object.assign(q, { x: 4005, z: 303, a: -Math.PI / 2 })
  if (ally) Object.assign(ally, { x: 3996, z: 303 })
  const party = ally ? [p, ally] : [p]
  const choose = () => duelAction(g, r, q, [q], party)
  return { g, r, s, p, q, ally, choose }
}

test('Magie erkennt Verbündete in Not, erneuert keinen aktiven Lebensstrom und heilt nie Gegner', () => {
  const { p, q, ally, choose, g } = court('magic', 2)
  ally.hp = 18
  q.hp = 1
  const action = choose()
  assert.equal(action.id, ally.id)
  assert.equal(action.spell, 'heal')
  p.book = ['lifeflow']
  assert.equal(choose().id, ally.id)
  ally.lifeflow = { until: g.now + 3000 }
  assert.notEqual(choose()?.id, ally.id)
})

test('All 21 combat spells enter the duel menu, with solo and resource constraints', () => {
  const { g, s, p, q, ally } = court('magic', 2)
  const menu = () =>
    battleOptions(g, s, q, [ally])
      .commands.filter(Boolean)
      .map((c) => c.spell)
      .filter(Boolean)
  const eligible = books.magic.filter((k) => !['light', 'recall', 'disguise', 'portal'].includes(k))
  assert.deepEqual([...new Set(menu())], eligible)
  p.leagueSize = 1
  assert.ok(!menu().includes('chorus') && !menu().includes('aegis'))
  p.book = ['fire', 'meteor', 'heal']
  p.skills.magic = 15
  p.cooldowns = { fire: g.now + 1000 }
  assert.deepEqual([...new Set(menu())], ['heal'])
  p.mp = 0
  assert.equal(menu().length, 0)
  p.mp = 100
  p.silencedUntil = g.now + 500
  assert.equal(menu().length, 0)
  delete p.silencedUntil
  delete p.leagueFighter
  p.bag = {}
  delete p.artSupplies
  assert.equal(menu().length, 0)
})

test('Magier gewinnt Mana, verlangsamt den Verfolger und macht einen legalen Schritt zurück', () => {
  const { g, r, p, q, choose } = court()
  p.mp = 0
  duelTurn(g, r)
  assert.ok(p.mp > 0)
  r.s.next = 0
  p.mp = 100
  p.book = ['blizzard', 'ice', 'fire']
  q.x = p.x + 6
  assert.match(choose().spell, /^(blizzard|ice)$/)
  assert.ok(duelStep(g, r, q, [q], [p]))
  assert.ok(fits(g.leagueRoom, r.s.goal))
  assert.ok(dist(r.s.goal, q) > dist(p, q))
})

test('Magier legt ein Feld gegen Bogenschützen und sucht echte Deckung am Brunnen', () => {
  const { g, r, p, q, choose } = court('magic', 1, 'archery')
  p.book = ['meteors', 'fire']
  assert.equal(choose().spell, 'meteors')
  g.handle(r.s, choose())
  assert.equal(g.fields.active.length, 0)
  g.tick(0, r.s.art.release)
  assert.equal(g.fields.active.length, 1)
  assert.ok(clearShot(g, p, q))
  assert.ok(duelStep(g, r, q, [q], [p]))
  assert.ok(fits(g.leagueRoom, r.s.goal))
  assert.ok(!clearShot(g, r.s.goal, q))
})

test('Nah- und Fernkampf verwenden ihre Bücher, respektieren Sperren und die Reichweite', () => {
  for (const [weapon, art] of [
    ['blade', 'N23'],
    ['archery', 'F20'],
    ['crossbow', 'F20'],
  ]) {
    const { g, p, q, choose } = court(weapon)
    q.hp = 5
    p.arts = [art]
    q.x = p.x + 1.3
    assert.equal(choose().art, art)
    p.cooldowns = { [art]: g.now + 1000 }
    assert.notEqual(choose()?.art, art)
    p.cooldowns = {}
    p.arts = []
    assert.notEqual(choose()?.art, art)
  }
})

test('Ausweichen zählt nur quer zur Schussbahn, mit Mindestweg und begrenzter Wirkung', () => {
  const from = { x: 1, z: 2 },
    aim = { x: 11, z: 2 }
  const risk = (x, z) => sidestepChance(from, aim, { x, z }, 400)
  assert.equal(risk(11, 2), 0)
  assert.equal(risk(8, 2), 0)
  assert.equal(risk(14, 2), 0)
  assert.equal(risk(11, 2.1), 0)
  assert.equal(risk(11, 4), risk(11, 0))
  const chance = (range, shot) =>
    sidestepChance({ x: 0, z: 0 }, { x: range, z: 0 }, { x: range, z: 2 }, 400, shot)
  assert.ok(chance(5, 'arrow') < chance(10, 'arrow') && chance(10, 'arrow') < chance(20, 'arrow'))
  assert.ok(chance(10, 'arrow') > chance(10, 'crossbow') && chance(10, 'crossbow') > chance(10, 'bolt'))
  assert.equal(chance(30, 'arrow'), 0.2)
  assert.equal(chance(20, 'arrow'), sidestepChance({ x: 0, z: 0 }, { x: 0, z: 20 }, { x: 2, z: 20 }, 400))
  assert.ok(risk(11, 3) > 0 && risk(11, 3) < 0.2)
  assert.equal(sidestepChance({ x: 10, z: 2 }, aim, { x: 11, z: 5 }, 400), 0)
})

test('Projektil prüft Bewegung bis zum Einschlag, Flächen bleiben unberührt', () => {
  const { g, p, q } = court()
  g.attackRoll = () => 0.001
  let hits = 0
  for (const [fx, delta, expected] of [
    ['arrow', 2, 0],
    ['fire', 2, 0],
    ['bolt', 0, 1],
    ['meteor', 2, 2],
  ]) {
    q.z = 303
    g.projectiles.launch(p, fx, q, undefined, () => hits++)
    q.z += delta
    g.now += 1000
    g.projectiles.tick()
    assert.equal(hits, expected, fx)
  }
})

test('Nur in der Kampfinstanz heilt der eigene Lebensstrom schwächer als der eines Verbündeten', () => {
  for (const kind of ['self', 'ally', 'world', 'lab']) {
    const { g, s, p, ally } = court('magic', 2)
    if (kind === 'world') g.arena = false
    if (kind === 'lab') g.duelTuning = { windup: {}, selfStream: 0.6 }
    const target = kind === 'ally' ? ally : p
    const factor = kind === 'lab' ? 0.6 : kind === 'self' ? 0.75 : 1
    target.hp = 18
    g.handle(s, { op: 'cast', spell: 'lifeflow', id: target.id })
    assert.equal(target.lifeflow.power, healingPower(p, 'lifeflow', target) * factor, kind)
    assert.equal(target.lifeflow.next, g.now + 1000)
  }
})

test('Willenskraft befreit die KI sofort, schützt zwei Sekunden und bleibt danach auf Abklingzeit', () => {
  for (const effect of ['stunnedUntil', 'rootUntil']) {
    const { g, r, p } = court()
    p[effect] = g.now + 1500
    p.slow = g.now + 3000
    duelTurn(g, r)
    assert.equal(p[effect], undefined)
    assert.equal(p.slow, undefined)
    assert.equal(p.willUntil, g.now + 2000)
    assert.equal(p.cooldowns.will, g.now + 90000)
    g.now += 3000
    p.stunnedUntil = g.now + 1500
    duelTurn(g, r)
    assert.ok(p.stunnedUntil > g.now)
  }
})

test('Lebensstrom und Schilde starten sofort. Gruppenheilung skaliert mit Heilstärke', () => {
  for (const spell of ['lifeflow', 'ward', 'aegis']) {
    const { g, s, p, ally } = court('magic', 2)
    ally.hp = 18
    g.handle(s, { op: 'cast', spell, id: ally.id })
    assert.equal(s.art, undefined)
    assert.ok((spell === 'lifeflow' ? ally.lifeflow?.until : ally[spell]) > g.now, spell)
    assert.equal(ally.hp, 18)
  }
  for (const spell of ['spring', 'chorus']) {
    const { g, s, p, ally } = court('magic', 2)
    ally.hp = p.hp = 18
    const ms = castTime(p, spell)
    assert.ok(ms > castTime(p, 'heal') && ms <= 2600)
    assert.ok(ms > castTime({ ...p, skills: { ...p.skills, heal: 0, magic: 0, spirit: 0 } }, spell))
    g.handle(s, { op: 'cast', spell })
    assert.equal(s.art.release - g.now, ms)
    g.tick(0, s.art.release)
    assert.ok(ally.hp > 18, spell)
  }
})

test('Normale Pfeiltreffer lassen alle vorbereiteten Angriffe bis zur Auslösung weiterlaufen', () => {
  for (const spell of ['hail', 'meteors', 'blizzard', 'meteor', 'chain', 'drain']) {
    const { g, s, p, q } = court('magic', 1, 'archery')
    g.handle(s, { op: 'cast', spell, id: q.id })
    const action = s.art
    assert.equal(action?.id, spell)
    const mana = p.mp
    g.receive(p, 4, q, [])
    g.receive(p, 3, q, [])
    assert.equal(s.art, action, spell)
    assert.equal(s.spellInterruptedAt, undefined)
    assert.equal(p.mp, mana)
    g.tick(0, action.release)
    assert.ok(!s.art && p.cooldowns[spell] > g.now && p.mp < mana, spell)
  }
})

test('Angriffe bleiben durch Störschuss und Betäubung gezielt konterbar', () => {
  for (const status of ['silencedUntil', 'stunnedUntil']) {
    const { g, s, p, q } = court('magic', 1, 'archery')
    g.handle(s, { op: 'cast', spell: 'meteors', id: q.id })
    const mana = p.mp
    const release = s.art.release
    p[status] = release + 100
    g.tick(0, release)
    assert.ok(!s.art && !p.cooldowns?.meteors)
    assert.equal(s.spellInterruptedAt, g.now)
    assert.equal(p.mp, mana)
  }
})

test('Heilen bleibt bezahlbar, schwere Angriffe kosten auch nach PvP-Erstattung mehr', () => {
  const keys = ['lifeflow', 'heal', 'spring', 'chorus', 'meteor', 'meteors']
  assert.deepEqual(keys.map(id => spells[id].mana), [10, 12, 20, 24, 48, 52])
  assert.equal(spells.meteor.mana - duelRefund(spells.meteor), 26)
  const rules = {}
  const change = (id, windup) => editBalance(rules, {
    id, revision: rules.balanceRevision || 0, values: { ...defaults(id), windup },
  })
  assert.ok(change('heal', 1600))
  assert.ok(!change('spring', 1600))
  assert.ok(!change('heal', 1750))
  assert.ok(change('chorus', 2000))
  assert.ok(change('heal', 1800))
  assert.ok(!editBalance(rules, { id: 'chorus', revision: rules.balanceRevision, reset: true }))
})

test('Normale Treffer lassen Einzel- und Gruppenheilungen bis zum Auslösen weiterlaufen', () => {
  for (const spell of ['heal', 'spring', 'chorus']) {
    const { g, s, p, q, ally } = court('magic', 2, 'archery')
    ally.hp = p.hp = 42
    const mana = p.mp
    g.handle(s, { op: 'cast', spell })
    const release = s.art.release
    g.receive(p, 4, q, [])
    g.receive(p, 3, q, [])
    assert.equal(s.art.id, spell)
    if (spell === 'heal') assert.equal(release - g.now, 1500)
    g.tick(0, release - 1)
    assert.equal(p.hp, 35)
    assert.equal(p.mp, mana)
    g.tick(0, release)
    assert.ok(p.hp > 35 && p.mp < mana && p.cooldowns[spell] > g.now)
    if (spell !== 'heal') assert.ok(ally.hp > 42)
  }
})

function counter(weapon, key, victim, action) {
  const { g, s, p, q, choose } = court(weapon, action === 'chorus' ? 2 : 1, victim)
  g.attackRoll = () => 0
  g.critRoll = () => 1
  const other = g.online.get(q.id)
  if (weapon === 'blade') q.x = p.x + (key === 'N03' ? 7 : 1.4)
  if (action === 'heal' || action === 'chorus') q.hp -= 40
  if (action === 'N04') q.sp -= 40
  const use = (s, id, key) => g.handle(s, /^[NF]/.test(key)
    ? { op: 'art', art: key, id } : { op: 'cast', spell: key, id })
  use(other, action === 'heal' ? q.id : p.id, action)
  assert.equal(other.art?.id, action)
  const bar = g.snapshot(s).artActions.find(a => a.from === q.id && preparing(a, g.now))
  assert.equal(bar?.id, action)
  assert.equal(castEnd(bar), other.art.release)
  const ai = choose()
  const mana = q.mp, stamina = q.sp
  use(s, q.id, key)
  if (['N10', 'N22', 'F14'].includes(key)) assert.ok(!s.art)
  if (s.art) {
    g.now = s.art.finish
    advanceArt(g, s)
  }
  finishFlights(g)
  assert.equal(q.mp, mana)
  assert.equal(q.sp, stamina)
  assert.ok(!q.cooldowns?.[action])
  return { g, q, s, other, ai: ai?.art || ai?.spell }
}

test('Gezielte Konter stoppen alle drei Schulen vor der Zahlung. KI wählt verfügbare Konter.', () => {
  for (const [weapon, key, victim, action] of [
    ['blade', 'N03', 'magic', 'heal'], ['blade', 'N10', 'magic', 'heal'], ['blade', 'N22', 'archery', 'F12'],
    ['blade', 'N07', 'magic', 'chorus'], ['archery', 'F14', 'magic', 'heal'],
    ['archery', 'F01', 'magic', 'heal'], ['archery', 'F13', 'blade', 'N04'], ['magic', 'bolt', 'blade', 'N24'],
    ['magic', 'bolt', 'archery', 'F12'], ['magic', 'bolt', 'magic', 'heal'],
  ]) {
    const { other, ai } = counter(weapon, key, victim, action)
    assert.ok(!other.art, key + ' gegen ' + action)
    assert.ok(({ blade: ['N10','N22','N07','N03'], archery: ['F14','F13','F01'], magic: ['bolt'] })[weapon].includes(ai), weapon + ' ' + ai)
  }
})

test('Eine begonnene Serie meldet nur das erste Ausholen. Willenskraft schützt die Konzentration.', () => {
  const { g, s, p, q } = court('archery')
  const watcher = g.online.get(q.id)
  g.handle(s, { op: 'art', art: 'F10', id: q.id })
  const cue = () => g.snapshot(watcher).artActions.find(a => a.from === p.id && preparing(a, g.now))
  assert.equal(castEnd(cue()), s.art.release)
  p.willUntil = g.now + 2000
  g.disruptFocus(p, 'bolt')
  assert.equal(s.art.id, 'F10')
  g.now = s.art.release
  advanceArt(g, s)
  assert.ok(s.art.paid)
  assert.equal(cue(), undefined)
  delete p.willUntil
  g.disruptFocus(p, 'bolt')
  assert.ok(s.art.paid)
})

test('Donnerkeil stoppt keine Angriffszauber, normale Magie keine Heilung', () => {
  assert.ok(!counter('archery','F14','magic','meteor').other.art)
  assert.equal(counter('magic','bolt','magic','meteor').other.art.id, 'meteor')
  assert.equal(counter('magic','fire','magic','heal').other.art.id, 'heal')
})

test('Heilung prüft ein Teamziel bei der Freigabe erneut und fällt nicht auf Selbstheilung zurück', () => {
  const { g, s, p, ally } = court('magic', 2)
  const mana = p.mp
  ally.hp = 25
  const hp = p.hp
  g.handle(s, { op: 'cast', spell: 'heal', id: ally.id })
  const release = s.art.release
  ally.x = p.x + 33
  g.tick(0, release)
  assert.equal(ally.hp, 25)
  assert.equal(p.hp, hp)
  assert.equal(p.mp, mana)
})

test('Jägerschüsse erhalten nur im Duell und in der Liga den eigenen Faktor gegen Zauberstäbe', () => {
  assert.equal(artPvpFactor(true, 'magic', duelDamageFactors), 0.75)
  for (const weapon of ['archery', 'crossbow', 'blade']) {
    assert.equal(artPvpFactor(true, weapon, duelDamageFactors), 0.71)
  }
  assert.equal(artPvpFactor(true, 'magic'), 1.12)
  assert.equal(artPvpFactor(true, 'magic', { ranged: 0.8 }), 0.8)
  assert.equal(artPvpFactor(false, 'magic', duelDamageFactors), 1.52)
})

test('Fallensteller setzt Magier mit Gift und Krähenfüßen unter Druck, unterbricht aber zuerst die Heilung', () => {
  const { g, p, q, choose } = court('archery', 1, 'magic')
  p.mastery = { plan: { trapper: 75 } }
  p.arts = ['F07', 'F22', 'F14', 'F03']
  assert.equal(choose().art, 'F22')
  q.rootUntil = g.now + 500
  assert.equal(choose().art, 'F07')
  delete q.rootUntil
  q.hp -= 40
  g.handle(g.online.get(q.id), { op: 'cast', spell: 'heal', id: q.id })
  assert.equal(choose().art, 'F14')
})

test('Jäger plant Mal, Schattenmantel und Meisterschuss nur bei verfügbarer Folge', () => {
  const { g, s, p, q, choose } = court('archery', 1, 'magic')
  p.arts = ['F19', 'F05', 'F12']
  assert.equal(choose().art, 'F05')
  p.arts = ['F19', 'F12']
  assert.equal(choose().art, 'F19')
  p.sp = 24
  assert.notEqual(choose()?.art, 'F19')
  p.sp = 100
  g.handle(s, choose())
  g.tick(0, s.art.release)
  g.now = s.next
  assert.equal(choose().art, 'F12')
  g.handle(s, choose())
  assert.ok(p.cloakUntil > g.now)
  const watcher = g.online.get(q.id)
  assert.ok(!g.snapshot(watcher).artActions.some((a) => a.id === 'F12'))
  q.scoutUntil = g.now + 5000
  assert.ok(g.snapshot(watcher).artActions.some((a) => a.id === 'F12'))
  const release = s.art.release
  g.receive(p, 3, q, [])
  assert.ok(s.art && !p.cloakUntil)
  assert.ok(g.snapshot(watcher).artActions.some(a => a.id === 'F12' && preparing(a, g.now)))
  g.tick(0, release)
  assert.ok(p.cooldowns?.F12 > g.now)
})

test('Labor übernimmt neue Werte nur zwischen Spiegelpaaren und verwirft ungültige Änderungen', async (t) => {
  const { pairs, readTuning } = await import('../tools/lernarena/duelTuning.mjs')
  const { mkdtempSync, writeFileSync, rmSync } = await import('node:fs')
  const { tmpdir } = await import('node:os')
  const { join } = await import('node:path')
  const dir = mkdtempSync(join(tmpdir(), 'ew-duel-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const file = join(dir, 'tuning.json')
  writeFileSync(file, '{"windup":{"heal":800}}')
  const game = pairs(file, 0, 1, 1)
  const first = game.next().value
  writeFileSync(file, '{"windup":{"heal":550}}')
  const second = game.next().value
  assert.equal(first.seed, second.seed)
  assert.equal(first.left, second.right)
  assert.equal(second.tuning.windup.heal, 800)
  const third = game.next().value
  assert.equal(third.tuning.windup.heal, 550)
  for (const broken of [
    '{}x',
    '{"windup":{"unknown":1}}',
    '{"windup":{"heal":499}}',
    '{"windup":{"heal":2001}}',
    '{"windup":{"spring":1000}}',
    '{"windup":{"lifeflow":500}}',
    '{"damage":{"ranged":6}}',
    '{"aim":0}',
    '{"selfStream":0.49}',
    '{"selfStream":1.1}',
  ]) {
    writeFileSync(file, broken)
    assert.throws(() => readTuning(file))
  }
  writeFileSync(file, '{}')
  assert.equal(readTuning(file).windup.heal, 1500)
})

test('Ein freier Feuerring in der Arena trifft Gegner im Kreis und schont das eigene Team', () => {
  const { g, s, p, q, ally } = court('magic', 2)
  const hp = [p.hp, ally.hp, q.hp]
  g.handle(s, { op: 'cast', spell: 'burst', heading: p.a })
  assert.equal(g.projectiles.pending.length, 1)
  q.x = p.x + 4
  g.now = g.projectiles.pending[0].at
  g.projectiles.tick()
  assert.deepEqual([p.hp, ally.hp], hp.slice(0, 2))
  assert.ok(q.hp < hp[2])
})

test('KI · direkte Hilfe bis 32 m, hinter dem Brunnen nur Gruppenhilfe', () => {
  const { g, s, p, q, ally, choose } = court('magic', 2)
  Object.assign(p, { x: 3984, z: 304, hp: Math.floor(p.hp * 0.7), book: ['heal', 'chorus'] })
  Object.assign(ally, { x: 4016, z: 304, hp: 35 })
  assert.equal(battleOptions(g, s, q, [ally]).commands[30]?.id, ally.id)
  ally.z = p.z = 300
  assert.ok(!battleOptions(g, s, q, [ally]).commands[30])
  assert.equal(choose()?.spell, 'chorus')
})

test('Arena · Flächen folgen der Blickrichtung, einem Angreifer oder der manuellen Auswahl', () => {
  for (const mode of ['ray', 'hit', 'selected', 'covered']) {
    const { g, s, p, q, ally } = court('magic', 2)
    const attacker = g.players.find(o => o !== p && o !== q && o !== ally)
    Object.assign(attacker, {x:p.x + 1, z:p.z + 6})
    if (mode === 'hit' || mode === 'selected') g.hurt(p, 4, attacker)
    const notes = []
    s.send = m => { if (m.areaAim) notes.push(m.log) }
    if (mode === 'covered') {
      const wall = g.leagueRoom.blocks.find(b => !b.water && !b.rim)
      Object.assign(p, { x:wall.x - 4, z:wall.z })
      Object.assign(q, { x:wall.x + 4, z:wall.z })
      assert.ok(!clearShot(g, p, q))
    }
    g.handle(s, {op:'cast', spell:'frostfield', id:['selected','covered'].includes(mode) ? q.id : undefined})
    const area = g.fields.active[0]?.area
    if (mode === 'covered') {
      assert.match(notes[0], /Sichtlinie blockiert/)
      assert.notEqual(area?.x, q.x)
    } else {
      const target = mode === 'hit' ? attacker : q
      assert.deepEqual([area?.x, area?.z], [target.x,target.z], mode)
    }
  }
})
