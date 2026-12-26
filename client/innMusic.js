import { battles, landscapes, overtures } from './recordings.js'
import { innPrograms } from './innPrograms.js'

// Reuse at most two streaming elements. Only overlap them during a transition.
// Keep only a song index and playback time for each room we have visited.
export function innMusic(ctx, host, output, gain, notify) {
  const instrumental = gain(output, 1)
  const cursors = new Map()
  let audio, source, volume, current, playing = false, blocked = false, paused = false
  let generation = 0
  // Alternate pieces on successive encounters, but keep progressing through
  // both of them even when an encounter lasts only a few seconds.
  const battlePositions = new Map()
  // Alternate a regional recording with an entire piece from the resident
  // orchestra. Neither fighting nor stepping out of the region resets its turn.
  const orchestraTurn = new Set()
  let region, target, since, tail, spare
  function border(station) {
    const next = Object.hasOwn(landscapes, station) ? station : undefined
    if (next !== target) {
      target = next
      since = ctx.currentTime
    }
    if (!region || !next || ctx.currentTime - since >= 2.4) region = next
    return region ?? station
  }

  function unload(player) {
    player.pause()
    player.removeAttribute('src')
    player.load()
  }
  function finishTail() {
    if (!tail) return
    unload(tail.audio)
    spare = tail
    tail = undefined
  }
  // Start both envelopes on the same audio clock, only after the new
  // stream can play. A slow or blocked stream yields to the orchestra.
  function fadeTail(seconds) {
    if (!tail || tail.until != null) return
    tail.volume.gain.setTargetAtTime(0, ctx.currentTime, seconds)
    tail.until = ctx.currentTime + 6 * seconds
  }
  function audible(on) {
    if (playing === on && !(tail && tail.until == null)) return
    playing = on
    const seconds = current?.blend || (on && region ? .23 : .12)
    fadeTail(seconds)
    instrumental.gain.setTargetAtTime(on ? 0 : 1, ctx.currentTime, seconds)
    volume?.gain.setTargetAtTime(on ? current.level : 0, ctx.currentTime, seconds)
    notify()
  }
  function stop(blend = 0) {
    generation++
    if (current && audio) {
      if (current.battle) {
        if (audio.ended || audio.readyState) {
          const left = audio.duration - audio.currentTime
          battlePositions.set(current.song, audio.ended || left < 6 ? 0 : audio.currentTime)
        }
      } else if (audio.readyState && !audio.ended) current.cursor.time = audio.currentTime
      audio.onended = audio.onplaying = audio.onwaiting = audio.onerror = audio.onloadedmetadata = audio.onpause = null
      if (blend && playing && !audio.ended && !audio.paused) {
        finishTail()
        tail = { audio, source, volume }
        audio = spare?.audio
        source = spare?.source
        volume = spare?.volume
        spare = undefined
        volume?.gain.setValueAtTime(0, ctx.currentTime)
        playing = false
      } else {
        unload(audio)
        audible(false)
      }
    }
    current = undefined
    blocked = false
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
    if (!skip && current?.station === station) {
      if (current.lang === lang) return
      if (current.battle) {
        current.lang = lang
        notify()
        return
      }
    }
    const battle = Object.hasOwn(battles, station)
    const blend = !skip && current && current.station !== station && (battle || region) &&
      (current.battle || current.landscape) ? (battle ? .38 : .95) : 0
    stop(blend)
    const list = battle ? battles[station] : region ? [landscapes[region]] :
      station === 'gate' ? overtures : innPrograms[station]
    if (!list || !host.Audio || !ctx.createMediaElementSource) return
    if (!cursors.has(station)) cursors.set(station, { index: 0, time: 0 })
    const cursor = cursors.get(station)
    if (!battle && skip) {
      cursor.index = (cursor.index + 1) % list.length
      cursor.time = 0
    }
    const song = list[cursor.index]
    if (battle) cursor.index = (cursor.index + 1) % list.length
    const entry = {
      station, lang, song, cursor, battle, blend, landscape: !!region, level: region === 'market' ? .72 : .85,
      grace: ctx.currentTime + (tail && !tail.until ? 1.8 : battle ? .2 : region ? .36 : .8),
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
        if (current !== entry) return
        const time = battle ? battlePositions.get(song) : cursor.time
        if (time && time < audio.duration) audio.currentTime = time
      }
      audio.onended = () => { if (entry === current) next() }
      audio.onplaying = () => { if (current === entry && !paused && !audio.paused) audible(true) }
      audio.onwaiting = () => {
        if (current !== entry) return
        if (!playing && ctx.currentTime < entry.grace) return
        if (playing) entry.grace = 0
        audible(false)
      }
      audio.onpause = () => {
        if (current !== entry) return
        if (audio.paused && !paused && !audio.ended) {
          blocked = true
          audible(false)
        }
      }
      audio.onerror = () => {
        if (current !== entry) return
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
      finishTail()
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
      if (tail?.until <= ctx.currentTime) finishTail()
      // Crossing the snow line while chasing an enemy must not restart
      // the stream. Dungeon transitions can still switch immediately.
      if (current?.battle && current.station !== 'deepFight' &&
          (station === 'fight' || station === 'frostFight')) station = current.station
      station = border(station)
      if (station == null || orchestraTurn.has(region)) {
        if (current) {
          const blend = current.battle || current.landscape ? .85 : 0
          stop(blend)
          if (tail) {
            fadeTail(blend || .2)
            instrumental.gain.setTargetAtTime(1, ctx.currentTime, blend || .2)
          }
        }
      } else select(station, lang)
      if (tail && tail.until == null && !playing && current && ctx.currentTime >= current.grace) audible(false)
      // Avoid a stray instrumental downbeat on a fast stream or a track change.
      return playing || !!(current && !current.failed && !blocked && ctx.currentTime < current.grace)
    },
    activate() { if (blocked) play() },
    title: () => playing ? current.song[current.lang] + (current.song.path ? '' : ' · CHiAKi') : '',
    dispose() {
      stop()
      finishTail()
      spare?.source.disconnect()
      spare?.volume.disconnect()
      source?.disconnect()
      volume?.disconnect()
      instrumental.disconnect()
    },
  }
}
