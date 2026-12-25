import * as T from '../vendor/three.module.min.js'
import { grain } from '../surfaces.js'
import { random } from '../world.js'

// Paint contact shadows and indirect pools of light once, in floor coordinates.
function lightMap() {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 1024
  const ctx = tile.getContext('2d')
  ctx.scale(32, 32)
  ctx.translate(16, 16)
  ctx.fillStyle = '#78737a'
  ctx.fillRect(-16, -16, 32, 32)
  function pool(x, z, w, d, color) {
    ctx.save()
    ctx.translate(x, z)
    ctx.scale(w, d)
    const edge = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    edge.addColorStop(0, color)
    edge.addColorStop(1, color.slice(0, 7) + '00')
    ctx.fillStyle = edge
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }
  pool(0, 0, 7, 9, '#cadbf5')
  const map = new T.CanvasTexture(tile)
  map.flipY = false
  return { map, pool }
}

// One instanced draw for each combination of primitive and finish.
export function workshop(root) {
  const { map, pool } = lightMap()
  const rnd = random(1758),
    groups = new Map(),
    dummy = new T.Object3D()
  const finishes = {}
  for (const name of ['stone', 'oak', 'cloth', 'metal', 'light', 'glass']) {
    const mat = (finishes[name] =
      name === 'light' || name === 'glass'
        ? new T.MeshBasicMaterial({ toneMapped: false })
        : name === 'metal'
          ? new T.MeshStandardMaterial({ roughness: 0.31, metalness: 0.59 })
          : new T.MeshLambertMaterial())
    if (name === 'glass') {
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.panes = { value: grain() }
        shader.vertexShader =
          'varying vec2 pane;\n' +
          shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n pane=uv;')
        shader.fragmentShader =
          'varying vec2 pane;uniform sampler2D panes;\n' +
          shader.fragmentShader.replace(
            '#include <color_fragment>',
            `#include <color_fragment>
            float mist=texture2D(panes,pane*.55).a;
            diffuseColor.rgb*=vec3(.37,.45,.52)+vec3(.44,.37,.31)*mist+.44*pane.y;`
          )
      }
    }
    if (name === 'light' || name === 'glass' || name === 'metal') continue
    mat.customProgramCacheKey = () => name
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.grain = { value: grain() }
      shader.uniforms.illum = { value: map }
      shader.vertexShader =
        'varying vec3 hallP; varying vec2 grainUV;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
        hallP=(instanceMatrix*vec4(position,1.)).xyz;
        vec3 dim=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        vec2 face=abs(normal.x)>.95 ? dim.zy : abs(normal.y)>.95 ? dim.xz : dim.xy;
        grainUV=uv*face;
        if(face.x>face.y) grainUV=grainUV.yx;
        grainUV+=instanceMatrix[3].xz;`
        )
      shader.fragmentShader =
        'varying vec3 hallP; varying vec2 grainUV; uniform sampler2D grain, illum;\n' +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          `#include <color_fragment>
        vec3 tex=texture2D(grain,grainUV*vec2(.94,.38)).rgb;
        vec3 lighting=texture2D(illum,hallP.xz/32.+.5).rgb;
        diffuseColor.rgb*=${name === 'oak' ? '(.13+1.62*tex.g)' : name === 'stone' ? '(.12+1.3*tex.r)' : '(.62+.62*tex.r)'};
        diffuseColor.rgb*=mix(lighting*lighting*.92,vec3(1.),smoothstep(.0,1.43,hallP.y));
        diffuseColor.rgb*=1.-.56*smoothstep(4.4,8.,hallP.y);`
        )
    }
  }
  const geo = {
    block: new T.BoxGeometry(),
    post: new T.CylinderGeometry(1, 1, 1, 16),
    round: new T.CylinderGeometry(1, 1, 1, 48),
    cone: new T.CylinderGeometry(0.48, 1, 1, 10),
    orb: new T.SphereGeometry(1, 10, 7),
    loop: new T.TorusGeometry(1, 0.065, 6, 24),
    leaf: new T.OctahedronGeometry(1),
  }
  const dir = new T.Vector3(),
    up = new T.Vector3(0, 1, 0)
  function part(shape, m, c, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) {
    const key = shape + m
    if (!groups.has(key)) groups.set(key, { shape, m, rows: [] })
    dummy.position.set(x, y, z)
    dummy.scale.set(w, h, d)
    if (typeof ry === 'number') dummy.rotation.set(rx, ry, rz, 'YXZ')
    else dummy.quaternion.setFromUnitVectors(up, ry)
    dummy.updateMatrix()
    groups.get(key).rows.push([dummy.matrix.clone(), new T.Color(c)])
  }
  function beam(m, c, x, y, z, X, Y, Z, r, depth = r) {
    dir.set(X - x, Y - y, Z - z)
    const length = dir.length()
    part('block', m, c, (x + X) / 2, (y + Y) / 2, (z + Z) / 2, r, length + 0.007, depth, dir.normalize())
  }
  function finish() {
    for (const { shape, m, rows } of groups.values()) {
      const batch = new T.InstancedMesh(geo[shape], finishes[m], rows.length)
      rows.forEach(([mx, col], i) => {
        batch.setMatrixAt(i, mx)
        batch.setColorAt(i, col)
      })
      root.add(batch)
    }
    groups.clear()
  }
  return {
    part,
    beam,
    finish,
    pool,
    rnd,
    finishes,
    box: (...args) => part('block', ...args),
    orb: (...args) => part('orb', ...args),
    cyl: (m, c, x, y, z, r, h, rx = 0) => part('post', m, c, x, y, z, r, h, r, 0, rx),
    shadow: (x, z, w, d = w) => pool(x, z, w, d, '#190f0df5'),
  }
}
