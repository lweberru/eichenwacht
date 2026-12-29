import * as T from './vendor/three.module.min.js'

// Each optional index list selects triangles on the original skinned body.
// Both views share every vertex attribute, texture and bone. Smaller attachments
// (eyes, face, weapons) keep their own geometry at every distance.
export function distantBody(body, data) {
  if (data.byteLength < 18 || (data.byteLength - 12) % 6) return
  const [vertices, original, length] = new Uint32Array(data, 0, 3)
  const indices = new Uint16Array(data, 12)
  if (vertices !== body.attributes.position.count || original !== body.index.count ||
      length !== indices.length || length >= original || indices.some(i => i >= vertices)) return
  const far = new T.BufferGeometry()
  for (const [name, attribute] of Object.entries(body.attributes)) far.setAttribute(name, attribute)
  far.setIndex(new T.BufferAttribute(indices, 1))
  far.boundingBox = body.boundingBox
  far.boundingSphere = body.boundingSphere
  return far
}

const simplified = new WeakMap()
function requestBody(type, body) {
  if (!simplified.has(body)) {
    simplified.set(body, null)
    fetch('./art/lod/' + type + '.bin', { priority: 'low' })
      .then(response => response.ok ? response.arrayBuffer() : null)
      .then(data => {
        if (data) simplified.set(body, distantBody(body, data))
      })
      .catch(() => {}) // The full model remains usable offline or during an update.
  }
  return simplified.get(body)
}

function parts(actor) {
  const casters = []
  let skin
  actor.traverse(part => {
    if (part.castShadow) casters.push(part)
    if (part.isSkinnedMesh && part.geometry.index?.count > 30000) skin = part
  })
  return { casters, skin, body: skin?.geometry, far: false, casts: true }
}

// A per-actor choice is essential: a nearby wolf and a distant wolf can both
// instantiate the same cached mesh. Never change the template or shared index.
export function applyDetail(actor, distance, focus, load = requestBody) {
  const detail = actor.detail ??= parts(actor)
  const casts = distance <= (detail.casts ? 19 : 17)
  if (casts !== detail.casts) {
    for (const mesh of detail.casters) mesh.castShadow = casts
    detail.casts = casts
  }
  detail.far = !focus && distance > (detail.far ? 16 : 18)
  if (detail.body) {
    const far = detail.far && load(actor.bodyType || actor.role, detail.body)
    detail.skin.geometry = far || detail.body
  }
}

export function animateCreature(m, t, distance, focus) {
  // Attack timing, projectile release and warnings always run at full rate.
  const active = m.swing || m.windupUntil || m.foeShot || m.foeRelease || m.hurt || m.telegraph?.visible
  const interval = focus || distance <= 12 || active ? 0 : distance <= 22 ? 1 / 30 : 1 / 15
  if (interval && (!m.visible || t - m.lastPose < interval - 0.001)) return false
  m.lastPose = t
  return true
}

export function creatureView() {
  const frustum = new T.Frustum(), matrix = new T.Matrix4(), bounds = new T.Sphere()
  function begin(camera) {
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    return frustum
  }
  function visible(o, y, distance, height, shadows) {
    // The light can project a shadow into the view from behind the camera.
    if (distance <= (shadows ? 19 : 12)) return true
    const radius = Math.max(3, height || 0) * (o.elite === 'boss' ? 1.8 : o.elite ? 1.4 : 1)
    bounds.center.set(o.x, y + radius * 0.45, o.z)
    bounds.radius = radius
    return frustum.intersectsSphere(bounds)
  }
  return { begin, visible }
}

// Spread shadow work away from streamed model and terrain uploads. Limit the
// delay, and redraw immediately when the view changes regions.
export function refreshShadows(elapsed, loading, changedRegion) {
  return changedRegion || elapsed >= (loading ? 0.15 : 0.075)
}

// Preserve shadow resolution and the full scene. If multiple shadow frames
// miss their presentation, temporarily leave more room between updates.
export function shadowCadence() {
  let last, redrawn = false, previousSlow = -Infinity, easeUntil = -Infinity
  return (now, elapsed, loading, changedRegion) => {
    const gap = now - last
    if (changedRegion || gap > 0.5 || gap < 0) {
      previousSlow = easeUntil = -Infinity
    } else if (redrawn && gap >= 0.065) {
      if (now - previousSlow <= 4) easeUntil = now + 6
      previousSlow = now
    }
    last = now
    redrawn = refreshShadows(elapsed, loading || now < easeUntil, changedRegion)
    return redrawn
  }
}
