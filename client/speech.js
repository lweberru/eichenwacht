import { voiceStream } from './voiceStream.js'
import { ownVoices, ownVoiceById, voiceSamples } from './voicePresets.js'
import { locales } from './languages.js'
import { language, t } from './i18n.js'
// Alternate positions in the current language's voice list, pitch and speaking rate.
// The last two also distinguish speakers when the device has just one voice.
const profiles = {
  silja: [30, 1.05, 0.99], levin: [31, 0.91, 0.94], yrsa: [32, 1.03, 1.01],
  samir: [33, 0.93, 1.05], ivar: [34, 0.83, 0.93],
  adelheid: [22, 1.01, 0.94],
  torben: [23, 0.8, 0.97],
  jette: [24, 1.14, 1.06],
  eckart: [25, 0.9, 0.92],
  ragna: [26, 0.96, 0.95],
  wilm: [27, 0.89, 1.03],
  selma: [28, 1.02, 0.96],
  tharion: [29, 0.87, 0.91],
  aldren: [0, 0.79, 0.88],
  siva: [1, 1.08, 0.98],
  ruen: [2, 0.88, 1.06],
  mira: [3, 1.02, 0.97],
  jorik: [4, 0.87, 0.92],
  nele: [5, 1.11, 1.04],
  ida: [7, 1.06, 0.94],
  brann: [6, 0.84, 1.02],
  tilda: [9, 1.13, 1.02],
  arvo: [8, 0.89, 0.87],
  senn: [10, 0.93, 0.93],
  lene: [11, 1.15, 1.09],
  alrik: [12, 0.91, 0.9],
  kuno: [14, 1.09, 1.13],
  hanne: [13, 1.03, 1.04],
  oda: [15, 0.97, 1.01],
  tamo: [16, 0.95, 0.96],
  pera: [17, 1.07, 1.07],
  vale: [18, 0.92, 1.03],
  ilka: [20, 1.05, 0.94],
  bent: [21, 0.94, 1.02],
  chronist: [19, 0.98, 0.93],
}
function profile(id) {
  if (Object.hasOwn(profiles, id)) return profiles[id]
  const seed = Array.from(id).reduce((n, c) => (n * 31 + c.codePointAt(0)) % 997, 0)
  return [seed, 0.9 + (seed % 7) * 0.035, 0.96 + (seed % 5) * 0.02]
}

