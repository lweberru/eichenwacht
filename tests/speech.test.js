import test from 'node:test'
import assert from 'node:assert/strict'
import { narrator, panelSpeech } from '../client/speech.js'
import { chapters, court, endings, palace } from '../client/crown.js'
import { chroniclePanel } from '../client/chronicle.js'
import { residents, patrons } from '../client/quests.js'
import { journal } from '../client/journal.js'
import { journeys } from '../client/journeys.js'
import { venues, trades } from '../client/provinces.js'
import { visitPanel } from '../client/visits.js'

const empty = () => ''
const voice = (voiceURI, localService = true, lang = 'de-DE') => ({ voiceURI, localService, lang })
function audio(saved = {}, available = [voice('C'), voice('A'), voice('B')]) {
  const lines = [],
    animations = []
  let stops = 0
  const synth = narrator({
    localStorage: { getItem: () => JSON.stringify(saved) },
    SpeechSynthesisUtterance: class {
      constructor(text) {
        this.text = text
      }
    },
    speechSynthesis: {
      getVoices: () => available,
      cancel: () => stops++,
      speak: (line) => lines.push(line),
    },
  })
  const reading = panelSpeech(synth, (id) => animations.push(id))
  function render(page) {
    reading.begin()
    const html = page(reading.line)
    reading.commit()
    return html
  }
  return { synth, reading, render, lines, animations, stops: () => stops }
}
test('Both sides speak by default. Per-role choices, global mute and unavailable browsers are respected.', () => {
  const { synth, lines } = audio()
  synth.speak('npc', 'Tritt vor.', 'aldren')
  synth.speak('own', 'Guten Tag!')
  assert.deepEqual(
    lines.map((l) => l.text),
    ['Tritt vor.', 'Guten Tag!'],
  )
  synth.mute(true)
  synth.speak('npc', 'Stumm', 'aldren')
  synth.speak('own', 'Stumm')
  assert.equal(lines.length, 2)
  const off = audio({ npc: false })
  off.synth.speak('npc', 'Kein Ton.', 'aldren')
  off.synth.speak('own', 'Meine Worte')
  assert.equal(off.lines.length, 1)
  const missing = narrator({})
  assert.equal(missing.enabled('own'), false)
  assert.doesNotThrow(() => missing.speak('npc', 'Guten Abend.', 'aldren'))
})
test('German voices follow the speaker across order changes. A single local voice retains individual tempo and pitch for all 19 residents.', () => {
  const devices = [voice('A', false), voice('X', true, 'en-US'), voice('C'), voice('B'), voice('D')]
  const { synth, lines } = audio({}, devices)
  for (const n of court) synth.speak('npc', n.name, n.id)
  devices.reverse()
  synth.speak('npc', 'Wiedersehen', 'aldren')
  assert.deepEqual(
    lines.map((l) => l.voice.voiceURI),
    ['B', 'C', 'D', 'B'],
  )
  const one = audio({}, [voice('X', false), voice('Y')])
  for (const n of residents) one.synth.speak('npc', n.name, n.id)
  assert.equal(new Set(one.lines.map((l) => l.pitch + '/' + l.rate)).size, 19)
  assert.ok(one.lines.every((l) => l.voice.voiceURI === 'Y'))
  const delayed = audio({}, [])
  delayed.synth.speak('npc', 'Noch keine Liste', 'siva')
  assert.equal(delayed.lines[0].lang, 'de-DE')
})
test('A specific voice overrides the general voice. Player assignments follow the character and stale voice IDs fall back.', () => {
  const { synth, lines } = audio({
    voice: 'B',
    assignments: { aldren: 'C', siva: 'lost', 'own:one': 'A' },
  })
  synth.identify('one')
  synth.speak('own', 'Erste Figur')
  synth.identify('two')
  synth.speak('own', 'Zweite Figur')
  synth.speak('npc', 'König', 'aldren')
  synth.speak('npc', 'Archivarin', 'siva')
  assert.deepEqual(
    lines.map((l) => l.voice.voiceURI),
    ['A', 'B', 'C', 'B'],
  )
})
test('Crown dialogue follows the visible speaker, ignores redraws, supports replays and stays silent away from court', () => {
  const { render, reading, lines, stops, animations } = audio()
  const p = { room: palace, x: 2000, z: 4.7 }
  function show() {
    return render((read) => chroniclePanel(p, 'aldren', empty, read))
  }
  show()
  assert.equal(lines.length, 0)
  p.z = -3
  const html = show()
  assert.match(html, /Anhören/)
  for (let i = 0; i < 20; i++) {
    p.z += 0.02
    show()
  }
  assert.equal(lines.length, 1)
  assert.equal(lines[0].text, chapters[0].line.slice(1, -1))
  assert.deepEqual(animations, ['aldren'])
  p.crown = { stage: 1 }
  assert.match(show(), /details/)
  assert.equal(lines.length, 1)
  reading.replay(0)
  assert.equal(lines[1].text, lines[0].text)
  const before = stops()
  reading.close()
  reading.replay(0)
  assert.equal(stops(), before + 1)
  assert.equal(lines.length, 2)
  Object.assign(p, { x: 1994, z: 0 })
  show()
  assert.deepEqual(animations, ['aldren', 'aldren', 'siva'])
})
test('All speaking roles and both endings are read, never the buttons, goals or completed chapters', () => {
  for (const [stage, c] of chapters.entries()) {
    if (!c.who) continue
    const n = court.find((n) => n.id === c.who)
    const { render, lines, animations } = audio()
    render((read) => chroniclePanel({ ...n, room: palace, crown: { stage } }, c.who, empty, read))
    assert.deepEqual(animations, [c.who])
    assert.equal(lines[0].text, c.line.slice(1, -1))
  }
  for (const [ending, e] of endings.entries()) {
    const { render, lines } = audio()
    render((read) =>
      chroniclePanel({ x: 0, z: 0, crown: { stage: chapters.length, ending } }, '', empty, read),
    )
    assert.deepEqual(
      lines.map((l) => l.text),
      [e.line],
    )
  }
})
test('The speaker reads a story and delayed quest in order once. Browsing the journal does not recite its contents.', () => {
  const { render, reading, lines } = audio()
  const n = patrons.find((n) => n.id === 'mira')
  const state = { me: { x: n.x, z: n.z, bag: {} }, entities: [n] }
  const dialog = { conversation: 'mira' }
  const show = () => render((read) => journal(state, dialog, empty, false, read))
  show()
  dialog.quest = {
    id: 'a',
    npc: n.id,
    title: 'Die Mühle',
    item: 'wood',
    count: 3,
    speech: 'Hilf mir <bitte>.',
    reward: { gold: 20 },
  }
  const html = show()
  assert.ok(html.includes('&lt;bitte&gt;') && !html.includes('<bitte>'))
  state.me.quests = [dialog.quest]
  show()
  reading.close()
  render((read) => journal(state, null, empty, false, read))
  render((read) => journal(state, null, empty, true, read))
  assert.deepEqual(
    lines.map((l) => l.text),
    [journeys[0].chapters[0].story, dialog.quest.speech],
  )
})
test('Every shop greets once per visit, including when rebuilding a timetable every second', () => {
  const { render, reading, lines } = audio()
  for (const kind of Object.keys(trades)) {
    const v = venues.find((o) => o.kind === kind)
    const p = { room: { venue: v.id }, bag: { gold: 100 }, skills: {} }
    for (let now = 0; now < 6000; now += 1000)
      render((read) => visitPanel({ me: p, now }, 'venue', v.id, empty, empty, read))
    reading.close()
  }
  assert.deepEqual(
    lines.map((l) => l.text),
    Object.values(trades).map((t) => t[1]),
  )
})
