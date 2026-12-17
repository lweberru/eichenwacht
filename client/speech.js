// The browser owns voice selection and playback. Only read new lines.
export function narrator(host) {
  const engine = host.speechSynthesis
  const supported = !!(engine && host.SpeechSynthesisUtterance)
  const key = 'eichenwacht.voice.1'
  const options = { npc: false, own: false, rate: 1, voice: '' }
  try {
    Object.assign(options, JSON.parse(host.localStorage.getItem(key)))
  } catch {}
  let muted = false
  const stop = () => engine?.cancel()
  const voices = () =>
    engine
      .getVoices()
      .filter((v) => /^de([-_]|$)/i.test(v.lang))
      .sort((a, b) => Number(b.localService) - Number(a.localService))
  function message(line) {
    const status = host.document?.querySelector('#speech-note')
    if (status) status.textContent = line
  }
  function speak(role, text, id = '', test = false) {
    if (!supported || muted || !text || (!test && !options[role])) return
    const line = new host.SpeechSynthesisUtterance(text)
    const all = voices()
    const seed = Array.from(String(id)).reduce((n, c) => (n * 31 + c.codePointAt(0)) % 997, 0)
    const local = all.filter((v) => v.localService)
    const voice = all.find((v) => v.voiceURI === options.voice) || local[seed % local.length] || all[0]
    if (voice) line.voice = voice
    line.lang = voice?.lang || 'de-DE'
    line.rate = Number(options.rate)
    line.pitch = role === 'own' ? 1.05 : 0.86 + (seed % 7) * 0.045
    line.onerror = (e) => {
      if (!['canceled', 'interrupted'].includes(e.error))
        message('Wiedergabe fehlgeschlagen. Prüfe Ton und deutsche Stimmen auf dem Gerät.')
    }
    engine.speak(line)
  }
  function controls(root) {
    if (!supported) {
      root.textContent = 'Auf diesem Gerät ist keine Sprachausgabe verfügbar.'
      return
    }
    root.innerHTML =
      '<div class="options"><label><input type="checkbox" data-voice="npc"> NPCs</label><label><input type="checkbox" data-voice="own"> Eigene Figur</label></div><label class="row">Stimme<select data-voice="voice"></select></label><label class="row">Tempo<input type="range" min="0.7" max="1.4" step="0.05" data-voice="rate"></label><div class="options"><button id="sample">Anhören</button><button id="silence">Stopp</button></div><small id="speech-note"></small>'
    const select = root.querySelector('select')
    function refresh() {
      if (!root.isConnected) return
      select.replaceChildren(new Option('Automatisch · Deutsch', ''))
      for (const v of voices())
        select.add(new Option(v.name + (v.localService ? ' · Gerät' : ' · Netz'), v.voiceURI))
      select.value = options.voice
      if (select.selectedIndex < 0) select.selectedIndex = 0
      message(
        muted
          ? 'Der Spielton ist ausgeschaltet.'
          : 'Je nach Browser und Stimme können Texte an den Sprachdienst deines Geräts gehen. Lokale Stimmen haben in der Automatik Vorrang.',
      )
    }
    engine.onvoiceschanged = refresh
    refresh()
    for (const el of root.querySelectorAll('[data-voice]')) {
      const name = el.dataset.voice
      const flag = el.type === 'checkbox'
      if (flag) el.checked = options[name]
      else if (name === 'rate') el.value = options[name]
      el.onchange = () => {
        options[name] = flag ? el.checked : el.value
        try {
          host.localStorage.setItem(key, JSON.stringify(options))
        } catch {}
        stop()
        if (!flag || el.checked) speak(name, 'Willkommen in Lichtfurt.', '', true)
      }
    }
    root.querySelector('#sample').onclick = () => {
      stop()
      speak('npc', 'Die Glocken von Lichtfurt rufen uns heim.', 1, true)
    }
    root.querySelector('#silence').onclick = stop
  }
  return {
    speak,
    stop,
    controls,
    options,
    mute(v) {
      muted = v
      if (v) stop()
    },
  }
}
export const speech = narrator(globalThis)
