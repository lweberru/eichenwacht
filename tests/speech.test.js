import test from 'node:test'
import assert from 'node:assert/strict'
import { narrator, panelSpeech } from '../client/speech.js'
import { matchVoiceCommand } from '../client/voiceCommands.js'
import { speechInput, downsampleTo16k, rmsLevel, pcmToBase64 } from '../client/stt.js'
import { createSTT } from '../server/stt.js'
import { chapters, court, endings, palace } from '../client/crown.js'
import { chroniclePanel, crownLink } from '../client/chronicle.js'
import { residents, patrons } from '../client/quests.js'
import { journal } from '../client/journal.js'
import { chapterFor, speakerFor } from '../client/questTargets.js'
import { journeys, chapter } from '../client/journeys.js'
import { venues, trades } from '../client/provinces.js'
import { mayors } from '../client/council.js'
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
test('German voices follow the speaker across order changes. A single local voice retains individual tempo and pitch for all residents.', () => {
  const devices = [voice('A', false), voice('X', true, 'en-US'), voice('C'), voice('B'), voice('D')]
  const { synth, lines } = audio({}, devices)
  for (const n of court) synth.speak('npc', n.name, n.id)
  devices.reverse()
  devices.push(voice('AA'))
  synth.speak('npc', 'Wiedersehen', 'aldren')
  assert.deepEqual(
    lines.map((l) => l.voice.voiceURI),
    ['B', 'C', 'D', 'B'],
  )
  const one = audio({}, [voice('X', false), voice('Y')])
  for (const n of residents) one.synth.speak('npc', n.name, n.id)
  assert.equal(new Set(one.lines.map((l) => l.pitch + '/' + l.rate)).size, residents.length)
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
test('The journal gives the current goal, then the actual court line exactly once in range', () => {
  const { render, reading, lines, animations } = audio()
  const p = { room: palace, x: 2000, z: 4.7 }
  function show() {
    return render((read) => chroniclePanel(p, 'aldren', empty, read))
  }
  assert.match(show(), /Anhören/)
  assert.equal(lines[0].text, chapters[0].goal)
  p.z = -3
  for (let i = 0; i < 20; i++) {
    p.z += 0.02
    show()
  }
  assert.deepEqual(
    lines.map((l) => l.text),
    [chapters[0].goal, chapters[0].line.slice(1, -1)],
  )
  assert.deepEqual(animations, ['chronist', 'aldren'])
  p.crown = { stage: 1 }
  assert.match(show(), /details/)
  assert.equal(lines[2].text, chapters[1].goal)
  assert.equal(animations[2], 'aldren')
  assert.equal(lines[2].voice, lines[1].voice)
  reading.replay(0)
  assert.equal(lines[3].text, chapters[1].goal)
  reading.replay(1)
  assert.equal(lines[4].text, lines[1].text)
  reading.close()
  reading.replay(0)
  assert.equal(lines.length, 5)
  Object.assign(p, { x: 1994, z: 0 })
  show()
  assert.equal(animations.at(-1), 'siva')
  assert.equal(lines.at(-1).text, chapters[1].line.slice(1, -1))
})
test('Opening the quest book gives a single active objective even after rejoining the castle', () => {
  const { render, lines, reading } = audio()
  const p = { room: palace, x: 2000, z: -3, crown: { stage: 1 } }
  for (let i = 0; i < 10; i++)
    assert.match(
      render((read) => crownLink(p, read)),
      /Frage Siva/,
    )
  assert.deepEqual(
    lines.map((l) => l.text),
    [chapters[1].goal],
  )
  reading.close()
  assert.match(
    render((read) => chroniclePanel(p, 'aldren', empty, read)),
    /Anhören/,
  )
  assert.equal(lines[1].text, chapters[1].goal)
  assert.equal(lines.length, 2)
})
test('Coach arrival, unfinished hunts and both trail choices have speech without releasing a later scene', () => {
  for (const [stage, step] of chapters.entries()) {
    for (const [trail, c] of (step.paths || [step]).entries()) {
      const { render, lines, animations } = audio()
      const p = { x: 10, z: 10, royalRide: true, crown: { stage, trail, kills: 0 } }
      render((read) => chroniclePanel(p, '', empty, read))
      assert.deepEqual(
        lines.map((l) => l.text),
        [c.goal],
        c.title,
      )
      const prior = stage && chapterFor(p, stage - 1)
      assert.deepEqual(animations, [prior ? speakerFor(prior) : 'chronist'])
    }
  }
})
test('All speaking roles and both endings are read, never the buttons or completed chapters', () => {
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
    Object.entries(trades).map(([kind,t]) => kind === 'council' ? mayors[0].tasks[0].text : t[1]),
  )
})
test('The journal can enable previously muted NPCs without changing the player voice setting', () => {
  let data = JSON.stringify({ npc: false, own: false, rate: 1.15 })
  const v = narrator({
    localStorage: {
      getItem: () => data,
      setItem: (_, s) => {
        data = s
      },
    },
  })
  const sent = []
  v.connect(
    (m) => sent.push(m),
    () => {},
  )
  const panel = panelSpeech(v)
  const player = { crown: { stage: 1 } }
  const show = () => {
    panel.begin()
    const html = crownLink(player, panel.line)
    panel.commit()
    return html
  }
  assert.doesNotMatch(show(), /Anhören/)
  assert.equal(sent.length, 0)
  v.enableNPC()
  assert.match(show(), /Anhören/)
  assert.equal(sent.length, 1)
  assert.equal(sent[0].text, chapters[1].goal)
  panel.close()
  const saved = JSON.parse(data)
  assert.equal(saved.npc, true)
  assert.equal(saved.own, false)
  assert.equal(saved.rate, 1.15)
})

test('Both branches keep the giver for new directions and replay, and use the recipient at hand-in', () => {
  for (const series of journeys)
    for (const route of [0, 1]) {
      let giver = series.start
      const state = { me: { x: 0, z: 0, bag: {}, journeys: {} }, entities: [] }
      for (const step of series.chapters.keys()) {
        const progress = { step, route }
        const ch = chapter(series, progress)
        progress.counts = ch.goals.map(() => 0)
        state.me.journeys[series.id] = progress
        const { render, reading, animations, lines } = audio()
        const html = render((read) => journal(state, null, empty, true, read, { id: series.id, step }))
        assert.ok(html.includes(ch.story))
        reading.replay(journeys.indexOf(series))
        assert.equal(lines[0].text, ch.story)
        assert.deepEqual(animations, [giver, giver])
        const recipient = { conversation: ch.npc }
        const show = () => render((read) => journal(state, recipient, empty, false, read))
        reading.close()
        show()
        assert.equal(lines.at(-1).text, ch.waiting)
        progress.counts = ch.goals.map((g) => g.count)
        for (const g of ch.goals) if (g.item) state.me.bag[g.item] = g.count
        show()
        assert.equal(lines.at(-1).text, ch.ready)
        assert.deepEqual(animations.slice(2), [ch.npc, ch.npc])
        giver = ch.npc
      }
    }
})

test('Voice command matcher recognizes spells, active skills, maneuvers and actions without false positives', () => {
  assert.equal(matchVoiceCommand('Feuerkugel')?.spell, 'fire')
  assert.equal(matchVoiceCommand('Feuerkugel')?.exact, true)
  assert.equal(matchVoiceCommand('Ich wirke jetzt Heilung!')?.spell, 'heal')
  assert.equal(matchVoiceCommand('Ich wirke jetzt Heilung!')?.exact, false)
  assert.equal(matchVoiceCommand('Chor des Lebens')?.spell, 'chorus')
  assert.equal(matchVoiceCommand('Sprengfalle')?.spell, 'trap')
  assert.equal(matchVoiceCommand('Spurensuche')?.skill, 'track')
  assert.equal(matchVoiceCommand('Verbergen')?.skill, 'hide')
  assert.equal(matchVoiceCommand('Meditation')?.skill, 'meditation')
  assert.equal(matchVoiceCommand('Meditieren')?.skill, 'meditation')
  assert.equal(matchVoiceCommand('Adlerauge', 'archery')?.type, 'maneuver')
  assert.equal(matchVoiceCommand('Sprung')?.op, 'leap')
  assert.equal(matchVoiceCommand('Heiltrank')?.key, 8)
  assert.equal(matchVoiceCommand('Ausloggen')?.type, 'sleep')
  assert.equal(matchVoiceCommand('Abmelden')?.type, 'sleep')
  assert.equal(matchVoiceCommand('Schlafen')?.type, 'sleep')
  assert.equal(matchVoiceCommand('Rasten')?.type, 'sleep')
  // Ordinary conversation without command keywords triggers nothing.
  assert.equal(matchVoiceCommand('Hallo Merle, wie geht es dir heute in Lichtfurt?'), null)
  assert.equal(matchVoiceCommand('Eine gute Erheilung wünsche ich dir'), null)
})

test('Hands-free VAD STT detects speech above threshold, downsamples to 16kHz PCM, respects echo block and server limits', async () => {
  const store = new Map()
  const events = []
  const sent = []
  const tracks = [{ stopped: false, stop() { this.stopped = true } }]
  class FakeAudioCtx {
    sampleRate = 48000
    state = 'running'
    destination = {}
    createMediaStreamSource() { return { connect() {}, disconnect() {} } }
    createScriptProcessor() { return { connect() {}, disconnect() {} } }
    createGain() { return { gain: { value: 1 }, connect() {}, disconnect() {} } }
    close() { this.closed = true }
  }
  const host = {
    AudioContext: FakeAudioCtx,
    navigator: {
      mediaDevices: {
        getUserMedia: async () => ({ getTracks: () => tracks }),
      },
    },
    localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) },
  }
  const stt = speechInput(host, { onTranscript: (e) => events.push(e), getWeapon: () => 'magic' })
  assert.equal(stt.supported, false)
  stt.connect((m) => sent.push(m))
  assert.equal(stt.supported, true)
  assert.equal(stt.enabled, false)
  stt.setPlaying(true)
  stt.setThreshold(20)
  assert.equal(stt.threshold, 20)
  stt.setEnabled(true)
  await new Promise((r) => setTimeout(r, 10))
  assert.equal(stt.enabled, true)

  // Quiet noise below threshold triggers no packet
  const quiet = new Float32Array(2048).fill(0.001)
  assert.ok(rmsLevel(quiet) < 20)
  stt._onAudioFrame(quiet, 48000)
  assert.equal(sent.length, 0)

  // Loud speech above threshold followed by >450ms silence sends a downsampled 16kHz PCM clip
  const loud = new Float32Array(2048).map((_, i) => Math.sin(i * 0.2) * 0.35)
  assert.ok(rmsLevel(loud) >= 20)
  stt._onAudioFrame(loud, 48000)
  await new Promise((r) => setTimeout(r, 240))
  stt._onAudioFrame(loud, 48000)
  await new Promise((r) => setTimeout(r, 480))
  stt._onAudioFrame(quiet, 48000)
  assert.equal(sent.length, 1)
  assert.equal(sent[0].op, 'stt')
  assert.ok(sent[0].pcm.length > 100)

  // Server STT validates PCM and returns transcript, which client turns into command + text
  const replies = []
  const srv = createSTT({ transcribe: async () => 'Feuerkugel' })
  const handle = srv({ id: 'p1', death: null, jail: null }, (m) => replies.push(m))
  handle.hear(sent[0])
  await new Promise((r) => setTimeout(r, 15))
  assert.equal(replies.length, 1)
  assert.equal(replies[0].sttResult.text, 'Feuerkugel')
  stt.receive(replies[0].sttResult)
  assert.equal(events.length, 1)
  assert.equal(events[0].text, 'Feuerkugel')
  assert.equal(events[0].command?.spell, 'fire')

  // Echo block suppresses audio frames while TTS plays
  stt.setEchoBlock(true)
  stt._onAudioFrame(loud, 48000)
  await new Promise((r) => setTimeout(r, 240))
  stt._onAudioFrame(loud, 48000)
  await new Promise((r) => setTimeout(r, 480))
  stt._onAudioFrame(quiet, 48000)
  assert.equal(sent.length, 1)

  // Muting releases microphone tracks immediately
  stt.setEnabled(false)
  assert.equal(stt.enabled, false)
  assert.equal(tracks[0].stopped, true)

  // Verify resampler ratio (48kHz -> 16kHz = 1/3 length) & base64 roundtrip
  const down = downsampleTo16k([new Float32Array(4800).fill(0.5)], 48000)
  assert.equal(down.length, 1600)
  assert.equal(Buffer.from(pcmToBase64(down), 'base64').length, 3200)
})

