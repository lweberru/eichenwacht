import { matchVoiceCommand, normalizeVoiceText } from './voiceCommands.js'

const STORAGE_KEY = 'eichenwacht.stt.1'
const EARLY_COMMIT_MS = 320
const ECHO_COOLDOWN_MS = 380

export function speechInput(host, { onTranscript, getWeapon }) {
  const Recognition = host.SpeechRecognition || host.webkitSpeechRecognition
  const supported = !!Recognition
  const options = { enabled: false, commands: true }
  try {
    Object.assign(options, JSON.parse(host.localStorage?.getItem(STORAGE_KEY) || '{}'))
  } catch {}
  options.enabled = !!options.enabled
  options.commands = options.commands !== false

  function save() {
    try {
      host.localStorage?.setItem(STORAGE_KEY, JSON.stringify(options))
    } catch {}
  }

  let rec = null
  let listening = false
  let playing = false
  let blockedUntil = 0
  let restartTimer = null
  let earlyTimer = null
  let lastEarly = { norm: '', at: 0 }
  let statusText = ''
  let micButton = null
  let previewEl = null
  let settingsRoot = null

  function setStatus(text) {
    statusText = text
    const note = settingsRoot?.querySelector('#stt-note')
    if (note) note.textContent = text
    if (previewEl) {
      previewEl.textContent = text
      previewEl.hidden = !text
    }
  }

  function syncUi() {
    if (micButton) {
      micButton.hidden = !supported
      micButton.classList.toggle('listening', listening && options.enabled)
      micButton.classList.toggle('on', options.enabled)
      micButton.setAttribute('aria-pressed', String(options.enabled))
      micButton.title = options.enabled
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
    if (!clean) return
    const now = Date.now()
    if (now < blockedUntil) return
    const norm = normalizeVoiceText(clean)
    if (!norm) return
    // Deduplicate when a quick interim command already fired right before the browser's isFinal.
    if (!fromEarly && lastEarly.norm && now - lastEarly.at < 2600 && (norm === lastEarly.norm || norm.includes(lastEarly.norm))) {
      lastEarly = { norm: '', at: 0 }
      return
    }
    if (fromEarly) lastEarly = { norm, at: now }
    const command = options.commands ? matchVoiceCommand(clean, getWeapon?.()) : null
    onTranscript?.({ text: clean, command })
  }

  function stopRecognition() {
    clearTimeout(restartTimer)
    clearTimeout(earlyTimer)
    restartTimer = earlyTimer = null
    listening = false
    if (rec) {
      try {
        rec.onresult = rec.onerror = rec.onend = rec.onstart = null
        rec.abort()
      } catch {}
      rec = null
    }
    syncUi()
  }

  function startRecognition() {
    if (!supported || !options.enabled || !playing || Date.now() < blockedUntil) return
    if (rec) return
    try {
      const r = new Recognition()
      r.lang = 'de-DE'
      r.continuous = true
      r.interimResults = true
      r.maxAlternatives = 1
      r.onstart = () => {
        listening = true
        setStatus('')
        syncUi()
      }
      r.onresult = (event) => {
        if (Date.now() < blockedUntil) return
        let interim = ''
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i]
          const transcript = res[0]?.transcript?.trim() || ''
          if (!transcript) continue
          if (res.isFinal) {
            clearTimeout(earlyTimer)
            earlyTimer = null
            setStatus('')
            emit(transcript, false)
          } else {
            interim += (interim ? ' ' : '') + transcript
          }
        }
        if (interim) {
          setStatus('🎙 ' + interim.slice(0, 72))
          clearTimeout(earlyTimer)
          const quick = options.commands ? matchVoiceCommand(interim, getWeapon?.()) : null
          if (quick?.exact) {
            const snapshot = interim
            earlyTimer = setTimeout(() => {
              earlyTimer = null
              setStatus('')
              emit(snapshot, true)
            }, EARLY_COMMIT_MS)
          }
        }
      }
      r.onerror = (e) => {
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
          options.enabled = false
          save()
          stopRecognition()
          setStatus('Mikrofonzugriff wurde verweigert. Erlaube das Mikrofon im Browser.')
          return
        }
        if (e.error === 'audio-capture') {
          setStatus('Kein Mikrofon gefunden.')
        }
      }
      r.onend = () => {
        listening = false
        rec = null
        syncUi()
        if (options.enabled && playing) {
          const wait = Math.max(180, blockedUntil - Date.now() + 80)
          clearTimeout(restartTimer)
          restartTimer = setTimeout(startRecognition, wait)
        }
      }
      rec = r
      r.start()
    } catch {
      rec = null
      listening = false
      syncUi()
    }
  }

  function setEnabled(value) {
    if (!supported) {
      options.enabled = false
      setStatus('Spracheingabe wird von diesem Browser nicht unterstützt (nutze Chrome, Edge oder Safari).')
      syncUi()
      return
    }
    options.enabled = !!value
    save()
    if (options.enabled) startRecognition()
    else {
      stopRecognition()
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
      blockedUntil = Infinity
      if (rec) stopRecognition()
    } else {
      blockedUntil = Date.now() + ECHO_COOLDOWN_MS
      if (options.enabled && playing && !rec) {
        clearTimeout(restartTimer)
        restartTimer = setTimeout(startRecognition, ECHO_COOLDOWN_MS + 40)
      }
    }
  }

  function setPlaying(active) {
    playing = !!active
    if (playing && options.enabled) startRecognition()
    else stopRecognition()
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
      '<label><input type="checkbox" data-stt="enabled"> Spracheingabe aktivieren (Mikrofon)</label>' +
      '<label><input type="checkbox" data-stt="commands"> Erkannte Zauber &amp; Fähigkeiten direkt ausführen</label>' +
      '</div>' +
      '<p><small>Gesprochener Text erscheint im Chat und nahe KI-Figuren können direkt darauf antworten. Zauber und Fähigkeiten wie „Feuerkugel“, „Heilung“, „Spurensuche“, „Verbergen“ oder „Sprung“ werden zusätzlich direkt ausgelöst.</small></p>' +
      '<small id="stt-note"></small>'
    root.querySelector('[data-stt=enabled]').onchange = (e) => setEnabled(e.target.checked)
    root.querySelector('[data-stt=commands]').onchange = (e) => setCommands(e.target.checked)
    setStatus(statusText)
    syncUi()
  }

  return {
    supported,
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
