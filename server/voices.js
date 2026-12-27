import { bandMember, bandLines } from './../client/band.js'
import { tharionLessons } from '../client/runeLore.js'
import { spawn } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { createInterface } from 'node:readline'
import { mkdir, readFile, rename, writeFile, readdir, stat, unlink } from 'node:fs/promises'
import path from 'node:path'
import { chapters, endings, invitation } from '../client/crown.js'
import { speakerFor, chapterFor, goalSpeaker } from '../client/questTargets.js'
import { journeys, chapter, journeySpeaker } from '../client/journeys.js'
import { venues, trades } from '../client/provinces.js'
import { company, innStories } from '../client/tavern.js'
import { ownVoiceById, voiceSamples } from '../client/voicePresets.js'
import { t, questTranslation } from './language.js'
import { languageOrDefault } from '../client/languages.js'
import { stops, paragraphs, extraLines, errand } from './passage.js'
import { mayors } from '../client/council.js'
import { lore } from './lore.js'

// Speaker indices belong to the pinned German MLS model, independent of OS and voice lists.
const roles = {
  silja: 18, levin: 24, yrsa: 30, samir: 33, ivar: 38,
  adelheid: 1, torben: 2, jette: 3, eckart: 4, ragna: 9, wilm: 11, selma: 15,
  aldren: 7, tharion: 21,
  siva: 19,
  ruen: 13,
  mira: 28,
  jorik: 6,
  nele: 10,
  ida: 26,
  brann: 20,
  tilda: 40,
  arvo: 39,
  senn: 8,
  lene: 12,
  alrik: 21,
  kuno: 32,
  hanne: 36,
  oda: 17,
  tamo: 25,
  pera: 5,
  vale: 34,
  ilka: 27,
  bent: 29,
  chronist: 22,
  maera: 14, jonna: 31, grete: 16, marten: 23,
}
// Voice slots stay stable across character saves. Map each named role and preset
// to a distinct LibriTTS-R speaker of similar pitch. Shops and agents use 100+.
// Pinned French MLS slots chosen by register on a shared test sentence.
const frenchSpeakers = {
  1:3, 2:5, 3:4, 4:6, 5:11, 6:10, 7:27, 8:13, 9:14, 10:18,
  11:16, 12:19, 13:28, 14:22, 15:23, 16:24, 17:25, 19:29,
  20:33, 21:35, 22:0, 23:36, 25:40, 26:31, 27:32, 28:34,
  29:42, 31:37, 32:45, 33:52, 34:63, 36:39, 38:64, 39:65,
  40:41, 42:74,
}
const englishSpeakers = {
  1: 37, 2: 6, 3: 38, 4: 27, 5: 12, 6: 5, 7: 22, 8: 8, 9: 1, 10: 4,
  11: 42, 12: 14, 13: 21, 14: 46, 15: 47, 16: 33, 17: 13, 19: 45,
  20: 3, 21: 34, 22: 44, 23: 19, 25: 32, 26: 10, 27: 30, 28: 0,
  29: 16, 31: 18, 32: 24, 33: 36, 34: 43, 36: 23, 38: 31, 39: 51,
  40: 39, 42: 20,
}
const digest = (value) => createHash('sha256').update(value).digest('hex')
// A new voice pipeline must never replay recordings made by an older one.
const revision = digest(
  ['worker.py', 'prepare.py', 'requirements.txt', 'install.sh']
    .map((file) => digest(readFileSync(new URL('./voice/' + file, import.meta.url))))
    .join(''),
)
const seed = (id) => parseInt(digest(id).slice(0, 6), 16)
const isAgentVoice = (id) => typeof id === 'string' && /^agent:[A-Za-z0-9_-]{1,64}$/.test(id)
// Stable counter voices even when the map generator renumbers unrelated objects.
const assigned = new Set()
function localVoice(key) {
  let slot = seed(key) % 186
  while (assigned.has(slot) && assigned.size < 186) slot = (slot + 1) % 186
  assigned.add(slot)
  return 50 + slot
}
// A town hall has one named speaker, even for its generic welcome.
// Keep the original voice slots for shops and tavern guests stable.
for (const v of venues)
  roles[v.id] = v.kind === 'council'
    ? roles[mayors[v.station].id]
    : localVoice([v.kind, v.station, v.harbor].join('/'))