test('STT intro dialog appears once for new users, can activate STT directly and respects dismissal', async () => {
  const store = new Map()
  const makeDialog = () => {
    const accept = { onclick: null }
    const later = { onclick: null }
    return {
      open: false,
      shown: 0,
      accept,
      later,
      querySelector: (s) => (s === '[data-stt-accept]' ? accept : s === '[data-stt-later]' ? later : null),
      showModal() {
        this.open = true
        this.shown++
      },
      close() {
        this.open = false
      },
    }
  }
  const tracks = [{ stop() {} }]
  class FakeAudioCtx {
    sampleRate = 48000
    state = 'running'
    destination = {}
    createMediaStreamSource() { return { connect() {}, disconnect() {} } }
    createScriptProcessor() { return { connect() {}, disconnect() {} } }
    createGain() { return { gain: { value: 1 }, connect() {}, disconnect() {} } }
    close() {}
  }
  const host = {
    AudioContext: FakeAudioCtx,
    navigator: { mediaDevices: { getUserMedia: async () => ({ getTracks: () => tracks }) } },
    localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) },
  }

  // Case 1: Dismissing with "Später vielleicht" remembers choice and does not re-open
  const dlg1 = makeDialog()
  const stt1 = speechInput(host, { onTranscript: () => {}, getWeapon: () => 'magic' })
  stt1.bindIntro(dlg1)
  assert.equal(dlg1.shown, 0)
  stt1.connect(() => {})
  stt1.setPlaying(true)
  assert.equal(dlg1.shown, 1)
  assert.equal(dlg1.open, true)
  dlg1.later.onclick()
  assert.equal(dlg1.open, false)
  assert.equal(stt1.enabled, false)
  assert.equal(store.get('eichenwacht.stt.intro.1'), '1')
  stt1.setPlaying(false)
  stt1.setPlaying(true)
  assert.equal(dlg1.shown, 1)

  // Case 2: Accepting activates STT directly and marks intro seen
  store.clear()
  const dlg2 = makeDialog()
  const stt2 = speechInput(host, { onTranscript: () => {}, getWeapon: () => 'magic' })
  stt2.bindIntro(dlg2)
  stt2.connect(() => {})
  stt2.setPlaying(true)
  assert.equal(dlg2.shown, 1)
  dlg2.accept.onclick()
  assert.equal(dlg2.open, false)
  assert.equal(stt2.enabled, true)
  assert.equal(store.get('eichenwacht.stt.intro.1'), '1')
})

