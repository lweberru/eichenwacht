import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { biases } from '../client/agents.js'
import { spells, dist } from '../client/world.js'
import { insideField } from '../client/elements.js'
import { evade } from '../server/agentEvasion.js'
import { lands } from '../server/combat.js'
import { playerTag, redPlayer } from '../client/cooperation.js'
import { interactionIcon } from '../client/strikepad.js'

function encounter() {
  const g = new Game({ spawns: [] }, { martial: true })
  g.events.data.enabled = false
  g.attackRoll = () => 0
  g.create('player', 'Merlin')
  const s = g.login('player', () => {})
  const p = s.p
  Object.assign(p, { weapon: 'magic', book: Object.keys(spells), x: 0, z: -28, a: Math.PI })
  p.skills.magic = 85
  p.bag.wand = 1
  p.equipment.magic = 'wand'
  for (const a of Object.values(spells)) for (const id of Object.keys(a.cost)) p.bag[id] = 12
  const story = 'Merle schnitzt ihre Bögen aus den Zweigen eines Apfelbaums am Kai von Dornhafen. '
    .repeat(9)
    .trim()
  assert.equal(
    g.agents.manage({
      action: 'agentSave',
      name: 'Merle Bach',
      profile: 'hunter',
      ethic: 'evil',
      story,
      play: 20,
      sleep: 15,
      weights: { ...biases('hunter'), steal: 3 },
    }),
    undefined,
  )
  const id = g.agents.report()[0].id
  g.agents.manage({ action: 'agentOn', id })
  const r = g.agents.active.get(id),
    q = r.s.p
  Object.assign(q, { x: 0, z: -32, karma: -400 })
  return { g, s, p, q, r }
}
test('Only an active automated attacker can be targeted in self-defense without selecting a player', () => {
  const { g, s, p, q, r } = encounter()
  const target = () => g.enemy(p, undefined, 10, 0)
  assert.equal(target(), undefined)
  g.attackRoll = () => 1
  lands(g, q, p, 'swing', 'blade')
  assert.equal(target(), q)
  assert.equal(g.enemy(p, undefined, 2, 0), undefined)
  const view = g.snapshot(s)
  assert.equal(view.entities.find((o) => o.id === q.id).hostile, true)
  assert.equal(
    interactionIcon(
      view,
      view.entities.find((o) => o.id === q.id),
    ),
    undefined,
  )
  q.team = p.team = 't'
  assert.equal(target(), undefined)
  q.team = p.team = undefined
  q.guild = p.guild = 'g'
  assert.equal(target(), undefined)
  q.guild = p.guild = undefined
  q.hidden = g.now + 999
  assert.equal(target(), undefined)
  q.hidden = 0
  r.s.away = true
  assert.equal(target(), undefined)
  r.s.away = false
  g.rules.pvp = false
  assert.equal(target(), undefined)
  g.rules.pvp = true
  const wolf = { id: 'wolf', type: 'wolf', hp: 30, x: 1, z: -28 }
  g.mobs.push(wolf)
  assert.equal(g.enemy(p, wolf.id, 10, 0), wolf)
  assert.equal(g.enemy(p, 'missing', 10, 0), undefined)
  assert.equal(target(), q)
  g.now += 12000
  assert.equal(target(), undefined)
  assert.equal(g.enemy(p, q.id, 10), q)
  g.create('other', 'Mira')
  const h = g.login('other', () => {}).p
  Object.assign(h, { x: 0, z: -30, karma: -400 })
  g.hurt(p, 1, h)
  assert.equal(target(), undefined)
})
test('Nur der tatsächliche KI-Angreifer eines fremden Teams wird trotz blauer Tarnung vorübergehend rot',()=>{
  const {g,s,p,q}=encounter()
  g.create('second','Gerda')
  const other=g.login('second',()=>{})
  Object.assign(other.p,{x:1,z:-30,automated:true,karma:15})
  other.p.team=q.team='foreign'
  q.disguiseUntil=g.now+60000
  function colour(id,viewer=s) {
    const view=g.snapshot(viewer), player=view.entities.find(o=>o.id===id)
    assert.ok(player.karma>=0 && player.grouped)
    assert.equal(redPlayer(view,player),playerTag(view,player)==='outlaw')
    return playerTag(view,player)
  }
  assert.equal(colour(q.id),'other')
  g.hurt(p,1,q)
  assert.equal(colour(q.id),'outlaw')
  assert.equal(colour(other.p.id),'other')
  g.create('observer','Lisa')
  const observer=g.login('observer',()=>{})
  Object.assign(observer.p,{x:1,z:-30})
  assert.equal(colour(q.id,observer),'other')
  g.now+=12000
  assert.equal(colour(q.id),'other')
  assert.equal(playerTag({duel:{}},{karma:-10}),'deliver')
  assert.equal(playerTag({duel:{}},{karma:10,hostile:true}),'outlaw')
  assert.equal(playerTag({},{karma:-10}),'outlaw')
})
for (const key of ['firewall', 'frostfield', 'hail', 'meteors', 'vortex'])
  test('AI moves clear of ' + key + ' even while recovering from an attack', () => {
    const { g, s, p, q, r } = encounter()
    g.hurt(p, 2, q)
    r.s.next = g.now + 8000
    const start = { x: q.x, z: q.z }
    g.handle(s, { op: 'cast', spell: key, heading: 0 })
    if (s.art?.spell) g.tick(0, s.art.release)
    const f = g.fields.active[0]
    assert.equal(f?.duel, q.id)
    for (let i = 0; i < 60; i++) g.tick(0.05, g.now + 50)
    assert.ok(dist(q, start) > 1, key + ' displacement ' + dist(q, start))
    assert.equal(insideField(f.area, q), false)
    assert.ok(!q.death)
  })
