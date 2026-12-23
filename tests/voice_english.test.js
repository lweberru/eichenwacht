import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { chapters } from '../client/crown.js'
import { techniques } from '../client/combat.js'
import { names, spells, recipes } from '../client/world.js'
import { narrator } from '../client/speech.js'
import { speechInput } from '../client/stt.js'
import { setLanguage, t } from '../client/i18n.js'
import { matchVoiceCommand } from '../client/voiceCommands.js'
import { createVoices } from '../server/voices.js'
import { createSTT } from '../server/stt.js'

test('English commands match every spell, recipe and weapon technique in the English UI', () => {
  const command = (text, weapon) => matchVoiceCommand(text, weapon, 'en')
  for (const [spell, s] of Object.entries(spells)) {
    const name = t(s.name, 'en')
    assert.notEqual(name, s.name)
    assert.equal(command('Cast ' + name)?.spell, spell, name)
  }
  for (const item of Object.keys(recipes)) {
    const name = t(names[item], 'en')
    const action = command('Craft ' + name)
    assert.equal(action?.op, 'craft', name)
    assert.equal(action.item, item, name)
  }
  for (const [weapon, list] of Object.entries(techniques)) {
    for (const [index, move] of list.entries()) {
      const name = t(move.name, 'en')
      const action = command(name, weapon)
      assert.equal(action?.weapon, weapon, name)
      assert.equal(action.index, index, name)
    }
  }
  assert.equal(command('Please brew a healing potion.')?.item, 'potion')
  assert.equal(command('Drink the healing potion')?.key, 8)
  assert.equal(command('I cast a fire ball!')?.spell, 'fire')
  assert.equal(command('Open my quest log.')?.page, 'quests')
  assert.equal(command('Switch to the bow')?.weapon, 'archery')
  assert.equal(command('Dismount')?.op, 'ride')
  assert.equal(command('Gather herbs')?.key, 0)
  assert.equal(command('Light a torch')?.op, 'torch')
  assert.equal(command('Do you know where I can sleep?'), null)
  assert.equal(command('Do not shoot!'), null)
  assert.equal(command('Hallo Mira, Feuerkugel'), null)
})

test('Whisper selects the session language separately for every player and ignores spoofed packet fields', async () => {
  const replies = []
  const open = createSTT({ transcribe: (_pcm, sid, _cache, lang) => sid + ' ' + lang })
  const msg = { id: 1, lang: 'de', pcm: Buffer.alloc(6400).toString('base64') }
  for (const lang of ['en', 'de', 'unsupported']) {
    open({ id: lang }, (out) => replies.push(out.sttResult.text)).hear(msg, lang)
  }
  await new Promise((resolve) => setImmediate(resolve))
  assert.deepEqual(replies, ['en en', 'de de', 'unsupported de'])
})

test('Translated recordings are scoped by speaker, language and private conversation', async (ctx) => {
  const dir = await mkdtemp(path.join(tmpdir(), 'eichenwacht-language-'))
  ctx.after(() => rm(dir, { recursive: true, force: true }))
  const calls = [], out = []
  const open = createVoices({
    dir,
    synthesize(speaker, text, lang) {
      calls.push({ speaker, text, lang })
      if (text === 'Simulate downtime.') throw Error('unavailable')
      return Buffer.from('fake mp3 ' + lang + text).toString('base64')
    },
  })
  const task = { ai: true, npc: 'mira', speech: 'Privater Auftrag.', translated: { speech: 'Private quest.' } }
  const a = open({ id: 'hero', quests: [task] }, (m) => out.push(m))
  const b = open({ id: 'other' }, (m) => out.push(m))
  const line = { id: 'aldren', text: chapters[0].line, clip: 1, lang: 'en' }
  await a.read(line)
  await a.read(line, 'en')
  assert.deepEqual(calls.map((c) => c.lang), ['de', 'en'])
  assert.notEqual(calls[0].text, calls[1].text)
  assert.match(calls[1].text, /bell/i)
  const english = { ...line, text: calls[1].text }
  await b.read(english, 'en')
  assert.ok(out.at(-1).bytes)
  assert.equal(calls.length, 2)
  await b.read({ ...english, id: 'mira' }, 'en')
  assert.deepEqual(out.at(-1), { clip: 1, bytes: null })
  const privateLine = { id: 'mira', text: task.translated.speech, clip: 2 }
  await a.read(privateLine, 'en')
  assert.equal(calls.at(-1).text, task.translated.speech)
  await b.read(privateLine, 'en')
  assert.equal(out.at(-1).bytes, null)
  await a.read(privateLine, 'de')
  assert.equal(out.at(-1).bytes, null)
  a.hear({ dialogue: 'mira', turns: [{ answer: 'Simulate downtime.' }] })
  await a.read({ ...privateLine, text: 'Simulate downtime.' }, 'en')
  assert.deepEqual(out.at(-1), { clip: 2, bytes: null, retryLocal: true })
  assert.equal((await readdir(dir)).length, 2)
})

test('English local fallback preserves the queue and skips network voices and rejected lines', async (ctx) => {
  ctx.after(() => setLanguage('de'))
  setLanguage('en')
  const sent = [], spoken = []
  const voices = [
    { lang: 'de-DE', voiceURI: 'de', localService: true },
    { lang: 'en-US', voiceURI: 'network', localService: false },
    { lang: 'en_GB', voiceURI: 'local', localService: true },
  ]
  const speech = narrator({
    SpeechSynthesisUtterance: class { constructor(text) { this.text = text } },
    speechSynthesis: { getVoices: () => voices, speak: (line) => spoken.push(line), cancel() {} },
  })
  speech.connect((m) => sent.push(m))
  speech.speak('npc', 'Willkommen in Lichtfurt.', 'mira')
  speech.speak('npc', 'Denied.', 'mira')
  const first = speech.receive({ clip: sent[0].clip, bytes: null, retryLocal: true })
  assert.equal(spoken[0].text, 'Welcome to Lichtfurt.')
  assert.equal(spoken[0].voice.voiceURI, 'local')
  assert.equal(sent.length, 1)
  spoken[0].onend()
  await first
  await speech.receive({ clip: sent[1].clip, bytes: null })
  voices.pop()
  speech.speak('npc', 'No local voice.', 'mira')
  await speech.receive({ clip: sent[2].clip, bytes: null, retryLocal: true })
  assert.equal(spoken.length, 1)
})

test('Changing language stops the previous voice queue and discards late microphone results', async (ctx) => {
  ctx.after(() => setLanguage('de'))
  const document = Object.assign(new EventTarget(), { querySelector: () => null })
  const host = { document }
  const sent = [], played = [], transcribed = []
  const speech = narrator(host)
  speech.connect((m) => sent.push(m), () => played.push('played'))
  const mic = speechInput(host, { onTranscript: (m) => transcribed.push(m) })
  speech.speak('npc', 'Willkommen in Lichtfurt.', 'mira')
  speech.speak('npc', 'Willkommen in Lichtfurt.', 'siva')
  setLanguage('en')
  document.dispatchEvent(new Event('ew-language'))
  await speech.receive({ clip: sent[0].clip, bytes: 'T0s=' })
  mic.receive({ id: 1, text: 'Fireball' })
  assert.equal(played.length, 0)
  assert.equal(sent.length, 1)
  assert.equal(transcribed.length, 0)
  speech.speak('npc', 'Welcome to Lichtfurt.', 'mira')
  await speech.receive({ clip: sent[1].clip, bytes: 'T0s=' })
  assert.equal(played.length, 1)
})
