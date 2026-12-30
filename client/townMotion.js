import * as T from './vendor/three.module.min.js'
import { detailMaterial } from './surfaces.js'

// A single clock for the fittings and the shared lettering mesh. No per-shop
// uniforms, material clones, texture repaints or geometry uploads in the wind.
const breeze = { value: new T.Vector4() }
export function townWind(t, weather, sky) {
  const strength = sky?.wind ? (sky.wind===2 ? 1 : .68)*sky.intensity : weather === 'storm' ? 1 : weather === 'wind' ? .74 : weather === 'rain' ? .48 : .29
  const gust = strength * (.77 + .23 * Math.sin(t * .81))
  const angle = gust * (.135 * Math.sin(t * 2.35) + .054 * Math.sin(t * 3.18))
  breeze.value.set(Math.sin(angle), Math.cos(angle) - 1, t, gust)
  return gust
}

// The sign and its lettering share the same hinge. All other fittings use
// their local attachment distance and phase, baked once into the shared mesh.
const modes = { hanging: 1, fabric: 2, flag: 3, gem: 4 }
export function windMaterial(material, lettering = false) {
  const base = material.onBeforeCompile
  material.customProgramCacheKey = () => lettering ? 'moving-inscriptions' : 'moving-canvas'
  material.onBeforeCompile = shader => {
    base.call(material, shader)
    shader.uniforms.breeze = breeze
    if (!lettering) {
      // An inexpensive reflection of sky, horizon and shop window per facet.
      // No cube maps, scene captures or additional transparent pass.
      shader.vertexShader = 'varying vec3 cutLight;\n' + shader.vertexShader
      shader.fragmentShader = 'varying vec3 cutLight;\n' + shader.fragmentShader.replace(
        '#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += cutLight;`)
    }
    shader.vertexShader = (lettering ? 'attribute vec2 swing;' : 'attribute vec3 swing;') + ' uniform vec4 breeze;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      ${lettering ? '' : `cutLight = vec3(0.);\n      if (swing.z > .5) {
        float clock = breeze.z;
        float phase = dot(modelMatrix[3].xz, vec2(.45,.81)) + swing.y;
        float reach = swing.x * breeze.w;
        if (swing.z < 1.5) {
          float angle = breeze.w * (.18 * sin(clock * 2.45 + phase) + .065 * sin(clock * 3.6));
          transformed.x += swing.x * sin(angle);
          transformed.y += swing.x * (1. - cos(angle));
        } else if (swing.z < 2.5) {
          float ripple = sin(clock * 3.1 + phase - swing.x * 2.);
          transformed.z += reach * (.061 + .055 * ripple);
          transformed.x += reach * .035 * sin(clock * 2.1 + phase);
        } else if (swing.z < 3.5) {
          transformed.z += reach * .23 * sin(phase + clock * 4.1 - swing.x * 4.);
          transformed.y += reach * .086 * sin(phase + clock * 3.8 - swing.x * 2.);
        } else {
          float flash = smoothstep(.972, 1., sin(clock * 1.32 + phase));
          vec3 n = normalize(normalMatrix * normal);
          vec3 ray = reflect(normalize((modelViewMatrix * vec4(position,1.)).xyz),n);
          float sky = smoothstep(-.28,.6,ray.y);
          float glint = pow(max(0.,dot(ray,normalize(vec3(-.6,.7,.35)))),18.);
          float rim = pow(max(0.,1.-abs(n.z)),3.);
          float pane = 1.-smoothstep(.025,.16,abs(ray.x+.31*ray.y-.28));
          float band = abs(fract(ray.x*1.52 + ray.y*1.13 + ray.z*.74)-.5);
          float fire = smoothstep(.33,.49,band);
          cutLight = vColor.rgb*(.055+sky*.23+rim*.35+fire*.79) + vec3(.86,.95,1.) *
            (1.3*glint + .41*pane + .12*rim + flash*(.055+.84*pane));
          vColor.rgb *= .075 + .20*sky + .48*fire;
        }
      } else `}if (swing.x < 0.) {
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
    const swing = new T.Float32BufferAttribute(new Float32Array(p.count * 3), 3)
    for (const {start, end, y, z, motion} of spans) {
      for (let i = start; i < end; i++) {
        const dy = p.getY(i) - y, dz = p.getZ(i) - z
        if (motion === 'awning') swing.setXY(i, Math.max(.001, dz + .54), Math.max(0, -dy - .18) * 2)
        else if (motion === 'board') swing.setXY(i, Math.min(-.001, dy), dz)
        else {
          const x = p.getX(i)
          const arm = motion === 'flag' ? Math.max(0, x - z) : motion === 'gem' ? 1 : Math.max(0, -dy)
          const phase = motion === 'hanging' ? z : motion === 'flag' ? 0 : x * 2.4
          swing.setXYZ(i, arm, phase, modes[motion])
        }
      }
    }
    g.setAttribute('swing', swing)
  }
  if (g.attributes.swing) mesh.material = fabric ??= windMaterial(detailMaterial())
  return mesh
}
