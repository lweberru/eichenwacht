import { matchVoiceCommand, normalizeVoiceText } from './voiceCommands.js'

const STORAGE_KEY = 'eichenwacht.stt.1'
const EARLY_COMMIT_MS = 320
const ECHO_COOLDOWN_MS = 380
const ECHO_FAILSAFE_MS = 15000

function detectSingleShot(host) {
  const nav = host.navigator || {}
  const ua = String(nav.userAgent || '')
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) || (nav.platform === 'MacIntel' && Number(nav.maxTouchPoints || 0) > 1)
  const isSafari = /Safari/.test(ua) && !/Chrome|Chromium|CriOS|Edg|OPR|Firefox|FxiOS/.test(ua)
  return isIOS || isSafari
}

const errorMessages = {
  'not-allowed': 'Mikrofonzugriff verweigert. Bitte Mikrofon für diese Seite erlauben.',
  'service-not-allowed':
    'Spracherkennung im System/Browser blockiert. Prüfe Mikrofonrechte und macOS/iPadOS-Diktierfunktion.',
  'audio-capture': 'Kein Mikrofon gefunden oder Mikrofon belegt.',
  network: 'Spracherkennungsdienst nicht erreichbar (Netzwerk/Browser).',
  'language-not-supported': 'Deutsch (de-DE) wird von der Spracherkennung nicht unterstützt.',
  'no-speech': 'Keine Sprache erkannt – zum erneuten Sprechen 🎙 antippen.',
}

