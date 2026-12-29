import * as T from './vendor/three.module.min.js'

// Three.js compiles a different shader for every visible point-light count.
// Keep the torch and two local lights registered, even in daylight. Effects
// (flames, sparks and lamp sprites) draw independently of these illuminators.
export function outdoorLights(scene) {
  const torch = new T.PointLight(0xffba57, 0, 13, 1.6)
  const local = [new T.PointLight(), new T.PointLight()]
  scene.add(torch, ...local)
  const hearth = new T.PointLight(0xff9334, 0, 7)
  const blaze = new T.PointLight(0xff6d1e, 0, 9)
  const lamps = local.map(() => new T.PointLight(0xffa942, 0, 16, 1.55))
  const candidates = [hearth, blaze, ...lamps]
  function update(p) {
    // At a camp beside two lamps, keep the two closest sources in range.
    for (const light of candidates) {
      const d = (p.x - light.position.x) ** 2 + (p.z - light.position.z) ** 2
      light.userData.distance = light.visible && light.intensity > 0 ? d : Infinity
    }
    candidates.sort((a, b) => a.userData.distance - b.userData.distance)
    for (let i = 0; i < local.length; i++) {
      const source = candidates[i],
        target = local[i]
      if (!Number.isFinite(source.userData.distance)) {
        target.intensity = 0
        continue
      }
      target.position.copy(source.position)
      target.color.copy(source.color)
      target.intensity = source.intensity
      target.distance = source.distance
      target.decay = source.decay
    }
  }
  return { torch, lamps, hearth, blaze, update }
}