const normalize = (text) =>
  text
    .normalize('NFC')
    .replace(/\s+/gu, ' ')
    .trim()
    .replace(/^„(.*)“$/s, '$1')
    .replace(/^“(.*)”$/s, '$1')
const pair = (id, text) => JSON.stringify([id, normalize(text)])
const english = (text) => normalize(voiceSamples.get(text) || t(text, 'en'))
const additional = { fr: new Map(), es: new Map() }
function authorize(id, text, lang, translation = t(text, lang)) {
  const spoken = normalize(translation)
  additional[lang].set(pair(id, text), spoken)
  additional[lang].set(pair(id, spoken), spoken)
}
const shared = new Map()
const sharedEnglish = new Set()
function register(id, text) {
  if (!text) return
  for (const lang of Object.keys(additional)) authorize(id, text, lang)
  const translated = english(text)
  shared.set(pair(id, text), translated)
  sharedEnglish.add(pair(id, translated))
}
for(const lesson of tharionLessons) register('tharion',lesson.de)
for (const text of Object.values(extraLines)) register('chronist', text)
for (const [id, steps] of Object.entries(stops))
  for (const i of steps.keys())
    for (const { voice, text } of paragraphs(id, i)) register(voice, text)
register('mira', errand)
register('kuno', invitation)
for (const c of endings) register(speakerFor(c), c.line)
// Enumerate the same transitions as the journal. Only exact, authored
// (speaker, text) pairs may be cached or requested outside a conversation.
const trails = Math.max(1, ...chapters.map((c) => c.paths?.length || 0))
for (let trail = 0; trail < trails; trail++) {
  for (const stage of chapters.keys()) {
    const p = { crown: { stage, trail } }
    const c = chapterFor(p)
    if (!c) continue
    register(speakerFor(c), c.line)
    register(goalSpeaker(p), c.goal)
  }
}
for (const j of journeys) {
  const routes = Math.max(1, ...j.chapters.map((c) => c.paths?.length || 0))
  for (let route = 0; route < routes; route++) {
    for (const step of j.chapters.keys()) {
      const progress = { step, route }
      const c = chapter(j, progress)
      if (!c) continue
      register(journeySpeaker(j, progress), c.story)
      register(c.npc, c.waiting)
      register(c.npc, c.ready)
    }
  }
}
for (const n of mayors) for (const task of n.tasks) register(n.id, task.text)
for (const v of venues) register(v.id, trades[v.kind][1])
for (const v of venues.filter((v) => v.kind === 'inn')) {
  for (const [i, guest] of company.entries()) {
    const id = v.id + '-' + guest.id
    // Preserve all previous allocations. The new dialogue roles use known
    // spoken presets, independent of the recorded song.
    roles[id] = guest.action === 'tambourine' ? ownVoiceById.f1.speaker
      : guest.action === 'fiddle' ? ownVoiceById.m1.speaker
      : localVoice(['inn', v.station, guest.id].join('/'))
    register(id, guest.text)
    if (bandMember(guest)) {
      const en = bandLines(v.station,'en')
      for (const [key,text] of Object.entries(bandLines(v.station,'de'))) {
        for (const lang of Object.keys(additional)) authorize(id, text, lang, bandLines(v.station,lang)[key])
        shared.set(pair(id,text),en[key])
        sharedEnglish.add(pair(id,en[key]))
      }
    }
    for (const tale of innStories)
      for (const [station, person, line] of tale.steps)
        if (station === v.station && i === person) register(id, line)
  }
}
for (const [id, n] of Object.entries(lore)) {
  register(id, n.call)
  register(id, n.thanks)
  register(id, n.greeting)
}
const localizedSamples = Object.fromEntries(Object.keys(additional).map(lang =>
  [lang, new Set([...voiceSamples.keys()].map(text => normalize(t(text, lang))))]))
const englishSamples = new Set(voiceSamples.values())

