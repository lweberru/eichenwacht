import { accessHint } from './arenaAccess.js'
import { challenges, drills, grades, kitTypes, styles, weaponIds } from './drills.js'
import { combatRooms } from './arenaRooms.js'
import { paths } from './masteries.js'
import { runeKinds, words } from './runeLore.js'
import { weapons } from './progression.js'
import { spells } from './world.js'
import { arts } from './martial.js'
import { catalog, preview } from './practiceCatalog.js'
import { t, addPhrases } from './i18n.js'

const labels = [
  [
    'Mit Leihbogen starten',
    'Start with a loaner bow',
    'Commencer avec un arc prêté',
    'Empezar con un arco prestado',
  ],
  ['Mit Leihmagier starten', 'Start as a practice mage', 'Commencer en mage', 'Empezar como mago'],
  [
    'Legendär · Leihfigur',
    'Legendary · Trial character',
    'Légendaire · Personnage d’essai',
    'Legendario · Personaje de prueba',
  ],
  ['Übungsziel', 'Practice target', 'Cible d’entraînement', 'Blanco de práctica'],
  [
    'Seitlich ausweichen',
    'Strafing target',
    'Cible en déplacement latéral',
    'Objetivo en movimiento lateral',
  ],
  ['Anlaufender Gegner', 'Charging opponent', 'Adversaire en charge', 'Enemigo a la carga'],
  ['Schwer gepanzert', 'Heavily armoured', 'Armure lourde', 'Armadura pesada'],
  ['Drei Ziele', 'Three targets', 'Trois cibles', 'Tres objetivos'],
  ['Fünf Ziele', 'Five targets', 'Cinq cibles', 'Cinco objetivos'],
  ['Verwundete Verbündete', 'Wounded allies', 'Alliés blessés', 'Aliados heridos'],
  ['Angreifendes Rudel', 'Attacking pack', 'Meute à l’attaque', 'Manada al ataque'],
  ['Weltboss-Attrappe', 'World boss dummy', 'Mannequin de boss mondial', 'Muñeco de jefe de mundo'],
  [
    'Unterbrich drei Heilungen.',
    'Interrupt three heals.',
    'Interromps trois soins.',
    'Interrumpe tres curaciones.',
  ],
  [
    'Halte nach deinem ersten Treffer 30 s lang mindestens 4 m Abstand.',
    'Stay at least 4 m away for 30 s after your first hit.',
    'Après ta première touche, reste à au moins 4 m pendant 30 s.',
    'Tras el primer impacto, mantén al menos 4 m de distancia durante 30 s.',
  ],
  [
    'Heile die beiden Verbündeten und besiege die Angreifer ohne Verluste.',
    'Heal both allies and defeat the attackers without losses.',
    'Soigne les deux alliés et vaincs les assaillants sans pertes.',
    'Cura a ambos aliados y derrota a los atacantes sin bajas.',
  ],
  [
    'Triff das bewegte Ziel aus mindestens 18 m mit dem Meisterschuss.',
    'Hit the moving target with a master shot from at least 18 m.',
    'Touche la cible mobile avec un tir magistral à au moins 18 m.',
    'Acierta al objetivo móvil con un disparo maestro desde al menos 18 m.',
  ],
  [
    'Besiege fünf Ziele mit Flächenzaubern.',
    'Defeat five targets with area spells.',
    'Bats cinq cibles avec des sorts de zone.',
    'Derrota a cinco objetivos con hechizos de área.',
  ],
  [
    'Löse eine Betäubung mit Willenskraft.',
    'Break a stun with Willpower.',
    'Dissipe un étourdissement avec ta volonté.',
    'Libérate de un aturdimiento con fuerza de voluntad.',
  ],
  [
    'Triff mit Kernaktionen dreier verschiedener Wege.',
    'Hit with core actions from three different paths.',
    'Touche avec les actions principales de trois voies différentes.',
    'Acierta con acciones principales de tres sendas distintas.',
  ],
  ['Training', 'Training', 'Entraînement', 'Entrenamiento'],
  ['Kampfakademie', 'Combat academy', 'Académie de combat', 'Academia de combate'],
  ['Frei üben', 'Free practice', 'Entraînement libre', 'Práctica libre'],
  ['Unterricht', 'Lessons', 'Leçons', 'Lecciones'],
  ['Vorführen', 'Demonstrate', 'Démonstration', 'Demostrar'],
  ['Selbst ausprobieren', 'Try it yourself', 'Essayer', 'Probar'],
  ['Übung starten', 'Start training', 'Commencer', 'Empezar'],
  ['Herausforderungen', 'Challenges', 'Défis', 'Desafíos'],
  ['Auswertung', 'Results', 'Résultats', 'Resultados'],
  ['Wiederholen', 'Repeat', 'Rejouer', 'Repetir'],
  ['Zurücksetzen', 'Reset', 'Réinitialiser', 'Restablecer'],
  ['Ohne Abklingzeiten', 'No cooldowns', 'Sans recharge', 'Sin reutilización'],
  ['Unbegrenztes Mana', 'Unlimited mana', 'Mana illimité', 'Maná infinito'],
  ['Kampfplatz', 'Training ground', 'Terrain', 'Campo'],
  ['Wie ich', 'Like me', 'Comme moi', 'Como yo'],
  ['Übung beenden', 'Finish training', 'Terminer', 'Finalizar'],
  ['Haltung', 'Style', 'Style', 'Estilo'],
  ['Meister', 'Master', 'Maître', 'Maestro'],
  ['Holzpuppe', 'Wooden dummy', 'Mannequin', 'Muñeco'],
  ['Sparring', 'Sparring', 'Combat amical', 'Combate de práctica'],
  ['Erste 5 s', 'First 5 s', '5 premières s', 'Primeros 5 s'],
  ['Schaden pro Sekunde', 'Damage per second', 'Dégâts par seconde', 'Daño por segundo'],
  ['Heilung pro Sekunde', 'Healing per second', 'Soins par seconde', 'Sanación por segundo'],
]
for (const [i, lang] of ['en', 'fr', 'es'].entries())
  addPhrases(Object.fromEntries(labels.map((row) => [row[0], row[i + 1]])), lang)
