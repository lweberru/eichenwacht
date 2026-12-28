import { t } from './i18n.js'
import { options, fields, outfits, appearance } from './appearance.js'
import { tailors, dist, town, colors } from './world.js'
import { equipmentView } from './gear.js'
import { hero } from './models.js'
import { realisticHero, isRealisticReady, onAvatarReady } from './realisticHero.js'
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
export function drawItemScene(canvas, scene, camera) {
  renderer ??= new T.WebGLRenderer({ alpha: true, antialias: true })
  if (renderer.domElement.width !== canvas.width || renderer.domElement.height !== canvas.height)
    renderer.setSize(canvas.width, canvas.height, false)
  renderer.render(scene, camera)
  copyItemFrame(canvas, renderer.domElement)
}
export function copyItemFrame(canvas, frame) {
  // Transparent pixels must replace the last pose too. The canvas is reused on every drag.
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(frame, 0, 0)
}
export function modelPreview(holder, p, angle, kit = equipmentView(p)) {
  draw(p.look, p.color, p.outfit, false, kit, p.weapon, angle, true)
  const canvas = document.createElement('canvas')
  canvas.width = 300
  canvas.height = 420
  canvas.getContext('2d').drawImage(renderer.domElement, 0, 0)
  holder.replaceChildren(canvas)
}
let lastPreview = null
const portraits = new Map()
onAvatarReady(() => {
  if (lastPreview && lastPreview.root.isConnected) preview(lastPreview.root, lastPreview.outfit)
  for (const [el, p] of portraits) {
    if (!el.isConnected) portraits.delete(el)
    else portrait(el, p)
  }
})
export function preview(root, outfit = 0) {
  const holder = root.querySelector('.mannequin')
  if (!holder) return
  lastPreview = { root, outfit }
  const { look, color } = readLook(root)
  draw(look, color, outfit)
  const canvas = document.createElement('canvas')
  canvas.width = 300
  canvas.height = 420
  canvas.getContext('2d').drawImage(renderer.domElement, 0, 0)
  holder.replaceChildren(canvas)
}
export function portrait(el, p) {
  for (const node of portraits.keys()) if (!node.isConnected) portraits.delete(node)
  portraits.set(el, p)
  const kit = equipmentView(p)
  // The account roster carries only the visual armor tier, without the inventory.
  if (!p.equipment) {
    kit.armorTier = p.armorTier
    kit.accessories = p.accessories
  }
  const kind = p.look?.gender === 1 ? 'female' : 'male'
  const ready = isRealisticReady(kind, { look: p.look, outfit: p.outfit, ...kit }, p.weapon)
  const key = JSON.stringify([ready, p.look, p.color, p.outfit, kit.accessories, kit.armorTier, p.weapon])
  if (el.dataset.key === key) return
  el.dataset.key = key
  draw(p.look, p.color, p.outfit, true, { accessories: kit.accessories, armorTier: kit.armorTier }, p.weapon)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 172
  canvas.getContext('2d').drawImage(renderer.domElement, 0, 0, 172, 172)
  el.replaceChildren(canvas)
}
function draw(
  look,
  color,
  outfit,
  close = false,
  kit = {},
  weapon = 'wrestle',
  angle = -0.4,
  fit = false,
) {
  renderer ??= new T.WebGLRenderer({ alpha: true, antialias: true })
  renderer.setSize(300, close ? 300 : 420, false)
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
  const kind = look?.gender === 1 ? 'female' : 'male'
  const realistic =
    isRealisticReady(kind, { look, outfit, ...kit }, weapon) &&
    realisticHero(role, color, weapon, '', { look, outfit, ...kit })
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
  renderer.render(scene, camera)
  if (realistic) {
    body.disposeAvatar()
    body.traverse(part => part.skeleton?.dispose())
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