function worker(home) {
  let child
  return (speaker, text, lang, profile) =>
    new Promise((resolve, reject) => {
      if (!child) {
        const proc = spawn(
          path.join(home, 'bin/python'),
          ['-B', '-u', fileURLToPath(new URL('./voice/worker.py', import.meta.url)), home],
          {
            env: {
              PATH: '/usr/bin:/bin',
              LANG: 'C.UTF-8',
              OPENBLAS_NUM_THREADS: '1',
              OMP_NUM_THREADS: '1',
            },
            stdio: ['pipe', 'pipe', 'ignore'],
          },
        )
        const reader = createInterface({ input: proc.stdout })
        child = { proc, reader }
        const lost = () => {
          if (child?.proc === proc) child = null
          reader.close()
        }
        proc.on('error', lost)
        proc.stdin.on('error', lost)
        proc.on('exit', lost)
      }
      const { proc, reader } = child
      const fail = () => finish('')
      function finish(data) {
        clearTimeout(timer)
        reader.off('close', fail)
        reader.off('line', finish)
        if (data.length > 32 && data.length < 1400000) resolve(data)
        else reject(new Error('Speech unavailable'))
      }
      const timer = setTimeout(() => {
        if (child?.proc === proc) child = null
        proc.kill('SIGKILL')
        fail()
      }, 45000)
      reader.once('line', finish)
      reader.once('close', fail)
      proc.stdin.write(JSON.stringify({ speaker, text, lang, profile }) + '\n')
    })
}