test('Evasion respects field ownership, immobilization, ice openings, armed traps and expiry', () => {
  const { g, p, q, r } = encounter()
  g.fields.prepare(p, 'frostfield', 10, q, null)()
  const f = g.fields.active[0]
  assert.equal(evade(g, r), false)
  f.duel = q.id
  q.rootUntil = g.now + 300
  assert.equal(evade(g, r), false)
  q.rootUntil = 0
  f.area.cuts = [{ x: q.x, z: q.z, r: 1 }]
  assert.equal(evade(g, r), false)
  delete f.area.cuts
  assert.equal(evade(g, r), true)
  f.area.until = g.now
  assert.equal(evade(g, r), false)
  assert.equal(r.s.dx, 0)
  assert.equal(r.s.dz, 0)
  g.fields.prepare(p, 'trap', 10, undefined, q)()
  assert.equal(evade(g, r), false)
})

test('Walking clear of overlapping fields avoids both, and hostile hunter fields also cause evasion', () => {
  const { g, s, p, q, r } = encounter()
  g.fields.prepare(p, 'firewall', 10, undefined, q)()
  g.fields.prepare(p, 'hail', 10, undefined, q)()
  r.s.next = g.now + 6000
  for (let i = 0; i < 60; i++) g.tick(0.05, g.now + 50)
  assert.ok(g.fields.active.length === 2)
  assert.ok(g.fields.active.every((f) => !insideField(f.area, q)))
  g.fields.active = []
  g.hunterFields.place(p, 'F21', q, 9, q.id, 0)
  assert.equal(evade(g, r), true)
  g.hunterFields.clear(p)
  assert.equal(evade(g, r), false)
})
test('Self defense works on standard attacks with no focus and obeys protected areas', () => {
  const { g, s, p, q } = encounter()
  g.hurt(p, 1, q)
  const before = q.hp
  g.handle(s, { op: 'act', key: 1, heading: 0 })
  for (let i = 0; i < 15; i++) g.tick(0.05, g.now + 50)
  assert.ok(q.hp < before)
  p.x = q.x = 0
  p.z = q.z = 0
  assert.equal(g.aggressor(p, 12), undefined)
})

import { actionsForPlayer } from '../client/cooperation.js'
for (const action of ['leave', 'remove']) test('Gegenseitiger Teamschutz vor Karma und Rache bis 10 s nach ' + action, () => {
  const { g, s, p, q, r } = encounter()
  g.now = Date.now() + 10000
  p.karma = -50
  q.z = -30
  g.hurt(p, 1, q)
  g.teams.handle(s, { action: 'create' })
  g.teams.join(r.s, p.team, p)
  const check = (tag) => {
    for (const [viewer, target] of [[s, q], [r.s, p]]) {
      const state = g.snapshot(viewer)
      const other = state.entities.find(o => o.id === target.id)
      assert.equal(playerTag(state, other), tag)
      assert.equal(actionsForPlayer(state, other).canFight, tag === 'outlaw')
      assert.equal(actionsForPlayer(state, other).canSteal, tag === 'outlaw')
      assert.equal(g.canPvP(viewer.p, target, true), tag === 'outlaw')
    }
  }
  check('deliver')
  g.teams.handle(action === 'leave' ? r.s : s, { action, id: q.id })
  check('other')
  assert.equal(g.enemy(p, undefined, 10, 0), undefined)
  const copy = new Game(structuredClone(g.db), { martial: true })
  copy.now = g.now + 9999
  assert.ok(copy.teams.protectedPair(q, p))
  g.now += 9999
  check('other')
  g.now++
  check('outlaw')
  g.teams.expire()
  assert.equal(Object.keys(g.db.teamTruces).length, 0)
})

test('Erst ein Treffer macht die fremde KI zum automatischen Flächenziel', () => {
  for (const attacked of [false, true]) {
    const { g, s, p, q } = encounter()
    if (attacked) g.hurt(p, 2, q)
    const hp = q.hp
    g.handle(s, { op: 'cast', spell: 'burst', heading: Math.PI })
    g.now = g.projectiles.pending[0].at
    g.projectiles.tick()
    assert.equal(q.hp < hp, attacked)
  }
  const { g, s, p, q } = encounter()
  q.z = p.z - 7
  g.hurt(p, 2, q)
  g.handle(s, { op: 'cast', spell: 'frostfield', heading: Math.PI })
  const field = g.fields.active[0]
  assert.equal(field.area.z, q.z)
  assert.equal(field.duel, q.id)
  assert.equal(field.area.x, q.x)
})

test('Ein menschlicher Angreifer in der Welt hat Vorrang, ein unbeteiligter Spieler bleibt verschont', () => {
  for (const mode of ['none', 'miss', 'hit', 'team', 'exit']) {
    const { g, s, p } = encounter()
    const q = g.create('other', 'Konrad')
    const other = g.login('other', () => {})
    Object.assign(q, { x: 0, z: -36 })
    if (mode === 'miss') g.incoming(q, p)
    else if (mode !== 'none') g.hurt(p, 5, q)
    if (mode === 'team') p.team = q.team = 'allies'
    if (mode === 'exit') g.online.set(q.id, {...other})
    g.handle(s, { op: 'cast', spell: 'frostfield' })
    const field = g.fields.active[0]
    assert.equal(field.area.z, mode === 'hit' ? q.z : p.z - 3.8, mode)
    assert.equal(field.duel === q.id, mode === 'hit', mode)
  }
})
