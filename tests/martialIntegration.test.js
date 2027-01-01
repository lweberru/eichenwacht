import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { arts } from '../client/martial.js'
import { maxima, weapons } from '../client/progression.js'
import { armament } from '../client/equipment.js'
import { taunted } from '../server/pursuit.js'
import { teacherFor } from '../client/academy.js'

function encounter() {
  const g = new Game({ spawns: [] }, { martial: true, trialKit: true })
  g.now += 720000 - g.now % 1440000
  g.attackRoll = () => 0
  g.damageRoll = () => 0.5
  g.critRoll = () => 1
  const send = (s, op, args) => g.handle(s, { op, ...args })
  const art = (s, art, target, point) => send(s, 'art', { art, id: target?.id, point })
  const tick = ms => g.tick(0.05, g.now + ms)
  function hero(name, item, z, team) {
    const p = g.create(name, name)
    const s = g.login(name, () => true)
    p.artSupplies = {}
    p.arts = Object.keys(arts)
    p.book.push('ward', 'aegis', 'lifeflow', 'firewall')
    Object.assign(p.bag, { emberSalt: 10, lifeEssence: 10, herb: 10, nettle: 10, shard: 10, sunleaf: 10, resin: 10 })
    Object.assign(p.skills, { magic: 65, spirit: 65, stealth: 100 })
    Object.assign(p, { x: 60, z, team, ...maxima(p) })
    if (team) (g.db.teams[team] ??= []).push(p.id)
    send(s, 'weapon', { item })
    assert.equal(p.weapon, item)
    return s
  }
  function foe(elite, z = 62) {
    const m = { id: 'bear', type: 'bear', a: 0, x: 60, z, base: { x: 60, z }, hp: 3000, max: 3000,
      elite, windupUntil: g.now + 60000, attackAt: g.now + 60000 }
    g.mobs.push(m)
    return m
  }
  return { g, hero, foe, send, art, tick }
}

test('T04 · boss focus switches to the tank, protection caps and healing apply across three books', () => {
  const { g, hero, foe, send, art, tick } = encounter()
  const tank = hero('Alva', 'blade', 60, 'oak')
  const archer = hero('Bero', 'archery', 56, 'oak')
  const mage = hero('Cara', 'magic', 58, 'oak')
  const m = foe('boss')
  m.target = archer.p.id
  tank.p.hp -= 40
  const hp = tank.p.hp
  send(tank, 'skill', { skill: 'tactics' })
  assert.equal(m.target, tank.p.id)
  assert.ok(taunted(m, g.now))
  send(mage, 'cast', { spell: 'lifeflow', id: tank.p.id })
  assert.equal(tank.p.lifeflow.caster, mage.p.id)
  art(archer, 'F05', m)
  tick(1000)
  assert.ok(tank.p.hp > hp)
  assert.equal(g.war.power(archer.p, false, m), 1.15)
  assert.equal(g.war.power(tank.p, false, m), 1)
  art(tank, 'N24')
  art(archer, 'F11', m)
  send(mage, 'cast', { spell: 'aegis' })
  tick(600)
  tick(700)
  assert.equal(g.war.defense(m), 0.875)
  assert.equal(m.target, tank.p.id)
  for (const { p } of [tank, archer, mage]) {
    assert.ok(p.aegis > g.now)
    assert.ok(g.war.banner(p))
    assert.equal(g.war.mitigation(p, 0.65, false), 0.52)
  }
  tick(500)
  art(tank, 'N18')
  assert.equal(g.war.mitigation(tank.p, 0.65, false), 0.30)
  assert.equal(g.war.mitigation(tank.p, 0.65, true), 0.55)
  const hpBefore = m.hp
  art(archer, 'F12', m)
  assert.equal(archer.art.release - g.now, 2300)
  tick(2300)
  assert.equal(m.hp, hpBefore)
  tick(700)
  const normal = armament(archer.p).damage * 950 / weapons.archery.delay
  assert.equal(hpBefore - m.hp, Math.round(Math.round(normal * 6 * 1.15) * 1.125))
  assert.ok(!taunted(m, g.now))
})