export function speechInput(host, { onTranscript, getWeapon }) {
  const Recognition = host.SpeechRecognition || host.webkitSpeechRecognition
  const supported = !!Recognition
  const singleShot = detectSingleShot(host)
  const options = { enabled: false, commands: true }
  try {
    const stored = JSON.parse(host.localStorage?.getItem(STORAGE_KEY) || '{}')
    options.commands = stored.commands !== false
    // Never auto-start STT from storage on Safari/iPadOS — WebKit requires a direct user gesture
    // and background restarts can lock touch input on iPadOS.
    options.enabled = singleShot ? false : !!stored.enabled
  } catch {}

  function save() {
    try {
      host.localStorage?.setItem(
        STORAGE_KEY,
        JSON.stringify({ enabled: singleShot ? false : options.enabled, commands: options.commands }),
      )
    } catch {}
  }

  let rec = null
  let listening = false
  let playing = false
  let blockedUntil = 0
  let restartTimer = null
  let earlyTimer = null
  let clearStatusTimer = null
  let lastInterim = ''
  let emittedInSession = false
  let rapidErrors = 0
  let lastStartAt = 0
  let lastEarly = { norm: '', at: 0 }
  let statusText = ''
  let micButton = null
  let previewEl = null
  let settingsRoot = null

  function setStatus(text, autoClearMs = 0) {
    clearTimeout(clearStatusTimer)
    clearStatusTimer = null
    statusText = text
    const note = settingsRoot?.querySelector('#stt-note')
    if (note) note.textContent = text
    if (previewEl) {
      previewEl.textContent = text
      previewEl.hidden = !text
    }
    if (text && autoClearMs > 0) {
      clearStatusTimer = setTimeout(() => {
        if (statusText === text) setStatus('')
      }, autoClearMs)
    }
  }

  function syncUi() {
    if (micButton) {
      micButton.hidden = !supported
      micButton.classList.toggle('listening', listening && options.enabled)
      micButton.classList.toggle('on', options.enabled)
      micButton.setAttribute('aria-pressed', String(options.enabled))
      micButton.title = singleShot
        ? options.enabled
          ? 'Aufnahme läuft · Tippen zum Beenden'
          : 'Tippen zum Sprechen (Spracheingabe)'
        : options.enabled
          ? 'Spracheingabe aktiv · Tippen zum Ausschalten'
          : 'Spracheingabe (Mikrofon) einschalten'
    }
    const en = settingsRoot?.querySelector('[data-stt=enabled]')
    if (en) en.checked = options.enabled
    const cmd = settingsRoot?.querySelector('[data-stt=commands]')
    if (cmd) cmd.checked = options.commands
  }

  function emit(text, fromEarly = false) {
    const clean = String(text || '').trim()
    if (!clean) return false
    const now = Date.now()
    if (now < blockedUntil) return false
    const norm = normalizeVoiceText(clean)
    if (!norm) return false
    if (
      !fromEarly &&
      lastEarly.norm &&
      now - lastEarly.at < 2600 &&
      (norm === lastEarly.norm || norm.includes(lastEarly.norm))
    ) {
      lastEarly = { norm: '', at: 0 }
      return false
    }
    if (fromEarly) lastEarly = { norm, at: now }
    emittedInSession = true
    const command = options.commands ? matchVoiceCommand(clean, getWeapon?.()) : null
    onTranscript?.({ text: clean, command })
    return true
  }

  function stopRecognition(useStop = false) {
    clearTimeout(restartTimer)
    clearTimeout(earlyTimer)
    restartTimer = earlyTimer = null
    listening = false
    lastInterim = ''
    if (rec) {
      const active = rec
      rec = null
      try {
        active.onresult = active.onerror = active.onend = active.onstart = null
        if (useStop && typeof active.stop === 'function') active.stop()
        else active.abort()
      } catch {}
    }
    syncUi()
  }

  function startRecognition(userInitiated = false) {
    if (!supported || !options.enabled || !playing) return
    if (userInitiated) blockedUntil = 0
    if (Date.now() < blockedUntil) return
    if (rec) return
    try {
      const r = new Recognition()
      r.lang = 'de-DE'
      r.continuous = !singleShot
      r.interimResults = true
      r.maxAlternatives = 1
      lastInterim = ''
      emittedInSession = false
      lastStartAt = Date.now()
      setStatus('🎙 Mikrofon startet …')
      r.onstart = () => {
        if (rec !== r) return
        listening = true
        rapidErrors = 0
        setStatus(singleShot ? '🎙 Sprich jetzt …' : '🎙 Hört zu …')
        syncUi()
      }
      r.onresult = (event) => {
        if (rec !== r || Date.now() < blockedUntil) return
        let interim = ''
        const startIdx = Number.isInteger(event.resultIndex) ? event.resultIndex : 0
        for (let i = startIdx; i < event.results.length; i++) {
          const res = event.results[i]
          const transcript = res?.[0]?.transcript?.trim() || ''
          if (!transcript) continue
          if (res.isFinal) {
            clearTimeout(earlyTimer)
            earlyTimer = null
            lastInterim = ''
            setStatus('')
            emit(transcript, false)
          } else {
            interim += (interim ? ' ' : '') + transcript
          }
        }
        if (interim) {
          lastInterim = interim
          setStatus('🎙 ' + interim.slice(0, 72))
          clearTimeout(earlyTimer)
          const quick = options.commands ? matchVoiceCommand(interim, getWeapon?.()) : null
          if (quick?.exact) {
            const snapshot = interim
            earlyTimer = setTimeout(() => {
              earlyTimer = null
              lastInterim = ''
              setStatus('')
              emit(snapshot, true)
              if (singleShot && rec === r) {
                options.enabled = false
                stopRecognition(true)
              }
            }, EARLY_COMMIT_MS)
          }
        }
      }
      r.onerror = (e) => {
        if (rec !== r) return
        const code = String(e?.error || '')
        const fatal =
          code === 'not-allowed' ||
          code === 'service-not-allowed' ||
          code === 'audio-capture' ||
          code === 'language-not-supported'
        if (fatal) {
          options.enabled = false
          save()
          stopRecognition()
          setStatus(errorMessages[code] || 'Spracheingabe fehlgeschlagen (' + code + ').', 7000)
          return
        }
        if (code === 'no-speech') {
          if (singleShot) {
            options.enabled = false
            setStatus(errorMessages['no-speech'], 3500)
          }
          return
        }
        if (code && code !== 'aborted') {
          rapidErrors++
          setStatus(errorMessages[code] || 'Spracherkennung: ' + code, 5000)
          if (rapidErrors >= 3 || singleShot) {
            options.enabled = false
            save()
            stopRecognition()
          }
        }
      }
      r.onend = () => {
        if (rec !== r) return
        clearTimeout(earlyTimer)
        earlyTimer = null
        // Safari/WebKit often delivers only interim results and ends without setting isFinal=true.
        const leftover = !emittedInSession ? lastInterim : ''
        lastInterim = ''
        listening = false
        rec = null
        if (leftover) emit(leftover, false)
        if (singleShot) {
          // Single-shot mode on Safari/iPadOS ends cleanly after each utterance without background restarts.
          options.enabled = false
          if (statusText.startsWith('🎙')) setStatus('')
          syncUi()
          return
        }
        if (statusText === '🎙 Hört zu …' || statusText === '🎙 Mikrofon startet …') setStatus('')
        const shortRun = Date.now() - lastStartAt < 800
        if (shortRun) rapidErrors++
        else rapidErrors = 0
        if (rapidErrors >= 3) {
          options.enabled = false
          save()
          setStatus('Spracheingabe wurde pausiert. Tippe 🎙 zum erneuten Starten.', 5000)
          syncUi()
          return
        }
        syncUi()
        if (options.enabled && playing) {
          const wait = Math.max(350, blockedUntil - Date.now() + 100)
          clearTimeout(restartTimer)
          restartTimer = setTimeout(() => startRecognition(false), wait)
        }
      }
      rec = r
      r.start()
      syncUi()
    } catch (err) {
      rec = null
      listening = false
      options.enabled = false
      save()
      setStatus('Mikrofon konnte nicht gestartet werden.', 5000)
      syncUi()
    }
  }

  function setEnabled(value) {
    if (!supported) {
      options.enabled = false
      setStatus('Spracheingabe wird von diesem Browser nicht unterstützt (nutze Chrome, Edge oder Safari).', 6000)
      syncUi()
      return
    }
    options.enabled = !!value
    rapidErrors = 0
    save()
    if (options.enabled) startRecognition(true)
    else {
      stopRecognition(singleShot)
      setStatus('')
    }
    syncUi()
  }

  function setCommands(value) {
    options.commands = !!value
    save()
    syncUi()
  }

  // Pause STT briefly while TTS plays over speakers to prevent echo feedback loops.
  function setEchoBlock(busy) {
    if (busy) {
      blockedUntil = Date.now() + ECHO_FAILSAFE_MS
      if (rec) {
        if (singleShot) options.enabled = false
        stopRecognition()
      }
    } else {
      blockedUntil = Date.now() + ECHO_COOLDOWN_MS
      if (!singleShot && options.enabled && playing && !rec) {
        clearTimeout(restartTimer)
        restartTimer = setTimeout(() => startRecognition(false), ECHO_COOLDOWN_MS + 40)
      }
    }
  }

  function setPlaying(active) {
    playing = !!active
    if (!playing) {
      if (singleShot) options.enabled = false
      stopRecognition()
    } else if (!singleShot && options.enabled) {
      startRecognition(false)
    }
  }

  function bindButton(button, preview) {
    micButton = button
    previewEl = preview
    if (micButton) {
      micButton.onclick = (e) => {
        e.preventDefault()
        setEnabled(!options.enabled)
      }
    }
    syncUi()
  }

  function controls(root) {
    settingsRoot = root
    if (!root) return
    if (!supported) {
      root.innerHTML =
        '<p>Spracheingabe (Speech-to-Text) wird in diesem Browser nicht unterstützt. Nutze Chrome, Edge oder Safari (auch auf dem iPad).</p>'
      return
    }
    root.innerHTML =
      '<div class="options">' +
      '<label><input type="checkbox" data-stt="enabled"> ' +
      (singleShot ? 'Spracheingabe starten (Tippen zum Sprechen)' : 'Spracheingabe aktivieren (Mikrofon)') +
      '</label>' +
      '<label><input type="checkbox" data-stt="commands"> Erkannte Zauber &amp; Fähigkeiten direkt ausführen</label>' +
      '</div>' +
      '<p><small>' +
      (singleShot
        ? 'Auf Safari und iPad tippst du für jeden Satz oder Befehl kurz auf 🎙 am Chat. '
        : '') +
      'Gesprochener Text erscheint im Chat und nahe KI-Figuren können direkt darauf antworten. Zauber und Fähigkeiten wie „Feuerkugel“, „Heilung“, „Spurensuche“, „Verbergen“ oder „Sprung“ werden zusätzlich direkt ausgelöst.</small></p>' +
      '<small id="stt-note"></small>'
    root.querySelector('[data-stt=enabled]').onchange = (e) => setEnabled(e.target.checked)
    root.querySelector('[data-stt=commands]').onchange = (e) => setCommands(e.target.checked)
    setStatus(statusText)
    syncUi()
  }

  return {
    supported,
    singleShot,
    get enabled() {
      return options.enabled
    },
    get commands() {
      return options.commands
    },
    setEnabled,
    setCommands,
    setEchoBlock,
    setPlaying,
    bindButton,
    controls,
  }
}
