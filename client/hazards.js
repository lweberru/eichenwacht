import { counterColors, counterFX } from './counterFX.js'
import { undergroundHeight } from './deepWings.js'
import { ground } from './relief.js'
import * as T from './vendor/three.module.min.js'
import { depthAt } from './depths.js'

// Keep the same vertex buffers even when the breath angle changes with range.
function sectorGeometry(arc, inner = 0, geometry = new T.BufferGeometry()) {
  const segments=28, bands=inner ? 1 : 8
  if (!geometry.attributes.position)
    geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(segments*bands*18),3))
  const positions=geometry.attributes.position
  let j=0
  for(let i=0;i<segments;i++){
    const a=arc*(i/segments-0.5), b=arc*((i+1)/segments-0.5)
    const x=Math.sin(a), z=Math.cos(a), u=Math.sin(b), v=Math.cos(b)
    for(let k=bands-1;k>=0;k--){
      const lo=inner+(1-inner)*k/bands, hi=inner+(1-inner)*(k+1)/bands
      positions.setXYZ(j++,x*lo,0,z*lo)
      positions.setXYZ(j++,x*hi,0,z*hi)
      positions.setXYZ(j++,u*hi,0,v*hi)
      positions.setXYZ(j++,x*lo,0,z*lo)
      positions.setXYZ(j++,u*hi,0,v*hi)
      positions.setXYZ(j++,u*lo,0,v*lo)
    }
  }
  positions.needsUpdate = true
  geometry.computeBoundingSphere()
  return geometry
}

// One surface for the whole cast, snapped to the world's metre grid so its
// triangles follow the same slopes as ground(). Only the clock changes per frame.
function quakeWave(scene) {
  const geometry = new T.BufferGeometry()
  const material = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { radius: { value: 0 }, progress: { value: 0 } },
    vertexShader: `
      attribute float distanceToBoss;
      varying float range;
      void main() {
        range = distanceToBoss;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      uniform float radius, progress;
      varying float range;
      void main() {
        float edge = radius - range;
        if (edge < 0.) discard;
        float rim = 1. - smoothstep(.08, .42, edge);
        float front = abs(fract(4. * range / radius - 3. * progress + .5) - .5);
        float band = 1. - smoothstep(.008, .048, front);
        float tail = 1. - smoothstep(0., .14, front);
        float light = max(rim, band);
        float alpha = max(.92 * rim, (.34 * band + .2 * tail) * (.6 + .4 * progress));
        if (alpha < .01) discard;
        gl_FragColor = vec4(mix(vec3(.84,.16,.04), vec3(1.,.79,.31), light), alpha);
      }`,
  })
  const mesh = new T.Mesh(geometry, material)
  // Draw before other translucent warnings to keep their outlines legible.
  mesh.renderOrder = -1
  scene.add(mesh)
  let x, z, radius
  return (q, now) => {
    mesh.visible = !!q && q.until > now && q.r > 0 && q.delay > 0
    if (!mesh.visible) return
    if (q.x !== x || q.z !== z || q.r !== radius) {
      ;({ x, z, r: radius } = q)
      const half = Math.ceil(radius) + 1
      const side = 2 * half + 1
      if (geometry.attributes.position?.count !== side * side) {
        geometry.dispose()
        geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(side * side * 3), 3))
        geometry.setAttribute('distanceToBoss', new T.BufferAttribute(new Float32Array(side * side), 1))
        const indices = []
        for (let j = 0; j < side - 1; j++) for (let i = 0; i < side - 1; i++) {
          const k = j * side + i
          indices.push(k, k + side, k + 1, k + 1, k + side, k + side + 1)
        }
        geometry.setIndex(indices)
      }
      const { position, distanceToBoss } = geometry.attributes
      for (let n = 0; n < position.count; n++) {
        const u = Math.floor(x) - half + n % side
        const v = Math.floor(z) - half + Math.floor(n / side)
        position.setXYZ(n, u, ground(u, v) + 0.035, v)
        distanceToBoss.setX(n, Math.hypot(u - x, v - z))
      }
      position.needsUpdate = distanceToBoss.needsUpdate = true
      geometry.computeBoundingSphere()
      material.uniforms.radius.value = radius
    }
    material.uniforms.progress.value = Math.max(0, 1 - (q.until - now) / q.delay)
  }
}