const button = (id, label, picked = false) =>
  '<button data-drill="' + id + '" aria-pressed="' + picked + '">' + t(label) + '</button>'
export const academyLink = button('free', 'Kampfakademie')
const names = Object.fromEntries(Object.entries(paths).map(([k, v]) => [k, v[0]]))
const rooms = Object.fromEntries(combatRooms.map((r) => [r.id, r.name]))
const rows = (arr) => Object.fromEntries(arr.map((name, i) => [i, name]))
const option = (key, name, value) =>
  '<option value="' + key + '"' + (key === String(value) ? ' selected' : '') + '>' + t(name) + '</option>'
const select = (id, label, values, current) =>
  '<label>' +
  t(label) +
  '<select data-config="' +
  id +
  '">' +
  Object.entries(values)
    .map(([k, v]) => option(k, v, current))
    .join('') +
  '</select></label>'
const toggle = (id, label, checked) =>
  '<label class="drill-check"><input type="checkbox" data-config="' +
  id +
  '" ' +
  (checked ? 'checked' : '') +
  '>' +
  t(label) +
  '</label>'
const modes = {
  free: 'Frei üben',
  show: 'Unterricht',
  spar: 'Sparring',
  duel: 'Übungsduell',
  task: 'Herausforderungen',
  result: 'Auswertung',
}
const actionName = (id) =>
  spells[id]?.name ||
  arts[id]?.name ||
  {
    basic: 'Grundangriff',
    special0: 'Spezialangriff I',
    special1: 'Spezialangriff II',
    special2: 'Spezialangriff III',
  }[id] ||
  id
