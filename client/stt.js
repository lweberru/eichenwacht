import { matchVoiceCommand } from './voiceCommands.js'
import { language, t } from './i18n.js'

const STORAGE_KEY = 'eichenwacht.stt.2'
const INTRO_KEY = 'eichenwacht.stt.intro.1'
const TARGET_RATE = 16000
const PRE_ROLL_MS = 320
const SHORT_SILENCE_MS = 420
const LONG_SILENCE_MS = 560
const MIN_SPEECH_MS = 200
const MAX_CLIP_MS = 9500
const ECHO_COOLDOWN_MS = 380
const ECHO_FAILSAFE_MS = 12000

export function rmsLevel(samples) {
  if (!samples?.length) return 0
  let sum = 0
  for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i]
  const rms = Math.sqrt(sum / samples.length)
  return Math.min(100, Math.round(Math.sqrt(rms) * 260))
}

export function downsampleTo16k(chunks, inputRate) {
  let total = 0
  for (const c of chunks) total += c.length
  if (!total || !inputRate) return new Int16Array(0)
  const merged = new Float32Array(total)
  let off = 0
  for (const c of chunks) {
    merged.set(c, off)
    off += c.length
  }
  const ratio = inputRate / TARGET_RATE
  const outLen = Math.max(1, Math.floor(total / ratio))
  const out = new Int16Array(outLen)
  for (let i = 0; i < outLen; i++) {
    const start = Math.floor(i * ratio)
    const end = Math.min(total, Math.max(start + 1, Math.floor((i + 1) * ratio)))
    let acc = 0
    for (let j = start; j < end; j++) acc += merged[j]
    const v = Math.max(-1, Math.min(1, acc / (end - start)))
    out[i] = v < 0 ? Math.round(v * 32768) : Math.round(v * 32767)
  }
  return out
}

export function pcmToBase64(pcm) {
  const bytes = new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength)
  let bin = ''
  const step = 0x8000
  for (let i = 0; i < bytes.length; i += step)
    bin += String.fromCharCode(...bytes.subarray(i, Math.min(bytes.length, i + step)))
  return btoa(bin)
}