// Reuse circle, cone and line telegraph meshes, each with a translucent danger zone and filling countdown.
export function warnings(scene) {
  let counters, quake
  const circles = []
  const cones = []
  const lines = []

  // Underground terraces vary only along Z. Warp the height component in
  // existing buffers and restore it once when reusing the mesh outdoors.
  function conform(group,cone=false){
    const {x,y,z}=group.position, inside=x>=460 && Math.abs(z)<80
    const a=group.rotation.y, sin=Math.sin(a), cos=Math.cos(a)
    for (const mesh of group.children){
      if(!mesh.visible || (!inside && !mesh.slope)) continue
      const u=group.scale.x*mesh.scale.x, v=group.scale.z*(cone?mesh.scale.z:mesh.scale.y)
      const off=mesh.position.z*cos-mesh.position.x*sin
      const prev=mesh.slope
      if(inside && prev && prev.x===x && prev.z===z && prev.a===a && prev.u===u && prev.v===v &&
          prev.off===off && prev.arc===group.arc) continue
      const attr=mesh.geometry.attributes.position
      for(let j=0;j<attr.count;j++){
        const along=cone?attr.getZ(j):-attr.getY(j)
        const height=inside ? undergroundHeight(x,z+off+along*v*cos-attr.getX(j)*u*sin)-y+0.105 : 0
        if(cone) attr.setY(j,height)
        else attr.setZ(j,height)
      }
      attr.needsUpdate=true
      mesh.slope=inside?{x,z,a,u,v,off,arc:group.arc}:null
      if(!prev || !inside || prev.x!==x || prev.z!==z) mesh.geometry.computeBoundingSphere()
    }
  }

  function makeCircle() {
    const group = new T.Group()
    const ring = (inner, outer, opacity, y) => {
      const m = new T.Mesh(
        new T.RingGeometry(inner, outer, 64,inner<0.1?8:1),
        new T.MeshBasicMaterial({ transparent: true, opacity, depthWrite: false, side: T.DoubleSide, forceSinglePass: true }),
      )
      m.rotation.x = -Math.PI / 2
      m.position.y = y
      group.add(m)
      return m
    }
    group.rings = [ring(0.03, 1, 0.28, 0.036), ring(0.94, 1, 0.97, 0.061), ring(0.955, 1, 0.95, 0.077)]
    scene.add(group)
    return group
  }

  function makeCone(arc) {
    const group = new T.Group()
    const mat = (opacity) =>
      new T.MeshBasicMaterial({ transparent: true, opacity, depthWrite: false, side: T.DoubleSide, forceSinglePass: true })
    const fill = new T.Mesh(sectorGeometry(arc), mat(0.24))
    fill.position.y = 0.042
    const rim = new T.Mesh(sectorGeometry(arc, 0.93), mat(0.96))
    rim.position.y = 0.064
    const pulse = new T.Mesh(sectorGeometry(arc), mat(0.42))
    pulse.position.y = 0.076
    group.add(fill, rim, pulse)
    group.parts = [fill, rim, pulse]
    group.arc = arc
    scene.add(group)
    return group
  }

  function makeLine() {
    const group = new T.Group()
    const plane = (opacity, y) => {
      const m = new T.Mesh(
        new T.PlaneGeometry(1, 1, 3, 10),
        new T.MeshBasicMaterial({ transparent: true, opacity, depthWrite: false, side: T.DoubleSide, forceSinglePass: true }),
      )
      m.rotation.x = -Math.PI / 2
      m.position.y = y
      group.add(m)
      return m
    }
    const base = plane(0.22, 0.042)
    const fill = plane(0.44, 0.064)
    const left = plane(0.96, 0.076)
    const right = plane(0.96, 0.076)
    const front = plane(0.98, 0.078)
    group.parts = [base, fill, left, right, front]
    scene.add(group)
    return group
  }

  return (state, clock = state.now) => {
    counters?.begin()
    let cCount = 0,
      kCount = 0,
      lCount = 0

    function markCircle(x, z, r, color, t) {
      const i = cCount++,
        group = (circles[i] ??= makeCircle())
      group.visible = true
      group.position.set(x, ground(x, z), z)
      group.scale.set(r, 1, r)
      const [disc, rim, inner] = group.rings
      rim.material.color.set(color)
      disc.material.color.set(color)
      inner.material.color.set(color)
      disc.material.opacity = t === null ? 0.09 : 0.21 + 0.21 * t
      rim.material.opacity = t === null ? 0.46 : 1
      inner.visible = t !== null
      if (inner.visible) inner.scale.set(t,t,1)
      conform(group)
    }

    function markCone(x, z, a, r, arc, color, t) {
      const i = kCount++
      let group = cones[i]
      if (!group) group = cones[i] = makeCone(arc)
      if (group.arc !== arc) {
        for (const mesh of group.parts)
          sectorGeometry(arc, mesh === group.parts[1] ? 0.93 : 0, mesh.geometry)
        group.arc = arc
      }
      group.visible = true
      group.position.set(x, ground(x, z), z)
      group.rotation.y = a || 0
      group.scale.set(r, 1, r)
      const [fill, rim, pulse] = group.parts
      fill.material.color.set(color)
      rim.material.color.set(color)
      pulse.material.color.set(color)
      fill.material.opacity = 0.16 + 0.18 * t
      pulse.material.opacity = 0.26 + 0.34 * t
      pulse.scale.set(t, 1, t)
      conform(group,true)
    }

    function markLine(x, z, a, length, width, color, t) {
      const i = lCount++,
        group = (lines[i] ??= makeLine())
      group.visible = true
      group.position.set(x, ground(x, z), z)
      group.rotation.y = a || 0
      const [base, fill, left, right, front] = group.parts
      for (const m of group.parts) m.material.color.set(color)
      base.scale.set(width, length, 1)
      base.position.set(0, 0.042, length / 2)
      base.material.opacity = 0.16 + 0.16 * t
      const done = Math.max(0.06, length * t)
      fill.scale.set(width * 0.92, done, 1)
      fill.position.set(0, 0.064, done / 2)
      fill.material.opacity = 0.26 + 0.36 * t
      const edge = 0.11
      left.scale.set(edge, length, 1)
      left.position.set(-width / 2, 0.076, length / 2)
      right.scale.set(edge, length, 1)
      right.position.set(width / 2, 0.076, length / 2)
      front.scale.set(width, 0.14, 1)
      front.position.set(0, 0.078, length)
      conform(group)
    }

    const warning = state.boss?.quake
    if (warning && !quake) quake = quakeWave(scene)
    quake?.(warning, clock)
    const d = depthAt(state.me)
    if (d) {
      const trapColor =
        d.theme === 'cavern' ? 0x38e59a : d.theme === 'astral' ? 0xc88cff : d.ice ? 0x53cdff : 0xff9a34
      for (const [x, z] of d.traps) markCircle(x + d.x, z, 1.52, trapColor, null)
    }
    for (const o of state.warnings || []) {
      const tint = counterColors[o.counter]
      const color = tint || (o.ice
        ? 0x00bfff
        : o.shape === 'line'
          ? 0xffa629
          : o.tech === 'roar'
            ? 0xffc42c
            : 0xff391e)
      const prog = Math.min(1, Math.max(0.05, 1 - (o.until - clock) / o.delay))
      if (tint) {
        if (!counters) {
          counters = counterFX(scene)
          counters.begin()
        }
        counters.draw(o, prog, state, clock)
      }
      if (o.shape === 'line') markLine(o.x, o.z, o.a, o.length || o.r || 6, o.width || 2.1, color, prog)
      else if (o.shape === 'cone') markCone(o.x, o.z, o.a, o.r || 5, o.arc || 1.65, color, prog)
      else markCircle(o.x, o.z, o.r, color, prog)
      if(o.core) markCircle(o.x,o.z,o.core,0x33ff9c,1)
    }
    counters?.end()
    for (let i = cCount; i < circles.length; i++) circles[i].visible = false
    for (let i = kCount; i < cones.length; i++) cones[i].visible = false
    for (let i = lCount; i < lines.length; i++) lines[i].visible = false
  }
}
