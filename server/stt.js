import { languageOrDefault } from '../client/languages.js'
import { innPrograms } from './../client/innPrograms.js'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { createInterface } from 'node:readline'
import path from 'node:path'

const MAX_PCM_BYTES = 384000 // 12 seconds at 16 kHz mono Int16
const MIN_PCM_BYTES = 3200 // 0.1 seconds
const MAX_B64_LEN = Math.ceil(MAX_PCM_BYTES / 3) * 4 + 16
const MAX_QUEUE = 8
const PER_MINUTE_LIMIT = 24
const MIN_GAP_MS = 450
const WORKER_TIMEOUT_MS = 18000

function spawnWorker(home) {
  const script = fileURLToPath(new URL('./stt/worker.py', import.meta.url))
  let child, lines, readyPromise
  let queue = []
  let current = null

  function failAll(reason) {
    if (current) {
      clearTimeout(current.timer)
      current.reject(new Error(reason))
      current = null
    }
    while (queue.length) {
      const item = queue.shift()
      item.reject(new Error(reason))
    }
  }

  function start() {
    if (child) return readyPromise
    readyPromise = new Promise((resolve, reject) => {
      const proc = spawn(path.join(home, 'bin/python'), ['-B', script, home], {
        stdio: ['pipe', 'pipe', 'pipe'],
      })
      child = proc
      lines = createInterface({ input: proc.stdout })
      let settled = false
      const bootTimer = setTimeout(() => {
        if (!settled) {
          settled = true
          try {
            proc.kill('SIGKILL')
          } catch {}
          reject(new Error('STT worker boot timeout'))
        }
      }, 60000)

      lines.on('line', (raw) => {
        let msg
        try {
          msg = JSON.parse(raw)
        } catch {
          return
        }
        if (msg.ready && !settled) {
          settled = true
          clearTimeout(bootTimer)
          resolve()
          pump()
          return
        }
        if (msg.cleared) return
        if (current) {
          const job = current
          current = null
          clearTimeout(job.timer)
          if (msg.error) job.reject(new Error(msg.error))
          else job.resolve(String(msg.text || ''))
          pump()
        }
      })

      proc.on('exit', () => {
        clearTimeout(bootTimer)
        if (child === proc) {
          child = null
          lines = null
          readyPromise = null
        }
        if (!settled) {
          settled = true
          reject(new Error('STT worker exited'))
        }
        failAll('STT worker restarted')
      })
      proc.on('error', () => {
        clearTimeout(bootTimer)
        if (child === proc) {
          child = null
          lines = null
          readyPromise = null
        }
        if (!settled) {
          settled = true
          reject(new Error('STT worker unavailable'))
        }
        failAll('STT worker error')
      })
    })
    // Avoid unhandled rejection if preload fails before any user speaks
    readyPromise.catch(() => {})
    return readyPromise
  }

  function pump() {
    if (current || !queue.length || !child?.stdin?.writable) return
    const job = queue.shift()
    current = job
    job.timer = setTimeout(() => {
      if (current === job) {
        current = null
        job.reject(new Error('STT timeout'))
        try {
          child?.kill('SIGKILL')
        } catch {}
      }
    }, WORKER_TIMEOUT_MS)
    try {
      child.stdin.write(JSON.stringify(job.payload) + '\n')
    } catch {
      clearTimeout(job.timer)
      current = null
      job.reject(new Error('STT write failed'))
    }
  }

  return {
    preload: () => start(),
    run(pcm, sid = '', cache = true, lang = 'de', songs) {
      if (queue.length >= MAX_QUEUE) return Promise.reject(new Error('Spracherkennung ausgelastet.'))
      return start().then(
        () =>
          new Promise((resolve, reject) => {
            queue.push({ payload: { pcm, sid, cache, lang, songs }, resolve, reject, timer: null })
            pump()
          }),
      )
    },
    clearSession(sid) {
      if (!sid || !child?.stdin?.writable) return
      try {
        child.stdin.write(JSON.stringify({ clear: sid }) + '\n')
      } catch {}
    },
    close() {
      failAll('STT closed')
      if (child) {
        try {
          child.kill('SIGTERM')
        } catch {}
        child = null
      }
    },
  }
}

export function createSTT({ home, transcribe, preload = true } = {}) {
  const worker = transcribe ? null : home ? spawnWorker(home) : null
  if (worker && preload) worker.preload()
  const run = transcribe || worker?.run
  if (!run) return null

  const factory = (player, send) => {
    let closed = false
    let busy = false
    let lastAt = 0
    const recent = []
    const sid = String(player?.id || '')

    return {
      hear(m, language) {
        const lang = languageOrDefault(language)
        if (closed || !m || typeof m.pcm !== 'string') return
        const id = Number.isSafeInteger(m.id) ? m.id : 0
        const reply = (payload) => {
          if (!closed) send({ sttResult: { id, ...payload } })
        }
        if (player.death || player.jail) return reply({ text: '' })
        const now = Date.now()
        if (busy || now - lastAt < MIN_GAP_MS) return reply({ text: '' })
        while (recent.length && now - recent[0] > 60000) recent.shift()
        if (recent.length >= PER_MINUTE_LIMIT)
          return reply({ error: 'Zu viele Sprachanfragen. Bitte kurz warten.' })
        if (m.pcm.length < 16 || m.pcm.length > MAX_B64_LEN)
          return reply({ error: 'Sprachaufnahme zu lang (max. 12 Sekunden).' })
        if (!/^[A-Za-z0-9+/]+={0,2}$/.test(m.pcm)) return reply({ error: 'Ungültige Audiodaten.' })
        const bytes = Math.floor((m.pcm.length * 3) / 4) - (m.pcm.endsWith('==') ? 2 : m.pcm.endsWith('=') ? 1 : 0)
        if (bytes < MIN_PCM_BYTES || bytes > MAX_PCM_BYTES) return reply({ text: '' })

        busy = true
        lastAt = now
        recent.push(now)
        // Only use our own programme as recognition hints. Never bias the
        // decoder toward a payment confirmation, or trust client hints.
        const songs = player.room?.kind === 'inn' ? innPrograms[player.room.station]?.map(s=>s[lang]) : undefined
        Promise.resolve(run(m.pcm, sid, m.cache !== false, lang, songs))
          .then((text) => {
            busy = false
            const clean = String(text || '')
              .replace(/\s+/g, ' ')
              .trim()
              .slice(0, 160)
            reply({ text: clean })
          })
          .catch(() => {
            busy = false
            reply({ error: 'Spracherkennung kurzzeitig nicht verfügbar.' })
          })
      },
      close() {
        closed = true
        worker?.clearSession(sid)
      },
    }
  }
  factory.close = () => worker?.close()
  return factory
}