// Only the finite catalogue of public lines may reach disk. Cache keys never contain dialogue.
export function createVoices({ home, dir, synthesize = worker(home), limit = 256 * 1024 * 1024 }) {
  const active = new Map()
  let next = Promise.resolve()
  async function trim() {
    const files = []
    let total = 0
    for (const name of await readdir(dir)) {
      if (!/^[a-f0-9]{64}\.mp3$/.test(name)) continue
      const file = path.join(dir, name),
        s = await stat(file)
      total += s.size
      files.push({ file, size: s.size, time: s.mtimeMs })
    }
    for (const f of files.sort((a, b) => a.time - b.time)) {
      if (total <= limit) break
      await unlink(f.file)
      total -= f.size
    }
  }
  async function render(speaker, text, lang, cache, profile) {
    const key = digest(JSON.stringify([revision, lang, speaker, profile, text]))
    if (cache?.has(key)) return cache.get(key)
    const file = !cache && path.join(dir, key + '.mp3')
    if (!cache) {
      try {
        return await readFile(file, 'base64')
      } catch (e) {
        if (e.code !== 'ENOENT') throw e
      }
    }
    // Serialize inference on the single CPU. Share concurrent reads of a public line.
    const jobs = cache || active
    if (jobs.has(key)) return jobs.get(key)
    if (active.size >= 12) throw new Error('Queue full')
    const id = cache ? Symbol() : key
    const task = next
      .then(async () => {
        const data = await synthesize(speaker, text, lang, profile)
        if (!cache) {
          await mkdir(dir, { recursive: true, mode: 0o700 })
          await writeFile(file + '.tmp', data, { encoding: 'base64', mode: 0o600 })
          await rename(file + '.tmp', file)
          await trim()
        }
        return data
      })
      .finally(() => active.delete(id))
    active.set(id, task)
    next = task.catch(() => {})
    if (cache) {
      cache.set(key, task)
      task.catch(() => cache.delete(key))
      if (cache.size > 24) cache.delete(cache.keys().next().value)
    }
    return task
  }
  return function open(p, send) {
    const own = 'own:' + p.id
    const heard = new Map(),
      cache = new Map()
    let since = 0,
      count = 0,
      pending = 0,
      closed = false
    function remember(id, line, localized = false) {
      if (!line) return
      const source = normalize(line)
      const variants = Object.fromEntries(['de','en','fr','es'].map(lang =>
        [lang, localized || id === own ? source : normalize(t(line, lang))]))
      heard.set(pair(id, source), variants)
      for (const label of Object.values(variants)) {
        if (label !== source) heard.set(pair(id, label), variants)
      }
      while (heard.size > 128) heard.delete(heard.keys().next().value)
    }
    function hear(m) {
      if (m.forgotten) {
        heard.clear()
        cache.clear()
      }
      if (m.bandResult?.voice) remember(m.bandResult.voice, m.bandResult.line, true)
      if (m.greet) remember(m.greet, m.words)
      if (m.conversation) remember(m.conversation, m.quest?.speech, m.quest?.ai)
      if (m.conversation) remember(m.conversation, m.thanks)
      if (m.chat && m.id === p.id) remember(own, m.chat)
      if (m.chat && isAgentVoice(m.voiceId)) remember(m.voiceId, m.chat, true)
      if (m.dialogue) {
        remember(m.dialogue, m.greeting)
        remember(own, m.pending)
        for (const t of m.turns || []) {
          remember(own, t.text)
          remember(m.dialogue, t.answer)
        }
      }
    }
    async function read({ clip, id, text }, language) {
      const lang = languageOrDefault(language)
      if (closed || !Number.isSafeInteger(clip)) return
      const reject = () => !closed && send({ clip, bytes: null })
      if (Date.now() > since) {
        since = Date.now() + 60000
        count = 0
      }
      if (
        ++count > 40 ||
        pending >= 3 ||
        typeof text !== 'string' ||
        !text.trim() ||
        text.length > 750 ||
        typeof id !== 'string' ||
        (id !== own && !Object.hasOwn(roles, id) && !isAgentVoice(id))
      )
        return reject()
      text = normalize(text)
      const k = pair(id, text)
      // Check the exact source line or a translation produced here, never a
      // client-supplied target text. Free dialogue stays private in both languages.
      const common = !isAgentVoice(id) && (shared.has(k) || voiceSamples.has(text)
        || additional[lang]?.has(k) || localizedSamples[lang]?.has(text)
        || (lang === 'en' && (sharedEnglish.has(k) || englishSamples.has(text))))
      if (common) {
        if (additional[lang]) text = additional[lang].get(k) || t(text, lang)
        if (lang === 'en') text = shared.get(k) || voiceSamples.get(text) || text
      } else if (heard.has(k)) {
        text = heard.get(k)[lang]
      } else {
        // After reconnect, the original task and its server-generated translation
        // are still on this character; accept only the wording for this language.
        const quest = p.quests?.find((q) => {
          if ((q.giver || q.npc) !== id || !q.speech) return false
          const translated = q.ai && questTranslation(q, lang)?.speech
          if (translated) return normalize(translated) === text
          return normalize(q.speech) === text || (!q.ai && lang !== 'de' && normalize(t(q.speech, lang)) === text)
        })
        if (!quest) return reject()
        if (lang !== 'de' && !quest.ai) text = normalize(t(quest.speech, lang))
      }
      const chosenOwn = p.voice && ownVoiceById[p.voice]?.speaker
      const speaker =
        id === own
          ? chosenOwn ?? [9, 14, 42, 38, 27, 33][seed(own) % 6]
          : isAgentVoice(id)
            ? 50 + (seed(id) % 186)
            : roles[id]
      pending++
      try {
        const female = [1,3,9,15,19,28,10,26,40,12,36,17,5,27,14,31,16,18,30].includes(speaker)
        const slot = lang === 'fr' ? (frenchSpeakers[speaker] ?? speaker % 125)
          : lang === 'es' ? Number(speaker >= 50 ? speaker % 2 : female)
          : lang === 'en' ? (englishSpeakers[speaker] ?? speaker + 50) : speaker
        // German roles can share an MLS slot with unrelated residents and
        // player presets. Only the server-authorized role selects the model.
        const profile = lang === 'es' ? speaker % 5 : lang !== 'de' ? undefined
          : id === 'chronist' || id === 'tharion' ? 'thorsten'
          : id === 'mira' ? 'mira' : undefined
        const bytes = await render(slot, text, lang, common ? null : cache, profile)
        if (!closed) send({ clip, bytes })
      } catch {
        // Only a validated line can fall back to a local device voice.
        if (!closed) send({ clip, bytes: null, retryLocal: true })
      } finally {
        pending--
      }
    }
    return {
      hear,
      read,
      close() {
        closed = true
        cache.clear()
        heard.clear()
      },
    }
  }
}
