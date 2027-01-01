import { t, addPhrases } from './i18n.js'
import { along, gap, bindCrossings } from './drawbridges.js'

const messages = [
  ['Brücke räumen! Öffnung in','Clear the bridge! Opening in','Libérez le pont ! Ouverture dans','¡Despeja el puente! Apertura en'],
  ['Brücke offen · Im Wasser zum Ufer schwimmen','Bridge open · Swim to shore if in the water','Pont ouvert · Si tu es dans l’eau, nage vers la rive','Puente abierto · Si estás en el agua, nada a la orilla'],
  ['Boot wartet · Durchfahrt in','Boat waiting · Passage in','Bateau en attente · Passage dans','Barco en espera · Paso en'],
  ['Durchfahrt frei','Clear to pass','Passage libre','Paso libre'],
  ['Brücke schließt','Bridge closing','Fermeture du pont','El puente se cierra'],
]
for (const [i,lang] of ['en','fr','es'].entries()) addPhrases(Object.fromEntries(messages.map(a => [a[0],a[i+1]])),lang)

export function bridgeNotice(state) {
  bindCrossings(state.ice,state.crossings)
  const p = state.me
  const b = !p.room && !p.trip && !p.death && state.crossings?.find(q =>
    Math.abs(along(q,p)) <= q.halfLen+5 && Math.abs(gap(q,p)) <= (p.boat?16:6))
  const el = document.getElementById('bridge-notice')
  el.hidden = !b
  if (!b) return
  const ms = b.opens - state.now + (p.boat ? 1000 : 0)
  const id = b.closing ? 4 : p.boat ? (ms > 0 ? 2 : 3) : (ms > 0 ? 0 : 1)
  const text = t(messages[id][0]) + (id===0 || id===2 ? ' '+Math.ceil(ms/1000)+' s' : '')
  if (el.textContent !== text) el.textContent = text
}
