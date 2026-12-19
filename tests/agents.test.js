import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../server/game.js'
import { biases, storyLimit } from '../client/agents.js'
import { catalog } from '../client/progression.js'
import { markets, price, recipes } from '../client/world.js'
import { biographer, parseBiography } from '../server/biography.js'
import { chooseWeapon, outfit, nextProject, maneuver, shortages } from '../server/agentGear.js'
import { situation } from '../server/agentSocial.js'

const profile = {
  action: 'agentSave',
  name: 'Merle Bach',
  profile: 'hunter',
  ethic: 'good',
  story: 'Merle schnitzt ihre Bögen aus den Zweigen eines Apfelbaums am Kai von Dornhafen. '
    .repeat(9)
    .trim(),
  play: 20,
  sleep: 15,
  weights: { ...biases('hunter'), steal: 1 },
}
function setup() {
  const g = new Game({ spawns: [] })
  g.events.data.enabled = false
  g.attackRoll = () => 0
  g.gatherRoll = () => 0
  assert.equal(g.agents.manage(profile), undefined)
  const id = g.agents.report()[0].id
  g.agents.manage({ action: 'agentOn', id })
  const r = g.agents.active.get(id),
    s = r.s,
    p = s.p
  const join = (name) => {
    const messages = []
    g.create(name, name)
    const user = g.login(name, (m) => messages.push(m))
    return Object.assign(user, { messages })
  }
  function step(ms = 1500) {
    g.now += ms
    g.agents.tick()
  }
  return { g, r, s, p, join, step }
}
const model = {
  OPENAI_API_KEY: 'fake',
  OPENAI_MODEL: 'test',
  OPENAI_BASE_URL: 'https://example.invalid/v1',
}
const settle = () => new Promise((resolve) => setImmediate(resolve))

