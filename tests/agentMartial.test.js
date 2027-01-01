import test from 'node:test'
import assert from 'node:assert/strict'
import { duels } from '../client/duels.js'
import { martialAttack } from '../server/agentMartial.js'
import { Game } from '../server/game.js'
import { biases } from '../client/agents.js'
import { arts, starterSupplies } from '../client/martial.js'
import { teacherFor } from '../client/academy.js'
import { catalog } from '../client/martialEconomy.js'
import { clearShot } from '../client/cover.js'
import { markets } from '../client/world.js'
import { combatTime } from '../client/survival.js'

function setup(mode = 'blade', martial = true) {
  const g = new Game({ spawns: [] }, { martial })
  g.events.data.enabled = false
  g.attackRoll = () => 0
  g.critRoll = () => 1
  g.damageRoll = () => 0.5
  g.now -= g.now % 1440000 - 720000
  assert.equal(g.agents.manage({
    action: 'agentSave', name: 'Fenna', profile: 'hunter', ethic: 'good', play: 60, sleep: 60,
    weights: { ...biases('hunter'), [mode]: 5 }, story: 'Fenna beschützt Reisende an der Furt.',
  }), undefined)
  const { id } = g.agents.report()[0]
  g.agents.manage({ action: 'agentOn', id })
  const r = g.agents.active.get(id), { s } = r, { p } = s
  r.restAt = Infinity
  if (mode === 'archery') p.bag.bow = 1
  g.handle(s, { op: 'weapon', item: mode })
  assert.equal(p.weapon, mode)
  const sent = []
  const handle = g.handle.bind(g)
  g.handle = (actor, message) => {
    if (actor === s) sent.push(message)
    return handle(actor, message)
  }
  function danger(distance) {
    Object.assign(p, { x: 60, z: 60, lastHit: g.now })
    const pos = { x: p.x, z: p.z + distance }
    const foe = { type: 'bear', id: 'bear', a: 0, ...pos, base: pos, hp: 1000, max: 1000,
      target: id, windupUntil: g.now + 60000 }
    g.mobs.push(foe)
    return foe
  }
  function decide(ms = 301) {
    g.now += ms
    g.agents.tick()
  }
  // Resolve the real wind-up, projectile and recovery separately from the next decision.
  function resolve(ms) {
    const next = r.next
    r.next = Infinity
    g.tick(0.01, g.now + ms)
    r.next = next
  }
  return { g, p, s, r, sent, decide, danger, resolve }
}

for (const [mode, group, id] of [['blade', 'melee', 'N03'], ['archery', 'ranged', 'F03']]) {
  test(group + ' · Unterricht nur mit Waffenrang, Gold und erreichbarem Lehrer', () => {
    const { p, decide, sent } = setup(mode)
    const teacher = teacherFor(group)
    Object.assign(p, { x: teacher.x, z: teacher.z + 1 })
    p.bag.gold = arts[id].learn.gold
    decide()
    assert.ok(!p.arts.includes(id))
    p.skills[mode] = arts[id].rank
    p.bag.gold--
    decide(15001)
    assert.ok(!p.arts.includes(id))
    p.bag.gold++
    p.z += 6
    decide(15001)
    assert.ok(!p.arts.includes(id))
    p.z = teacher.z + 1
    decide()
    assert.ok(p.arts.includes(id))
    assert.equal(p.bag.gold || 0, 0)
    assert.deepEqual(sent.filter(m => m.op === 'learnArt'), [{ op: 'learnArt', art: id }])
  })
}

test('Beide Schulen · Gefundene Bücher werden erst ab dem erforderlichen Rang verbraucht', () => {
  const { p, decide } = setup()
  p.bag.manualN10 = p.bag.manualF10 = 1
  p.skills.blade = arts.N10.rank
  decide()
  assert.ok(p.arts.includes('N10'))
  assert.ok(!p.bag.manualN10)
  assert.equal(p.bag.manualF10, 1)
  p.skills.archery = arts.F10.rank
  decide(15001)
  assert.ok(p.arts.includes('F10'))
  assert.ok(!p.bag.manualF10)
})

