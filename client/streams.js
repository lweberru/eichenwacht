import * as T from './vendor/three.module.min.js'

// One strip buffer, shared by every projectile, vortex and shock front. Expand
// across the tangent in view space so an edge-on arc never turns invisible.
export function streams(scene) {
  const max = 8192
  const geo = new T.BufferGeometry()
  const attribute = (name, n) => {
    const a = new T.BufferAttribute(new Float32Array(max * 2 * n), n).setUsage(T.DynamicDrawUsage)
    geo.setAttribute(name, a)
    return a
  }
  const pos = attribute('position', 3),
    delta = attribute('direction', 3),
    tint = attribute('tint', 4),
    edge = attribute('edge', 2)
  const indices = new T.BufferAttribute(new Uint16Array(max * 6), 1).setUsage(T.DynamicDrawUsage)
  geo.setIndex(indices)
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `
      attribute vec3 direction;
      attribute vec4 tint;
      attribute vec2 edge;
      varying vec4 pigment;
      varying float across;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        vec3 d=mat3(modelViewMatrix)*direction;
        vec3 sight=isOrthographic?vec3(0.,0.,1.):normalize(-mv.xyz);
        vec3 side=cross(d,sight);
        mv.xyz+=side*edge.y/max(length(side),.00001);
        across=edge.x;
        pigment=tint;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `
      varying vec4 pigment;
      varying float across;
      void main(){
        float x=abs(across);
        float core=1.-smoothstep(.0,.21,x);
        float glow=pow(max(0.,1.-x),2.);
        vec3 color=mix(pigment.rgb*.76,vec3(1.),core*.9);
        gl_FragColor=vec4(color,clamp((glow*.91+core*.48)*pigment.a,0.,1.));
        #include <colorspace_fragment>
      }`,
  })
  mat.forceSinglePass = true
  const mesh = new T.Mesh(geo, mat)
  mesh.name = 'FX/streams'
  mesh.frustumCulled = mesh.visible = false
  mesh.renderOrder = 2
  scene.add(mesh)
  let count = 0,
    used = 0
  const rgb = new T.Color(),
    direction = new T.Vector3(),
    points = []
  function ribbon(color, width, power, sample, steps = 24, trail = false) {
    if (power <= 0.001 || width <= 0 || count + steps + 1 > max) return
    rgb.setHex(color)
    for (let i = 0; i <= steps; i++) points[i] = sample(i / steps)
    for (let i = 0; i <= steps; i++) {
      const u = i / steps,
        p = points[i]
      direction.subVectors(points[Math.min(i + 1, steps)], points[Math.max(0, i - 1)])
      const fade = trail ? Math.sqrt(u) * Math.min(1, (1 - u) * 30) : Math.min(1, Math.sin(Math.PI * u) * 3.2)
      const w = width * (0.08 + 0.92 * fade)
      for (const sign of [-1, 1]) {
        const idx = 2 * count + (sign === 1 ? 1 : 0)
        pos.setXYZ(idx, p.x, p.y, p.z)
        delta.setXYZ(idx, direction.x, direction.y, direction.z)
        tint.setXYZW(idx, rgb.r, rgb.g, rgb.b, power * fade)
        edge.setXY(idx, sign, sign * w)
      }
      if (i) {
        const j = count * 2
        indices.array.set([j - 2, j - 1, j, j, j - 1, j + 1], used)
        used += 6
      }
      count++
    }
  }
  function flush() {
    mesh.visible = used > 0
    geo.setDrawRange(0, used)
    if (used) {
      for (const a of [indices, pos, delta, tint, edge]) {
        a.clearUpdateRanges()
        a.addUpdateRange(0, a === indices ? used : count * 2 * a.itemSize)
        a.needsUpdate = true
      }
    }
    count = used = 0
  }
  return { ribbon, flush }
}
