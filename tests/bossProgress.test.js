import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { exercises, statExercises } from '../client/progression.js'
import { slots } from '../client/gear.js'
import { bossProgress } from '../server/bossProgress.js'

function encounter(martial = true) {
  const g = new Game({ spawns: [] }, { martial })
  g.events.data.enabled = false
  const base = { x: 142, z: -306 }
  const boss = { id: 'bear', type: 'bear', elite: 'boss', level: 4, base, ...base, a: 0,
    strike: 15, hp: 1000, max: 1000, until: g.now + 600000 }
  g.hunts.data.roster.push(boss)
  g.mobs.push(boss)
  const messages = []
  function join(name, weapon) {
    const p = g.create(name, name)
    g.login(name, m => { if (m.pickup) messages.push(m) })
    Object.assign(p, base, { weapon, practice: {}, training: {}, stats: { str: 75, dex: 75, int: 75, agi: 75 } })
    for (const k of [weapon, 'heal', 'magic', 'evaluate', 'tactics', 'anatomy']) p.skills[k] = 75
    p.hp = 150
    return p
  }
  g.lootRoll = () => 0.1
  g.martialRoll = () => 0.99
  return { g, boss, join, messages }
}

test('Vier aktive Rollen erhalten persönliche Beute, Marke und Training, auch bei reiner Heilung', () => {
  const { g, boss, join, messages } = encounter()
  const tank = join('Alva', 'blade'), mage = join('Bero', 'magic')
  const healer = join('Cara', 'magic'), archer = join('Dora', 'archery')
  const bystander = join('Erik', 'blade')
  g.hurt(tank, 90, boss)
  g.support(healer, tank, 70, true)
  tank.hp += 70
  g.hit(tank, boss, 50)
  g.hit(mage, boss, 500, true)
  mage.weapon = 'axe'
  g.hit(archer, boss, 450)
  assert.equal(messages.length, 4)
  assert.equal(messages.filter(m => m.log.includes('+1 Bossmarke')).length, 3)
  assert.equal(messages.filter(m => m.log.includes('+2 Bossmarken')).length, 1)
  const main = Math.round(exercises(75) / 10)
  const minor = Math.round(exercises(75) / 20)
  for (const [p, skill, stat, slot] of [[tank, 'blade', 'str', 'blade'], [mage, 'magic', 'int', 'magic'],
    [healer, 'heal', 'int', 'magic'], [archer, 'archery', 'dex', 'archery']]) {
    assert.equal(p.bossMarks, p === archer ? 2 : 1)
    assert.equal(p.bag.bossMarks, undefined)
    assert.equal(p.practice[skill], main)
    assert.equal(p.training[stat], Math.round(statExercises(75) / 50))
    assert.equal(p.bag[slots[slot][3]], 1)
  }
  assert.equal(tank.practice.tactics, minor)
  assert.equal(tank.practice.anatomy, minor)
  assert.equal(healer.practice.magic, minor)
  assert.equal(mage.practice.evaluate, minor)
  assert.equal(mage.practice.axe, undefined)
  assert.equal(bystander.bossMarks, 0)
  g.hit(tank, boss, 500)
  assert.equal(tank.bossMarks, 1)
  const restored = new Game(JSON.parse(JSON.stringify(g.db)), { martial: true })
  const p = restored.login('Cara', () => {}).p
  assert.equal(p.bossMarks, 1)
  assert.equal(p.practice.heal, main)
})

test('Bis vier Beteiligte ist die Grenze für Bossmarke und Übung 20 Prozent, Teilbeute bleibt möglich', () => {
  const { g, boss, join } = encounter()
  const a = join('Alva', 'magic'), b = join('Bero', 'archery'), c = join('Cara', 'blade')
  g.hit(a, boss, 199, true)
  g.hit(b, boss, 200)
  g.hit(c, boss, 601)
  assert.equal(a.bossMarks, 0)
  assert.deepEqual(a.practice, {})
  assert.equal(a.bag[slots.magic[3]], 1)
  assert.equal(b.bossMarks, 1)
  assert.equal(c.bossMarks, 2)
})

test('Keine Bossmarke nach Beitragsverfall, bei Tod, in Altwelt oder beim Champion', () => {
  for (const reason of ['expired', 'dead', 'legacy', 'champion']) {
    const { g, boss, join } = encounter(reason !== 'legacy')
    const a = join('Alva', 'magic'), b = join('Bero', 'archery')
    if (reason === 'champion') boss.elite = 'champion'
    g.hit(a, boss, 400, true)
    if (reason === 'expired') g.now += 90001
    if (reason === 'dead') a.death = true
    g.hit(b, boss, 600)
    assert.ok(!a.bossMarks)
    assert.deepEqual(a.practice, {})
  }
})

