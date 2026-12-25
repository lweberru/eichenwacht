import { landscapes, overtures } from './recordings.js'
import { innPrograms } from './innPrograms.js'

// One streaming element per audio context. The browser handles range requests.
// Keep only a song index and playback time for each room we have visited.
export function innMusic(ctx, host, output, gain, notify) {
  const instrumental = gain(output, 1)
  const cursors = new Map()
  let audio, source, volume, current, playing = false, blocked = false, paused = false
  let generation = 0
  // Alternate a regional recording with an entire piece from the resident
  // orchestra. Neither fighting nor stepping out of the region resets its turn.
  const orchestraTurn = new Set()
  let region, target, since, fading = false
  function border(station) {
    const now = ctx.currentTime
    const next = Object.hasOwn(landscapes, station) ? station : undefined
    if (next !== target) {
      target = next
      since = now
      if (fading && playing) volume.gain.setTargetAtTime(current.level, now, .15)
      fading = false
    }
    if (!region || !next || now - since >= 2.4) {
      region = next
      fading = false
    } else if (target !== region && playing && !fading && now - since >= 1.6) {
      volume.gain.setTargetAtTime(0, now, .16)
      fading = true
    }
    return region ?? station
  }

  function audible(on) {
    if (playing === on) return
    playing = on
    instrumental.gain.setTargetAtTime(on ? 0 : 1, ctx.currentTime, 0.075)
    volume.gain.setTargetAtTime(on ? current.level : 0, ctx.currentTime, on && region ? .23 : .075)
    notify()
  }
  function stop() {
    generation++
    if (current && audio) {
      if (audio.readyState && !audio.ended) current.cursor.time = audio.currentTime
      audio.onended = audio.onplaying = audio.onwaiting = audio.onerror = audio.onloadedmetadata = audio.onpause = null
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
    }
    current = undefined
    blocked = false
    audible(false)
  }
  function play() {
    if (!current || paused || current.failed) return
    const token = generation
    blocked = false
    audio.play().catch((err) => {
      if (token !== generation || paused || err.name === 'AbortError') return
      if (err.name === 'NotAllowedError') blocked = true
      else current.failed = true
      audible(false)
    })
  }
  function select(station, lang, skip = false) {
    if (!skip && current?.station === station && current?.lang === lang) return
    stop()
    const list = region ? [landscapes[region]] : station === 'gate' ? overtures : innPrograms[station]
    if (!list || !host.Audio || !ctx.createMediaElementSource) return
    if (!cursors.has(station)) cursors.set(station, { index: 0, time: 0 })
    const cursor = cursors.get(station)
    if (skip) {
      cursor.index = (cursor.index + 1) % list.length
      cursor.time = 0
    }
    const song = list[cursor.index]
    const entry = {
      station, lang, song, cursor, level: region === 'market' ? .72 : .85,
      grace: ctx.currentTime + (region ? .36 : .8),
    }
    current = entry
    const path = song.path || './innSongs/' + song.id + lang + '.mp3'
    try {
      if (!source) {
        audio = new host.Audio()
        audio.preload = 'auto'
        source = ctx.createMediaElementSource(audio)
        volume = gain(output, 0)
        source.connect(volume)
      }
      audio.onloadedmetadata = () => {
        if (cursor.time && cursor.time < audio.duration) audio.currentTime = cursor.time
      }
      audio.onended = () => { if (entry === current) next() }
      audio.onplaying = () => { if (!paused && !audio.paused) audible(true) }
      audio.onwaiting = () => {
        if (playing) entry.grace = 0
        audible(false)
      }
      audio.onpause = () => {
        if (audio.paused && !paused && !audio.ended) {
          blocked = true
          audible(false)
        }
      }
      audio.onerror = () => {
        entry.failed = true
        audible(false)
      }
      audio.src = new URL(path, import.meta.url).href
      play()
      if (!song.path) host.fetch?.(new URL(path.replace(/mp3$/, 'json'), import.meta.url))
        .then((r) => r.ok ? r.json() : null)
        .then((data) => { if (entry === current) entry.timing = data })
        .catch(() => {}) // Missing animation data must never stop the music.
    } catch {
      entry.failed = true
      audible(false)
    }
  }
  function next() {
    if (region) {
      if (current) {
        const { cursor } = current
        stop()
        cursor.time = 0
        orchestraTurn.add(region)
        return true
      }
      return orchestraTurn.delete(region)
    }
    if (!current) return false
    select(current.station, current.lang, true)
    return true
  }
  function suspend(value) {
    if (paused === value) return
    paused = value
    if (paused) {
      audio?.pause()
      audible(false)
    } else play()
  }
  function beat() {
    const timing = current?.timing
    if (!playing || !timing) return
    const ms = audio.currentTime * 1000
    const cues = timing.cues
    let lo = 0, hi = cues.length
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (cues[mid][1] <= ms) lo = mid + 1
      else hi = mid
    }
    const cue = cues[lo]
    const syllable = cue && ms >= cue[0] ? Math.sin(Math.PI * (ms - cue[0]) / (cue[1] - cue[0])) : 0
    return { phase: (ms / 1000 / timing.bar) % 1, syllable }
  }
  return {
    instrumental, next, suspend, beat,
    finishedPiece() {
      return !!region && orchestraTurn.delete(region)
    },
    schedule(station, lang) {
      station = border(station)
      if (station == null || orchestraTurn.has(region)) {
        if (current) stop()
      } else select(station, lang)
      // Avoid a stray instrumental downbeat on a fast stream or a track change.
      return playing || !!(current && !current.failed && !blocked && ctx.currentTime < current.grace)
    },
    activate() { if (blocked) play() },
    title: () => playing ? current.song[current.lang] + (current.song.path ? '' : ' · CHiAKi') : '',
    dispose() {
      stop()
      source?.disconnect()
      volume?.disconnect()
      instrumental.disconnect()
    },
  }
}
