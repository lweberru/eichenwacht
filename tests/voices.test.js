import assert from 'node:assert/strict'
import test from 'node:test'
import { createHash } from 'node:crypto'
import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { tmpdir } from 'node:os'
import { createVoices } from '../server/voices.js'
import { narrator, panelSpeech } from '../client/speech.js'
import { chapters } from '../client/crown.js'
import { residents } from '../client/quests.js'
import { journeys, chapter } from '../client/journeys.js'
import { lore } from '../server/lore.js'
import { speakerFor, chapterFor } from '../client/questTargets.js'
import { mayors } from '../client/council.js'
import { venues, trades } from '../client/provinces.js'
test('Mayor greetings and both orders use the same named voice as the dialogue', async t => {
  const { init, calls, open } = await fixture(t)
  const service = init()
  for (const n of mayors) {
    const start = calls.length
    const lines = [[n.venue, trades.council[1]], [n.id, lore[n.id].greeting], ...n.tasks.map(q => [n.id, q.text])]
    for (const [id, text] of lines) await open(service).read({ clip: 1, id, text })
    assert.equal(calls.length - start, lines.length)
    assert.equal(new Set(calls.slice(start).map(c => c.speaker)).size, 1)
  }
})
const sample = 'Die Glocken von Lichtfurt rufen uns heim.'
async function fixture(t, limit) {
  const dir = await mkdtemp(path.join(tmpdir(), 'eichenwacht-audio-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const calls = [],
    out = []
  const init = () =>
    createVoices({
      dir,
      limit,
      synthesize: async (speaker, text, lang, profile) => {
        calls.push({ speaker, text, lang, profile })
        await new Promise((resolve) => setImmediate(resolve))
        return Buffer.from('fake mp3 ' + speaker + ' ' + text).toString('base64')
      },
    })
  return {
    dir,
    init,
    calls,
    out,
    open: (service = init()) => service({ id: 'hero' }, (m) => out.push(m)),
  }
}
test('German casting follows the authorized role, including Tharion and Alrik sharing MLS slot 21', async t => {
  const { open, calls } = await fixture(t)
  for (const id of ['chronist', 'tharion', 'alrik', 'mira', 'ida']) {
    await open().read({ id, text: sample, clip: 1, profile: 'thorsten' }, 'de')
    await open().read({ id, text: sample, clip: 2, profile: 'thorsten' }, 'en')
  }
  assert.deepEqual(calls.filter(c => c.lang === 'de').map(c => [c.speaker, c.profile]), [
    [22, 'thorsten'], [21, 'thorsten'], [21, undefined], [28, 'mira'], [26, undefined],
  ])
  const english = calls.filter(c => c.lang === 'en')
  assert.deepEqual(english.map(c => c.speaker), [44, 34, 0, 10])
  assert.ok(english.every(c => c.profile === undefined))
})

test('Public MP3s are shared across sockets and restarts, by voice and normalized line', async (t) => {
  const { init, calls, out, open, dir } = await fixture(t)
  const service = init()
  const line = { id: 'aldren', text: chapters[0].line, clip: 1 }
  await Promise.all([
    open(service).read(line),
    open(service).read({ ...line, text: line.text.slice(1, -1) }),
  ])
  await open().read({ ...line, text: line.text.replaceAll(' ', '  ') })
  assert.equal(calls.length, 1)
  assert.equal(out.length, 3)
  assert.ok(out.every((o) => o.bytes === out[0].bytes))
  assert.match((await readdir(dir))[0], /^[a-f0-9]{64}\.mp3$/)
  for (const n of residents) await open(service).read({ clip: 2, id: n.id, text: sample })
  assert.equal(new Set(calls.map((c) => c.speaker)).size, residents.length)
})
test('Every trail, shop, court character and narrator has an authorized speaker', async (t) => {
  const { init, open, calls, out } = await fixture(t)
  const service = init()
  const lines = []
  for (const trail of [0, 1])
    for (const stage of chapters.keys()) {
      const p = { crown: { stage, trail } }
      const c = chapterFor(p)
      const prior = stage && chapterFor(p, stage - 1)
      lines.push([speakerFor(c), c.line], [prior ? speakerFor(prior) : 'chronist', c.goal])
    }
  for (const v of venues) lines.push([v.id, trades[v.kind][1]])
  for (const [id, text] of lines) await open(service).read({ clip: 1, id, text })
  const counters = calls.slice(-venues.length)
  assert.equal(new Set(counters.map((c) => c.speaker)).size, venues.length)
  assert.equal(out.length, lines.length)
  assert.ok(out.every((o) => o.bytes))
  assert.ok(calls.every((c) => Number.isInteger(c.speaker) && c.speaker >= 0 && c.speaker < 236))
})
test('No arbitrary text, impersonation or disk copy of private messages. Forget and logout clear session cache.', async (t) => {
  const { open, dir, init, calls, out } = await fixture(t)
  const service = init(),
    a = open(service),
    b = open(service)
  const line = { id: 'siva', clip: 5, text: 'Ein persönlicher Satz.' }
  await a.read(line)
  await a.read({ ...line, id: '__proto__', text: sample })
  a.hear({ dialogue: 'siva', turns: [{ text: 'Wie?', answer: line.text }] })
  await b.read(line)
  await a.read({ ...line, id: 'aldren' })
  assert.ok(out.every((m) => m.bytes === null))
  await Promise.all([a.read(line), a.read(line)])
  await a.read(line)
  assert.equal(calls.length, 1)
  await a.read({ ...line, id: 'own:hero', text: 'Wie?' })
  assert.equal(calls.length, 2)
  assert.deepEqual(await readdir(dir), [])
  a.hear({ forgotten: true })
  await a.read(line)
  assert.equal(out.at(-1).bytes, null)
  a.hear({ greet: 'siva', words: line.text })
  await a.read(line)
  assert.equal(calls.length, 3)
  const n = out.length
  const pending = a.read({ ...line, text: sample })
  a.close()
  await pending
  assert.equal(out.length, n)
})
test('Cache evicts older files within its byte limit and a failed request can be retried', async (t) => {
  const { open, dir } = await fixture(t, 70)
  const s = open()
  await s.read({ id: 'siva', text: sample, clip: 1 })
  await s.read({ id: 'mira', text: sample, clip: 2 })
  assert.equal((await readdir(dir)).length, 1)
  let attempts = 0
  const result = []
  const retry = createVoices({
    dir,
    synthesize: async () => {
      if (!attempts++) throw Error()
      return 'T0s='
    },
  })({ id: 'x' }, (m) => result.push(m))
  const line = { clip: 4, id: 'ruen', text: sample }
  await retry.read(line)
  await retry.read(line)
  assert.deepEqual(
    result.map((m) => m.bytes),
    [null, 'T0s='],
  )
})
test('Server mode without device TTS respects order, cancellation and late clips', async () => {
  const v = narrator({}),
    sent = [],
    played = []
  let done
  v.connect(
    (m) => sent.push(m),
    (bytes, rate, signal) =>
      new Promise((resolve) => {
        done = resolve
        played.push(signal)
      }),
  )
  v.identify('a')
  assert.ok(v.enabled('npc'))
  v.speak('own', 'Meine Frage')
  v.speak('npc', 'Antwort', 'nele')
  assert.equal(sent.length, 1)
  assert.equal(sent[0].id, 'own:a')
  const act = v.receive({ clip: sent[0].clip, bytes: 'T0s=' })
  done()
  await act
  assert.equal(sent[1].id, 'nele')
  const speaking = v.receive({ clip: sent[1].clip, bytes: 'T0s=' })
  v.stop()
  assert.ok(played[1].aborted)
  done()
  await speaking
  v.speak('npc', 'Hallo', 'mira')
  v.mute(true)
  await v.receive({ clip: sent[2].clip, bytes: 'T0s=' })
  assert.equal(played.length, 2)
  v.connect()
  assert.ok(!v.enabled('npc'))
})

test('Old recordings remain isolated after a change to the MLS voice pipeline', async (t) => {
  const { dir, calls, out, open } = await fixture(t)
  const legacy = createHash('sha256')
    .update(JSON.stringify(['mls-de-890beba-v1', 7, sample]))
    .digest('hex')
  await writeFile(path.join(dir, legacy + '.mp3'), 'unintelligible')
  const request = { id: 'aldren', text: sample, clip: 1 }
  await open().read(request)
  await open().read(request)
  assert.equal(calls.length, 1)
  assert.equal(out[0].bytes, out[1].bytes)
  assert.notEqual(Buffer.from(out[0].bytes, 'base64').toString(), 'unintelligible')
})

test('Offer, thanks, greeting, chat and both delivery routes use each NPC’s model voice exclusively', async (t) => {
  const { init, open, out } = await fixture(t)
  const service = init()
  const voices = new Map()
  async function check(id, text, session = open(service)) {
    await session.read({ id, text, clip: 1 })
    const encoded = out.at(-1).bytes
    assert.ok(encoded, id + ' ' + text)
    const index = Buffer.from(encoded, 'base64').toString().split(' ')[2]
    if (!voices.has(id)) voices.set(id, index)
    assert.equal(index, voices.get(id), id + ' ' + text)
  }
  for (const n of residents) {
    await check(n.id, sample)
    const s = open(service)
    const text = 'Ich habe eine Aufgabe für dich.'
    s.hear({ conversation: n.id, quest: { speech: text } })
    await check(n.id, text, s)
    await check(n.id, lore[n.id].call)
    s.hear({ dialogue: n.id, turns: [{ answer: 'Ich kenne den Weg.' }] })
    await check(n.id, 'Ich kenne den Weg.', s)
    if (lore[n.id].thanks) await check(n.id, lore[n.id].thanks)
  }
  for (const j of journeys)
    for (const route of [0, 1]) {
      let giver = j.start
      for (const step of j.chapters.keys()) {
        const c = chapter(j, { step, route })
        await check(giver, c.story)
        await check(c.npc, c.waiting)
        await check(c.npc, c.ready)
        if (giver !== c.npc) {
          await open(service).read({ clip: 2, id: c.npc, text: c.story })
          assert.equal(out.at(-1).bytes, null)
        }
        giver = c.npc
      }
    }
  assert.equal(new Set(voices.values()).size, residents.length)
})

test('AI character lines use private session TTS with stable voices and never write to disk', async (t) => {
  const { init, open, dir, out } = await fixture(t)
  const service = init()
  const a = open(service),
    b = open(service)
  const voiceId = 'agent:merle_1'
  const text = 'Ich helfe dir gern beim Holzfällen.'
  // Unheard line is rejected.
  await a.read({ id: voiceId, text, clip: 1 })
  assert.equal(out.at(-1).bytes, null)
  // After receiving the AI chat packet, the recipient can play TTS, while another session cannot.
  a.hear({ chat: text, id: 'merle_1', name: 'Merle Bach', local: true, voiceId })
  await b.read({ id: voiceId, text, clip: 2 })
  assert.equal(out.at(-1).bytes, null)
  await a.read({ id: voiceId, text, clip: 3 })
  assert.ok(out.at(-1).bytes)
  assert.deepEqual(await readdir(dir), [])
})

test('Players can select a female or male character voice in settings and server synthesizes with the chosen speaker', async (t) => {
  const { Game } = await import('../server/game.js')
  const { ownVoiceById } = await import('../client/voicePresets.js')
  const g = new Game({ spawns: [] })
  const p = g.create('tok_v', 'Elena')
  const s = g.login('tok_v', () => {})
  g.handle(s, { op: 'voice', voice: 'f1' })
  assert.equal(p.voice, 'f1')
  g.handle(s, { op: 'voice', voice: 'invalid_id' })
  assert.equal(p.voice, 'f1')

  const dir = await mkdtemp(path.join(tmpdir(), 'eichenwacht-own-voice-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const speakers = []
  const open = createVoices({
    dir,
    synthesize: async (speaker) => {
      speakers.push(speaker)
      return Buffer.from('mp3-own-voice-' + speaker + '-12345678901234567890').toString('base64')
    },
  })
  const out = []
  const session = open(p, (m) => out.push(m))
  const sample = 'Die Glocken von Lichtfurt rufen uns heim.'
  await session.read({ id: 'own:' + p.id, text: sample, clip: 1 })
  assert.equal(speakers.at(-1), ownVoiceById.f1.speaker)

  g.handle(s, { op: 'voice', voice: 'm2' })
  assert.equal(p.voice, 'm2')
  await session.read({ id: 'own:' + p.id, text: sample, clip: 2 })
  assert.equal(speakers.at(-1), ownVoiceById.m2.speaker)
})

test('Inn stories and everyday lines use the same local speaker and the shared voice cache', async (t) => {
  const { company, innStories } = await import('../client/tavern.js')
  const { init, open, out, calls } = await fixture(t)
  const service = init()
  for (const story of innStories) {
    for (const [station, i, text] of story.steps) {
      const room = venues.find(v => v.kind === 'inn' && v.station === station)
      const id = room.id + '-' + company[i].id
      const speak = async line => {
        await open(service).read({ id, text: line, clip: 1 })
        assert.ok(out.at(-1).bytes)
        return Buffer.from(out.at(-1).bytes, 'base64').toString().split(' ')[2]
      }
      assert.equal(await speak(text), await speak(company[i].text))
      const size = calls.length
      await speak(text)
      assert.equal(calls.length, size)
    }
  }
})

test('Die erzählten Seiten der zweiten Reihe behalten ihre zugewiesenen Stimmen', async (t) => {
  const { open, init, out } = await fixture(t)
  const { stops, paragraphs, extraLines } = await import('../server/passage.js')
  const service = init()
  const lines = Object.values(extraLines).map(text => ({voice:'chronist', text}))
  for (const [id, steps] of Object.entries(stops))
    for (const i of steps.keys()) lines.push(...paragraphs(id, i))
  for (const [i, line] of lines.entries()) {
    await open(service).read({ id: line.voice, text: line.text, clip:i+1 })
    assert.ok(out[i]?.bytes, line.voice+' / '+i)
  }
})

test('Tharion narrates only the authored workshop lessons in both languages', async t => {
  const { tharionLessons } = await import('../client/runeLore.js')
  const { open, calls } = await fixture(t)
  const session = open()
  for (const [i,row] of tharionLessons.entries()) {
    await session.read({id:'tharion',clip:2*i,text:row.de},'de')
    assert.equal(calls.at(-1).text,row.de)
    await session.read({id:'tharion',clip:2*i+1,text:row.de},'en')
    assert.equal(calls.at(-1).text,row.en)
  }
  await session.read({id:'tharion',clip:20,text:'fremder Text'},'de')
  assert.equal(calls.length,2*tharionLessons.length)
})

test('Quest scenes fetch just one line ahead, including lines added during playback', async () => {
  const sent = [], played = [], done = [], messages = []
  const v = narrator({document:{querySelector:()=>({set textContent(text){ messages.push(text) }})}})
  v.connect(m => sent.push(m), buffer => new Promise(resolve => {
    played.push(new Uint8Array(buffer)[0])
    done.push(resolve)
  }))
  const panel = panelSpeech(v)
  const scene = [{voice:'mira',text:'Ein Löffel.'},{voice:'kuno',text:'Für Tilo.'}]
  panel.scene(scene,true)
  panel.commit()
  assert.equal(sent.length,1)
  const first = v.receive({clip:sent[0].clip, bytes:'AQ=='})
  assert.equal(sent[1].id,'kuno')
  await v.receive({clip:sent[1].clip, bytes:'Ag=='})
  await v.receive({clip:sent[1].clip, bytes:'BA=='})
  panel.begin()
  panel.scene([...scene,{voice:'chronist',text:'Am fünften Tisch.'}],true)
  panel.commit()
  assert.equal(sent.length,2)
  assert.deepEqual(played,[1])
  done[0]()
  await first
  assert.deepEqual(played,[1,2])
  assert.equal(sent[2].id,'chronist')
  assert.equal(messages.filter(x=>x.includes('vorbereitet')).length,1)
  done[1]()
  await new Promise(resolve=>setImmediate(resolve))
  assert.match(messages.at(-1),/vorbereitet/)
  const last = v.receive({clip:sent[2].clip,bytes:'Aw=='})
  assert.deepEqual(played,[1,2,3])
  done[2]()
  await last
  panel.close()
})

test('Closing a scene drops queued audio and ignores a late reply even across reconnection', async () => {
  const sent = [], played = []
  const v = narrator({})
  const connect = () => v.connect(m=>sent.push(m), (buf,rate,signal) => new Promise(resolve=>{
    played.push(new Uint8Array(buf)[0])
    signal.addEventListener('abort',resolve)
  }))
  connect()
  v.speak('npc','Erste Zeile','mira')
  v.speak('npc','Zweite Zeile','kuno')
  const first = v.receive({clip:sent[0].clip,bytes:'AQ=='})
  assert.equal(sent.length,2)
  connect()
  v.speak('npc','Neue Szene','siva')
  await first
  await v.receive({clip:sent[1].clip,bytes:'Ag=='})
  const next = v.receive({clip:sent[2].clip,bytes:'Aw=='})
  v.stop()
  await next
  assert.deepEqual(played,[1,3])
})

test('A fallback voice waits its turn, rejected or damaged clips never block later lines', async () => {
  const spoken = [], sent = [], played = []
  const v = narrator({
    SpeechSynthesisUtterance: class {constructor(text) {this.text=text}},
    speechSynthesis:{speak:line=>spoken.push(line),cancel(){},
      getVoices:()=>[{lang:'de-DE',localService:true,voiceURI:'local'}]},
  })
  let end
  v.connect(m=>sent.push(m),buf=>new Promise(resolve=>{
    played.push(new Uint8Array(buf)[0])
    end=resolve
  }))
  for (const text of ['Anfang','Lokal','Abgelehnt','Defekt','Ende']) v.speak('npc',text,'mira')
  const first = v.receive({clip:sent[0].clip,bytes:'AQ=='})
  await v.receive({clip:sent[1].clip,bytes:null,retryLocal:true})
  assert.equal(spoken.length,0)
  end()
  await first
  assert.equal(spoken[0].text,'Lokal')
  spoken[0].onend()
  await new Promise(resolve=>setImmediate(resolve))
  await v.receive({clip:sent[2].clip,bytes:null})
  await v.receive({clip:sent[3].clip,bytes:'!'})
  const last = v.receive({clip:sent[4].clip,bytes:'BQ=='})
  end()
  await last
  assert.deepEqual(played,[1,5])
  assert.equal(spoken.length,1)
})

test('Die Wirtshausband spricht aus ihrem eigenen zweisprachigen Repertoire',async t=>{
  const { bandLines, bandVoice, bandMember }=await import('../client/band.js')
  const { company }=await import('../client/tavern.js')
  const { open, calls, out, init }=await fixture(t)
  const service=init()
  for (const venue of venues.filter(v=>v.kind==='inn')) {
    for (const [i,guest] of company.entries()) {
      if (!bandMember(guest)) continue
      const id=bandVoice(venue.id,i), session=open(service)
      for (const lang of ['de','en']) {
        const text=bandLines(venue.station,lang).intro
        await session.read({id,text,clip:1},lang)
        assert.ok(out.at(-1).bytes)
        assert.equal(calls.at(-1).text,text)
      }
      await session.read({id,text:bandLines((venue.station+1)%7,'de').intro,clip:2},'de')
      assert.equal(out.at(-1).bytes,null)
    }
  }
})

test('Freie Gespräche mit der Band sind nur für den fragenden Gast hörbar und bleiben aus dem Stimmenarchiv',async t=>{
  const {init,open,dir,out,calls}=await fixture(t)
  const service=init()
  const a=open(service), b=open(service)
  const voice=venues.find(v=>v.kind==='inn').id+'-patron16'
  const line='Shall we try the tune your grandfather loved?'
  a.hear({bandResult:{voice,line}})
  await b.read({id:voice,text:line,clip:1},'en')
  assert.equal(out.at(-1).bytes,null)
  await a.read({id:voice,text:line,clip:2},'en')
  assert.ok(out.at(-1).bytes)
  assert.equal(calls.at(-1).text,line)
  assert.deepEqual(await readdir(dir),[])
})
