import * as T from './vendor/three.module.min.js'
import { detailMaterial } from './surfaces.js'

// A single clock for the fittings and the shared lettering mesh. No per-shop
// uniforms, material clones, texture repaints or geometry uploads in the wind.
const breeze = { value: new T.Vector4() }
export function townWind(t, weather) {
  const strength = weather === 'storm' ? 1 : weather === 'wind' ? .74 : weather === 'rain' ? .48 : .29
  const gust = strength * (.77 + .23 * Math.sin(t * .81))
  const angle = gust * (.135 * Math.sin(t * 2.35) + .054 * Math.sin(t * 3.18))
  breeze.value.set(Math.sin(angle), Math.cos(angle) - 1, t, gust)
  return gust
}

// Negative X encodes a board vertex relative to the hinge. Positive X
// encodes how far a point on the canvas is from the fixed wall edge.
export function windMaterial(material, lettering = false) {
  const base = material.onBeforeCompile
  material.customProgramCacheKey = () => lettering ? 'moving-inscriptions' : 'moving-canvas'
  material.onBeforeCompile = shader => {
    base.call(material, shader)
    shader.uniforms.breeze = breeze
    shader.vertexShader = 'attribute vec2 swing; uniform vec4 breeze;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      if (swing.x < 0.) {
        transformed.y += swing.x * breeze.y - swing.y * breeze.x;
        transformed += ${lettering ? 'normal' : 'vec3(0.,0.,1.)'} * (swing.x * breeze.x + swing.y * breeze.y);
      }${lettering ? '' : ` else if (swing.x > 0.) {
        float phase = position.x * 2.6 + dot(modelMatrix[3].xz, vec2(.45,.81));
        float wave = sin(phase + breeze.z * 3.3) + .36 * sin(phase * 2. + breeze.z * 4.7);
        transformed.y += swing.x * breeze.w * wave * .073;
        transformed.z += swing.y * breeze.w * (.08 + .069 * wave);
      }`}`)
  }
  return material
}

let fabric
export function rigFittings(mesh, spans) {
  const g = mesh.geometry
  if (spans.length) {
    const p = g.attributes.position
    const swing = new T.Float32BufferAttribute(new Float32Array(p.count * 2), 2)
    for (const {start, end, y, z, cloth} of spans) {
      for (let i = start; i < end; i++) {
        const dy = p.getY(i) - y, dz = p.getZ(i) - z
        if (cloth) swing.setXY(i, Math.max(.001, dz + .54), Math.max(0, -dy - .18) * 2)
        else swing.setXY(i, Math.min(-.001, dy), dz)
      }
    }
    g.setAttribute('swing', swing)
  }
  if (g.attributes.swing) mesh.material = fabric ??= windMaterial(detailMaterial())
  return mesh
}
