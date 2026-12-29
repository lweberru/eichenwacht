let panel, last
document.title = 'Private Lernwelt · Eichenwacht'
export function previewPanel(lab, send, forward) {
  if (!lab) {
    if (panel) {
      panel.hidden = true
      panel.open = false
    }
    return
  }
  if (!panel) {
    panel = document.createElement('details')
    panel.id = 'learning-preview'
    panel.innerHTML = `<summary></summary><div role="status"></div>
      <div class="verdict"></div>
      <button data-lab="switch"></button>
      <button data-lab="monsters" hidden></button>
      <button data-lab="trial">Übung starten</button>
      <button data-lab="long">Längere Übung · 4× Monster-LP</button>
      <div class="families">
      <button data-lab="pack">Wolfsrudel</button>
      <button data-lab="drow">Dunkelelfen</button>
      <button data-lab="swarm">Frostschwarm</button>
      <button data-lab="ambush">Spinne, Golem &amp; Harpyie</button>
      </div>
      <button data-lab="return">Zum Ausgangsort</button>
      <small>Private Kopie · Keine Übernahme ins Spiel. Die Zähler gelten für die gesamte Testwelt seit dem Umschalten.</small>`
    const style = document.createElement('style')
    style.textContent = `#learning-preview{position:fixed;left:50%;bottom:calc(102px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:500;max-width:90vw;width:max-content;background:#101d25ef;color:#ffe8b7;border:1px solid #b99652;border-radius:9px;padding:7px 12px;font:14px/1.45 system-ui;pointer-events:auto}
    #learning-preview summary{cursor:pointer;text-align:center;padding:3px}
    #learning-preview[open]{width:318px;max-width:85vw;max-height:58vh;overflow:auto}
    #learning-preview button{margin:4px 3px;padding:8px;min-height:40px;font-size:13px;border-radius:6px}
    #learning-preview small{display:block;color:#cadad5;margin-top:4px}
    #learning-preview [role=status]{color:#8fedd0;text-align:center;margin:6px 0}
    #learning-preview[hidden]{display:none}`
    document.head.append(style)
    document.body.append(panel)
    for (const ev of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'keydown'])
      panel.addEventListener(ev, (e) => e.stopPropagation())
    panel.onclick = (e) => {
      e.stopPropagation()
      const action = e.target.dataset.lab
      if (!action) return
      send({ op: 'lab', action, facing: forward() })
      if (!['switch', 'monsters'].includes(action)) panel.open = false
    }
  }
  panel.hidden = false
  const key = JSON.stringify(lab)
  if (key === last) return
  last = key
  panel.querySelector('summary').textContent =
    'Testwelt · ' +
    (lab.monsters?.enabled ? 'Artverhalten' : lab.enabled ? 'Lernmodell' : 'Bisherige KI') +
    (lab.endurance ? ' · 4× LP' : '') +
    (lab.countdown
      ? ' · Start in ' + lab.countdown + ' s'
      : lab.actor
        ? ' · ' + lab.actor + ' · ' + lab.enemies + ' Gegner'
        : '')
  panel.querySelector('.verdict').textContent = lab.result ? 'Letzte Übung · ' + lab.result : ''
  panel.querySelector('[role=status]').textContent =
    (lab.errors || lab.monsters?.errors ? 'Modellfehler · ' : '') +
    (lab.enabled
      ? 'Figuren S7 · ' +
        lab.calls +
        ' Entscheidungen · ' +
        (lab.monsters?.enabled
          ? 'M2 · ' + lab.monsters.calls + ' Entscheidungen'
          : 'S13 · ' + lab.leads + ' Kurskorrekturen')
      : 'Bisherige Kampfsteuerung aktiv')
  panel.querySelector('[data-lab=switch]').textContent = lab.enabled
    ? 'Bisherige KI nutzen'
    : 'Lernmodell nutzen'
  const button = panel.querySelector('[data-lab=monsters]')
  button.hidden = !lab.monsters || !lab.enabled
  button.textContent = lab.monsters?.enabled ? 'Standardverfolgung nutzen' : 'Artverhalten nutzen'
  panel.querySelector('[data-lab=return]').hidden = !lab.back
}