test('Gebundene Vorräte reichen zuerst, dann bezahlt die Figur die Zutaten für Waffenöl', () => {
  const { p, decide, sent } = setup()
  assert.deepEqual(p.artSupplies, starterSupplies)
  Object.assign(p.bag, { ore: 1, resin: 1 })
  decide()
  assert.equal(p.bag.weaponOil, undefined)
  p.artSupplies.weaponOil = 0
  decide(15001)
  assert.ok(sent.some(m => m.op === 'craft' && m.item === 'weaponOil'))
  assert.equal(p.bag.weaponOil, catalog(true).recipes.weaponOil.qty)
  assert.ok(!p.bag.ore && !p.bag.resin)
})

test('Jägerin bezahlt Jagdschnur am Markt aus dem eigenen Geld', () => {
  const { p, decide } = setup('archery')
  const shop = markets[0]
  Object.assign(p, { x: shop.x, z: shop.z + 2 })
  p.bag.gold = 100
  p.artSupplies.huntingCord = 0
  decide()
  assert.ok(p.bag.huntingCord > 0)
  assert.equal(p.bag.gold, 100 - p.bag.huntingCord * catalog(true).price.huntingCord)
})

test('Nahkampf · Eröffnet mit Ansturm, nutzt nach dem Treffer Schockschlag am selben Ziel', () => {
  const { g, p, s, danger, decide, resolve } = setup()
  p.arts.push('N03', 'N10')
  p.skills.blade = 25
  p.bag.battlePowder = 1
  const enemy = danger(8)
  decide()
  assert.equal(s.art?.id, 'N03')
  resolve(100)
  resolve(300)
  assert.ok(g.war.comboView(p).some(c => c.id === 'N10' && c.to === enemy.id))
  assert.equal(p.artSupplies.powerBalm, starterSupplies.powerBalm - 1)
  decide(700)
  assert.ok(!s.art)
  assert.ok(enemy.stunnedUntil > g.now)
  assert.ok(p.cooldowns.N10 > g.now)
  assert.equal(g.war.comboView(p).length, 0)
  resolve(500)
  assert.ok(!p.bag.battlePowder)
})

test('Fernkampf · Festpinnen trifft vor dem Brandpfeil, beide Pfeile kosten Vorräte', () => {
  const { g, p, s, danger, decide, resolve } = setup('archery')
  p.arts.push('F03', 'F08')
  p.skills.archery = 25
  const enemy = danger(10)
  decide()
  assert.equal(s.art?.id, 'F08')
  resolve(600)
  resolve(600)
  assert.ok(g.war.comboView(p).some(c => c.id === 'F03' && c.to === enemy.id))
  decide()
  assert.equal(s.art?.id, 'F03')
  assert.equal(s.art.target, enemy)
  resolve(600)
  assert.equal(p.artSupplies.arrow, starterSupplies.arrow)
  assert.equal(p.artSupplies.fireTip, starterSupplies.fireTip - 1)
})

test('Ungültiger Rang, Abklingzeit und fehlendes Material lassen den Grundangriff frei', () => {
  const { g, p, sent, decide, danger } = setup()
  danger(1.7)
  p.arts.push('N06', 'N10')
  p.cooldowns = { N01: g.now + 5000 }
  p.skills.blade = 10
  p.artSupplies.weaponOil = 0
  p.bag.battlePowder = 1
  decide()
  assert.ok(combatTime(p, g.now))
  assert.ok(sent.some(m => m.op === 'act' && m.key === 1))
  assert.ok(!sent.some(m => m.op === 'art'))
  assert.equal(p.bag.battlePowder, 1)
})

test('Willenskraft befreit über die reguläre Aktion und respektiert die gemeinsame Pause', () => {
  const { g, p, sent, decide } = setup()
  p.stunnedUntil = g.now + 2000
  decide()
  assert.ok(!(p.stunnedUntil > g.now))
  p.stunnedUntil = g.now + 5000
  decide(3000)
  assert.equal(sent.filter(m => m.op === 'will').length, 1)
  assert.ok(p.stunnedUntil > g.now)
})

test('Ohne Probe weder Kampfkunstaktionen noch besondere Lehr- oder Vorratsaufträge', () => {
  const { p, sent, decide, danger } = setup('blade', false)
  danger(1.6)
  decide()
  assert.equal(p.arts, undefined)
  assert.equal(p.artSupplies, undefined)
  assert.ok(!sent.some(m => ['art', 'learnArt', 'will'].includes(m.op)))
})