test('Unmuting switches WebKit audioSession to play-and-record and falls back to plain audio constraints on OverconstrainedError', async () => {
  const store = new Map()
  const calls = []
  const tracks = [{ readyState: 'live', stop() {} }]
  const audioSession = { type: 'playback' }
  const host = {
    localStorage: {
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => store.set(k, String(v)),
    },
    navigator: {
      audioSession,
      mediaDevices: {
        getUserMedia: async (opts) => {
          calls.push(opts)
          if (calls.length === 1) {
            const err = new Error('unsupported constraint')
            err.name = 'OverconstrainedError'
            throw err
          }
          return { getTracks: () => tracks }
        },
      },
    },
    AudioContext: class {
      state = 'running'
      sampleRate = 16000
      destination = {}
      async resume() {}
      close() {}
      createMediaStreamSource() {
        return { connect() {}, disconnect() {} }
      }
      createScriptProcessor() {
        return { connect() {}, disconnect() {} }
      }
      createGain() {
        return { gain: { value: 0 }, connect() {}, disconnect() {} }
      }
    },
    setTimeout,
    clearTimeout,
  }
  const stt = speechInput(host, { onTranscript: () => {}, getWeapon: () => 'magic' })
  stt.connect(() => {})
  stt.setPlaying(true)
  stt.setEnabled(true)
  await new Promise((r) => setTimeout(r, 15))
  assert.equal(calls.length, 2)
  assert.deepEqual(calls[1], { audio: true })
  assert.equal(audioSession.type, 'play-and-record')
  assert.equal(stt.enabled, true)
  stt.setEnabled(false)
  assert.equal(audioSession.type, 'playback')
})