export function speechInput(host, { onTranscript, getWeapon, isTalking, onMicDuck, voiceRoute, isSpeaking }) {
  const hasMedia = !!host.navigator?.mediaDevices?.getUserMedia
  const AudioCtx = host.AudioContext || host.webkitAudioContext
  const browserSupported = hasMedia && !!AudioCtx

  const options = { enabled: false, commands: true, threshold: 18, speakerGuard: true, ptt: false }
  try {
    const stored = JSON.parse(host.localStorage?.getItem(STORAGE_KEY) || '{}')
    options.commands = stored.commands !== false
    options.speakerGuard = stored.speakerGuard !== false
    options.ptt = !!stored.ptt
    if (Number.isFinite(stored.threshold))
      options.threshold = Math.max(5, Math.min(60, Math.round(stored.threshold)))
  } catch {}

  function save() {
    try {
      host.localStorage?.setItem(
        STORAGE_KEY,
        JSON.stringify({
          commands: options.commands,
          threshold: options.threshold,
          speakerGuard: options.speakerGuard,
          ptt: options.ptt,
        }),
      )
    } catch {}
  }

  let serverReady = false
  let sendPacket = null
  let playing = false
  let blockedUntil = 0
  let stream = null
  let ctx = null
  let processor = null
  let source = null
  let hpFilter = null
  let lpFilter = null
  let muteGain = null
  let noiseFloor = 0
  let pttHeld = false
  let lastRate = TARGET_RATE
  let preRoll = []
  let preRollSamples = 0
  let clip = []
  let clipSamples = 0
  let speaking = false
  let speechStartAt = 0
  let lastVoiceAt = 0
  let pendingId = 0, captureRoute, pendingRoute
  let requestSeq = 0
  let currentLevel = 0
  let statusText = ''
  let clearStatusTimer = null
  let micButton = null
  let previewEl = null
  let settingsRoot = null
  let introDialog = null
  let introSeen = false
  try {
    introSeen = host.localStorage?.getItem(INTRO_KEY) === '1'
  } catch {}

  function markIntroSeen() {
    introSeen = true
    try {
      host.localStorage?.setItem(INTRO_KEY, '1')
    } catch {}
  }

  function maybeShowIntro() {
    if (!introDialog || introSeen || options.enabled || !available() || !playing) return
    if (introDialog.open) return
    try {
      introDialog.showModal?.()
    } catch {}
  }

  const available = () => browserSupported && serverReady
  host.document?.addEventListener?.('ew-language', () => {
    // Drop a partial utterance and any late result from the previous language
    // before recognizing commands under the new vocabulary.
    pendingId = 0
    resetCapture()
    setStatus('')
    syncUi()
  })

  function setStatus(text, autoClearMs = 0) {
    clearTimeout(clearStatusTimer)
    clearStatusTimer = null
    statusText = text
    // Keep comparisons against the source status stable. Never translate a
    // transcript as if a player's words were part of the interface.
    const display = text.startsWith('🎙 „') || text.startsWith('🎙 “') ? text : t(text)
    const note = settingsRoot?.querySelector('#stt-note')
    if (note) note.textContent = display
    if (previewEl) {
      previewEl.textContent = display
      previewEl.hidden = !text
    }
    if (text && autoClearMs > 0) {
      clearStatusTimer = setTimeout(() => {
        if (statusText === text) setStatus('')
      }, autoClearMs)
    }
  }

  function updateDuck() {
    if (!onMicDuck) return
    if (!options.enabled || !playing || !options.speakerGuard) return onMicDuck('off')
    if (pttHeld || speaking) return onMicDuck('talking')
    return onMicDuck(options.ptt ? 'off' : 'idle')
  }

  function effectiveThreshold() {
    return Math.min(72, Math.max(options.threshold, Math.round(noiseFloor + 7)))
  }

  function paintMeter(level) {
    currentLevel = level
    const thr = effectiveThreshold()
    const bar = settingsRoot?.querySelector('#stt-meter-fill')
    if (bar) {
      bar.style.width = level + '%'
      bar.classList.toggle('hot', level >= thr)
    }
    const mark = settingsRoot?.querySelector('#stt-meter-mark')
    if (mark) mark.style.left = thr + '%'
    const val = settingsRoot?.querySelector('#stt-thresh-val')
    if (val) val.textContent = options.threshold + ' %' + (noiseFloor >= 4 ? ' (auto ' + thr + ' %)' : '')
  }

  function syncUi() {
    if (micButton) {
      micButton.hidden = !available()
      micButton.classList.toggle('on', options.enabled)
      micButton.classList.toggle('listening', options.enabled && (speaking || pttHeld))
      micButton.classList.toggle('muted', !options.enabled)
      micButton.setAttribute('aria-pressed', String(options.enabled))
      micButton.title = !options.enabled
        ? 'Mikrofon stumm · Tippen zum Einschalten'
        : options.ptt
          ? 'Push-to-Talk aktiv · Taste X oder 🎙 zum Sprechen halten'
          : 'Mikrofon aktiv (Freihand) · Tippen zum Stummschalten'
    }
    const en = settingsRoot?.querySelector('[data-stt=enabled]')
    if (en) en.checked = options.enabled
    const cmd = settingsRoot?.querySelector('[data-stt=commands]')
    if (cmd) cmd.checked = options.commands
    const guard = settingsRoot?.querySelector('[data-stt=speakerGuard]')
    if (guard) guard.checked = options.speakerGuard
    const ptt = settingsRoot?.querySelector('[data-stt=ptt]')
    if (ptt) ptt.checked = options.ptt
    const thr = settingsRoot?.querySelector('[data-stt=threshold]')
    if (thr && Number(thr.value) !== options.threshold) thr.value = String(options.threshold)
    paintMeter(options.enabled ? currentLevel : 0)
    updateDuck()
  }

  function resetCapture() {
    speaking = false
    clip = []
    clipSamples = 0
    preRoll = []
    preRollSamples = 0
  }

  function flushClip(inputRate) {
    const chunks = clip
    const speechMs = Math.max(0, lastVoiceAt - speechStartAt)
    resetCapture()
    syncUi()
    if (!chunks.length || speechMs < MIN_SPEECH_MS || !sendPacket || !playing || pendingId) {
      if (statusText === '🎙 Hört zu …') setStatus('')
      return
    }
    const pcm = downsampleTo16k(chunks, inputRate)
    if (pcm.length < 1600) {
      if (statusText === '🎙 Hört zu …') setStatus('')
      return
    }
    const id = ++requestSeq
    pendingId = id
    pendingRoute = captureRoute
    setStatus('🎙 Erkenne …')
    sendPacket({ op: 'stt', id, pcm: pcmToBase64(pcm), cache: !isTalking?.() })
    // Failsafe in case a packet is dropped on reconnect
    setTimeout(() => {
      if (pendingId === id) {
        pendingId = 0
        if (statusText === '🎙 Erkenne …') setStatus('')
      }
    }, 15000)
  }

  function onAudioFrame(input, sampleRate) {
    if (!options.enabled || !playing) return
    lastRate = sampleRate
    const now = Date.now()
    const level = rmsLevel(input)
    paintMeter(level)
    const copy = new Float32Array(input.length)
    copy.set(input)
    // In Push-to-Talk mode, record exclusively while X or the mic button is held.
    if (options.ptt) {
      if (!pttHeld) {
        if (speaking) flushClip(sampleRate)
        return
      }
      if (!speaking && !pendingId) {
        captureRoute = voiceRoute?.()
        speaking = true
        speechStartAt = now
        lastVoiceAt = now
        clip = [copy]
        clipSamples = copy.length
        setStatus('🎙 Hört zu (Push-to-Talk) …')
        syncUi()
        return
      }
      if (speaking) {
        clip.push(copy)
        clipSamples += copy.length
        lastVoiceAt = now
        if ((clipSamples / sampleRate) * 1000 >= MAX_CLIP_MS) flushClip(sampleRate)
      }
      return
    }
    if (now < blockedUntil || isSpeaking?.()) {
      if (speaking) {
        resetCapture()
        if (statusText === '🎙 Hört zu …') setStatus('')
        syncUi()
      }
      return
    }
    const trig = effectiveThreshold()
    if (!speaking) {
      // Continuously adapt noiseFloor to speaker / ambient audio so game sound does not self-trigger VAD.
      if (level < trig) noiseFloor = noiseFloor ? noiseFloor * 0.94 + level * 0.06 : level
      preRoll.push(copy)
      preRollSamples += copy.length
      const maxPre = Math.ceil((sampleRate * PRE_ROLL_MS) / 1000)
      while (preRollSamples > maxPre && preRoll.length > 1) preRollSamples -= preRoll.shift().length
      if (level >= trig && !pendingId) {
        captureRoute = voiceRoute?.()
        speaking = true
        speechStartAt = now
        lastVoiceAt = now
        clip = preRoll.slice()
        clipSamples = preRollSamples
        preRoll = []
        preRollSamples = 0
        setStatus('🎙 Hört zu …')
        syncUi()
      }
      return
    }
    clip.push(copy)
    clipSamples += copy.length
    const hold = Math.max(options.threshold * 0.78, noiseFloor + 4)
    if (level >= hold) lastVoiceAt = now
    const clipMs = (clipSamples / sampleRate) * 1000
    const silenceLimit = now - speechStartAt < 1400 ? SHORT_SILENCE_MS : LONG_SILENCE_MS
    if (now - lastVoiceAt >= silenceLimit || clipMs >= MAX_CLIP_MS) flushClip(sampleRate)
  }

  function setPttHeld(active) {
    const next = !!active
    if (next === pttHeld) return
    pttHeld = next
    if (!options.ptt || !options.enabled || !playing) return
    if (!pttHeld && speaking) flushClip(lastRate)
    else syncUi()
  }

  function stopMic() {
    pttHeld = false
    noiseFloor = 0
    resetCapture()
    currentLevel = 0
    if (processor) {
      try {
        processor.onaudioprocess = null
        processor.disconnect()
      } catch {}
      processor = null
    }
    if (lpFilter) {
      try {
        lpFilter.disconnect()
      } catch {}
      lpFilter = null
    }
    if (hpFilter) {
      try {
        hpFilter.disconnect()
      } catch {}
      hpFilter = null
    }
    if (source) {
      try {
        source.disconnect()
      } catch {}
      source = null
    }
    if (muteGain) {
      try {
        muteGain.disconnect()
      } catch {}
      muteGain = null
    }
    if (ctx) {
      try {
        ctx.close()
      } catch {}
      ctx = null
    }
    if (stream) {
      try {
        for (const track of stream.getTracks()) track.stop()
      } catch {}
      stream = null
    }
    try {
      if (host.navigator?.audioSession && host.navigator.audioSession.type === 'play-and-record')
        host.navigator.audioSession.type = 'playback'
    } catch {}
    syncUi()
  }

  async function requestStream() {
    const md = host.navigator.mediaDevices
    try {
      return await md.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      })
    } catch (err) {
      const name = err?.name || ''
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'NotFoundError')
        throw err
      // Bluetooth headsets, aggregate devices and some Safari/WebKit builds reject DSP constraints; retry plain audio.
      return await md.getUserMedia({ audio: true })
    }
  }

  async function startMic() {
    if (!available() || !options.enabled || !playing) return
    if (stream) {
      const alive = stream.getTracks?.().some((t) => t.readyState !== 'ended')
      if (alive) return
      stopMic()
    }
    setStatus('🎙 Mikrofon wird verbunden …')
    // Switch iOS/macOS WebKit audioSession to play-and-record BEFORE requesting the microphone,
    // and create the AudioContext synchronously inside the user gesture so Safari does not lock it.
    try {
      if (host.navigator?.audioSession) host.navigator.audioSession.type = 'play-and-record'
    } catch {}
    let localCtx = null
    try {
      localCtx = new AudioCtx()
      if (localCtx.state === 'suspended') localCtx.resume().catch(() => {})
      const media = await requestStream()
      if (!options.enabled || !playing) {
        for (const t of media.getTracks()) t.stop()
        try {
          localCtx.close()
        } catch {}
        return
      }
      stream = media
      ctx = localCtx
      if (ctx.state === 'suspended') await ctx.resume()
      source = ctx.createMediaStreamSource(stream)
      processor = ctx.createScriptProcessor(2048, 1, 1)
      muteGain = ctx.createGain()
      muteGain.gain.value = 0
      processor.onaudioprocess = (ev) => onAudioFrame(ev.inputBuffer.getChannelData(0), ctx.sampleRate)
      // Shape mic input to human voice band (220-3400 Hz) to reject music bass and wind rumble on speakers.
      if (typeof ctx.createBiquadFilter === 'function') {
        hpFilter = ctx.createBiquadFilter()
        hpFilter.type = 'highpass'
        hpFilter.frequency.value = 220
        lpFilter = ctx.createBiquadFilter()
        lpFilter.type = 'lowpass'
        lpFilter.frequency.value = 3400
        source.connect(hpFilter)
        hpFilter.connect(lpFilter)
        lpFilter.connect(processor)
      } else {
        source.connect(processor)
      }
      processor.connect(muteGain)
      muteGain.connect(ctx.destination)
      setStatus(
        options.ptt
          ? '🎙 Push-to-Talk bereit – halte X oder 🎙 zum Sprechen'
          : '🎙 Mikrofon bereit – sprich einfach los',
        2800,
      )
      syncUi()
    } catch (err) {
      if (localCtx && localCtx !== ctx) {
        try {
          localCtx.close()
        } catch {}
      }
      options.enabled = false
      stopMic()
      const name = err?.name || ''
      const msg =
        name === 'NotAllowedError' || name === 'PermissionDeniedError'
          ? 'Mikrofonzugriff blockiert. Tippe in der Adressleiste auf das Schloss/Website-Symbol und erlaube das Mikrofon.'
          : name === 'NotFoundError' || name === 'DevicesNotFoundError'
            ? 'Kein Mikrofon gefunden. Prüfe, ob ein Mikrofon angeschlossen ist.'
            : name === 'NotReadableError' || name === 'TrackStartError'
              ? 'Mikrofon wird gerade von einer anderen App oder einem anderen Tab benutzt.'
              : 'Mikrofon konnte nicht gestartet werden' + (name ? ' (' + name + ')' : '') + '.'
      setStatus(msg, 7500)
      syncUi()
    }
  }

  function setEnabled(value) {
    if (!browserSupported) {
      options.enabled = false
      setStatus('Dieser Browser unterstützt keinen Mikrofonzugriff (HTTPS & Web Audio benötigt).', 6000)
      syncUi()
      return
    }
    if (!serverReady) {
      options.enabled = false
      setStatus('Spracherkennung ist auf diesem Server nicht aktiviert.', 5000)
      syncUi()
      return
    }
    options.enabled = !!value
    if (options.enabled) {
      markIntroSeen()
      blockedUntil = 0
      startMic()
    } else {
      stopMic()
      setStatus('')
    }
    syncUi()
  }

  function setCommands(value) {
    options.commands = !!value
    save()
    syncUi()
  }

  function setSpeakerGuard(value) {
    options.speakerGuard = !!value
    save()
    syncUi()
  }

  function setPtt(value) {
    options.ptt = !!value
    pttHeld = false
    resetCapture()
    save()
    syncUi()
  }

  function setThreshold(value) {
    const n = Number(value)
    if (!Number.isFinite(n)) return
    options.threshold = Math.max(5, Math.min(60, Math.round(n)))
    save()
    paintMeter(currentLevel)
  }

  function setEchoBlock(busy) {
    if (busy) {
      blockedUntil = Date.now() + ECHO_FAILSAFE_MS
      if (speaking) {
        resetCapture()
        if (statusText === '🎙 Hört zu …') setStatus('')
        syncUi()
      }
    } else {
      blockedUntil = Date.now() + ECHO_COOLDOWN_MS
    }
  }

  function connect(send) {
    serverReady = typeof send === 'function'
    sendPacket = serverReady ? send : null
    if (!serverReady) {
      options.enabled = false
      stopMic()
    }
    syncUi()
    if (settingsRoot) controls(settingsRoot)
    maybeShowIntro()
  }

  function receive(msg) {
    if (!msg || (msg.id && msg.id !== pendingId)) return
    pendingId = 0
    if (msg.id && pendingRoute !== voiceRoute?.()) {
      setStatus('🎙 ' + t('Chat gewechselt. Bitte wiederholen.'), 3000)
      return
    }
    if (msg.error) {
      setStatus('🎙 ' + t(msg.error), 4500)
      return
    }
    const text = String(msg.text || '').trim()
    if (!text) {
      if (statusText === '🎙 Erkenne …') setStatus('')
      return
    }
    const sample = text.slice(0, 68)
    setStatus(language() === 'en' ? '🎙 “' + sample + '”' : '🎙 „' + sample + '“', 2200)
    const command = options.commands ? matchVoiceCommand(text, getWeapon?.()) : null
    onTranscript?.({ text, command })
  }

  function setPlaying(active) {
    playing = !!active
    if (!playing) {
      pendingId = 0
      stopMic()
      if (introDialog?.open) {
        try {
          introDialog.close?.()
        } catch {}
      }
    } else if (options.enabled && available()) {
      startMic()
    }
    syncUi()
    maybeShowIntro()
  }

  function bindIntro(dialog) {
    introDialog = dialog
    if (!introDialog) return
    const accept = introDialog.querySelector?.('[data-stt-accept]')
    const later = introDialog.querySelector?.('[data-stt-later]')
    if (accept)
      accept.onclick = () => {
        markIntroSeen()
        introDialog.close?.()
        setEnabled(true)
      }
    if (later)
      later.onclick = () => {
        markIntroSeen()
        introDialog.close?.()
      }
    introDialog.oncancel = () => markIntroSeen()
    maybeShowIntro()
  }

  function bindButton(button, preview) {
    micButton = button
    previewEl = preview
    if (previewEl) previewEl.translate = false
    if (micButton) {
      micButton.onclick = (e) => {
        e.preventDefault()
        if (options.ptt && options.enabled) return
        setEnabled(!options.enabled)
      }
      micButton.onpointerdown = (e) => {
        if (!options.ptt || !options.enabled) return
        e.preventDefault()
        setPttHeld(true)
      }
      const release = () => {
        if (pttHeld) setPttHeld(false)
      }
      micButton.onpointerup = release
      micButton.onpointerleave = release
      micButton.onpointercancel = release
    }
    syncUi()
  }

  function controls(root) {
    settingsRoot = root
    if (!root) return
    if (!browserSupported) {
      root.innerHTML =
        '<p>Mikrofonzugriff wird von diesem Browser oder ohne HTTPS nicht unterstützt.</p>'
      return
    }
    if (!serverReady) {
      root.innerHTML =
        '<p>Die serverseitige Spracherkennung ist auf diesem Server derzeit nicht eingerichtet.</p>'
      return
    }
    root.innerHTML =
      '<div class="options">' +
      '<label><input type="checkbox" data-stt="enabled"> Spracheingabe aktiv (🎙 am Chat zum Stummschalten)</label>' +
      '<label><input type="checkbox" data-stt="commands"> Erkannte Zauber &amp; Fähigkeiten direkt ausführen</label>' +
      '<label><input type="checkbox" data-stt="speakerGuard"> Lautsprecher-Schutz (Spielton bei aktivem Mikrofon absenken – für Kopfhörer aus)</label>' +
      '<label><input type="checkbox" data-stt="ptt"> Push-to-Talk (Taste X oder 🎙 gedrückt halten – ideal ohne Kopfhörer)</label>' +
      '</div>' +
      '<p>„Team, hallo!“ sendet eine Nachricht. „Kanal Team“ wechselt den Chat. Auch Region, Gilde und Welt sind möglich.</p>' +
      '<label class="row stt-thresh"><span>Sprachschwelle (<b id="stt-thresh-val">' +
      options.threshold +
      ' %</b>)</span><input type="range" min="5" max="60" value="' +
      options.threshold +
      '" data-stt="threshold"></label>' +
      '<div class="stt-meter" aria-label="Mikrofonpegel"><div id="stt-meter-fill"></div><i id="stt-meter-mark"></i></div>' +
      '<p><small>Mit Gerätelautsprechern ohne Kopfhörer helfen Lautsprecher-Schutz, der Stimmfilter (220–3400 Hz) mit adaptivem Rauschboden und optional Push-to-Talk (Taste X oder 🎙 halten).</small></p>' +
      '<small id="stt-note" translate="no"></small>'
    root.querySelector('[data-stt=enabled]').onchange = (e) => setEnabled(e.target.checked)
    root.querySelector('[data-stt=commands]').onchange = (e) => setCommands(e.target.checked)
    root.querySelector('[data-stt=speakerGuard]').onchange = (e) => setSpeakerGuard(e.target.checked)
    root.querySelector('[data-stt=ptt]').onchange = (e) => setPtt(e.target.checked)
    root.querySelector('[data-stt=threshold]').oninput = (e) => setThreshold(e.target.value)
    setStatus(statusText)
    syncUi()
  }

  return {
    get supported() {
      return available()
    },
    get enabled() {
      return options.enabled
    },
    get commands() {
      return options.commands
    },
    get threshold() {
      return options.threshold
    },
    get speakerGuard() {
      return options.speakerGuard
    },
    get ptt() {
      return options.ptt
    },
    connect,
    receive,
    setEnabled,
    setCommands,
    setSpeakerGuard,
    setPtt,
    setPttHeld,
    setThreshold,
    setEchoBlock,
    setPlaying,
    bindButton,
    bindIntro,
    controls,
    // Exposed for deterministic unit testing of the VAD state machine
    _onAudioFrame: onAudioFrame,
  }
}
