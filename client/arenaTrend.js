// Frozen course v1, re-run on archived weights. 5, 6, 8 and 9 had no new player network.
const keys = ['solo', 'group', 'champion', 'intact', 'melee', 'ranged', 'magic']
const sizes = [384, 192, 192, 768, 240, 96, 48]
const archive = [
  [0, 325, 191, 163, 667, 231, 68, 26],
  [1, 329, 192, 160, 671, 232, 67, 30],
  [2, 332, 192, 163, 676, 234, 68, 30],
  [3, 328, 192, 162, 680, 230, 70, 28],
  [4, 332, 192, 159, 680, 232, 69, 31],
  [7, 372, 192, 170, 732, 232, 93, 47],
]
const rules = [353, 186, 157, 675, 223, 88, 42]
export function milestones(history) {
  return archive
    .concat(history.filter((v) => v.course).map((v) => [v.series, ...keys.map((k) => v.course[k])]))
    .sort((a, b) => a[0] - b[0])
}
const colors = ['#83e3c9', '#ccb2ff', '#ffbf70', '#8cbfff', '#f39eb3', '#deed90', '#f8e6c6']
const initial = [0, 3, 2]
const selected = new Set(initial)
let resize
export function renderTrend(root, history, lang, t, labels, series) {
  const points = milestones(history)
  const last = points.at(-1),
    first = points[0]
  const fixed = t('Bisherige Spiel-KI', 'Current game AI', 'IA actuelle du jeu', 'IA actual del juego')
  const names = [
    labels.solo,
    labels.group,
    labels.champion,
    t('Sieg ohne Verluste', 'Win without losses', 'Victoire sans perte', 'Victoria sin bajas'),
    t('Nahkampf solo', 'Solo melee', 'Mêlée en solo', 'Cuerpo a cuerpo en solitario'),
    t('Fernkampf solo', 'Solo ranged', 'Tir en solo', 'A distancia en solitario'),
    labels.soloMage,
  ]
  const pct = (v, n) => (v / n).toLocaleString(lang, { style: 'percent', maximumFractionDigits: 1 })
  const caption = t(
    'Siegquote je Modell auf demselben Parcours mit 768 Kämpfen. Die Gegner bleiben gleich.',
    'Win rates on the same 768 fights for every model. Opponents stay fixed.',
    'Taux de victoire de chaque modèle sur les mêmes 768 combats, avec des adversaires fixes.',
    'Victorias de cada modelo en los mismos 768 combates, con rivales fijos.',
  )
  const hunt = history.find((r) => r.plan === 'hunt')
  const hunts = (name) => {
    const rows = hunt.rows.filter((v) => v.name === name)
    return pct(
      rows.reduce((sum, v) => sum + v.won, 0),
      rows.reduce((sum, v) => sum + v.n, 0),
    )
  }
  const chases = history.filter((r) => Number.isInteger(r.course?.chase)).reverse()
  const catchRates = hunt
    ? [
        hunt.rows.filter((r) => r.name === 'net').reduce((n, r) => n + r.won, 0),
        ...chases.map((r) => r.course.chase),
      ]
    : []
  const chasePoints = catchRates.map((v, i) => [(100 * i) / Math.max(1, catchRates.length - 1), 100 - v / 9])
  const latest = history.find((r) => r.course)
  const status =
    latest &&
    {
      improved: t(
        'Als neue Laborbasis gewählt',
        'Selected as lab baseline',
        'Retenu comme référence',
        'Elegido como referencia',
      ),
      balance: t('Balance prüfen', 'Review balance', 'Équilibrage à vérifier', 'Revisar equilibrio'),
      uncertain: t(
        'Vorsprung nicht gesichert',
        'No conclusive improvement',
        'Progrès incertain',
        'Mejora no concluyente',
      ),
    }[latest.course.reason]
  const expanded = root.querySelector('.la-options')?.open
  root.innerHTML = `
    <div class="la-top"><span>${caption}</span><b>${series} ${last[0]}</b></div>
    <div class="la-totals"></div>
    <div class="la-plot"></div>
    <div class="la-x">${series} · ${t('Nur neue Modelle', 'New models only', 'Nouveaux modèles uniquement', 'Solo modelos nuevos')}</div>
    ${latest ? `<small class="la-note">${series} ${latest.series} · ${status} · ${t('Laborbasis', 'Lab baseline', 'Référence', 'Referencia')} ${latest.course.advance ? latest.series : latest.course.parent}</small>` : ''}
    <details class="la-options" ${expanded ? 'open' : ''}><summary>${t('Weitere Linien', 'More lines', 'Autres courbes', 'Más líneas')}</summary>
    <div>${[...initial, 1, 4, 5, 6].map((i) => `<label style="--c:${colors[i]}"><input type="checkbox" value="${i}" ${selected.has(i) ? 'checked' : ''}>${names[i]}</label>`).join('')}</div></details>
    ${
      hunt
        ? `<div class="la-hunt"><strong>${labels.hunt} · ${series} ${chases.at(-1)?.series ?? hunt.series}</strong>
    <span>${t('In 8 Sekunden in Schlagweite', 'Within reach in 8 seconds', 'À portée en 8 secondes', 'A su alcance en 8 segundos')} <b>${pct(catchRates.at(-1), 900)}</b></span>
    <small>${t('Gleiche 900 Fluchtwege', 'Same 900 escape routes', 'Les mêmes 900 parcours', 'Las mismas 900 rutas')} · ${t('Verfolgung nach Regeln', 'Rule-based pursuit', 'Poursuite classique', 'Persecución clásica')} ${hunts('teacher')} · ${series} 8 · ${hunts('net')}</small>
    ${chases.length ? `<svg width="100%" height="46" viewBox="-3 0 106 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${chasePoints.map((v) => v.join(',')).join(' ')}" fill="none" stroke="#ccb2ff" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>` : ''}</div>`
        : ''
    }`
  const plot = root.querySelector('.la-plot'),
    legend = root.querySelector('.la-totals')
  const checks = Array.from(root.querySelectorAll('input'))
  function draw() {
    const indices = Array.from(selected)
    for (const c of checks) c.disabled = c.checked && selected.size === 1
    const width = Math.max(235, plot.clientWidth),
      h = width < 480 ? 205 : 245
    const x = (i) => 42 + (i * (width - 60)) / (points.length - 1)
    const rate = (p, k) => (p[k + 1] / sizes[k]) * 100
    const min = Math.min(...indices.map((k) => Math.min(...points.map((p) => rate(p, k)))))
    const step = min >= 80 ? 5 : min >= 60 ? 10 : 20
    const floor = Math.max(0, 100 - step * Math.max(4, Math.ceil((100 - min) / step)))
    const y = (v) => 14 + ((100 - v) / (100 - floor)) * (h - 48)
    let grid = ''
    for (let n = floor; n <= 100; n += step)
      grid += `<path d="M37 ${y(n)}H${width - 5}" stroke="#c6d6c42e"/><text x="0" y="${y(n) + 4}">${n}%</text>`
    const stride = Math.ceil((38 * points.length) / (width - 60))
    const axis = points
      .map(([s], i) =>
        i === points.length - 1 || (!(i % stride) && points.length - 1 - i >= stride)
          ? `<text x="${x(i)}" y="${h - 8}" text-anchor="middle">${s}</text>`
          : '',
      )
      .join('')
    const lines = indices
      .map(
        (k) => `<g stroke="${colors[k]}" stroke-width="2.6" fill="none">
      <polyline stroke-linejoin="round" points="${points.map((p, i) => x(i) + ',' + y(rate(p, k))).join(' ')}"/>
      ${points.map((p, i) => (i % stride && i !== points.length - 1 ? '' : `<circle cx="${x(i)}" cy="${y(rate(p, k))}" r="3.6" fill="#13232b"/>`)).join('')}</g>`,
      )
      .join('')
    plot.innerHTML = `<svg width="100%" height="${h}" role="img" aria-label="${caption}">${grid}${axis}${lines}
      <line class="la-guide" y1="5" y2="${h - 30}" stroke="#fff9" stroke-dasharray="3 4"/></svg>
      <input type="range" min="0" max="${points.length - 1}" value="${points.length - 1}" aria-label="${series}">`
    const slider = plot.querySelector('input'),
      guide = plot.querySelector('line')
    function show(i) {
      const p = points[i]
      guide.setAttribute('x1', x(i))
      guide.setAttribute('x2', x(i))
      slider.setAttribute('aria-valuetext', series + ' ' + p[0])
      root.querySelector('.la-top b').textContent = series + ' ' + p[0]
      legend.innerHTML = indices
        .map(
          (k) => `<div style="--c:${colors[k]}"><span>${names[k]}</span>
        <strong>${pct(p[k + 1], sizes[k])}</strong>
        <small>${series} ${first[0]} · ${pct(first[k + 1], sizes[k])} <br> ${fixed} · ${pct(rules[k], sizes[k])}</small></div>`,
        )
        .join('')
    }
    slider.oninput = () => show(+slider.value)
    show(points.length - 1)
  }
  checks.forEach(
    (c) =>
      (c.onchange = () => {
        if (c.checked) selected.add(+c.value)
        else selected.delete(+c.value)
        draw()
      }),
  )
  draw()
  resize?.disconnect()
  let previous = plot.clientWidth
  resize = new ResizeObserver(() => {
    if (previous !== plot.clientWidth) {
      previous = plot.clientWidth
      draw()
    }
  })
  resize.observe(plot)
}
