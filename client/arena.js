import { monsterReport } from './monsterReport.js'
import { renderTrend } from './arenaTrend.js'
const root = document.getElementById('lernarena')
const lang = document.documentElement.lang
const t = (...values) => values[['de', 'en', 'fr', 'es'].indexOf(lang)] ?? values[0]
const fmt = (n) => n.toLocaleString(lang)
const labels = {
  hunt: t('Monster auf der Jagd', 'Monsters in pursuit', 'Monstres en chasse', 'Monstruos a la caza'),
  wolf: t('Wolf', 'Wolf', 'Loup', 'Lobo'),
  bear: t('Bär', 'Bear', 'Ours', 'Oso'),
  orc: t('Ork', 'Orc', 'Orque', 'Orco'),
  solo: t('Solo', 'Solo', 'Solo', 'Individual'),
  group: t('Viererteam', 'Party of four', 'Groupe de quatre', 'Grupo de cuatro'),
  champion: t('Team gegen Champion', 'Party vs champion', 'Face au champion', 'Contra un campeón'),
  soloMage: t('Magier solo', 'Solo mage', 'Mage solo', 'Mago en solitario'),
  early: t(
    'Champion · Stufen 10–30',
    'Champion · Levels 10–30',
    'Champion · Niveaux 10–30',
    'Campeón · Niveles 10–30',
  ),
  advanced: t(
    'Champion · Stufen 50–100',
    'Champion · Levels 50–100',
    'Champion · Niveaux 50–100',
    'Campeón · Niveles 50–100',
  ),
  open: t('Offenes Gelände', 'Open terrain', 'Terrain ouvert', 'Terreno abierto'),
  obstacle: t('Mit Hindernissen', 'With obstacles', 'Avec obstacles', 'Con obstáculos'),
  classic: t(
    'Drei Kampfschulen',
    'Three combat schools',
    'Trois écoles de combat',
    'Tres escuelas de combate',
  ),
  rescue: t('Formation und Heilung', 'Formation and healing', 'Formation et soins', 'Formación y curación'),
  mana: t('Meditation', 'Meditation', 'Méditation', 'Meditación'),
  field: t(
    'Seitenschritte und Deckung',
    'Sidesteps and cover',
    'Esquive et abris',
    'Pasos laterales y cobertura',
  ),
  teacher: t('Regeln im Labor', 'Lab rules', 'Règles du labo', 'Reglas del laboratorio'),
  reference: t('Früheres Netz', 'Earlier network', 'Réseau précédent', 'Red anterior'),
  passive: t('Meditation gesperrt', 'Meditation disabled', 'Méditation bloquée', 'Meditación bloqueada'),
  meditations: t('Meditationen', 'Meditations', 'Méditations', 'Meditaciones'),
  sideSteps: t(
    'Seitliche Bewegungsbefehle',
    'Sidestep commands',
    'Ordres de pas latéral',
    'Órdenes de paso lateral',
  ),
  lost_tank: t('Gefallene Tanks', 'Tank deaths', 'Tanks tombés', 'Tanques caídos'),
  critical: t(
    'Phasen unter 50 % Leben',
    'Episodes below 50% health',
    'Passages sous 50 % de vie',
    'Episodios por debajo del 50 % de vida',
  ),
  rejected: t('Abgelehnte Aktionen', 'Rejected actions', 'Actions refusées', 'Acciones rechazadas'),
}
const notes = {
  hunt: t(
    'Kann ein Monster einem laufenden Ziel den Weg abschneiden? Gemessen wird, ob es in acht Sekunden in Schlagweite kommt.',
    'Can a monster intercept a moving target? It has eight seconds to get within striking distance.',
    'Un monstre peut-il intercepter une cible mobile ? Il a huit secondes pour arriver à portée.',
    '¿Puede un monstruo interceptar un objetivo en movimiento? Tiene ocho segundos para llegar a distancia de ataque.',
  ),
  classic: t(
    'Acht Waffenarten und 75 Buchfähigkeiten im Kampf gegen Monster.',
    'Eight weapon types and 75 book abilities against monsters.',
    'Huit types d’armes et 75 capacités de livre contre les monstres.',
    'Ocho tipos de arma y 75 habilidades de libro contra monstruos.',
  ),
  rescue: t(
    'Bleibt der Heiler in Reichweite des Tanks? Kann ein zweiter Magier aushelfen?',
    'Can the healer stay close to the tank? Can a second mage help?',
    'Le soigneur reste-t-il près du tank ? Un autre mage peut-il aider ?',
    '¿Puede el sanador seguir cerca del tanque? ¿Puede ayudar otro mago?',
  ),
  mana: t(
    'Meditation gibt sofort Mana zurück, belegt aber 2,4 Sekunden lang die nächste Aktion. Lohnt sich die Pause?',
    'Meditation restores mana instantly but delays the next action by 2.4 seconds. Is it worth it?',
    'La méditation rend du mana mais retarde la prochaine action de 2,4 secondes. Est-ce utile ?',
    'Meditar devuelve maná al instante pero retrasa la siguiente acción 2,4 segundos. ¿Vale la pena?',
  ),
  field: t(
    'Findet die Gruppe mit einem Schritt zur Seite wieder eine freie Schussbahn?',
    'Can a sidestep give the party a clear shot?',
    'Un pas de côté permet-il au groupe de retrouver une ligne de tir dégagée ?',
    '¿Puede el grupo recuperar la línea de tiro con un paso lateral?',
  ),
}
const series = t('Serie', 'Series', 'Série', 'Serie')
const wins = t('Siege', 'Wins', 'Victoires', 'Victorias')
const dead = t('Gefallene', 'Deaths', 'Morts', 'Muertes')
const runs = t('Kämpfe', 'Fights', 'Combats', 'Combates')
const model = t('Neues Netz', 'New network', 'Nouveau réseau', 'Red nueva')
const low = t('Wenig Startmana', 'Low initial mana', 'Peu de mana initial', 'Poco maná inicial')
let history = [],
  active,
  against
