import * as T from './vendor/three.module.min.js'
import { lightWindows } from './windowLights.js'

// Keep the south entrance on the original plot as the upper floors grow.
export const dwellings = [
  { key: 'house-small', scale: [0.72, 0.81, 0.79], roof: -0.084, x: 0, z: 2.28 },
  { key: 'house-tall', scale: [0.96, 0.81, 0.94], roof: 0.21, x: 0.74, z: 2.35 },
  { key: 'tavern', scale: [0.65, 0.84, 0.72], roof: 0.083, x: 0, z: 2.33 },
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
  // Scale a parent so the quantized GLB's bind transform is preserved.
  const shell = new T.Group()
  shell.scale.fromArray(design.scale)
  shell.add(model)
  group.add(shell, porch(design, size, wear, decor))
  model.traverse(part => {
    if (!part.isMesh) return
    part.castShadow = true
    part.material = houseMaterial(part.material, design, style, wear)
  })
}
