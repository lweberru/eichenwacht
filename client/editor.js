import { confirmText as confirm } from './i18n.js'
import { dungeonSize } from './deepWings.js'
import { ORIGIN } from './land.js'
import { surface, ready } from './chart.js'
import { zones as towns } from './provinces.js'
import { SIZE, objects } from './world.js'
import { floors as depths, depthAt, species } from './depths.js'
export function editor(root, points, transmit, selected, area) {
  const q = (s) => root.querySelector(s)
  const container = q('#editor')
  container.innerHTML = `
 <div class="topline"><h2>Spawnpunkte</h2><button type="button" data-do="admin">Zurück</button></div>
 <div class="editgrid">
 <div><select id="spawn-area" aria-label="Karte"><option>Oberfläche</option>${depths.map((d) => '<option>' + d.name + '</option>').join('')}</select>
 <canvas id="spawnmap" width="650" height="650"></canvas>
 <p>Klicke auf die Karte, um den Punkt zu setzen oder zu verschieben. Grün markiert Schutzzonen.</p></div>
 <div><select id="point" aria-label="Spawnpunkt"></select>
 <form id="spawn">
 <label>Kreatur<select name="type">${Object.entries(species)
   .map(([k, v]) => '<option value="' + k + '">' + v.name + '</option>')
   .join('')}</select></label>
 <div class="pair"><label>X<input required type="number" step="any" name="x"></label>
 <label>Z<input required type="number" step="any" name="z"></label></div>
 <div class="pair"><label>Anzahl<input required type="number" min="1" max="8" name="count"></label>
 <label>Respawn in s<input required type="number" min="5" max="3600" name="seconds"></label></div>
 <button type="submit" class="primary">Speichern</button>
 <button id="remove" type="button">Löschen</button><button type="button" id="newpoint">Neu</button>
 </form></div></div><p>Änderungen ersetzen die zugehörigen Kreaturen sofort. Pro Punkt sind 1–8 Kreaturen und 5–3600 Sekunden bis zur Rückkehr möglich.</p>`
  const map = q('#spawnmap'),
    c = map.getContext('2d'),
    list = q('#point'),
    form = q('#spawn'),
    fields = form.elements
  const current = () => points.find((p) => p.id === list.value)
  const active = () => depths[q('#spawn-area').selectedIndex - 1]
  let scale, origin
  function draw() {
    const d = active()
    scale = 325 / (d ? dungeonSize / 2 : SIZE)
    origin = d?.x ?? ORIGIN
    const X = (x) => 325 + (x - origin) * scale,
      Z = (z) => 325 + (z - (d ? 0 : ORIGIN)) * scale
    const dot = (x, z, r, col) => {
      c.fillStyle = col
      c.beginPath()
      c.arc(X(x), Z(z), r, 0, Math.PI * 2)
      c.fill()
    }
    c.fillStyle = d ? '#121420' : '#35554a'
    c.fillRect(0, 0, 650, 650)
    if (d) {
      for (const [x, z, w, h] of d.rooms) {
        c.fillStyle = z === 24 ? '#448067' : '#56556b'
        c.fillRect(X(origin + x - w), Z(z - h), 2 * w * scale, 2 * h * scale)
      }
    } else {
      surface(c, X, Z, scale)
      for (const t of towns) dot(t.x, t.z, t.r * scale, '#69c77c')
      for (const o of objects) if (o.r) dot(o.x, o.z, o.r * scale, '#11262b88')
    }
    for (const p of points) if (depthAt(p) === d) dot(p.x, p.z, d ? 7 : 3.3, '#ec9a6e')
    const x = +fields.x.value,
      z = +fields.z.value
    dot(x, z, 11, '#231320')
    dot(x, z, 8, '#ffe07d')
    c.strokeStyle = '#fff7c0'
    c.lineWidth = 2
    c.beginPath()
    c.arc(X(x), Z(z), 17, 0, Math.PI * 2)
    c.stroke()
  }
  function choose() {
    const p = current() || {
      type: 'wolf',
      x: active()?.x ?? 0,
      z: active() ? 5 : 40,
      count: 1,
      seconds: 35,
    }
    for (const k of ['type', 'x', 'z', 'count', 'seconds']) fields[k].value = p[k]
    q('#remove').disabled = !p.id
    q('#spawn button.primary').textContent = p.id ? 'Änderung speichern' : 'Punkt anlegen'
    q('#account-error').textContent = ''
    draw()
  }
  function filter(id = '') {
    list.replaceChildren(new Option('+ Neuer Spawnpunkt', ''))
    for (const p of points.filter((p) => depthAt(p) === active()).sort((a, b) => a.z - b.z || a.x - b.x))
      list.add(
        new Option(
          p.count + ' × ' + species[p.type].name + ' · ' + Math.round(p.x) + ' / ' + Math.round(p.z),
          p.id,
        ),
      )
    list.value = id
    choose()
  }
  const p = points.find((p) => p.id === selected)
  q('#spawn-area').selectedIndex = p ? depths.indexOf(depthAt(p)) + 1 : area
  q('#spawn-area').onchange = () => filter()
  list.onchange = choose
  q('#newpoint').onclick = () => filter()
  map.onclick = (e) => {
    const r = map.getBoundingClientRect()
    fields.x.value = +(origin + (((e.clientX - r.left) / r.width) * 650 - 325) / scale).toFixed(1)
    fields.z.value = +(
      (active() ? 0 : ORIGIN) +
      (((e.clientY - r.top) / r.height) * 650 - 325) / scale
    ).toFixed(1)
    draw()
  }
  form.oninput = draw
  form.onsubmit = (e) => {
    e.preventDefault()
    e.stopPropagation()
    transmit({
      op: 'admin',
      action: 'spawn',
      id: list.value,
      version: current()?.version || 0,
      type: fields.type.value,
      x: +fields.x.value,
      z: +fields.z.value,
      count: +fields.count.value,
      seconds: +fields.seconds.value,
    })
  }
  q('#remove').onclick = () => {
    if (current() && confirm('Diesen Spawnpunkt und alle zugehörigen Kreaturen löschen?'))
      transmit({ op: 'admin', action: 'removeSpawn', id: list.value, version: current().version || 0 })
  }
  filter(p?.id)
  ready(() => {
    if (map.isConnected) draw()
  })
}
