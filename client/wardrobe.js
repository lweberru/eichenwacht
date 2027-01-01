import { t } from './i18n.js'
import { options, fields, outfits, appearance } from './appearance.js'
import { tailors, dist, town, colors } from './world.js'
import { equipmentView } from './gear.js'
import { hero } from './models.js'
import { avatarRevision, realisticHero, isRealisticReady, onAvatarReady } from './realisticHero.js'
import * as T from './vendor/three.module.min.js'

function randomOption(list) {
  const index = Math.floor(Math.random() * list.length)
  return `<option value="auto" data-roll="${index}">${t('Zufällig')} · ${t(list[index])}</option>`
}

export function atelier(p = {}, random = false) {
  const chosen = appearance(p.look)
  return (
    '<div class="atelier"><div class="mannequin"></div><div class="cuts">' +
    Object.entries(options)
      .map(
        ([field, list]) =>
          '<label>' +
          fields[field] +
          '<select name="' +
          field +
          '">' +
          (random ? randomOption(list) : '') +
          list
            .map(
              (v, i) =>
                '<option value="' +
                i +
                '" ' +
                ((!random || p.look) && chosen[field] === i ? 'selected' : '') +
                '>' +
                v +
                '</option>',
            )
            .join('') +
          '</select></label>',
      )
      .join('') +
    '</div></div><div class="swatches">Akzent ' +
    colors
      .map(
        (c, i) =>
          '<label><input aria-label="' +
          ['Türkis', 'Violett', 'Zinnober', 'Blau', 'Grün'][i] +
          '" type="radio" name="color" value="' +
          i +
          '" ' +
          ((p.color || 0) === i ? 'checked' : '') +
          '><span style="background:' +
          c +
          '"></span></label>',
      )
      .join('') +
    '</div>'
  )
}
// Preserve each roll across model loads, preview updates and saving.
export function rollLook(form, changed) {
  for (const select of form.querySelectorAll('.cuts select')) {
    if (changed && changed !== select) continue
    const option = select.querySelector('[value=auto]')
    if (option && select.value === 'auto') {
      const list = options[select.name]
      option.dataset.roll = Math.floor(Math.random() * list.length)
      option.textContent = t('Zufällig') + ' · ' + t(list[option.dataset.roll])
    }
  }
}
export function readLook(root) {
  const look = Object.fromEntries(
    Object.keys(options).map(field => {
      const select = root.querySelector('[name="' + field + '"]')
      return [field, +(select.value === 'auto' ? select.selectedOptions[0].dataset.roll : select.value)]
    }),
  )
  return { look, color: +root.querySelector('[name=color]:checked').value }
}
let renderer
function previewRenderer() {
  if (!renderer) {
    renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
    // Three restores its internal state first. Repaint even static panels afterwards.
    renderer.domElement.addEventListener('webglcontextrestored', restorePictures)
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) restorePictures()
    })
  }
  return renderer
}
export function drawItemScene(canvas, scene, camera) {
  if (previewRenderer().getContext().isContextLost()) return
  if (renderer.domElement.width !== canvas.width || renderer.domElement.height !== canvas.height)
    renderer.setSize(canvas.width, canvas.height, false)
  renderer.render(scene, camera)
  if (!renderer.getContext().isContextLost()) copyItemFrame(canvas, renderer.domElement)
}
export function copyItemFrame(canvas, frame) {
  // Transparent pixels must replace the last pose too. The canvas is reused on every drag.
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(frame, 0, 0)
}
// A detached WebGL canvas can return a transparent frame without throwing.
// Only inspect newly rendered avatars, never the main scene or animated items.
function visibleAvatar(data) {
  // Sample across the whole pose, including off-centre views with a long weapon.
  for (let i = 3; i < data.length; i += 4 * 13) {
    if (data[i] > 32 && (data[i - 1] | data[i - 2] | data[i - 3]) > 8) return true
  }
  return false
}

// A few mobile browsers lose the WebGL -> Canvas2D copy. Read the small
// framebuffer directly only on a retry. WebGL rows start at the bottom.
export function recoverAvatar(gl, image) {
  const { width, height, data } = image
  const pixels = new Uint8Array(data.length)
  gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
  if (gl.isContextLost() || !visibleAvatar(pixels)) return false
  for (let y = 0; y < height; y++) {
    const start = (height - 1 - y) * width * 4
    data.set(pixels.subarray(start, start + width * 4), y * width * 4)
  }
  // The preview renderer uses premultiplied alpha, ImageData uses straight RGB.
  for (let i = 0; i < data.length; i += 4) {
    const alpha = data[i + 3]
    if (!alpha || alpha === 255) continue
    for (let c = i; c < i + 3; c++) data[c] *= 255 / alpha
  }
  return true
}