test('Biografie und alle Neigungen werden gemeinsam entworfen, erst nach Bearbeitung gespeichert', async () => {
  const g = new Game({ spawns: [] })
  let prompt
  const author = biographer(model, async (url, { body }) => {
    prompt = JSON.parse(JSON.parse(body).messages[1].content)
    return Response.json({
      choices: [
        { message: { content: JSON.stringify({ story: profile.story, weights: profile.weights }) } },
      ],
    })
  })
  const draft = await author({ ...profile, hint: 'Bognerin am Hafen', note: 'intern' })
  assert.equal(prompt.Stichworte, 'Bognerin am Hafen')
  assert.equal(prompt.Figur, profile.name)
  assert.equal(Object.keys(prompt.Fertigkeiten).length, Object.keys(catalog).length)
  assert.equal(prompt.note, undefined)
  assert.equal(prompt.story, undefined)
  assert.equal(g.agents.report().length, 0)
  assert.deepEqual(draft.weights, profile.weights)
  assert.equal(draft.story, profile.story)
  draft.weights.archery = 4
  const edited = draft.story + ' Sie zieht nach Westen.'
  assert.equal(g.agents.manage({ ...profile, ...draft, story: edited }), undefined)
  const a = g.agents.report()[0]
  assert.equal(a.weights.archery, 4)
  assert.equal(a.story, edited)
  assert.equal(a.enabled, false)
  await author({ ...profile, hint: '' })
  assert.equal(new Set(prompt.Talente).size, 2)
})
test('Fehlerhafte oder unvollständige Entwürfe werden verworfen, Gesinnung setzt Grenzen', async () => {
  const parse = (change, ethic = 'good') =>
    parseBiography(JSON.stringify({ ...profile, ...change }), ethic)
  for (const change of [
    { story: 'zu kurz' },
    { story: 'x'.repeat(storyLimit + 1) },
    { story: '<b>' + profile.story },
    { weights: {} },
    { weights: { ...profile.weights, ore: 6 } },
    { weights: { ...profile.weights, ore: undefined, extra: 3 } },
  ]) {
    assert.equal(parse(change), null)
  }
  const weights = { ...profile.weights, steal: 5, ore: 1 }
  assert.equal(parse({ weights }).weights.steal, 1)
  assert.equal(parse({ weights }, 'evil').weights.steal, 5)
  assert.equal(biographer({}), null)
  const author = biographer(model, async () =>
    Response.json({ choices: [{ message: { content: 'unbrauchbar' } }] }),
  )
  assert.ok((await author({ ...profile, hint: 'x'.repeat(201) })).error)
  assert.ok((await author(profile)).error)
})
test('Planung kennt die eigene Lage, Geschichte, Engpässe und Ereignisse, aber keine Konten oder Mitspielernamen', async () => {
  const { g, r, p, join } = setup()
  join('PrivateName')
  p.bag.bow = 1
  outfit(g, r.s, profile)
  assert.equal(g.events.start('orcs'), undefined)
  let input
  g.agents.planner = async (messages) => {
    input = JSON.parse(messages[1].content)
    return '{"skill":"prepare"}'
  }
  await g.agents.steer(r, profile)
  assert.equal(r.intent, 'prepare')
  assert.equal(input.story, profile.story)
  assert.deepEqual(input.Neigungen, profile.weights)
  assert.equal(input.event.name, 'Orkbande')
  assert.equal(input.team.recruiting, true)
  assert.equal(input.nearbyPlayers, 1)
  assert.equal(input.weapon, p.weapon)
  assert.equal(input.equipment.ranged, 'bow')
  assert.equal(input.inventory.gold, p.bag.gold)
  assert.equal(input.missing.arrow, 1)
  assert.equal(input.missing.wood, 1)
  assert.equal(input.missing.ore, 1)
  assert.equal(input.project.item, 'arrow')
  assert.doesNotMatch(JSON.stringify(input), /PrivateName|accounts/)
})
test('Weltereignis startet sofortige, wiederholte Einladungen mit Anlass und Zustimmung', () => {
  const { g, r, p, join, step } = setup()
  const first = join('Heike'),
    second = join('Peter')
  first.p.x = 1
  second.p.x = 15
  assert.equal(g.events.start('orcs'), undefined)
  step()
  assert.equal(first.invite.reason, 'Orkbande')
  assert.equal(first.invite.automated, true)
  assert.equal(first.p.team, undefined)
  assert.match(r.task, /Sucht ein Team/)
  g.handle(first, { op: 'team', action: 'accept', id: first.invite.id })
  assert.equal(first.p.team, p.team)
  step(4000)
  assert.ok(!second.invite)
  step(5500)
  assert.equal(second.invite.reason, 'Orkbande')
  g.handle(second, { op: 'team', action: 'decline', id: second.invite.id })
  step(10000)
  assert.ok(!second.invite)
  assert.equal(g.teams.members(p).length, 2)
})
test('Eine einzelne Figur greift einen geschützten Weltboss nicht an, im Team kämpft sie', () => {
  const { g, p, join, step, r } = setup()
  const other = join('Janne')
  for (const q of [p, other.p]) Object.assign(q, { x: 79, z: -17 })
  const base = { x: 80, z: -17 }
  const boss = {
    ...base,
    base,
    id: 'chief',
    type: 'orcChief',
    elite: 'boss',
    title: 'Rauchnarbe',
    max: 1000,
    hp: 1000,
    until: g.now + 60000,
  }
  g.hunts.data.roster.push(boss)
  g.mobs.push(boss)
  step()
  assert.match(other.invite.reason, /Weltboss.*Rauchnarbe/)
  assert.equal(situation(g, r, profile).boss.health, 1000)
  assert.equal(boss.hp, 1000)
  g.handle(other, { op: 'team', action: 'accept', id: other.invite.id })
  other.p.x = 100
  step()
  assert.equal(boss.hp, 1000)
  assert.match(r.task, /Wartet/)
  other.p.x = 79
  step()
  assert.ok(boss.hp < 1000)
})
test('Eine Rast unterbricht Bewegung, grüßt nur sichtbare Nachbarn, endet und hat eine Gesprächspause', async () => {
  const { g, p, join, r, s, step } = setup()
  const near = join('Gesa'),
    far = join('Sepp'),
    hidden = join('Wilhelm')
  far.p.x = 25
  hidden.p.invisibleUntil = g.now + 60000
  g.agents.converse = async (messages) => 'Wie steht es um die Ernte bei der Mühle?'
  r.restAt = g.now
  s.dx = 1
  step()
  await settle()
  assert.equal(s.dx, 0)
  assert.ok(r.restUntil > g.now)
  const local = (u) => u.messages.filter((m) => m.local)
  assert.equal(local(near).length, 1)
  assert.match(local(near)[0].chat, /Ernte/)
  assert.equal(local(far).length, 0)
  assert.equal(local(hidden).length, 0)
  r.restAt = g.now
  step(r.restUntil - g.now + 1)
  await settle()
  assert.equal(local(near).length, 1)
  r.restUntil = 0
  step()
  assert.ok(r.intent)
  assert.equal(p.death, undefined)
})
test('Nur direkte Anrede erreicht das Modell und die Antwort bleibt privat. Entfernung verwirft verspätete Antworten', async () => {
  const { g, join, step } = setup()
  const asker = join('Lutz'),
    neighbor = join('Mara')
  let response, request
  g.agents.converse = (messages) =>
    new Promise((resolve) => {
      request = JSON.parse(messages[1].content)
      response = resolve
    })
  const say = (text) => g.handle(asker, { op: 'chat', text })
  say('Weltgeheimnis')
  assert.equal(request, undefined)
  g.now += 1000
  say('@Merle Bach Wo ist dein Bogen?')
  assert.equal(request.anrede, 'Wo ist dein Bogen?')
  assert.equal(request.situation.story, profile.story)
  assert.doesNotMatch(JSON.stringify(request), /Weltgeheimnis|Lutz|Mara/)
  response('Beim Bogner am Kai.')
  await settle()
  assert.equal(asker.messages.at(-1).chat, 'Beim Bogner am Kai.')
  assert.ok(!neighbor.messages.some((m) => m.local || m.chat?.includes('Bogen')))
  step(7000)
  say('@Merle Bach Und morgen?')
  assert.equal(request.zuletzt, 'Beim Bogner am Kai.')
  asker.p.x = 60
  response('Auf der Reise.')
  await settle()
  assert.ok(!asker.messages.some((m) => m.chat === 'Auf der Reise.'))
})
test('Ausrüstung respektiert Fertigkeiten, wechselt nach Entfernung und schont knappe Vorräte', () => {
  const { g, s, p } = setup()
  Object.assign(p.bag, { bow: 1, bow4: 1, armor: 1, helm: 1, shield: 1, sword: 1, wand: 1 })
  outfit(g, s, profile)
  assert.equal(p.equipment.ranged, 'bow')
  assert.equal(p.equipment.melee, 'sword')
  assert.equal(p.equipment.magic, 'wand')
  assert.equal(p.equipment.armor, 'armor')
  assert.equal(p.equipment.helm, 'helm')
  chooseWeapon(g, s, profile, 'archery', 14)
  assert.equal(p.weapon, 'archery')
  assert.equal(maneuver(p, g.now), undefined)
  p.bag.arrow = 1
  assert.equal(maneuver(p, g.now), 0)
  chooseWeapon(g, s, profile, 'archery', 1)
  assert.equal(p.weapon, 'blade')
  p.sp = 0
  chooseWeapon(g, s, profile, 'archery', 12)
  assert.equal(p.weapon, 'magic')
  p.mp = 0
  assert.equal(chooseWeapon(g, s, profile, 'magic', 5), false)
})
test('Fehlende Materialien werden am Markt bezahlt und zu Ausrüstung verarbeitet', () => {
  const { g, r, p, step } = setup()
  const { x, z } = markets[0]
  Object.assign(p, { x, z })
  p.bag.wood = 3
  const before = p.bag.gold
  assert.deepEqual(nextProject(p, profile), { item: 'bow' })
  assert.deepEqual(shortages(p, { item: 'bow' }), { wood: 1 })
  r.supplyAt = g.now
  step()
  assert.equal(p.bag.gold, before - price.wood)
  assert.equal(p.bag.wood, recipes.bow.cost.wood)
  step()
  assert.equal(p.bag.bow, 1)
  assert.ok(!p.bag.wood)
  step()
  assert.equal(p.equipment.ranged, 'bow')
})
test('Reparatur kostet Gold und läuft über den Schmied am Markt', () => {
  const { g, p, r, step } = setup()
  const { x, z } = markets[0]
  Object.assign(p, { x, z, wear: { starter: 54 } })
  r.supplyAt = g.now
  step()
  assert.equal(p.bag.gold, 1)
  assert.ok(!p.wear.starter)
})