export function narrator(host) {
  const serverLabel = () => t('Feste Serverstimmen · Deutsch · Piper MLS. Wähle eine Figur für die Hörprobe.')
  const engine = host.speechSynthesis
  const supported = !!(engine && host.SpeechSynthesisUtterance)
  // Ask the browser to populate its asynchronous voice list before the first greeting.
  function available() {
    try {
      return engine.getVoices()
    } catch {
      return []
    }
  }
  if (supported) available()
  const key = 'eichenwacht.voice.1'
  const options = { npc: true, own: true, rate: 1, voice: '', assignments: {} }
  try {
    Object.assign(options, JSON.parse(host.localStorage.getItem(key)))
  } catch {}
  if (
    !options.assignments ||
    typeof options.assignments !== 'object' ||
    Array.isArray(options.assignments)
  )
    options.assignments = {}
  function saveOptions() {
    try {
      host.localStorage.setItem(key, JSON.stringify(options))
    } catch {}
  }
  let muted = false,
    player = 'own',
    ownVoiceId = '',
    editing = ''
  let remote, refreshControls
  const active = new Set()
  let onBusy = null
  const notifyBusy = (flag) => onBusy?.(!!flag)
  const stop = () => {
    remote?.stop()
    active.clear()
    engine?.cancel()
    notifyBusy(false)
  }
  host.document?.addEventListener?.('ew-language', () => {
    stop()
    refreshControls?.()
  })
  const voices = () =>
    available()
      .filter((v) => v.lang?.toLowerCase().split(/[-_]/)[0] === language())
      .sort(
        (a, b) =>
          Number(b.localService) - Number(a.localService) ||
          String(a.voiceURI).localeCompare(String(b.voiceURI), language()),
      )
  // Browsers often add voices to the list after the first greeting.
  const chosen = new Map()
  // Keep the original German preference keys for existing installations.
  const voiceKey = (id) => language() !== 'de' ? language() + ':' + id : id
  const defaultVoice = () => ({ en: 'englishVoice', de: 'voice', fr: 'frenchVoice', es: 'spanishVoice' })[language()]
  function choose(id, localOnly = false) {
    const all = voices().filter((v) => !localOnly || v.localService)
    const assigned = options.assignments[voiceKey(id)]
    const fallback = options[defaultVoice()]
    const explicit =
      (assigned && all.find((v) => v.voiceURI === assigned)) ||
      (fallback && all.find((v) => v.voiceURI === fallback))
    if (explicit) return explicit
    const prior = all.find((v) => v.voiceURI === chosen.get(voiceKey(id)))
    if (prior) return prior
    const local = all.filter((v) => v.localService)
    const pool = local.length ? local : all
    if (pool.length) {
      const picked = pool[profile(id)[0] % pool.length]
      chosen.set(voiceKey(id), picked.voiceURI)
      return picked
    }
  }
  function message(line) {
    const status =
      host.document?.querySelector('#speech-note') || host.document?.querySelector('.voice-note')
    if (status) status.textContent = line || (remote && status.id === 'speech-note' ? serverLabel() : '')
  }
  const enabled = (role) => !!(remote || supported) && !muted && !!options[role]
  function speak(role, text, id = '', test = false) {
    if ((!remote && !supported) || muted || !text || (!test && !options[role])) return
    const speaker = role === 'own' ? player : String(id)
    if (remote) return remote.enqueue(speaker, text, Number(options.rate))
    return onDevice(speaker, text)
  }
  function onDevice(speaker, text, signal) {
    // During a server outage do not submit private dialogue to a second service.
    const voice = choose(speaker, !!signal)
    if (signal && (!voice || signal.aborted)) return false
    const own = speaker === player
    const words = language() === 'en' ? voiceSamples.get(text) || (own ? text : t(text, 'en')) : own && !voiceSamples.has(text) ? text : t(text)
    const line = new host.SpeechSynthesisUtterance(words)
    const [, basePitch, tempo] = profile(speaker)
    const pitch = own && ownVoiceId && ownVoiceById[ownVoiceId] ? ownVoiceById[ownVoiceId].pitch : basePitch
    if (voice) line.voice = voice
    line.lang = voice?.lang || locales[language()]
    line.rate = Number(options.rate) * tempo
    line.pitch = pitch
    return new Promise((resolve) => {
      const finish = (ok) => {
        signal?.removeEventListener('abort', abort)
        if (!signal?.aborted) notifyBusy(false)
        resolve(ok)
      }
      const abort = () => finish(false)
      signal?.addEventListener('abort', abort, { once: true })
      line.onstart = () => notifyBusy(true)
      line.onend = () => finish(true)
      line.onerror = (e) => {
        finish(false)
        if (!signal && !['canceled', 'interrupted'].includes(e.error))
          message(t('Kein Sprachton. Tippe auf „Anhören“ oder prüfe die deutsche Stimme in den Einstellungen.'))
      }
      try {
        engine.speak(line)
      } catch {
        line.onerror({})
      }
    })
  }
  function controls(root, residents, name, savedOwnVoice = '', onOwnVoice = null) {
    refreshControls = () => {
      if (root.isConnected) controls(root, residents, name, ownVoiceId, onOwnVoice)
      else refreshControls = undefined
    }
    // Keep browser voice names and character names literal. This panel refreshes
    // itself on a language switch to repopulate the matching device voices.
    root.translate = false
    if (!remote && !supported) {
      root.textContent = t('Auf diesem Gerät ist keine Sprachausgabe verfügbar.')
      return
    }
    ownVoiceId = Object.hasOwn(ownVoiceById, savedOwnVoice) ? savedOwnVoice : ''
    root.innerHTML = `
      <div class="options"><label><input type="checkbox" data-voice="npc"> NPCs</label><label><input type="checkbox" data-voice="own"> ${t('Eigene Figur')}</label></div>
      <label class="row">${t('Eigene Stimme')}<select id="own-voice"></select></label>
      <label class="row">${t('Hörprobe')}<select id="voice-person"></select></label>
      <label class="row">${t('Gerätestimme')}<select data-voice="voice"></select></label>
      <label class="row">${t('Tempo für alle')}<input type="range" min="0.7" max="1.4" step="0.05" data-voice="rate"></label>
      <div class="options"><button id="sample">${t('Anhören')}</button><button id="silence">${t('Stopp')}</button></div><small id="speech-note"></small>`
    const ownSelect = root.querySelector('#own-voice'),
      select = root.querySelector('[data-voice=voice]'),
      person = root.querySelector('#voice-person')
    for (const v of ownVoices) ownSelect.add(new Option(t(v.label), v.id))
    ownSelect.value = ownVoiceId
    ownSelect.onchange = () => {
      ownVoiceId = Object.hasOwn(ownVoiceById, ownSelect.value) ? ownSelect.value : ''
      onOwnVoice?.(ownVoiceId)
      editing = player
      person.value = player
      stop()
      setTimeout(() => speak('own', 'Die Glocken von Lichtfurt rufen uns heim.', player, true), 120)
    }
    person.add(new Option(t('Allgemein'), ''))
    person.add(new Option(name + ' · ' + t('Eigene Figur'), player))
    for (const n of residents) person.add(new Option(t(n.name), n.id))
    person.add(new Option(t('Erzähler'), 'chronist'))
    person.value = editing
    if (person.selectedIndex < 0) person.value = editing = ''
    function refresh() {
      if (!root.isConnected) return
      if (remote) {
        select.parentElement.hidden = true
        select.parentElement.style.display = 'none'
        message(muted ? t('Der Spielton ist ausgeschaltet.') : serverLabel())
        return
      }
      const all = voices()
      select.replaceChildren(new Option(t(editing ? 'Wie allgemein' : 'Automatisch · je Figur'), ''))
      for (const v of all)
        select.add(new Option(v.name + ' · ' + t(v.localService ? 'Gerät' : 'Netz'), v.voiceURI))
      select.value = (editing ? options.assignments[voiceKey(editing)] : options[defaultVoice()]) || ''
      if (select.selectedIndex < 0) select.selectedIndex = 0
      const active = editing && choose(editing)
      const info = !all.length
        ? t('Keine deutsche Stimme gemeldet. Der Browser versucht es mit Deutsch.') + ' '
        : active
          ? t('Aktive Stimme') + ' · ' + active.name + '. '
          : all.length > 1
            ? t('Die Automatik verteilt deutsche Stimmen auf die Figuren.') + ' '
            : t('Die Figuren unterscheiden sich durch Tonhöhe und Tempo.') + ' '
      message(
        muted
          ? t('Der Spielton ist ausgeschaltet.')
          : info +
              t('Lokale Stimmen haben in der Automatik Vorrang. Je nach Stimme kann der Sprachdienst deines Geräts Texte über das Netz verarbeiten.'),
      )
    }
    if (engine && !remote) engine.onvoiceschanged = refresh
    refresh()
    const sample = () => {
      stop()
      speak(
        editing === player ? 'own' : 'npc',
        'Die Glocken von Lichtfurt rufen uns heim.',
        editing || 'chronist',
        true,
      )
    }
    person.onchange = () => {
      editing = person.value
      refresh()
      sample()
    }
    for (const el of root.querySelectorAll('[data-voice]')) {
      const field = el.dataset.voice,
        flag = el.type === 'checkbox'
      if (flag) el.checked = options[field]
      else if (field === 'rate') el.value = options.rate
      el.onchange = () => {
        if (field === 'voice' && editing) {
          if (el.value) options.assignments[voiceKey(editing)] = el.value
          else delete options.assignments[voiceKey(editing)]
        } else if (field === 'voice') {
          options[defaultVoice()] = el.value
        } else options[field] = flag ? el.checked : el.value
        saveOptions()
        refresh()
        if (!flag) sample()
        else {
          stop()
          if (el.checked) speak(field, 'Willkommen in Lichtfurt.', 'mira')
        }
      }
    }
    root.querySelector('#sample').onclick = sample
    root.querySelector('#silence').onclick = stop
  }
  return {
    enabled,
    enableNPC() {
      options.npc = true
      saveOptions()
    },
    speak,
    isSpeaking: () => active.size > 0 || !!engine?.speaking,
    teamLine(packet) {
      if (!enabled('npc') || packet.channel !== 'team' || !packet.chat ||
          !packet.id || packet.voiceId !== 'agent:' + packet.id) return
      if (remote) return remote.enqueue(packet.voiceId, packet.chat, Number(options.rate), 'team')
      // Private team speech may only fall back to a voice on this device.
      return onDevice(packet.voiceId, packet.chat, new AbortController().signal)
    },
    leaveTeam() {
      if (remote ? remote.hasGroup('team') : engine?.speaking || engine?.pending) stop()
    },
    stop,
    controls,
    options,
    connect(send, play) {
      stop()
      // Two clips can share the audio timeline. Keep microphone echo
      // suppression on until the last one ends, including across speakers.
      const wrappedPlay = play
        ? async (buf, rate, signal, scheduled) => {
            active.add(signal)
            if (active.size === 1) notifyBusy(true)
            try {
              return await play(buf, rate, signal, scheduled)
            } finally {
              if (active.delete(signal) && !active.size) notifyBusy(false)
            }
          }
        : undefined
      remote = send ? voiceStream(send, wrappedPlay, (line) => message(t(line)), supported ? onDevice : undefined) : undefined
    },
    setBusyHandler(fn) {
      onBusy = typeof fn === 'function' ? fn : null
    },
    receive(m) {
      return remote?.receive(m)
    },
    identify(id) {
      player = 'own:' + id
      editing = ''
    },
    mute(v) {
      muted = v
      if (v) stop()
    },
  }
}
export const speech = narrator(globalThis)

