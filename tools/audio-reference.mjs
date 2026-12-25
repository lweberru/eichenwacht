// Render only the game's own scores and effects. No server, account or game save.
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright')
const out = process.argv[2]
if (!out) throw Error('Ausgabeordner fehlt')
await mkdir(out, { recursive: true })
// For a controlled A/B test, substitute just the score in the offline page.
const score = process.argv[3] === 'score' ? JSON.parse(await readFile(process.argv[4], 'utf8')) : null
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  await page.route('**/*', route => {
    const { origin, pathname } = new URL(route.request().url())
    if (origin !== 'https://probe.invalid') return route.abort()
    if (pathname === '/') return route.fulfill({ contentType: 'text/html', body: '<title>Tonprobe</title>' })
    if (!/^\/[\w.-]+\.(js|mp3)$/.test(pathname)) return route.abort()
    if (score && pathname === '/music.js') return route.fulfill({
      contentType: 'text/javascript',
      body: `
        export const programs = {gate:[${JSON.stringify(score)}]}
        export function sceneFor() { return 'gate' }
        export function measure(song,bar,play) {
          const step = 30/song.bpm
          for (const e of song.events) {
            const offset = e.start-bar*song.meter
            if (offset >= 0 && offset < song.meter && e.voice !== 'vocal')
              play(e.voice,e.midi,offset*step,e.length*step,e.velocity/255)
          }
          return step*song.meter
        }`,
    })
    return route.fulfill({ path: fileURLToPath(new URL('../client' + pathname, import.meta.url)) })
  })
  await page.goto('https://probe.invalid/')
  for (const [i, area] of ['gate', 'town', 'fight', 'cave'].entries()) {
    if (score ? i > 0 : process.argv[3] && area !== process.argv[3]) continue
    const duration = score ? Math.ceil(score.bars * score.meter * 30/score.bpm) + 2 : [90, 60, 90, 60][i]
    const title = await page.evaluate(async ({ area, duration, controlled }) => {
      const { library, orchestra } = await import('/orchestra.js')
      const { soundscape } = await import('/sound.js')
      const rate = 48000
      const offline = new OfflineAudioContext(2, rate * duration, rate)
      // Advance the game's scheduling clock before rendering the whole graph.
      let time = 0, seed = 135
      Math.random = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296
      const ctx = new Proxy(offline, {
        set(target, key, value) {
          if (key !== 'onstatechange') target[key] = value
          return true
        },
        get(target, key) {
          if (key === 'currentTime') return time
          if (key === 'state') return 'running'
          const v = target[key]
          return typeof v === 'function' ? v.bind(target) : v
        },
      })
      let render
      let title = 'Verlies · inszenierte Spieleffekte'
      if (area !== 'cave') {
        const gain = (dest, level) => {
          const g = ctx.createGain()
          g.gain.value = level
          g.connect(dest)
          return g
        }
        const compressor = ctx.createDynamicsCompressor()
        compressor.connect(ctx.destination)
        const bank = library(window)
        if (!await bank.load(ctx)) throw Error('Instrumentenbank fehlt')
        const band = orchestra(ctx, window, gain(compressor, 0.43), gain, bank, () => {})
        if (controlled) Math.random = () => .5 // zero timing and velocity jitter
        band.load()
        await Promise.resolve()
        for (time = 0; time < duration; time += 0.12) {
          if (controlled && time >= controlled.bars*controlled.meter*30/controlled.bpm - 0.5) break
          band.schedule(area)
          if (time === 0) title = band.title()
        }
      } else {
        const game = soundscape({
          AudioContext: function () { return ctx },
          document: { hidden: false }, setInterval() {}, clearInterval() {}, navigator: {},
          localStorage: { getItem: key => key === 'ew-level-music' ? '0' : null },
        })
        game.start()
        if (!game.running) throw Error('Effektkanal inaktiv')
        // A staged encounter, using the existing equivalents at similar times.
        // Some live effects start immediately. Schedule those nodes at the
        // actual audio clock position rather than at frame zero.
        const pauses = Array.from({ length: duration * 10 }, (_, n) => offline.suspend(n / 10))
        render = offline.startRendering()
        for (let n = 0; n < pauses.length; n++) {
          await pauses[n]
          time = n / 10
          if (n <= 108 && n % 6 === 0) game.follow({ x: 500, z: 15 - n / 3 }, 'cave', false, { now: n * 100 })
          if (n % 13 === 1) game.effect('pulse-firewall', time < 12 ? 11 : 15)
          if ([120, 171, 206, 229].includes(n)) game.voice('wyrm', 'idle', 7)
          if (n === 251 || n === 291) game.voice('wyrm', 'alert', 5)
          if (n === 300 || n === 326) game.voice('wyrm', 'special', 3)
          if (n === 342) game.effect('windup-cast', 4)
          if (n === 351 || n === 369) game.effect('fire', 3)
          if ([261, 380, 403, 422, 436].includes(n))
            game.effect('hit', 1, { weapon: 'blade', slot: n % 2, ms: 960 })
          if (n === 470) game.effect('windup-cast', 2)
          if (n === 492) game.effect('burst', 2)
          await offline.resume()
        }
      }
      const result = await (render ?? offline.startRendering())
      const left = result.getChannelData(0), right = result.getChannelData(1)
      const pcm = new Int16Array(left.length * 2)
      for (let n = 0; n < left.length; n++) {
        const gain = 32767 * Math.min(1, n / 960, (left.length - n) / rate)
        pcm[2*n] = Math.round(gain * Math.max(-1, Math.min(1, left[n])))
        pcm[2*n+1] = Math.round(gain * Math.max(-1, Math.min(1, right[n])))
      }
      window.pcm = new Uint8Array(pcm.buffer)
      return title
    }, { area, duration, controlled: score })
    const chunks = []
    for (let n = 0; n < duration * 192000; n += 524288) {
      const data = await page.evaluate(start => {
        let s = ''
        for (let j = start; j < start + 524288; j += 16384)
          s += String.fromCharCode(...window.pcm.subarray(j, j + 16384))
        return btoa(s)
      }, n)
      chunks.push(Buffer.from(data, 'base64'))
    }
    const pcm = Buffer.concat(chunks)
    if (pcm.length !== duration * 192000 || !pcm.some(v => v)) throw Error('Referenz unvollständig')
    const header = Buffer.alloc(44)
    header.write('RIFF')
    header.write('WAVEfmt ', 8)
    header.write('data', 36)
    for (const [offset, value] of [[4, pcm.length + 36], [16, 16], [24, 48000], [28, 192000], [40, pcm.length]])
      header.writeUInt32LE(value, offset)
    for (const [offset, value] of [[20, 1], [22, 2], [32, 4], [34, 16]]) header.writeUInt16LE(value, offset)
    await writeFile(join(out, 'ref' + (i+1) + '.wav'), Buffer.concat([header, pcm]), { flag: 'wx' })
    console.log(i + 1, title, duration)
  }
} finally {
  await browser.close()
}