test('Voice commands support all crafting recipes, skills, gathering, weapons, panels and Whisper split errors like "Heil trankbrauen"', () => {
  // Whisper compound-word split error "Heil trankbrauen" must match crafting potion, NOT drinking it!
  const splitBrew = matchVoiceCommand('Heil trankbrauen')
  assert.equal(splitBrew?.op, 'craft')
  assert.equal(splitBrew?.item, 'potion')

  assert.equal(matchVoiceCommand('Heiltrank brauen')?.op, 'craft')
  assert.equal(matchVoiceCommand('Heiltrank brauen')?.item, 'potion')
  assert.equal(matchVoiceCommand('Heiltrank trinken')?.type, 'act')
  assert.equal(matchVoiceCommand('Heiltrank')?.type, 'act')

  assert.equal(matchVoiceCommand('Brot herstellen')?.item, 'bread')
  assert.equal(matchVoiceCommand('Brot backen')?.item, 'bread')
  assert.equal(matchVoiceCommand('Landbrot backen')?.item, 'loaf')
  assert.equal(matchVoiceCommand('Braten kochen')?.item, 'roast')
  assert.equal(matchVoiceCommand('Dietrich herstellen')?.item, 'lockpick')
  assert.equal(matchVoiceCommand('Die trich herstellen')?.item, 'lockpick')
  assert.equal(matchVoiceCommand('Bau satz herstellen')?.item, 'chest')
  assert.equal(matchVoiceCommand('Pfeile schnitzen')?.item, 'arrow')
  assert.equal(matchVoiceCommand('Stahlklinge schmieden')?.item, 'sword')

  assert.equal(matchVoiceCommand('Mondtrank brauen')?.op, 'craft')
  assert.equal(matchVoiceCommand('Mondtrank brauen')?.item, 'mana')
  assert.equal(matchVoiceCommand('Mondtrank trinken')?.op, 'drink')
  assert.equal(matchVoiceCommand('Mondtrank trinken')?.item, 'mana')
  assert.equal(matchVoiceCommand('Bärenkraft')?.op, 'drink')
  assert.equal(matchVoiceCommand('Bärenkraft')?.item, 'might')

  assert.equal(matchVoiceCommand('Holz fällen')?.key, 0)
  assert.equal(matchVoiceCommand('Erz abbauen')?.key, 0)
  assert.equal(matchVoiceCommand('Kräuter pflücken')?.key, 0)
  assert.equal(matchVoiceCommand('Angeln')?.key, 6)
  assert.equal(matchVoiceCommand('Zähmen')?.key, 7)

  assert.equal(matchVoiceCommand('Schwert ziehen')?.weapon, 'blade')
  assert.equal(matchVoiceCommand('Bogen anlegen')?.weapon, 'archery')
  assert.equal(matchVoiceCommand('Handwerk öffnen')?.page, 'craft')
  assert.equal(matchVoiceCommand('Rucksack öffnen')?.page, 'bag')
})

