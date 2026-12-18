import { OrthographicCamera } from './vendor/three.module.min.js'
import { blueprints, layout, movedPiece, placementError } from './estate.js'

// The room is the actual game scene. Project it straight down so dragging
// follows the pointer at any aspect ratio, including from first-person view.
export function roomEditor(state, send) {
  const panel = document.querySelector('#arrange')
  const board = panel.querySelector('section')
  const status = panel.querySelector('output')
  const select = panel.querySelector('select')
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 50)
  camera.rotation.x = -Math.PI / 2
  let id, scale, drag, preview, pieces, room
  const cm = (n) => Math.round(n * 100) / 100
  const current = () => pieces.find((o) => o.key === select.value)
  function message(text, bad = false) {
    status.textContent = text
    status.classList.toggle('bad', bad)
  }
  function bounds(el, o) {
    Object.assign(el.style, {
      left: (o.x - room.x - o.w) * scale + 'px',
      top: (o.z - o.d) * scale + 'px',
      width: 2 * o.w * scale + 'px',
      height: 2 * o.d * scale + 'px',
    })
    el.classList.toggle('chosen', select.value === o.key)
    el.classList.toggle('blocked', !!preview?.error && select.value === o.key)
  }
  function paint() {
    for (const o of pieces) {
      const shape = preview && select.value === o.key ? movedPiece(room, o, preview) : o
      bounds(board.querySelector('[data-piece="' + o.key + '"]'), shape)
    }
  }
  function resize() {
    if (!panel.open) return
    const { w, d } = blueprints[room.size]
    scale = Math.max(1, Math.min((innerWidth - 24) / (2 * w + 1), (innerHeight - 126) / (2 * d + 1)))
    paint()
  }
  function choose(key) {
    preview = drag = null
    select.value = key
    message('Ziehen oder Ziel antippen · Loslassen speichert')
    paint()
  }
  function propose(x, z, turn) {
    const piece = current()
    preview = { x: cm(x), z: cm(z), turn }
    const occupants = state().entities.filter((o) => o.type === 'player')
    preview.error = placementError(room, piece, preview, occupants)
    message(preview.error || piece.title + ' · Platz frei', !!preview.error)
    paint()
  }
  function commit() {
    if (!preview) return
    if (!preview.error) {
      const { x, z, turn } = preview
      const piece = current()
      if (x === cm(piece.x - room.x) && z === cm(piece.z) && turn === piece.turn) {
        message(piece.title + ' · Platz unverändert')
      } else {
        send({ op: 'arrange', house: id, item: select.value, x, z, turn })
        message('Position wird geprüft …')
      }
    }
    preview = null
    paint()
  }
  function local(e) {
    return { x: (e.clientX - innerWidth / 2) / scale, z: (e.clientY - innerHeight / 2) / scale }
  }
  board.onpointerdown = (e) => {
    if (drag || e.button !== 0) return
    e.preventDefault()
    const hit = e.target.closest('[data-piece]')
    if (hit && hit.dataset.piece !== select.value) choose(hit.dataset.piece)
    const p = local(e),
      o = current()
    drag = {
      id: e.pointerId,
      x: hit ? p.x - (preview?.x ?? o.x - room.x) : 0,
      z: hit ? p.z - (preview?.z ?? o.z) : 0,
    }
    board.setPointerCapture(e.pointerId)
    if (!hit) propose(p.x, p.z, preview?.turn ?? o.turn)
  }
  board.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return
    const p = local(e)
    propose(p.x - drag.x, p.z - drag.z, preview?.turn ?? current().turn)
  }
  board.onpointerup = (e) => {
    if (drag?.id !== e.pointerId) return
    drag = null
    commit()
  }
  board.onlostpointercapture = board.onpointercancel = (e) => {
    if (drag?.id === e.pointerId) choose(select.value)
  }
  select.onchange = () => choose(select.value)
  function rotate() {
    const o = current()
    propose(preview?.x ?? o.x - room.x, preview?.z ?? o.z, ((preview?.turn ?? o.turn) + 1) % 4)
    if (!preview.error) commit()
  }
  panel.querySelector('[data-turn]').onclick = rotate
  panel.querySelector('[data-finish]').onclick = () => panel.close()
  panel.onkeydown = (e) => {
    e.stopPropagation()
    if (e.target === select) return
    const step = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowRight: [1, 0], ArrowLeft: [-1, 0] }[e.key]
    if (step) {
      e.preventDefault()
      const o = current()
      propose(
        (preview?.x ?? o.x - room.x) + step[0] * 0.1,
        (preview?.z ?? o.z) + step[1] * 0.1,
        preview?.turn ?? o.turn,
      )
    } else if (e.key === 'Enter' && preview) {
      e.preventDefault()
      commit()
    } else if (e.key.toLowerCase() === 'r') rotate()
  }
  panel.onclose = () => {
    preview = drag = id = null
  }
  window.addEventListener('resize', resize)
  return {
    get active() {
      return panel.open
    },
    close: () => panel.close(),
    open() {
      const { me, homes } = state()
      if (!me.room || !homes.some((h) => h.id === me.room.id && h.owner === me.id)) return
      room = me.room
      pieces = layout(room).filter((o) => o.key)
      if (!pieces.length) return
      id = room.id
      select.replaceChildren()
      board.replaceChildren()
      for (const o of pieces) {
        select.add(new Option(o.title + (o.type === 'bed' ? ' ' + (+o.key.slice(3) + 1) : ''), o.key))
        const el = document.createElement('div')
        el.dataset.piece = o.key
        el.title = o.title
        board.append(el)
      }
      panel.showModal()
      resize()
      choose(pieces.find((o) => o.type !== 'rug')?.key || pieces[0].key)
    },
    update(data) {
      if (!panel.open) return
      if (data.me.room?.id !== id || data.me.death || data.me.jail) return panel.close()
      if (JSON.stringify(data.me.room.positions) !== JSON.stringify(room.positions)) {
        room = data.me.room
        pieces = layout(room).filter((o) => o.key)
        if (!drag) message('Position gespeichert')
        paint()
      }
    },
    error(text) {
      if (panel.open) message(text, true)
    },
    render(renderer, scene, interior, width, height) {
      const x = width / (2 * scale),
        z = height / (2 * scale)
      Object.assign(camera, { left: -x, right: x, top: z, bottom: -z })
      camera.position.set(room.x, 16, 0)
      camera.updateProjectionMatrix()
      const model = interior?.pieces.get(select.value)
      if (model && preview) {
        model.position.set(preview.x, 0.16, preview.z)
        model.rotation.y = (-preview.turn * Math.PI) / 2
      }
      renderer.render(scene, camera)
      if (model && preview) {
        const o = current()
        model.position.set(o.x - room.x, 0, o.z)
        model.rotation.y = (-o.turn * Math.PI) / 2
      }
    },
  }
}