test('Modelle dürfen genau ein erlaubtes Ziel wählen, auch bei alternativer JSON-Schreibweise', async () => {
  const { g, r } = setup()
  for (const [text, skill] of [
    ['{"prepare":true}', 'prepare'],
    ['{"skill":"map"}', 'map'],
    ['{"wood":true,"ore":true}', null],
    ['{"skill":"wood","gold":500}', null],
    ['{"steal":true}', null],
    ['{"agentOn":true}', null],
  ]) {
    r.intent = null
    g.agents.planner = async () => text
    await g.agents.steer(r, profile)
    assert.equal(r.intent, skill)
  }
})
test('Ansprechen ist nur für sichtbare KI-Figuren in der Nähe verfügbar', async () => {
  const { playerCard } = await import('../client/cooperation.js')
  const { g, p, join } = setup()
  const me = join('Heike').p
  const state = { me, rules: g.rules }
  assert.match(playerCard(state, p), /data-choice="talk"/)
  assert.doesNotMatch(playerCard(state, { ...p, automated: false }), /data-choice="talk"/)
  assert.doesNotMatch(playerCard(state, { ...p, x: 20 }), /data-choice="talk"/)
  assert.doesNotMatch(playerCard({ ...state, duel: {} }, p), /data-choice="talk"/)
})
test('Private Antworten überleben weder eine Profiländerung noch die Abschaltung der Figur', async () => {
  for (const mode of ['edit', 'off']) {
    const { g, p, join } = setup()
    const asker = join('Kuno')
    let finish
    g.agents.converse = () =>
      new Promise((resolve) => {
        finish = resolve
      })
    g.handle(asker, { op: 'chat', text: '@Merle Bach Woher kommst du?' })
    g.agents.manage(
      mode === 'edit'
        ? { ...profile, story: 'Eine neue Geschichte.', id: p.id }
        : { action: 'agentOff', id: p.id },
    )
    finish('Alte Antwort.')
    await settle()
    assert.ok(!asker.messages.some((m) => m.chat === 'Alte Antwort.'))
  }
})
test('Ohne Geld sammelt ein Bogner Holz für sein Vorhaben und rüstet den selbst gefertigten Bogen aus', () => {
  const { g, p, r } = setup()
  r.supplyAt = g.now
  p.bag.gold = 0
  for (let i = 0; i < 750 && !p.equipment.ranged; i++) g.tick(0.1, g.now + 100)
  assert.equal(p.equipment.ranged, 'bow', r.task)
  assert.ok(p.practice.wood || p.skills.wood)
  assert.ok(p.practice.fletcher || p.skills.fletcher)
})
test('Eine begleitende KI stellt im Stand ihre Pfeile her und bleibt bei der Gruppe', () => {
  const { g, p, s, r, step, join } = setup()
  const leader = join('Stina')
  g.handle(leader, { op: 'team', action: 'invite', id: p.id })
  Object.assign(p.bag, { bow: 1, wood: 1, ore: 1 })
  r.supplyAt = g.now
  step()
  assert.equal(leader.p.team, p.team)
  assert.equal(p.bag.arrow, recipes.arrow.qty)
  assert.ok(!p.bag.ore && !p.bag.wood)
  assert.ok(!s.dx && !s.dz)
})
