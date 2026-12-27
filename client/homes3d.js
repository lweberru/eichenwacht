import * as T from './vendor/three.module.min.js'
import { lightWindows } from './windowLights.js'

// Keep all three shells inside the 7.5 m building plot, including the
// overhanging eaves. Use the same floor spacing as the town houses.
export const dwellings = [
  { key: 'house-small', width: 6.35, roof: -0.084 },
  { key: 'house-tall', width: 7.15, roof: 0.21 },
  { key: 'tavern', width: 7.4, roof: 0.083 },
]
const finishes = new Map()
function houseMaterial(source, design, style, wear) {
  const key = [source.uuid, style, wear].join('/')
  if (!finishes.has(key)) {
    const mat = source.clone()
    if (source.defines?.EW_FACADE) mat.defines.EW_FACADE = 1
    const shade = [0xb34a25, 0x365583, 0x416240][style] ?? 0xb34a25
    lightWindows(mat, design.key)
    const windows = mat.onBeforeCompile
    mat.onBeforeCompile = shader => {
      windows(shader)
      shader.uniforms.roofTint = { value: new T.Color(shade) }
      shader.uniforms.roofStart = { value: design.roof }
      shader.uniforms.wear = { value: wear * 0.25 }
      shader.vertexShader = 'varying float roofSlope;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\nroofSlope = abs(normal.y);')
      shader.fragmentShader = 'varying float roofSlope; uniform vec3 roofTint; uniform float roofStart, wear;\n' +
        shader.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        float roof = smoothstep(roofStart, roofStart + 0.05, ewLocal.y) * smoothstep(0.16, 0.5, roofSlope);
        float value = dot(diffuseColor.rgb, vec3(0.299,0.587,0.114));
        diffuseColor.rgb = mix(diffuseColor.rgb, value*(roofTint*3.2+0.22), roof*0.84);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.64,0.66,0.56)*value, wear*0.76);`)
    }
    finishes.set(key, mat)
  }
  return finishes.get(key)
}

export function fitHouse(group, model, {size = 0, style = 0, decor = 0, wear = 0}, porch) {
  const design = dwellings[size] || dwellings[0]
  // The door has already been positioned from the fitted facade. Align
  // steps, canopy, decorations and repair boards with that same threshold.
  const { x, z } = group.door.position
  const steps = porch({ x, z: 2.5 }, size, wear, decor)
  steps.position.z = z - 2.3
  group.add(steps)
  model.traverse(part => {
    if (!part.isMesh) return
    part.castShadow = true
    part.material = houseMaterial(part.material, design, style, wear)
  })
}