// A panel can be rebuilt every second, for example when a coach countdown changes.
// Register only authored dialogue, never the surrounding heading, price or quest UI.
// Keep text out of HTML attributes, including messages from the model and player.
export function panelSpeech(voice, animate = () => {}) {
  const heard = new Set()
  let rows = []
  function begin() {
    rows = []
  }
  function line(id, text, automatic = true, role = 'npc') {
    if (!text || !voice.enabled(role)) return ''
    const index = rows.length
    rows.push({ id, text, automatic, role })
    return (
      '<span class="listen"><button type="button" data-op="readLine" aria-label="Anhören" title="Anhören" data-item="' +
      index +
      '"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/><path d="M15 8q4 4 0 8m3-11q7 7 0 14" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg><span>Anhören</span></button>' +
      '<button type="button" data-op="stopReading" aria-label="Vorlesen stoppen">Stopp</button><small class="voice-note" role="status"></small></span>'
    )
  }
  // Keep the voices per line, but show one set of controls for the entire scene.
  function scene(lines, automatic) {
    if (!lines.length) return ''
    const start = rows.length
    const buttons = lines.map(({ voice, text }) => line(voice, text, automatic))
    if (rows[start]) rows[start].length = lines.length
    return buttons[0]
  }
  function play({ id, text, role }) {
    if (!voice.enabled(role)) return
    if (role === 'npc') animate(id, text.length)
    voice.speak(role, text.replace(/^„(.*)“$/s, '$1'), role === 'npc' ? id : '')
  }
  function commit() {
    for (const row of rows) {
      if (!row.automatic) continue
      const key = JSON.stringify([language(), row.id, row.text])
      if (heard.has(key)) continue
      // Replace ambient greetings, queue the lines of the same exchange in order.
      if (!heard.size) voice.stop()
      heard.add(key)
      play(row)
    }
  }
  function replay(index) {
    const row = rows[index]
    if (!row) return
    voice.stop()
    for (const part of rows.slice(index, Number(index) + (row.length || 1))) play(part)
  }
  function close() {
    if (rows.length || heard.size) voice.stop()
    begin()
    heard.clear()
  }
  return { begin, line, scene, commit, replay, close }
}
