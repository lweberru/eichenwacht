import { arts } from './martial.js'
import { activeSchool } from './martialRack.js'
import { binding, shortcut } from './bindings.js'
import { runeTapSlop } from './touch.js'
import { slotKey } from './keyboard.js'
import { spells } from './world.js'

// Use one pointer for mouse, pen or thumb. Capture only after leaving the tap
// threshold, even if an incoming snapshot replaces the original inventory row.
export function kitDrag(bar, read, send, notice, move, putOn, removeSpell, isEditing = () => false) {
  let drag, suppress
  function begin(e) {
    suppress = null
    if (drag || e.button !== 0 || !read() || e.target.closest('dialog') || e.target.closest('[data-rack-remove]'))
      return
    const el =
      e.target.closest(
        '[data-kit],#bar [data-act],.key-slots [data-slot],[data-drag],[data-pin],[data-choice-key]',
      ) ||
      (e.target.closest('.art') && e.target.closest('.row')?.querySelector('[data-pin]'))
    if (!el || el.disabled) return
    const from = Number(el.dataset.slot || el.dataset.act)
    const key = from ? binding(read(), from) : el.dataset.drag || el.dataset.pin || el.dataset.choiceKey
    if (!el.dataset.kit && !shortcut(read(), key)) return
    const src = el.closest('.row') || el
    const rawSpell = el.dataset.rune || (Object.hasOwn(spells, key) || Object.hasOwn(arts, key) ? key : null)
    drag = {
      group: activeSchool(read()),
      source: el,
      slop: e.pointerType === 'touch' && el.dataset.rune && !isEditing() ? runeTapSlop : 8,
      kit: el.dataset.kit,
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      from,
      key,
      spell: rawSpell,
      fromRack: !!el.dataset.rune,
      image: src.querySelector('.art')?.cloneNode(true),
    }
  }
  function inside(el, e) {
    const b = el.getBoundingClientRect()
    return e.clientX >= b.left && e.clientX < b.right && e.clientY >= b.top && e.clientY < b.bottom
  }
  function target(e) {
    const over = document.elementFromPoint(e.clientX, e.clientY)
    if (drag.kit) return over?.closest('#panel.armory [data-place]')
    const editor = over?.closest('#panel.shortcuts [data-slot]')
    if (editor) return editor
    if (inside(bar, e)) return Array.from(bar.children).find((el) => inside(el, e))
    if (drag.spell)
      return over?.closest('[data-rune]') || over?.closest('[data-rack-drop]') || over?.closest('.rack-group')
  }
  function track(e) {
    if (drag?.id !== e.pointerId) return
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < drag.slop) return
      document.body.setPointerCapture(e.pointerId)
      const g = (drag.ghost = document.createElement('div'))
      g.className = 'kit-ghost'
      g.append(drag.image || shortcut(read(), drag.key).title)
      document.body.append(g)
      const box = document.querySelector('#panel').getBoundingClientRect(),
        belt = bar.getBoundingClientRect()
      const cut =
        box.left < belt.right && box.right > belt.left ? Math.max(0, box.bottom - belt.top + 5) : 0
      document.body.style.setProperty('--kit-cut', cut + 'px')
      if (!drag.kit) document.body.classList.add('kit-moving')
      drag.source.classList.add('kit-held')
    }
    drag.ghost.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)'
    drag.to?.classList.remove('kit-over')
    drag.to = target(e)
    drag.to?.classList.add('kit-over')
  }
  function finish(e) {
    if (e.type === 'lostpointercapture' && e.target !== document.body) return
    if (!drag || (e.pointerId != null && e.pointerId !== drag.id)) return
    const d = drag
    if (d.ghost && e.type === 'pointerup') d.destination = target(e)
    drag = null
    if (!d.ghost) return
    document.body.classList.remove('kit-moving')
    document.body.style.removeProperty('--kit-cut')
    d.source.classList.remove('kit-held')
    d.to?.classList.remove('kit-over')
    d.ghost.remove()
    if (e.type !== 'pointerup') return
    suppress = { x: e.clientX, y: e.clientY, until: performance.now() + 400 }
    if (d.group !== activeSchool(read())) return
    if (d.kit) {
      if (d.destination) putOn(d.kit, d.destination.dataset.place)
      return
    }
    const slot = Number(d.destination?.dataset.slot || d.destination?.dataset.act)
    if (d.spell && d.destination?.dataset.rune) return move(d.spell, d.destination.dataset.rune)
    if (d.spell && (d.destination?.dataset.rackDrop || d.destination?.dataset.rackCat))
      return move(d.spell, 'cat:' + (d.destination.dataset.rackDrop || d.destination.dataset.rackCat))
    if (d.fromRack && !d.destination && !slot && isEditing() && removeSpell) return removeSpell(d.spell)
    if (!slot || slot === d.from) return
    if (d.from) send({ op: 'swapKeys', from: d.from, to: slot })
    else send({ op: 'bind', item: d.key, slot })
    notice(shortcut(read(), d.key).title + ' · ' + slotKey(slot))
  }
  document.addEventListener('pointerdown', begin, true)
  document.addEventListener('pointermove', track, true)
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
    document.addEventListener(name, finish, true)
  window.addEventListener('blur', finish)
  document.addEventListener(
    'click',
    (e) => {
      if (!suppress || !e.detail || performance.now() > suppress.until) return
      if (Math.hypot(e.clientX - suppress.x, e.clientY - suppress.y) > 12) return
      e.stopImmediatePropagation()
      e.preventDefault()
      suppress = null
    },
    true,
  )
}