function report(data) {
  const values = Object.values(data)
  if (!values.length) return '<p>Beende eine Übung, um die Ergebnisse zu vergleichen.</p>'
  const row = (name, value) =>
    '<tr><th>' + t(name) + '</th>' + values.map((d) => '<td>' + value(d) + '</td>').join('') + '</tr>'
  const per = (n, s) => (n / Math.max(1, s)).toFixed(1)
  return (
    '<table>' +
    row('Variante', (d) => '<strong>' + d.slot + '</strong>') +
    row('Ziel', (d) => t(d.quest ? challenges[d.quest][0] : drills[d.type])) +
    row('Ergebnis', (d) => t(d.reason)) +
    row('Waffe', (d) => t(weapons[d.weapon]?.name || '–')) +
    row(
      'Spezialisierung',
      (d) =>
        Object.entries(d.plan || {})
          .filter(([id]) => Object.hasOwn(names, id))
          .map(([id, pts]) => t(names[id]) + ' ' + Number(pts))
          .join(' · ') || '–',
    ) +
    row('Dauer', (d) => d.seconds + ' s') +
    row(
      'Hilfen',
      (d) =>
        [d.loan ? 'Leihfigur' : '', d.mana ? '∞ MP' : '', d.fast ? '0 s' : ''].filter(Boolean).join(' · ') ||
        '–',
    ) +
    row('Schaden', (d) => d.damage) +
    row('Schaden pro Sekunde', (d) => per(d.damage, d.seconds)) +
    row('Erste 5 s', (d) => d.burst) +
    row('Höchster Treffer', (d) => d.peak) +
    row('Heilung', (d) => d.heal) +
    row('Heilung pro Sekunde', (d) => per(d.heal, d.seconds)) +
    row('Mana übrig', (d) => d.mp) +
    row('Gegner unterbrochen', (d) => d.stops) +
    row('Selbst unterbrochen', (d) => d.broken) +
    [...new Set(values.flatMap((d) => Object.keys(d.uses)))]
      .map((id) => row(actionName(id), (d) => (d.uses[id] || 0) + ' ×'))
      .join('') +
    '</table><small>Pro Variante zählt die letzte Übung dieser Sitzung. Vergleiche bei gleicher Dauer und mit denselben Hilfen.</small>'
  )
}
export function liveDrill(d) {
  const goal = d.quest ? challenges[d.quest] : null
  return (
    '<strong>' +
    t(goal ? goal[0] : drills[d.type]) +
    ' · ' +
    d.slot +
    '</strong>' +
    (goal ? '<p>' + t(goal[1]) + ' · ' + d.progress + '/' + goal[2] + '</p>' : '') +
    '<p>' +
    d.damage +
    ' ' +
    t('Schaden') +
    ' · ' +
    d.heal +
    ' ' +
    t('Heilung') +
    ' · ' +
    d.seconds +
    ' s</p>' +
    button('reset', 'Zurücksetzen') +
    button('leave', 'Übung beenden')
  )
}
export function drillPanel() {
  const initial = () => ({
    weapon: '',
    kit: '1',
    loan: false,
    rune: '',
    word: '',
    path0: '',
    path1: '',
    path2: '',
    pts0: '100',
    pts1: '25',
    pts2: '25',
  })
  let plans = { A: initial(), B: initial() },
    slot = 'A',
    page = 'free',
    results = {},
    last,
    owner
  const form = {
    type: 'dummy',
    enemy: 'assault',
    mix: '',
    level: '1',
    style: '1',
    enemyKit: '1',
    court: '4',
    task: 'stop',
    example: '0',
    mana: false,
    fast: false,
  }
  function configure(id, value) {
    if (Object.hasOwn(form, id)) form[id] = value
    else if (Object.hasOwn(plans[slot], id)) plans[slot][id] = value
    if (id === 'enemy') form.mix = ''
    if (id === 'kit' && value === '2') plans[slot].loan = true
    if (id === 'loan' && !value && plans[slot].kit === '2') plans[slot].kit = '1'
    if (id === 'word' && value) plans[slot].rune = ''
    if (id === 'rune' && value) plans[slot].word = ''
  }
  function change(action, state, send) {
    if (action === 'reset' || action === 'leave') return send({ op: 'duel', action, id: state.duel?.id })
    if (action === 'repeat' && last) return send(last)
    if (action === 'A' || action === 'B') {
      slot = action
      return
    }
    if (action === 'copy') {
      plans[slot === 'A' ? 'B' : 'A'] = { ...plans[slot] }
      slot = slot === 'A' ? 'B' : 'A'
      return
    }
    if (action === 'clear') {
      plans[slot] = initial()
      return
    }
    if (action.startsWith('lesson-')) {
      form.example = String(
        Math.max(
          0,
          catalog.findIndex((v) => v.id === action.slice(7)),
        ),
      )
      page = 'show'
      return
    }
    if (Object.hasOwn(modes, action)) {
      page = action
      return
    }
    const preset = page === 'task' && action === 'preset'
    if (action !== 'start' && !preset) return
    const v = preset
        ? { ...initial(), loan: true, weapon: form.task === 'shot' ? 'archery' : 'magic', kit: '2' }
        : plans[slot],
      plan = {}
    if (preset && v.weapon === 'magic') Object.assign(plan, { flame: 50, light: 25, storm: 25 })
    for (let i = 0; i < 3; i++) if (v['path' + i]) plan[v['path' + i]] = +v['pts' + i]
    const c = catalog[form.example]
    const lesson = page === 'show'
    const type = page === 'spar' ? 'spar' : lesson ? (preview(c, 100).ally ? 'aid' : 'dummy') : form.type
    last = {
      op: 'duel',
      action: 'train',
      slot,
      type,
      task: page === 'task' ? form.task : null,
      level: +form.level,
      style: +form.style,
      enemyKit: +form.enemyKit,
      court: +form.court,
      enemy: form.enemy,
      mix: form.mix,
      loan: lesson || v.loan,
      weapon: lesson ? c.weapon : v.weapon,
      kit: +v.kit,
      rune: v.rune,
      word: v.word,
      plan: lesson ? (c.path ? { [c.path]: 100 } : null) : Object.keys(plan).length ? plan : null,
      fast: page !== 'task' && form.fast,
      mana: page !== 'task' && form.mana,
      key: lesson ? c.id : null,
    }
    send(last)
  }
  function panel(state, duelMenu) {
    const v = plans[slot]
    const tabs = Object.entries(modes)
      .map(([k, name]) => button(k, name, k === page))
      .join('')
    const box = (body) =>
      '<section class="drill"><h3>Kampfakademie</h3><div class="drill-nav">' +
      tabs +
      '</div>' +
      body +
      '</section>'
    if (page === 'duel') return box(duelMenu)
    const hint = accessHint(state, 'practice')
    const entry = (action, label) => hint || button(action, label)
    if (page === 'result') return box(report(results) + (last ? entry('repeat', 'Wiederholen') : ''))
    const intro =
      '<small>Private Kopie · 5 min · Keine Kosten, keine Wertung. Zu Fuß und kampffrei im Freien starten.</small>'
    if (page === 'show') {
      const c = catalog[form.example]
      const locked = ['light', 'recall', 'disguise', 'portal'].includes(c.id)
      return box(
        select(
          'example',
          'Fähigkeit',
          rows(catalog.filter((e) => !e.gait).map((e) => e.group + ' · ' + e.name)),
          form.example,
        ) +
          '<div data-demo="' +
          form.example +
          '"></div>' +
          button('watch', 'Vorführen') +
          (locked
            ? '<p>Reise und Tarnung außerhalb des Kampfs sind nur als Vorführung verfügbar.</p>'
            : entry('start', 'Selbst ausprobieren')) +
          '<p>Leihfigur · Rang 100 · ' +
          t(c.name) +
          ' · Nutze nach dem Start die Aktion im Buch oder in der Leiste.</p>' +
          intro,
      )
    }
    let html = ''
    if (page === 'free')
      html = select(
        'type',
        'Übungsziel',
        Object.fromEntries(Object.entries(drills).filter(([id]) => id !== 'spar')),
        form.type,
      )
    if (page === 'task') {
      const earned = state.academyMedals || []
      html =
        select(
          'task',
          'Aufgabe',
          Object.fromEntries(
            Object.entries(challenges).map(([k, v]) => [k, (earned.includes(k) ? '✓ ' : '') + v[0]]),
          ),
          form.task,
        ) +
        '<p>' +
        t(challenges[form.task][1]) +
        '</p>' +
        entry('preset', form.task === 'shot' ? 'Mit Leihbogen starten' : 'Mit Leihmagier starten') +
        '<small>✦ ' +
        earned.length +
        ' / 7 · Jede erstmals bestandene Aufgabe verleiht ein dauerhaftes Abzeichen. Ohne Mana- und Zeithilfen.</small>'
    }
    if (page === 'spar')
      html =
        '<div class="drill-grid">' +
        select('enemy', 'Gegner', names, form.enemy) +
        select(
          'mix',
          'Zweiter Weg',
          {
            '': 'Ohne',
            ...Object.fromEntries(
              Object.entries(names).filter(
                ([id]) => id !== form.enemy && paths[id][1] === paths[form.enemy][1],
              ),
            ),
          },
          form.mix,
        ) +
        select('level', 'Stärke', rows(grades), form.level) +
        select('style', 'Haltung', rows(styles), form.style) +
        select('enemyKit', 'Ausrüstung', rows(kitTypes), form.enemyKit) +
        select('court', 'Kampfplatz', rooms, form.court) +
        '</div>'
    const sum = [0, 1, 2].reduce((n, i) => n + (v['path' + i] ? +v['pts' + i] : 0), 0)
    const pathsSelected = [v.path0, v.path1, v.path2].filter(Boolean)
    const invalid = sum > 100 || pathsSelected.length !== new Set(pathsSelected).size
    const pathOptions = { '': '–', ...names }
    const numbers = Object.fromEntries(Array.from({ length: 19 }, (_, i) => [10 + i * 5, String(10 + i * 5)]))
    const garment =
      '<details' +
      (v.loan || sum || v.weapon || v.rune || v.word || v.kit !== '1' ? ' open' : '') +
      '><summary>Variante ' +
      slot +
      ' · Ausrüstung & Spezialisierung</summary>' +
      toggle('loan', 'Leihfigur · Rang 100 · Alle Kampffähigkeiten', v.loan) +
      '<div class="drill-grid">' +
      select(
        'weapon',
        'Waffe',
        { '': 'Meine Waffe', ...Object.fromEntries(Object.keys(weaponIds).map((k) => [k, weapons[k].name])) },
        v.weapon,
      ) +
      select('kit', 'Ausrüstung', rows([...kitTypes.slice(0, 2), 'Legendär · Leihfigur']), v.kit) +
      select(
        'word',
        'Runenwort',
        { '': 'Wie angelegt', ...Object.fromEntries(words.map((w) => [w.id, w.name])) },
        v.word,
      ) +
      select(
        'rune',
        'Waffenrune',
        {
          '': 'Wie angelegt',
          ...Object.fromEntries(
            Object.entries(runeKinds)
              .filter(([, r]) => r.slot === 0)
              .map(([k, r]) => [k, r.name]),
          ),
        },
        v.rune,
      ) +
      [0, 1, 2]
        .map(
          (i) =>
            select('path' + i, 'Weg ' + (i + 1), pathOptions, v['path' + i]) +
            select('pts' + i, 'Punkte', numbers, v['pts' + i]),
        )
        .join('') +
      '</div>' +
      '<small>' +
      (invalid
        ? 'Jeden Weg nur einmal wählen, höchstens 100 Punkte.'
        : sum
          ? sum + ' / 100 · Passende Waffe wählen.'
          : 'Ohne Auswahl gilt deine aktuelle Verteilung.') +
      ' Runenwort oder Waffenrune werden in legendärer Güte getestet.</small>' +
      button('copy', 'Kopieren nach ' + (slot === 'A' ? 'B' : 'A')) +
      button('clear', 'Zurücksetzen') +
      '</details>'
    return box(
      html +
        '<div class="drill-nav">' +
        button('A', 'Variante A', slot === 'A') +
        button('B', 'Variante B', slot === 'B') +
        '</div>' +
        garment +
        (page === 'task'
          ? ''
          : toggle('mana', 'Unbegrenztes Mana', form.mana) +
            toggle('fast', 'Ohne Abklingzeiten', form.fast)) +
        intro +
        (invalid ? '' : '<div class="drill-start">' + entry('start', 'Übung starten') + '</div>'),
    )
  }
  return {
    change,
    configure,
    panel,
    result(d) {
      results[d.slot] = d
      page = 'result'
    },
    reset(id) {
      if (owner !== id) {
        owner = id
        results = {}
        last = null
        plans = { A: initial(), B: initial() }
        page = 'free'
        slot = 'A'
      }
    },
  }
}
// One reusable renderer, loaded only when the user requests a demonstration.
let scene,
  canvas,
  ticket = 0
export async function watchDemo(el) {
  if (!el) return
  el.textContent = '3D …'
  const key = ++ticket
  const { practiceScene } = await import('./practiceScene.js')
  if (!el.isConnected || key !== ticket) return
  canvas ??= document.createElement('canvas')
  el.replaceChildren(canvas)
  scene ??= practiceScene(canvas)
  const d = preview(catalog[el.dataset.demo], 100)
  scene.select(d)
  const start = performance.now()
  function frame(now) {
    if (!canvas.isConnected || key !== ticket || el.closest('[hidden]')) return
    const time = (now - start) % (d.ms + 400)
    scene.frame(time, false)
    if (now - start < Math.max(12000, d.ms * 2)) requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