function avatarFrame(frame, close, gl, retry) {
  if (gl.isContextLost()) return
  const canvas = document.createElement('canvas')
  canvas.width = close && !retry ? 172 : frame.width
  canvas.height = close && !retry ? 172 : frame.height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return
  if (retry) {
    const image = ctx.createImageData(canvas.width, canvas.height)
    if (recoverAvatar(gl, image)) {
      ctx.putImageData(image, 0, 0)
      return canvas
    }
  } else {
    ctx.drawImage(frame, 0, 0, canvas.width, canvas.height)
    if (visibleAvatar(ctx.getImageData(0, 0, canvas.width, canvas.height).data)) return canvas
  }
  canvas.width = 0
}

const pictures = new Map()
function refreshPictures() {
  for (const [holder, picture] of pictures) {
    if (!holder.isConnected) pictures.delete(holder)
    else paint(holder, picture)
  }
}
function restorePictures() {
  for (const picture of pictures.values()) {
    picture.key = null
    picture.failures = 0
    clearTimeout(picture.retry)
    picture.retry = null
  }
  refreshPictures()
}
onAvatarReady(refreshPictures)

function paint(holder, picture) {
  const { look, color, outfit, close, kit, weapon, angle, fit } = picture
  const kind = look?.gender === 1 ? 'female' : 'male'
  const ready = isRealisticReady(kind, { look, outfit, ...kit }, weapon)
  const revision = fit && avatarRevision({ ...kit, look, outfit, weapon })
  const key = JSON.stringify([ready, revision, look, color, outfit, kit, weapon, angle])
  const previous = picture.canvas
  if (previous && holder.firstChild !== previous) holder.replaceChildren(previous)
  if (key === picture.key || picture.retry || renderer?.getContext().isContextLost()) return
  let canvas
  try {
    const gl = previewRenderer().getContext()
    if (gl.isContextLost()) return
    draw(picture, ready)
    canvas = avatarFrame(renderer.domElement, close, gl, picture.failures % 2)
  } catch (error) {
    if (!picture.failures) console.warn('Avatar preview', error)
  }
  if (!canvas) {
    // Limit retries when graphics memory is exhausted. A restore wakes us immediately.
    const delay = Math.min(15000, 250 * 4 ** Math.min(picture.failures++, 3))
    picture.retry = setTimeout(() => {
      picture.retry = null
      const current = picture.holder
      if (current.isConnected && pictures.get(current) === picture) paint(current, picture)
    }, delay)
    return
  }
  picture.failures = 0
  picture.key = key
  picture.canvas = canvas
  canvas.addEventListener('contextrestored', () => {
    if (picture.canvas === canvas) restorePictures()
  })
  holder.replaceChildren(canvas)
  if (previous) previous.width = 0
}

function showPicture(holder, options, picture = pictures.get(holder) || { failures: 0 }) {
  for (const node of pictures.keys()) if (!node.isConnected) pictures.delete(node)
  picture.holder = holder
  pictures.set(holder, picture)
  Object.assign(picture, options)
  paint(holder, picture)
}