test('Leibwache schützt das verletzte Teammitglied nach Eiserner Haut', () => {
  const { g, p, s, danger, decide, resolve } = setup()
  p.arts.push('N08')
  p.skills.blade = 25
  const ally = g.create('ally', 'Alva')
  const other = g.login('ally', () => {})
  const enemy = danger(1.7)
  Object.assign(ally, { x: p.x + 1, z: p.z, hp: 15 })
  g.handle(other, { op: 'team', action: 'invite', id: p.id })
  g.handle(s, { op: 'team', action: 'accept', id: s.invite.id })
  assert.ok(p.team && p.team === ally.team)
  enemy.target = ally.id
  decide()
  assert.ok(g.war.comboView(p).some(c => c.id === 'N08'))
  resolve(100)
  decide(600)
  assert.equal(p.artSupplies.leatherWrap, starterSupplies.leatherWrap - 2)
  assert.ok(g.war.get('N08', ally)?.braced)
})

test('Bei wenig Leben bleibt Brot für die Ruhephase, die Figur schützt sich im Kampf', () => {
  const { g, p, danger, decide, sent } = setup()
  danger(1.8)
  delete p.bag.potion
  p.hp = 20
  decide()
  assert.ok(combatTime(p, g.now))
  assert.ok(sent.some(m => m.op === 'art' && m.art === 'N02'))
  assert.ok(!sent.some(m => m.op === 'eat'))
})

test('Festpinnen und Brandpfeil brauchen keinen einfachen Pfeil mehr', () => {
  const { s, p, danger, decide } = setup('archery')
  p.arts.push('F03', 'F08')
  delete p.artSupplies.arrow
  p.skills.archery = 25
  danger(8)
  decide()
  assert.equal(s.art?.id, 'F08')
})

test('F12 · vor dem Zielen auch ein Wegziel ohne aktuelle Bewegung löschen', () => {
  const { g, p, s, r, danger } = setup('archery')
  p.arts.push('F12')
  p.skills.archery = 50
  for (const k in arts.F12.cost) p.bag[k] = 5
  const enemy = danger(11)
  g.handle(s, { op: 'move', dx: 0, dz: 0, x: enemy.x, z: enemy.z, stop: 11 })
  assert.ok(s.goal)
  assert.ok(martialAttack(g, r, enemy, [p]))
  assert.ok(!s.goal)
  assert.equal(s.art?.id, 'F12')
})

test('Geächteter KI-Jäger entkommt der Wache nur mit gelerntem Schattenmantel und Schattenstaub', () => {
  for (const stock of [0, 2]) {
    const { g, p, s, decide, resolve } = setup('archery')
    Object.assign(p, { x: 0, z: 11, karma: -5 })
    p.skills.archery = 30
    p.arts.push('F19')
    p.artSupplies.shadowDust = stock
    g.watchRoll = () => 0
    g.watch.tick(0.05)
    decide()
    assert.equal(s.art?.id === 'F19', stock > 0)
    resolve(150)
    assert.equal(p.cloakUntil > g.now, stock > 0)
    assert.ok(!p.artSupplies.shadowDust)
    assert.equal(g.watch.posts.some(m => m.target === p.id), !stock)
  }
})

test('KI-Schützin sucht um ein Spielerhaus herum eine freie Schussbahn', () => {
  const { g, p, s, r, sent, decide, danger } = setup('archery')
  const foe = danger(12)
  g.db.homes.push({ x: 60, z: 66, r: 3.75 })
  assert.ok(!clearShot(g, p, foe))
  decide()
  assert.ok(sent.some(m => m.op === 'move' && (m.dx || m.dz)))
  assert.ok(!sent.some(m => ['cast', 'act', 'art'].includes(m.op)))
  assert.ok(!s.art && !g.projectiles.pending.length)
  assert.ok(r.path.some(pt => Math.abs(pt.x - 60) > 3.75))
})