function draw() {
  const r = history.find((v) => v.series === active) ?? history[0]
  active = r.series
  const controls = ['passive', 'reference', 'teacher'].filter((k) => r.rows.some((v) => v.name === k))
  if (!controls.includes(against)) against = controls[0]
  const hunt = r.plan === 'hunt'
  const main = hunt ? ['wolf', 'bear', 'orc'] : ['solo', 'champion', 'group']
  const summary = r.rows.filter((v) => v.name === 'net' && main.includes(v.group))
  const count = summary.reduce((n, v) => n + v.n, 0)
  const compare = (v) => r.rows.find((q) => q.group === v.group && q.name === against)
  const card = (v) => {
    const heading = hunt ? t('Erreicht', 'Reached', 'À portée', 'Alcanzado') : wins
    const misses = hunt ? t('Entwischt', 'Escaped', 'En fuite', 'Escapó') : dead
    const q = compare(v)
    const line = (row, name) =>
      `<div class="la-score"><span>${name}</span><b>${fmt(row.won)}</b><b>${fmt(hunt ? row.n - row.won : row.deaths)}</b></div>`
    return `<article><h4>${labels[v.group]}</h4><small>${fmt(v.n)} ${hunt ? t('Jagden', 'Chases', 'Poursuites', 'Persecuciones') : runs}</small>
    <div class="la-score la-labels"><span></span><span>${heading}</span><span>${misses}</span></div>
    ${line(v, model)}${q ? line(q, labels[against]) : ''}
    <div class="la-meter"><i style="width:${(100 * v.won) / v.n}%"></i>${q ? `<em style="left:${(100 * q.won) / q.n}%"></em>` : ''}</div></article>`
  }
  const more = r.rows.filter((v) => v.name === 'net' && !summary.includes(v))
  const measures = ['lost_tank', 'critical', 'meditations', 'sideSteps', 'rejected'].filter((k) =>
    summary.some((v) => k in v),
  )
  const total = (a, k) => (a.some((v) => v && k in v) ? fmt(a.reduce((n, v) => n + (v?.[k] || 0), 0)) : '–')
  const expanded = root.querySelector('.la-archive')?.open
  const metrics = root.querySelector('.la-archive details')?.open
  const options = root.querySelector('.la-options')?.open
  root.innerHTML = `<span class="av-kicker">${t('Kampf-KI · Entwicklung', 'Combat AI · Development', 'IA de combat · Développement', 'IA de combate · Desarrollo')}</span>
 <h2>${t('Aus der Lernarena', 'Training arena', 'Arène d’entraînement', 'Arena de entrenamiento')}</h2>
 <p>${t('Hier kämpfen Testfiguren mit gleichen Startbedingungen. Die Spielwelt nutzt nur freigegebene Modelle.', 'Test characters fight from identical starts. Only approved models are used in the game world.', 'Les personnages de test partent à égalité. Seuls les modèles approuvés sont utilisés en jeu.', 'Los personajes de prueba parten en igualdad de condiciones. El juego solo utiliza modelos aprobados.')}</p>
 <div class="la-trend"></div>
 ${monsterReport(t, lang, root.querySelector('.la-monsters')?.open)}
 <details class="la-archive" ${expanded ? 'open' : ''}><summary>${t('Einzelne Versuche und Messwerte', 'Experiments and metrics', 'Expériences et mesures', 'Experimentos y métricas')}</summary>
 <p>${t('Hier wechseln Startlagen und Gegner je Versuch. Der feste Vergleich oben nutzt eigene Kämpfe.', 'Starting conditions and opponents vary here. The chart above uses a separate fixed test.', 'Les situations et adversaires changent ici. Le graphique utilise un test fixe distinct.', 'Las situaciones y los rivales varían aquí. La gráfica usa una prueba fija independiente.')}</p>
 <div class="la-select"><label>${series}<select id="la-series">${history.map((v) => `<option value="${v.series}" ${v === r ? 'selected' : ''}>${v.series} · ${labels[v.plan]}${v.low ? ' · ' + low : ''}</option>`).join('')}</select></label>
 <label>${t('Vergleich', 'Compare with', 'Comparer avec', 'Comparar con')}<select id="la-against">${controls.map((k) => `<option value="${k}" ${against === k ? 'selected' : ''}>${labels[k]}</option>`).join('')}</select></label></div>
 ${r.course ? `<small>${t('Ausgangsmodell', 'Parent', 'Modèle de départ', 'Modelo de partida')} ${r.course.parent} · ${t('Übungsschwerpunkt', 'Training focus', 'Priorité', 'Prioridad')} ${labels[r.course.focus]} · ${fmt(r.course.practices)} ${t('eigene Versuche', 'exploration fights', 'essais autonomes', 'intentos autónomos')}</small>` : ''}
 <div class="la-lead"><strong>${notes[r.plan]}</strong><span>${hunt ? t('Bewegungsversuch · ohne Schaden', 'Movement trial · no damage', 'Test de déplacement · sans dégâts', 'Prueba de movimiento · sin daño') : r.training ? fmt(r.training) + ' ' + t('Trainingskämpfe', 'training fights', 'combats d’entraînement', 'combates de entrenamiento') : t('Prüfung ohne Nachtraining', 'No retraining', 'Sans réentraînement', 'Sin reentrenar')} · ${fmt(count)} ${hunt ? t('Jagden', 'Chases', 'Poursuites', 'Persecuciones') : t('Prüfkämpfe', 'test fights', 'combats de test', 'combates de prueba')}</span></div>
 <div class="la-grid">${summary.map(card).join('')}</div>
 <small>${hunt ? t('Grün zeigt die Fangquote, Gold den Vergleich.', 'Green shows the catch rate and gold the comparison.', 'Le vert indique le taux de capture et l’or la référence.', 'El verde indica la tasa de captura y el oro la referencia.') : t('Grün zeigt die Siegquote, der goldene Strich den Vergleich. Auch in gewonnenen Kämpfen können Figuren fallen.', 'Green shows the win rate, gold marks the comparison. A fighter can fall even in a victory.', 'Le vert indique le taux de victoire, l’or le point de comparaison. Un combattant peut tomber même en cas de victoire.', 'El verde indica el porcentaje de victorias y el oro la referencia. Puede haber bajas incluso al ganar.')}</small>
 ${
   more.length || measures.length
     ? `<details><summary>${t('Messwerte und Teilgruppen', 'Metrics and subgroups', 'Mesures et sous-groupes', 'Métricas y subgrupos')}</summary>
 <div class="la-metrics"><div><span>${runs} · ${fmt(count)}</span><b>${model}</b><b>${labels[against]}</b></div>${measures.map((k) => `<div><span>${labels[k]}</span><b>${total(summary, k)}</b><b>${total(summary.map(compare), k)}</b></div>`).join('')}</div>
 <div class="la-grid">${more.map(card).join('')}</div></details>`
     : ''
 }</details>`
  root.querySelector('.la-archive details')?.toggleAttribute('open', !!metrics)
  root.hidden = false
  renderTrend(root.querySelector('.la-trend'), history, lang, t, labels, series)
  if (options) root.querySelector('.la-options').open = true
}
root.addEventListener('change', (e) => {
  if (e.target.id === 'la-series') {
    active = Number(e.target.value)
    against = null
  } else if (e.target.id === 'la-against') against = e.target.value
  else return
  draw()
  document.getElementById(e.target.id).focus({ preventScroll: true })
})
async function refresh() {
  if (document.hidden) return
  try {
    const res = await fetch('/api/lernarena', { cache: 'no-cache', signal: AbortSignal.timeout(10000) })
    if (!res.ok) return
    const data = await res.json()
    if (!data.length || history.length === data.length) return
    const latest = active === history[0]?.series
    const expanded = root.querySelector('.la-archive')?.open
    if (latest && !expanded && !root.contains(document.activeElement)) {
      active = null
      against = null
    }
    history = data
    draw()
  } catch {
    /* Keep the last complete report while offline. */
  }
}
refresh()
setInterval(refresh, 60000)
document.addEventListener('visibilitychange', refresh)
