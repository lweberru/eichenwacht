import { questHint, crownTier } from './finds.js'
import { gear, places, qualities, statText, requirements } from './gear.js'
import { art } from './itemArt.js'
import { chapterFor, objective, speakerFor, goalSpeaker, firstPost } from './questTargets.js'
import { chapters, court, endings, invitation } from './crown.js'
import { dist } from './world.js'
import { describe, residents } from './quests.js'
import { venues } from './provinces.js'
function directions(p, goal) {
  const id = goalSpeaker(p)
  const from =
    residents.find((n) => n.id === id)?.name || venues.find((v) => v.id === id)?.title || 'Erzähler'
  return from + ' · ' + goal
}
const heading = '<small>Hauptgeschichte · Die achte Glocke</small>'
// The journal can read an assignment before the player reaches the speaker.
// Dialogue and the result of a hunt or riddle stay hidden until the encounter.
export function royalGift(p,second=false) {
  const gift = gear[second ? p.gift : p.crown.gift]
  const title = second ? 'Andenken' : 'Königsgabe'
  const tier = second ? 4 : crownTier
  if (gift)
    return '<p class="royal-gift">' + art(gift.id) + title+' erhalten · ' + gift.name + '</p>'
  const choices = Object.values(gear).filter((v) => v.tier === tier)
  return (
    '<section class="royal-choice"><h3>'+title+' wählen</h3><p>' +
    qualities[tier].name +
    ' · Wähle genau ein Stück für deine Figur. Du kannst es auch später im Auftragsbuch abholen. Die Ränge gelten erst beim Anlegen.</p><div class="royal-grid">' +
    choices
      .map(
        (v) =>
          '<button data-op="'+(second?'claimVoyage':'claimCrown')+'" data-item="' +
          v.id +
          '">' +
          art(v.id) +
          '<span><strong>' +
          v.name +
          '</strong><small>' +
          places[v.place] +
          ' · ' +
          statText(v) +
          '</small><small>' +
          requirements(v) +
          (v.set ? ' · ' + v.set.name : '') +
          '</small></span></button>',
      )
      .join('') +
    '</div></section>'
  )
}
export function crownLink(p, read) {
  const i = p.crown?.stage || 0,
    c = chapterFor(p)
  return (
    '<button class="story-link" data-go="chronicle">' +
    heading +
    '<strong>' +
    (c
      ? i + 1 + ' / ' + chapters.length + ' · ' + c.title
      : p.honor + (p.crown.gift ? '' : ' · Königsgabe wählen')) +
    '</strong>' +
    (c && read ? '<span class="goal">' + directions(p, c.goal) + '</span>' : '') +
    '</button>' +
    (c && read ? read(goalSpeaker(p), c.goal) : '')
  )
}
export function chroniclePanel(p, id, button, read, people = []) {
  const i = p.crown?.stage || 0,
    c = chapterFor(p),
    guest = court.find((n) => n.id === id && dist(p, n) < 2.9)
  let html = guest
    ? '<h3>' + guest.name + ' · ' + guest.job + '</h3>' + button('Freies Gespräch', 'dialogue', id)
    : ''
  if (!c) {
    const final = endings[p.crown.ending]
    html +=
      '<article class="chapter">' +
      heading +
      '<h3>' +
      final.title +
      '</h3><p>Erzähler · ' +
      final.line +
      '</p>' +
      read('chronist', final.line) +
      '<strong>Abgeschlossen · Kronenornat erhalten</strong></article>' +
      royalGift(p) +
      '<button data-go="wardrobe">Kronenornat anlegen</button>'
  } else {
    const { place, ready: close, progress, tip, coords = '' } = objective(p, people, c)
    const actor = c.who || c.person ? place : null
    const letter = i === 0 && !p.room?.royal && !p.royalRide
    if (i === 0 && !p.room?.royal) {
      html +=
        '<article class="chapter invitation"><small>Startauftrag · Einladung des Königs</small><h3>Eine Fahrt nach Goldhain</h3>'
      if (letter)
        html +=
          '<p>Bote Kuno hat dir einen Brief zugesteckt.</p><blockquote>' +
          invitation +
          '</blockquote>' +
          read('kuno', invitation) +
          '<p>Betritt die Poststation nordwestlich des Brunnens in Lichtfurt und wähle im Fahrplan Goldhain. Du kannst auch direkt zum Schloss gehen.</p>'
      if (p.room?.venue === firstPost().id) html += '<button data-go="map">Fahrplan öffnen</button>'
      html +=
        '<p>Gehe in Goldhain zum rot beflaggten Schloss im Nordwesten. Tritt am Südtor ein und sprich im Norden des Saals mit König Aldren.</p></article>'
    }
    html +=
      '<article class="chapter">' +
      heading +
      '<h3>' +
      (i + 1) +
      ' / ' +
      chapters.length +
      ' · ' +
      c.title +
      '</h3><p>' +
      (close || letter ? c.goal : directions(p, c.goal)) +
      '</p><strong>' +
      coords +
      '</strong>'
    if (!close && !letter) html += read(goalSpeaker(p), c.goal)
    if (progress) html += '<p>Siege ' + progress + ' · ' + tip + '</p>'
    if (c.hunt)
      html +=
        '<p>Nur Siege im markierten Gebiet zählen. Teammitglieder im selben Kapitel helfen einander bis 18 m Entfernung.</p>'
    if (c.cost) html += '<p>Benötigt · ' + describe(c.cost) + '</p>'
    html +=
      '<p class="loot-hint">' +
      (i === chapters.length - 1
        ? 'Garantierte Königsgabe · ' + qualities[crownTier].name + ' · Freie Wahl'
        : questHint('story')) +
      '</p>'
    if (close) {
      html +=
        '<blockquote>' +
        (actor ? '<strong>' + actor.name + '</strong><br>' : '') +
        c.line +
        '</blockquote>' +
        read(speakerFor(c), c.line)
      if (c.reward)
        html +=
          '<p>Lohn · ' +
          describe(c.reward) +
          (i === chapters.length - 1 ? ' · Kronenornat' : '') +
          '</p>'
      html += (c.choices || [c.action])
        .map(
          (v, n) =>
            '<button data-op="chapter" data-step="' + i + '" data-item="' + n + '">' + v + '</button>',
        )
        .join(' ')
    } else if (c.site)
      html += '<p>Gehe bis an das Bauwerk und wähle „Untersuchen“ oder öffne dieses Kapitel erneut.</p>'
    html += '</article>'
  }
  if (p.room?.venue)
    html += '<button data-go="map">Zurück zum Tresen</button> ' + button('Ins Freie', 'exit')
  if (p.room?.royal) html += button('Zum Schlosshof', 'exit')
  html += ' <button data-go="quests">Auftragsbuch<span class="key-hint"> · J</span></button>'
  for (let n = i - 1; n >= 0; n--) {
    if (p.crown?.original && n >= 8 && n < chapters.length - 1) continue
    const past = chapterFor(p, n)
    html +=
      '<details><summary>✓ ' +
      past.title +
      '</summary><p>' +
      past.line +
      '</p>' +
      read(speakerFor(past), past.line, false) +
      '</details>'
  }
  return html
}
