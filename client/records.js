import { localWeather } from './climate.js'
import { word } from './community.js'
import { decimal, skillValue } from './progression.js'
import { karmaText } from './justice.js'
import { activated } from './labyrinth.js'
import { restProblem, campChance, atFire } from './survival.js'
import { town, weatherNames } from './world.js'

export function floorStatus(p, d) {
  return (
    'Ebene ' +
    d.floor +
    ' / ' +
    d.total +
    ' · Siegel ' +
    d.seals.filter((_, i) => activated(p, d.x, i)).length +
    ' / ' +
    d.seals.length
  )
}
export function dungeonGuide(p, d, guided = false) {
  const coords = ([x, z]) => 'X ' + (d.x + x) + ' · Z ' + z
  return (
    '<h3>' +
    d.hall +
    ' · ' +
    d.threat +
    '</h3><p>' +
    floorStatus(p, d) +
    '</p>' +
    d.seals
      .map(
        (seal, i) =>
          '<div class="row"><strong>' +
          (activated(p, d.x, i) ? '✓' : '◇') +
          ' ' +
          seal[2] +
          '</strong><small>' +
          coords(seal) +
          '</small></div>',
      )
      .join('') +
    '<p>Aktiviere alle Siegel. Sie zählen für dein Team auf dieser Ebene. ' +
    (d.stair
      ? 'Abstieg bei ' + coords(d.stair)
      : 'Besiege den ' +
        (d.packs.some(([k]) => k === 'colossus' || k === 'astralLord') ? 'Endboss' : 'Kronenwächter') +
        ' und öffne den Kronenschatz bei ' +
        coords(d.vault) +
        ' mit einem Dietrich') +
    '.</p>' +
    ((d.shrines?.length || d.inscriptions?.length)
      ? '<p>Entdeckungen · ' +
        [
          ...(d.shrines || []).map((s) => 'Heilquelle ' + s[2] + ' (' + coords(s) + ')'),
          ...(d.inscriptions || []).map((t) => 'Inschrift ' + t[2] + ' (' + coords(t) + ')'),
        ].join(' · ') +
        '</p>'
      : '') +
    (guided
      ? '<p>Orange Zellentore kosten einen Dietrich. Grüne Tore sind offen.</p>'
      : '<p>Orange Zellentore kosten einen Dietrich. Grüne Tore sind offen. Am Eingang wartet ein Rettungsauftrag.</p>') +
    '<p>Weiche leuchtenden Kreisen aus. ' +
    (d.ice ? 'Frost verlangsamt dich. ' : '') +
    'Im Süden führt der türkis markierte Weg zurück. Der Vorraum ist geschützt.</p>'
  )
}
export function leaderboard(rows, p) {
  if (!rows) return '<p>Die Rangliste wird geladen …</p>'
  return (
    '<div class="options"><strong>' +
    rows.length +
    ' Figuren</strong><button data-op="ranking">Aktualisieren</button></div><p>Ein Fertigkeitsrang bringt einen Punkt, ein Zehntel 0,1 Punkte. Jeder bekannte Spruch bringt 12 Punkte. Je Gütestufe zählt die aktive Waffe 15 Punkte, Brust und Schild je 6, die übrigen neun Rüstungs- und Schmuckplätze je 2. Zusammen sind das bis zu 225 Punkte. Karma zeigt den Ruf, zählt aber nicht zur Punktzahl.</p><div class="scores"><div><b>Platz</b><b>Figur</b><b>Karma</b><b>Können</b><b title="Ausrüstung">Ausr.</b><b>Magie</b><b>Gesamt</b></div>' +
    rows
      .map(
        (q) =>
          '<div class="' +
          (p.name === q.name ? 'mine' : '') +
          '"><b>' +
          q.place +
          '</b><span><i class="' +
          (q.online ? 'lit' : '') +
          '"></i>' +
          q.name + (q.communityTitle?' · '+word(q.communityTitle):'') +
          (q.automated ? ' · KI' : '') +
          '</span><span class="' +
          (q.karma < 0 ? 'outlaw' : 'virtue') +
          '">' +
          karmaText(q.karma) +
          '</span><span>' +
          decimal(q.ability) +
          '</span><span>' +
          q.gear +
          '</span><span>' +
          q.magic +
          '</span><strong>' +
          decimal(q.total) +
          '</strong></div>',
      )
      .join('') +
    '</div><small>Grün · in der Welt &nbsp; Grau · abgemeldet</small>'
  )
}
export function restKey({ me: p, weather, now, campError }) {
  return [
    campError,
    town(p)?.name,
    restProblem(p, now),
    atFire(p, now),
    skillValue(p, 'firemaking'),
    p.bag.wood,
    weather,
  ]
}
export function restPanel({ me: p, weather, now, campError }, button) {
  if (p.trip) return '<p>Sicher unterwegs nach ' + p.trip.name + '.</p>'
  if (p.room?.venue) return button('Rasten & Figur wechseln', 'sleep')
  if (p.room)
    return p.room.royal
      ? button('Im Schloss rasten', 'sleep')
      : '<p>Zum Schlafen brauchst du ein freies Bett und einen Ofen.</p><button data-go="home">Heim & Schlafen</button>'
  const safe = town(p)
  if (safe)
    return (
      '<h3>Rasten in ' +
      safe.name +
      '</h3><p>Im Dorf kannst du jederzeit sicher unterbrechen.</p>' +
      button('Schlafen & Figur wechseln', 'sleep')
    )
  const issue = restProblem(p, now)
  const nearby = atFire(p, now)
  const wood = p.bag.wood || 0
  // Keep ignition and sleep in separate columns, even after the guide scrolls.
  const info = nearby
    ? '<p>Dein Feuer brennt noch <strong id="embers"></strong>. Bleibe zum Schlafen im Umkreis von 3 m.</p>'
    : '<p>' + localWeather(p, weather, weatherNames) + ' · ' + campChance(p, weather) + ' % Erfolg · ' +
      wood + ' <span>Holz im Gepäck</span></p>' +
      (campError ? '<p class="risk" role="alert">' + campError + '</p>' : '') +
      (wood < 2
        ? '<p class="risk">Du brauchst 2 Holz für das Lagerfeuer. Fälle einen Baum mit mehreren Hieben.</p>'
        : '<p>Jeder Versuch kostet 2 Holz. Das Feuer brennt 3 Minuten.</p>')
  return (
    '<h3>Lager · Feuermachen ' + decimal(skillValue(p, 'firemaking')) + '</h3>' +
    (issue
      ? '<p class="risk">' + issue + '</p>'
      : '<div class="camp-status">' + info + '<div class="camp-actions">' +
        (nearby
          ? '<strong role="status">Feuer brennt</strong>' + button('Schlafen & Figur wechseln', 'sleep')
          : button('Lagerfeuer entzünden', 'camp')) +
        '</div></div>') +
    '<p class="risk">Ohne Schlaf bleibt deine Figur nach dem Trennen in der Welt. Sie kann angegriffen werden. Übung und Erholung pausieren.</p>'
  )
}
