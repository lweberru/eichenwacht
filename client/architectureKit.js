import * as T from './vendor/three.module.min.js'
import { twilight, seconds } from './windowLights.js'
import { detailMaterial } from './surfaces.js'

// A study uses one batch for masonry and joinery, one for glazing and one per moving assembly.
// Units are metres. The façade faces +Z. Colours are sRGB, with the surface index from surfaces.js.
const block = new T.BoxGeometry()
const pipe = new T.CylinderGeometry(1, 1, 1, 12)
const gem = new T.DodecahedronGeometry()
const axis = new T.Vector3(0, 1, 0)
const vec = (x, y, z) => new T.Vector3(x, y, z)
const pitch = (a) => new T.Quaternion().setFromAxisAngle(vec(1, 0, 0), a)
export const turn = (a) => new T.Quaternion().setFromAxisAngle(vec(0, 0, 1), a)
const upright = turn(0)
const matrix = new T.Matrix4(),
  normal = new T.Matrix3(),
  p = vec(),
  n = vec()

function batch() {
  const pos = [],
    normals = [],
    colors = [],
    surface = [],
    indices = []
  function part(shape, x, y, z, w, h, d, c, kind, q) {
    const color = new T.Color(c),
      base = pos.length / 3
    matrix.compose(vec(x, y, z), q, vec(w, h, d))
    normal.getNormalMatrix(matrix)
    const { position, normal: ns } = shape.attributes
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i).applyMatrix4(matrix)
      n.fromBufferAttribute(ns, i).applyMatrix3(normal).normalize()
      pos.push(p.x, p.y, p.z)
      normals.push(n.x, n.y, n.z)
      const shade = 0.91 + 0.16 * position.getY(i)
      colors.push(color.r * shade, color.g * shade, color.b * shade)
      const u = Math.abs(n.x) > 0.7 ? p.z : p.x,
        v = Math.abs(n.y) > 0.7 ? p.z : p.y
      surface.push(u * 0.31, v * 0.31, kind)
    }
    const index = shape.index
    for (let i = 0; i < (index?.count ?? position.count); i++) indices.push(base + (index ? index.getX(i) : i))
  }
  function finish(material) {
    if (!pos.length) return
    const g = new T.BufferGeometry()
    for (const [key, data] of Object.entries({ position: pos, normal: normals, color: colors, surface })) {
      // Shared profiles spend most of their storage on vertex attributes.
      if (key === 'normal')
        g.setAttribute(
          key,
          new T.Int8BufferAttribute(
            Int8Array.from(data, (x) => Math.round(x * 127)),
            3,
            true,
          ),
        )
      else if (key === 'color')
        g.setAttribute(
          key,
          new T.Uint8BufferAttribute(
            Uint8Array.from(data, (x) => Math.round(Math.min(1, x) * 255)),
            3,
            true,
          ),
        )
      else g.setAttribute(key, new T.Float32BufferAttribute(data, 3))
    }
    g.setIndex(indices)
    const mesh = new T.Mesh(g, material)
    mesh.receiveShadow = true
    return mesh
  }
  return { part, finish }
}

// All occupied parcels share the existing window clock and a single material.
// Glass is a surface index in the building batch. No extra light or window draw.
let masonry
function townMaterial() {
  if (masonry) return masonry
  masonry = detailMaterial()
  const base = masonry.onBeforeCompile
  masonry.customProgramCacheKey = () => 'town-architecture'
  masonry.onBeforeCompile = (shader) => {
    base(shader)
    shader.uniforms.townNight = twilight
    shader.uniforms.roomTime = seconds
    // Each pane has a constant seed on all six faces. Fade entire rooms
    // independently, using the existing glass pass and no actual lights.
    shader.vertexShader = 'uniform float roomTime; varying float occupied;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      occupied = 1.;
      if (surface.z >= 4.) {
        float seed = surface.z * 57. + dot(modelMatrix[3].xz,vec2(.73,.41));
        occupied = .08 + .92 * smoothstep(-.72,-.48,sin(seed + roomTime*.036));
      }`)
    shader.fragmentShader =
      'uniform float townNight; varying float occupied;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `if(vSurface.z>3.5) {
        vec3 reflection = vec3(.064,.12,.15);
        outgoingLight=mix(reflection,diffuseColor.rgb*vec3(2.0,1.35,.8),townNight*occupied);
      }
      #include <opaque_fragment>`,
      )
  }
  return masonry
}

export function study(build, world = false) {
  const root = new T.Group(),
    solid = world ? townMaterial() : detailMaterial(),
    panes = batch()
  const glass = !world && new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
  const draws = [],
    motions = []
  function tools(target) {
    const box = (x, y, z, w, h, d, c, k = 0, q = upright) => target.part(block, x, y, z, w, h, d, c, k, q)
    const drum = (x, y, z, r, h, c, k = 0, q = upright) => target.part(pipe, x, y, z, r, h, r, c, k, q)
    const leaf = (x, y, z, r, c) => target.part(gem, x, y, z, r, r, r, c, 0, upright)
    function beam(a, b, w, d, c, k = 1) {
      const diff = vec(...b).sub(vec(...a)),
        mid = vec(...a).addScaledVector(diff, 0.5)
      const length = diff.length()
      box(mid.x, mid.y, mid.z, w, length, d, c, k, new T.Quaternion().setFromUnitVectors(axis, diff.normalize()))
    }
    function pane(x, y, z, w, h, d, c = 0xffd18a) {
      if (world) return box(x, y, z, w, h, d, c, 4.5 + .45 * Math.sin(x*5 + y*2 + z))
      panes.part(block, x, y, z, w, h, d, c, 0, upright)
    }
    return { box, beam, drum, leaf, pane, pitch, turn }
  }
  function add(mesh, x, y, z) {
    mesh.position.set(x, y, z)
    root.add(mesh)
    draws.push(mesh)
  }
  function move(x, y, z, draw, animate) {
    const moving = batch()
    draw(tools(moving))
    const part = moving.finish(solid)
    add(part, x, y, z)
    motions.push(animate)
  }
  const main = batch()
  build({ ...tools(main), move, world })
  add(main.finish(solid), 0, 0, 0)
  if (world) {
    // Share immutable geometry, never share a moving part or its transform.
    root.instance = () => {
      const copy = root.clone()
      if (motions.length) {
        copy.updateTown = (t) => {
          for (let i = 0; i < motions.length; i++) motions[i](copy.children[i], t)
        }
        copy.updateTown(0)
      }
      return copy
    }
    return root
  }
  const windows = panes.finish(glass)
  if (windows) add(windows, 0, 0, 0)
  root.updateStyle = (time, night) => {
    glass.color.setRGB(0.13 + 1.55 * night, 0.24 + 0.78 * night, 0.37 + 0.19 * night)
    for (const [i, animate] of motions.entries()) animate(draws[i], time)
  }
  root.disposeTown = () => {
    for (const mesh of draws) mesh.geometry.dispose()
    solid.dispose()
    glass.dispose()
  }
  root.updateStyle(0, 0)
  return root
}