test('T05 · mixed fighter retains spell support and master cooldown, never both master stances', () => {
  const { g, hero, foe, send, art, tick } = encounter()
  const s = hero('Alva', 'magic', 60)
  const { p } = s
  send(s, 'cast', { spell: 'ward' })
  tick(950)
  send(s, 'cast', { spell: 'lifeflow' })
  tick(1000)
  send(s, 'weapon', { item: 'blade' })
  art(s, 'N25')
  tick(600)
  const master = p.cooldowns.master
  assert.ok(p.avatarUntil > g.now && p.ward > g.now && p.lifeflow.until > g.now)
  send(s, 'weapon', { item: 'archery' })
  assert.equal(p.weapon, 'blade')
  tick(12500)
  send(s, 'weapon', { item: 'archery' })
  assert.equal(p.weapon, 'archery')
  assert.ok(!p.avatarUntil && p.ward > g.now && p.lifeflow.until > g.now)
  art(s, 'F25')
  assert.equal(s.art, undefined)
  assert.equal(p.cooldowns.master, master)
  assert.equal(p.cooldowns.N25, master)
  const m = foe(undefined, 69)
  p.pets = ['wolf']
  art(s, 'F19')
  tick(500)
  assert.ok(p.cloakUntil > g.now && !s.pet)
  const tips = p.bag.masterTip
  art(s, 'F12', m)
  art(s, 'F12', m)
  assert.ok(p.cloakUntil > g.now && s.art.aimedCloak && !s.art.opening)
  tick(2800)
  assert.ok(!p.cloakUntil)
  assert.equal(p.bag.masterTip, tips - 1)
  assert.equal(g.projectiles.pending.length, 1)
  const cd = structuredClone(p.cooldowns)
  g.leave(s)
  const back = g.login('Alva', () => true)
  tick(800)
  assert.equal(m.hp, m.max)
  assert.deepEqual(back.p.cooldowns, cd)
  assert.ok(!back.art && !back.p.cloakUntil)
})

test('T05 · immunity is shared by attackers, willpower stops forced movement and protected targets cost nothing', () => {
  const { g, hero, send, art, tick } = encounter()
  const a = hero('Alva', 'blade', 60)
  const b = hero('Bero', 'blade', 60)
  const victim = hero('Cara', 'archery', 62)
  const p = victim.p
  art(a, 'N10', p)
  assert.equal(p.stunnedUntil, g.now + 1600)
  send(victim, 'will')
  assert.ok(!p.stunnedUntil)
  art(b, 'N07', p)
  tick(250)
  assert.equal(p.z, 62)
  assert.equal(p.forceAgain, undefined)
  tick(2000)
  art(b, 'N10', p)
  tick(250)
  assert.ok(!p.stunnedUntil)
  assert.equal(g.war.root(a.p, p, 'F08', 3000), true)
  assert.equal(p.rootUntil, g.now + 1500)
  tick(1500)
  assert.equal(g.war.root(b.p, p, 'F04', 3000), true)
  assert.equal(p.rootUntil, g.now + 900)
  tick(900)
  assert.equal(g.war.root(a.p, p, 'F08', 3000), false)
  const { x, z } = teacherFor('melee')
  Object.assign(p, { x, z })
  Object.assign(a.p, { x, z: z + 1 })
  const bag = structuredClone(a.p.bag)
  art(a, 'N01', p)
  assert.ok(!a.art && !a.p.cooldowns.N01)
  assert.deepEqual(a.p.bag, bag)
})

test('Team sparring clears outside buffs and immediately releases the guard when a fighter surrenders', () => {
  const { g, hero, send, art, tick } = encounter()
  const a = hero('Alva', 'blade', 60, 'oak')
  const b = hero('Bero', 'archery', 61, 'oak')
  const c = hero('Cara', 'archery', 62)
  const duel = (s, action, data) => send(s, 'duel', { id: s.lobby?.id || s.match?.id, action, ...data })
  const end = g.now + 18000
  Object.assign(a.p, { ward: end, aegis: end, might: end, brace: end, cooldowns: { N08: end } })
  duel(a, 'create', { mode: 'sides' })
  duel(a, 'invite', { target: b.p.id, side: 1 })
  duel(a, 'invite', { target: c.p.id, side: 0 })
  duel(b, 'accept')
  duel(c, 'accept')
  duel(a, 'start')
  const { arena, players } = a.match
  const tank = players.get(a).fighter.p
  const enemy = players.get(b).fighter.p
  const ally = players.get(c).fighter.p
  for (const key of ['ward', 'aegis', 'might', 'brace', 'cooldowns']) assert.ok(!tank[key], key)
  tick(3100)
  art(a, 'N08', enemy)
  assert.ok(!tank.cooldowns?.N08)
  art(a, 'N08', ally)
  tick(700)
  assert.equal(arena.war.get('N08', ally)?.source, tank)
  assert.equal(arena.canPvP(tank, ally), false)
  assert.equal(arena.canPvP(tank, enemy), true)
  duel(a, 'leave')
  assert.equal(arena.war.get('N08', ally), undefined)
  assert.equal(players.size, 2)
  assert.equal(a.p.cooldowns.N08, end)
  assert.equal(a.p.might, end)
  assert.equal(a.p.aegis, end)
  duel(c, 'leave')
  assert.equal(g.duels.active.size, 0)
})

