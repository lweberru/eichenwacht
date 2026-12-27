import { t } from './i18n.js'
import { battles, landscapes, overtures } from './recordings.js'
import { innTrack, innPosition, innPrograms, guestSong, requestedSong } from './innPrograms.js'

// Reuse at most two streaming elements. Only overlap them during a transition.
// Standalone previews use wall time. The game supplies its server clock.
export function innMusic(ctx, host, output, gain, notify, worldTime = Date.now) {
  const instrumental = gain(output, 1)
  const cursors = new Map()
  let audio, source, volume, current, playing = false, blocked = false, paused = false
  let generation = 0, innShow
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
      } else if (!current.live && audio.readyState && !audio.ended) current.cursor.time = audio.currentTime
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
  // Re-read the clock after loading, buffering, autoplay restrictions or a
  // hidden tab. A new song may already be playing by the time we can seek.
  function align(entry, tolerance, buffering = false) {
    if (!entry.live) return true
    const pos = innPosition(entry.station, worldTime(), entry.show)
    if (pos.index !== entry.cursor.index) {
      // Some decoders signal the end a fraction before the nominal boundary.
      if (pos.index === entry.previous && (entry.list[pos.index] || guestSong(entry.show)).duration - pos.time < .5) return true
      select(entry.station, entry.lang, 'sync')
      return false
    }
    // A seek can itself emit another playing event on a slow connection.
    if (buffering && ctx.currentTime < entry.seekUntil) return true
    if (audio.readyState && pos.time < audio.duration && Math.abs(audio.currentTime - pos.time) > tolerance) {
      if (buffering) entry.seekUntil = ctx.currentTime + 5
      audio.currentTime = pos.time
    }
    return true
  }
  function play() {
    if (!current || paused || current.failed) return
    if (!align(current, .25)) return
    const token = generation
    blocked = false
    audio.play().catch((err) => {
      if (token !== generation || paused || err.name === 'AbortError') return
      if (err.name === 'NotAllowedError') blocked = true
      else current.failed = true
      audible(false)
    })
  }
  function select(station, lang, action) {
    const skip = action === 'skip'
    const same = current?.station === station
    const show = Number.isInteger(station) ? innShow : undefined
    const requested = same && show?.start !== current.show?.start
    if (!action && same && !requested) {
      if (current.lang === lang) return
      if (current.battle) {
        current.lang = current.singing = lang
        notify()
        return
      }
    }
    const battle = Object.hasOwn(battles, station)
    const blend = requested ? .32 : !skip && current && current.station !== station && (battle || region) &&
      (current.battle || current.landscape) ? (battle ? .38 : .95) : 0
    // A personal skip lasts for this visit only, including language changes.
    const live = Number.isInteger(station) && !skip && (!same || requested || current.live)
    const previous = action === 'ended' ? current.cursor.index : undefined
    stop(blend)
    const list = battle ? battles[station] : region ? [landscapes[region]] :
      station === 'gate' ? overtures : innPrograms[station]
    if (!list || !host.Audio || !ctx.createMediaElementSource) return
    if (!cursors.has(station)) cursors.set(station, { index: 0, time: 0 })
    const cursor = cursors.get(station)
    const extra = guestSong(show)
    if (live) {
      const pos = innPosition(station, worldTime(), show)
      const track = list[pos.index] || extra
      const nextIndex = track === extra ? show.index : (pos.index + 1) % list.length
      cursor.index = pos.index === previous && track.duration - pos.time < .5 ? nextIndex : pos.index
    } else if (!battle && skip) {
      cursor.index = extra && cursor.index === list.length ? show.index : (cursor.index + 1) % list.length
      cursor.time = 0
    }
    const song = list[cursor.index] || extra
    if (battle) cursor.index = (cursor.index + 1) % list.length
    // A negotiated vocal version only overrides the audio of this performance.
    // Keep lang for subsequent selections, skips and the listener's interface.
    const singing = live && show?.sing && song===requestedSong(station,worldTime(),show) ? show.sing : lang
    const entry = {
      station, lang, singing, song, show, cursor, battle, blend, live, previous, list, landscape: !!region, level: region === 'market' ? .72 : .85,
      checkAt: ctx.currentTime + 5,
      grace: ctx.currentTime + (tail && !tail.until ? 1.8 : battle ? .2 : region ? .36 : .8),
    }
    current = entry
    const path = song.path || innTrack(song.id,singing)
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
        if (live) return !paused && align(entry, .01)
        const time = battle ? battlePositions.get(song) : cursor.time
        if (time && time < audio.duration) audio.currentTime = time
      }
      audio.onended = () => {
        if (entry !== current) return
        if (live) select(station, lang, 'ended')
        else next()
      }
      audio.onplaying = () => {
        if (current === entry && !paused && !audio.paused && align(entry, .6, true)) audible(true)
      }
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
      if (!song.path) host.fetch?.(new URL(path.replace(/\.mp3\?.*$/, '.json'), import.meta.url))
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
    select(current.station, current.lang, 'skip')
    return true
  }
  function suspend(value, station = current?.station) {
    // Leaving with the music slider at zero must also end a personal skip.
    if (value && Number.isInteger(current?.station) && current.station !== station) stop()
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
    schedule(station, lang, show) {
      innShow = show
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
      // A tablet can resume before the first fresh server snapshot arrives.
      // Let the audio clock run freely unless we really fell out of step.
      if (current?.live && playing && !audio.seeking && ctx.currentTime >= current.checkAt) {
        current.checkAt = ctx.currentTime + 5
        align(current, 1.5)
      }
      if (tail && tail.until == null && !playing && current && ctx.currentTime >= current.grace) audible(false)
      // Avoid a stray instrumental downbeat on a fast stream or a track change.
      return playing || !!(current && !current.failed && !blocked && ctx.currentTime < current.grace)
    },
    activate() { if (blocked) play() },
    title: () => playing ? (current.song[current.singing] || t(current.song.de, current.singing)) + (current.song.path ? '' : ' · CHiAKi') : '',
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