test('Speaker guard ducks game audio when mic is active, adapts noiseFloor to ambient sound, and Push-to-Talk records only while held', async () => {
  const store = new Map()
  const ducks = []
  const sent = []
  const tracks = [{ readyState: 'live', stop() {} }]
  const host = {
    localStorage: {
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => store.set(k, String(v)),
    },
    navigator: {
      mediaDevices: { getUserMedia: async () => ({ getTracks: () => tracks }) },
    },
    AudioContext: class {
      state = 'running'
      sampleRate = 16000
      destination = {}
      async resume() {}
      close() {}
      createMediaStreamSource() {
        return { connect() {}, disconnect() {} }
      }
      createBiquadFilter() {
        return { type: '', frequency: { value: 0 }, connect() {}, disconnect() {} }
      }
      createScriptProcessor() {
        return { connect() {}, disconnect() {} }
      }
      createGain() {
        return { gain: { value: 0 }, connect() {}, disconnect() {} }
      }
    },
    setTimeout,
    clearTimeout,
  }
  const stt = speechInput(host, {
    onTranscript: () => {},
    getWeapon: () => 'magic',
    onMicDuck: (mode) => ducks.push(mode),
  })
  stt.connect((m) => sent.push(m))
  stt.setPlaying(true)
  stt.setEnabled(true)
  await new Promise((r) => setTimeout(r, 15))
  assert.equal(ducks.at(-1), 'idle')

  // Constant mild speaker background does not falsely trigger VAD; louder voice above noiseFloor does.
  const quiet = new Float32Array(1600).fill(0.0025) // ~13% level (< 18% threshold)
  for (let i = 0; i < 12; i++) stt._onAudioFrame(quiet, 16000)
  assert.equal(sent.length, 0)

  // Push-to-Talk mode ignores audio until held, ducks game audio to 'talking', and flushes on release.
  stt.setPtt(true)
  assert.equal(ducks.at(-1), 'off')
  const loud = new Float32Array(3200).fill(0.08)
  stt._onAudioFrame(loud, 16000)
  assert.equal(sent.length, 0)

  stt.setPttHeld(true)
  assert.equal(ducks.at(-1), 'talking')
  for (let i = 0; i < 4; i++) {
    stt._onAudioFrame(loud, 16000)
    await new Promise((r) => setTimeout(r, 70))
  }
  stt.setPttHeld(false)
  assert.equal(sent.length, 1)
  assert.equal(sent[0].op, 'stt')
})