function practice(mode = 'blade', sides = false) {
  const { g, s, p, r } = setup(mode)
  const host = g.create('guest', 'Sina')
  const h = g.login('guest', () => {})
  Object.assign(host, { x: 60, z: 60 })
  Object.assign(p, { x: 60, z: 63 })
  Object.assign(s, { dx: 1, dz: 1, goal: { x: 80, z: 80 } })
  const duel = (action, data = {}, who = h) =>
    g.handle(who, { op:'duel', action, id: who.lobby?.id, ...data })
  duel('create', { mode: sides ? 'sides' : 'solo' })
  duel('invite', { target: p.id, side: 1 })
  const advance = ms => {
    for (let t = 0; t < ms; t += 50) g.tick(.05, g.now + 50)
  }
  return { g, s, p, r, h, duel, advance }
}

for (const mode of ['blade', 'archery', 'magic']) {
  test('Übungsduell · KI wartet, kämpft mit der Kopie und kehrt zurück · ' + mode, () => {
    const { g, s, p, r, h, duel, advance } = practice(mode)
    assert.equal(g.duels.describe(h).entries[1]?.ok, true)
    assert.equal(s.goal, null)
    const panel = duels(g.snapshot(h))
    assert.match(panel, /data-hero-profile="[^"]+"[^>]*>Fenna<\/button> · <span>KI/)
    assert.match(panel, /✓ Bereit/)
    assert.match(panel, /Duell starten/)
    advance(900)
    assert.deepEqual([p.x,p.z],[60,63])
    const original = structuredClone([p.bag,p.skills,p.equipment,p.karma,p.weapon])
    duel('start')
    const match = h.match
    assert.ok(match && match === s.match)
    const bot = match.players.get(s).fighter.p
    const hero = match.players.get(h).fighter.p
    const hp = hero.hp
    match.arena.attackRoll = () => 0
    advance(2950)
    assert.equal(hero.hp, hp)
    assert.equal(bot.z, 148)
    for (let i=0; i<160 && hero.hp === hp; i++) advance(50)
    assert.ok(hero.hp < hp, JSON.stringify([bot.z,bot.x,bot.weapon,bot.mp,bot.sp]))
    assert.deepEqual([p.bag,p.skills,p.equipment,p.karma,p.weapon], original)
    assert.equal(g.db.players.guest.hp, hp)
    duel('leave',{id:match.id})
    assert.ok(!s.match && !h.match)
    assert.equal(g.duels.active.size, 0)
    assert.equal(g.agents.active.get(p.id), r)
    assert.deepEqual([p.bag,p.skills,p.equipment,p.karma,p.weapon], original)
  })
}

test('Übungsduell · Seiten, menschliche Zustimmung und Änderungen in der Lobby', () => {
  const {g,s,p,h,duel,advance} = practice('blade',true)
  const invite = (id,side) => {
    const q = g.create(id,id)
    const guest = g.login(id,()=>{})
    Object.assign(q,{x:61,z:62})
    duel('invite',{target:q.id,side})
    return guest
  }
  const ally = invite('Bo',1)
  duel('accept',{},ally)
  const other = invite('Eva',0)
  assert.equal(h.lobby.entries.get(ally).ok,false)
  assert.equal(h.lobby.entries.get(s).ok,true)
  duel('leave',{},other)
  assert.doesNotMatch(duels(g.snapshot(h)), /Duell starten/)
  duel('start')
  assert.ok(!h.match)
  duel('accept',{},ally)
  duel('start')
  const m = h.match, friend = m.players.get(ally).fighter.p
  const hp = friend.hp
  advance(3400)
  assert.equal(m.players.get(s).agent.target,h.p.id)
  assert.equal(friend.hp,hp)
  assert.equal(m.arena.canPvP(m.players.get(s).fighter.p,friend),false)
  assert.equal(s.p,p)
})

test('Übungsduell · KI verlässt die Lobby bei Gefahr oder wenn die Leitung fortgeht', () => {
  for (const reason of ['combat','distance','cancel','timeout']) {
    const {g,s,h,duel} = practice()
    if (reason==='combat') s.p.lastHit = g.now
    if (reason==='distance') h.p.x += 20
    if (reason==='cancel') duel('leave')
    if (reason==='timeout') g.now += 91000
    g.duels.tick(.05)
    assert.ok(!s.lobby && !s.match, reason)
    assert.ok(!h.lobby?.entries.has(s), reason)
  }
})