export function profileModel(holder, { look, color, outfit, weapon }, kit, angle) {
  showPicture(holder, { look, color, outfit, weapon, kit, angle, fit:true })
}
export function modelPreview(holder, p, view) {
  const { look, color, outfit, weapon } = p
  view.picture ??= { failures: 0 }
  showPicture(holder, { look, color, outfit, weapon, kit: equipmentView(p), angle: view.angle, fit: true }, view.picture)
}
export function preview(root, outfit = 0) {
  const holder = root.querySelector('.mannequin')
  if (holder) showPicture(holder, { ...readLook(root), outfit, kit: {} })
}
export function portrait(el, p) {
  const { look, color, outfit, weapon } = p
  // The account roster carries only the visual armor tier, without the inventory.
  const { accessories, armorTier } = p.equipment ? equipmentView(p) : p
  showPicture(el, { look, color, outfit, weapon, close: true, kit: { accessories, armorTier } })
}
function draw({ look, color, outfit, close, kit, weapon = 'wrestle', angle = -0.4, fit }, ready) {
  const height = close ? 300 : 420
  if (renderer.domElement.width !== 300 || renderer.domElement.height !== height)
    renderer.setSize(300, height, false)
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1.06, 1.06, 1.484, -1.484, 0.05, 12)
  const key = new T.DirectionalLight(0xffe4be, 2.47)
  key.position.set(-1.5, 3, 5)
  camera.position.set(0, 1.6, 6)
  camera.lookAt(0, 1.16, 0)
  if (close) {
    const h = [1, 1.055, 0.83, 1.09][look?.race || 0]
    Object.assign(camera, { top: 0.684 * h, bottom: -0.684 * h, left: -0.684 * h, right: 0.684 * h })
    camera.updateProjectionMatrix()
    camera.position.set(0, h * 2.2, 6)
    camera.lookAt(0, h * 2.04, 0)
  }
  const role = kit.armorTier === undefined ? 'hero' : 'armor'
  const realistic = ready && realisticHero(role, color, weapon, '', { look, outfit, ...kit })
  const body =
    realistic ||
    hero(role, color, weapon, '', {
      look,
      outfit,
      ...kit,
    })
  if (close && realistic) {
    const h = ([1, 1.055, 0.82, 1.09][look?.race || 0] || 1) * (look?.gender === 1 ? 0.96 : look?.gender === 2 ? 0.97 : 1)
    const helmet = kit.accessories?.split(',').some((id) => id.startsWith('helm'))
    const radius = (helmet ? 0.5 : 0.44) * h
    Object.assign(camera, { top: radius, bottom: -radius, left: -radius, right: radius })
    camera.updateProjectionMatrix()
    camera.position.set(0, h * 2.08, 6)
    camera.lookAt(0, h * (helmet ? (look?.race === 2 ? 2.05 : 2.13) : 2.02), 0)
  }
  body.animate(0, 0, 0)
  body.rotation.y = angle
  if (fit) {
    // Keep long weapons in frame as the player turns the model.
    const box = new T.Box3().setFromObject(body, true)
    const center = box.getCenter(new T.Vector3())
    const size = box.getSize(new T.Vector3())
    camera.zoom = 2.968 / Math.max(size.y + 0.22, (size.x + 0.12) * 1.4)
    camera.position.set(center.x, center.y + 0.32, 6)
    camera.lookAt(center.x, center.y, 0)
    camera.updateProjectionMatrix()
  }
  const rim = new T.DirectionalLight(0xffc26e, 2.38)
  rim.position.set(-4, 3, -4)
  scene.add(body, key, rim, new T.HemisphereLight(0xe4efff, 0xcdaca1, 1.9))
  try {
    renderer.render(scene, camera)
  } finally {
    if (realistic) {
      body.disposeAvatar()
      body.traverse(part => part.skeleton?.dispose())
    }
  }
}
export const tailorAt = (p) => tailors.find((o) => dist(o, p) <= o.r + 2.3)
export function wardrobe(p, button, row) {
  const shop = tailorAt(p)
  let html =
    '<h3>' +
    (shop?.title || 'Deine Garderobe') +
    ' · ' +
    (p.bag.gold || 0) +
    ' Gold</h3>' +
    atelier(p) +
    button('Aussehen speichern', 'look', '', !town(p) && !p.room) +
    '<p>Ändere deine Merkmale in einem Ort oder im Haus. Kleidung bleibt beim Tod erhalten und verändert keine Kampfwerte.</p>'
  outfits.forEach((v, i) => {
    const owned = p.clothes.includes(i)
    if (!owned && !shop?.stock.includes(i)) return
    html += row(
      '',
      '<i class="dye" style="background:#' + v.cloth.toString(16).padStart(6, '0') + '"></i>' + v.name,
      button(
        owned ? (p.outfit === i ? 'Angelegt' : 'Anlegen') : v.price + ' Gold',
        owned ? 'wear' : 'buyClothes',
        i,
        p.outfit === i || (!owned && !(p.bag.gold >= v.price)),
      ),
    )
  })
  return (
    html +
    '<h3>Schneidereien</h3>' +
    tailors
      .map((o) => '<p>' + o.title + ' · ' + town(o).name + ' (' + o.x + ' / ' + o.z + ')</p>')
      .join('')
  )
}