test('Rangübertrag bleibt erhalten, Fertigkeiten und Attribute enden bei 100', () => {
  const { join } = encounter()
  const a = join('Alva', 'magic')
  a.practice.magic = exercises(75) - 1
  a.stats.int = a.skills.heal = 99
  a.training.int = a.practice.heal = 5499
  bossProgress(a, ['magic', 'heal'])
  assert.equal(a.skills.magic, 76)
  assert.equal(a.practice.magic, Math.round(exercises(75) / 10) - 1)
  assert.equal(a.skills.heal, 100)
  assert.equal(a.stats.int, 100)
  assert.equal(a.training.int, 0)
  assert.equal(a.practice.heal, 0)
  bossProgress(a, ['heal'])
  assert.equal(a.skills.heal, 100)
  assert.equal(a.training.int, 0)
  assert.equal(a.bossMarks, 2)
})

test('Weltboss · 2 bis 4 unabhängige Teams, zweite Marke und Goldbonus für das letzte Team, keine Zuschauer', () => {
  for (const n of [8, 12, 16]) {
    const {g, boss, join, messages} = encounter()
    const party = Array.from({length:n}, (_, i) => {
      const p = join('Hero' + String.fromCharCode(65+i), 'blade')
      p.team = 'group'+Math.floor(i/4)
      ;(g.teams.groups[p.team] ??= []).push(p.id)
      return p
    })
    const extra = join('Extra','magic')
    extra.team = party.at(-1).team
    const gold = p => p.bag.gold || 0
    const before = party.map(gold)
    boss.hp=boss.max=12000
    for (const p of party) g.hit(p,boss,12000/n)
    assert.equal(boss.hp,0)
    assert.equal(extra.bossMarks,0)
    assert.equal(messages.filter(m=>m.log.includes('Letzter Treffer')).length,4)
    for (const [i,p] of party.entries()) {
      assert.equal(p.bossMarks,i >= n-4 ? 2 : 1)
      assert.ok(Math.abs(gold(p)-before[i]-3000/n-(i>=n-4?100:0))<1)
    }
  }
})

test('Weltboss · Heilung und Tank zählen nach Rückzug, Streifschuss verändert die Grenze nicht', () => {
  const {g,boss,join,messages} = encounter()
  const a=join('Alva','magic'), b=join('Bero','blade'), c=join('Cara','archery')
  const d=join('Dora','blade'), e=join('Erik','blade')
  a.team=b.team=e.team='victors'
  g.hurt(b,80,boss)
  g.support(a,b,50,true)
  g.hit(c,boss,199)
  g.now+=90000
  g.teams.contributions.expire()
  g.hit(d,boss,1)
  g.hit(e,boss,800)
  assert.deepEqual([a,b,c,d,e].map(p=>p.bossMarks),[2,2,0,0,2])
  assert.equal(messages.filter(m=>m.log.includes('Letzter Treffer')).length,3)
})

test('Weltboss · bloßes Abstauben und Teamwechsel am Ende bringen keinen Bonus', () => {
  for(const tag of [true,false]){
    const {g,boss,join,messages} = encounter()
    const a=join('Alva','blade'), b=join('Bero','archery')
    b.team='last'
    g.hit(a,boss,tag?999:600)
    a.team=b.team
    g.hit(b,boss,400)
    assert.equal(messages.filter(m=>m.log.includes('Letzter Treffer')).length,tag?0:1)
    assert.equal(a.bossMarks,1)
  }
})

test('Persönlicher Weltboss-Sieg zeigt aktive Rollen und eigene Beute samt Marken genau einmal', () => {
  const {g,boss,join} = encounter()
  const a = join('Alva','blade'), h = join('Hanna','magic'), bot = join('Bero','archery'), outside = join('Nino','blade')
  bot.automated = true
  const sent = []
  for (const p of [a,h,bot,outside]) g.online.get(p.id).send = m => {
    if (m.victory) sent.push([p,m.victory])
  }
  g.hurt(a, 50, boss)
  g.support(h,a,40,true)
  a.hp += 40
  g.hit(bot,boss,200)
  g.hit(a,boss,900)
  g.hit(a,boss,900)
  assert.equal(sent.length,2)
  const mine = sent.find(([p])=>p===a)[1]
  assert.equal(mine.kind,'boss')
  assert.equal(mine.items.bossMarks,2)
  assert.equal(mine.party[0].dealt,800)
  assert.equal(mine.party[0].taken,50)
  assert.equal(mine.party.find(r=>r.ai).dealt,200)
  assert.equal(mine.party.find(r=>r.name===h.name).healed,40)
  assert.equal(mine.party.length,3)
  assert.ok(mine.party.every(r=>!('items' in r || 'id' in r)))
  assert.equal(sent.find(([p])=>p===h)[1].items.bossMarks,1)
})

test('Großer Sieg zeigt zuerst die eigene Gruppe und trennt die persönlichen Funde', async () => {
  const {victory} = await import('../server/victory.js')
  const online = new Map(), messages = []
  const players = Array.from({length:9},(_,i)=>{
    online.set(i,{send:m=>messages.push(m.victory)})
    return {p:{id:i,name:'Figur '+i,team:i < 2 ? 'a':'b'},stats:{dealt:i},items:{gold:i}}
  })
  victory({online},'boss','König',players)
  assert.equal(messages.length,9)
  assert.deepEqual(messages[0].party.map(r=>r.dealt),[0,1,8,7,6])
  for (const [i,m] of messages.entries()) {
    assert.equal(m.more,4)
    assert.deepEqual(m.items,{gold:i})
  }
})