test('STT worker runs real Whisper without stale acoustic DTW cache, keeps torch prompt and filters English bye hallucinations', async () => {
  const { readFileSync } = await import('node:fs')
  const worker = readFileSync(new URL('../server/stt/worker.py', import.meta.url), 'utf8')
  assert.ok(!worker.includes('SESSION_CACHE'), 'acoustic DTW cache must be removed to prevent wrong cached commands')
  assert.ok(!worker.includes('dtw_similarity'))
  assert.ok(worker.includes('Fackel an'))
  assert.ok(worker.includes('Fackel aus'))
  assert.ok(worker.includes('bye'))
  assert.equal(matchVoiceCommand('Fackel')?.op, 'torch')
  assert.equal(matchVoiceCommand('Fackel an')?.op, 'torch')
  assert.equal(matchVoiceCommand('Fackel aus')?.op, 'torch')
})

test('Spoken chat distinguishes one message from switching, including German and English channels', async () => {
  const { spokenChat } = await import('../client/hudChat.js')
  for (const [prefix,channel] of [['Team','team'],['Region','region'],['Gilde','guild'],['Welt','world'],
      ['Regionschat','region'],['Gildenchat','guild'],['Team chat','team'],['Guild','guild'],['World','world']]) {
    assert.deepEqual(spokenChat(prefix+', Feuerkugel!'),{channel,text:'Feuerkugel!'})
    assert.deepEqual(spokenChat('Kanal '+prefix+'.'),{channel,switchOnly:true})
  }
  for (const phrase of ['Kanal Timo.', 'Tima, was jetzt?', 'Weltcharte Hallo', 'C-Team. Ich heile euch.'])
    assert.deepEqual(spokenChat(phrase), {invalid:true})
  assert.deepEqual(spokenChat('Kanal, Gilden.'),{channel:'guild',switchOnly:true})
  assert.deepEqual(spokenChat('Switch to team chat.'),{channel:'team',switchOnly:true})
  assert.deepEqual(spokenChat('Region, wer mag mit zum Orc Lager?'),{channel:'region',text:'wer mag mit zum Orc Lager?'})
  assert.deepEqual(spokenChat('Team, was meinst du Merle?'),{channel:'team',text:'was meinst du Merle?'})
  assert.deepEqual(spokenChat('KI-Team, ich heile euch!'),{channel:'team',text:'ich heile euch!'})
  for (const phrase of ['Teamportal','Team Portal öffnen','Team portal.','Gilde öffnen','Weltkarte öffnen','Feuerkugel'])
    assert.equal(spokenChat(phrase),undefined)
})

test('AI team speech uses the private NPC queue, drops late clips after leaving and respects mute', async () => {
  const { synth } = audio()
  const sent = [], played = []
  synth.connect(m => sent.push(m), async bytes => played.push(bytes.byteLength))
  const line = { channel:'team', id:'merle', voiceId:'agent:merle', chat:'Sammeln wir uns hier.' }
  synth.teamLine({...line,voiceId:undefined})
  synth.teamLine({...line,id:'someone-else'})
  assert.equal(sent.length,0)
  synth.teamLine(line)
  assert.equal(sent[0].id,line.voiceId)
  assert.equal(sent[0].text,line.chat)
  await synth.receive({clip:sent[0].clip,bytes:'T0s='})
  assert.deepEqual(played,[2])
  synth.teamLine(line)
  synth.leaveTeam()
  await synth.receive({clip:sent[1].clip,bytes:'T0s='})
  synth.options.npc = false
  synth.teamLine(line)
  assert.equal(sent.length,2)
  assert.deepEqual(played,[2])
  const device = audio({},[voice('external',false)])
  device.synth.teamLine(line)
  assert.equal(device.lines.length,0)
})

test('Die Spracherkennung erhält im Wirtshaus nur die vier Titel des aktuellen Orts und der gewählten Sprache',async()=>{
  const {innPrograms}=await import('../client/innPrograms.js')
  const calls=[]
  const transcriber=createSTT({transcribe:async (...args)=>{calls.push(args);return 'Hallo Band'}})
  for(const [lang,station] of [['de',0],['en',6],['de',null]]) {
    const player={id:'player',room:station===null?undefined:{kind:'inn',station}}
    const session=transcriber(player,()=>{})
    session.hear({id:1,pcm:Buffer.alloc(5000).toString('base64'),songs:['Fake']},lang)
    assert.deepEqual(calls.at(-1)[4],innPrograms[station]?.map(song=>song[lang]))
    session.close()
  }
})