test('Preparation cannot be carried into an arena, and switching books clears personal openings', () => {
  const { g, hero, send, art, tick } = encounter()
  const a = hero('Alva', 'archery', 60)
  const b = hero('Bero', 'blade', 68)
  art(a, 'F12', b.p)
  send(a, 'duel', { action: 'create', mode: 'solo' })
  assert.ok(!a.lobby)
  send(a, 'weapon', { item: 'blade' })
  assert.equal(a.next, g.now + 2000)
  tick(2000)
  send(a, 'weapon', { item: 'archery' })
  art(a, 'F19')
  tick(100)
  tick(12500)
  assert.ok(g.war.combos.available(a.p).length)
  send(a, 'weapon', { item: 'blade' })
  assert.equal(a.p.weapon, 'blade')
  assert.ok(!a.p.cloakUntil)
  assert.deepEqual(g.war.combos.available(a.p), [])
  assert.equal(a.p.cooldowns.invisible, a.p.cooldowns.F19)
})

for (const elite of ['champion', 'boss']) test(elite + ' · control exceptions never suppress direct hits', () => {
  const { g, hero, foe, art, tick } = encounter()
  const a = hero('Alva', 'blade', 60, 'oak')
  const b = hero('Bero', 'archery', 56, 'oak')
  const m = foe(elite)
  const boss = elite === 'boss'
  art(a, 'N05', m)
  art(b, 'F08', m)
  tick(250)
  tick(700)
  assert.equal(g.war.defense(m), boss ? 0.875 : 0.8125)
  assert.equal(m.rootUntil, boss ? undefined : g.now + 1500)
  const before = m.hp
  art(b, 'F14', m)
  tick(700)
  assert.ok(m.hp < before)
  assert.equal(m.silencedUntil, boss ? undefined : g.now + 2000)
  art(a, 'N01', m)
  tick(700)
  const normal = armament(a.p).damage * 750 / weapons.blade.delay
  assert.equal(g.war.get('N01', m).total, Math.round(normal * arts.N01.bleed * (boss ? 0.8 : 1)))
})

test('A snared monster stays in a teammate’s firewall, and taunt retains focus under fire rain', () => {
  const { g, hero, foe, send, art, tick } = encounter()
  const a = hero('Alva', 'blade', 60, 'oak')
  const b = hero('Bero', 'archery', 62, 'oak')
  const c = hero('Cara', 'magic', 58, 'oak')
  const m = foe()
  art(b, 'F04')
  tick(700)
  assert.ok(m.rootUntil > g.now)
  send(c, 'cast', { spell: 'firewall', id: m.id })
  const at = { x: m.x, z: m.z }
  tick(1200)
  assert.ok(m.hp < m.max && m.rootUntil > g.now)
  assert.deepEqual({ x: m.x, z: m.z }, at)
  send(a, 'skill', { skill: 'tactics' })
  art(b, 'F24', m, at)
  tick(1200)
  tick(1000)
  assert.ok(g.hunterFields.active.some(f => f.id === 'F24'))
  assert.ok(taunted(m, g.now))
  assert.equal(m.target, a.p.id)
})

test('N05 benefits another player’s F12 while lifeflow heals the N12 sacrifice over time', () => {
  const { g, hero, foe, send, art, tick } = encounter()
  const a = hero('Alva', 'blade', 60, 'oak')
  const b = hero('Bero', 'archery', 56, 'oak')
  const c = hero('Cara', 'magic', 58, 'oak')
  const m = foe()
  art(a, 'N05', m)
  tick(800)
  art(b, 'F12', m)
  const before = m.hp
  tick(2800)
  tick(700)
  const normal = armament(b.p).damage * 950 / weapons.archery.delay
  assert.equal(before - m.hp, Math.round(Math.round(normal * 6) * 1.25))
  send(c, 'cast', { spell: 'lifeflow', id: a.p.id })
  art(a, 'N12', m)
  tick(650)
  const hp = maxima(a.p).hp
  const paid = a.p.hp
  assert.equal(Math.round(hp - paid), Math.round(hp * 0.12))
  tick(350)
  assert.equal(Math.round(a.p.hp - paid), a.p.lifeflow.power)
  assert.ok(a.p.hp < hp)
})

test('Die gegnerische Anzeige zeigt die Vorbereitung, verrät aber keine Fallenkoordinaten', () => {
  for (const id of ['F04', 'F17', 'F22']) {
    const { hero, art, g, tick } = encounter()
    const hunter = hero('Alva', 'archery', 60)
    const observer = hero('Bero', 'blade', 72)
    hunter.p.mastery = { plan: { trapper: 10 } }
    art(hunter, id, observer.p, id === 'F04' ? undefined : { x: 60, z: 64 })
    const seen = s => g.snapshot(s).artActions.find(a => a.id === id)
    const cue = seen(observer)
    assert.equal(cue.from, hunter.p.id)
    assert.ok(cue.release > g.now)
    assert.equal(cue.x, undefined)
    assert.equal(cue.z, undefined)
    tick(700)
    assert.equal(seen(observer), undefined)
    assert.ok(seen(hunter).armed)
    observer.p.scoutUntil = g.now + 1000
    assert.ok(seen(observer).armed)
    assert.equal(seen(observer).from, undefined)
  }
})
