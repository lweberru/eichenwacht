import * as T from './vendor/three.module.min.js'
import { grain } from './surfaces.js'

// A single transparent batch, including sparks. Only collect houses the
// existing visibility pass has kept. Retain the nearest few, even in a city.
export function townAir(scene) {
  const capacity = 6 * 9 + 2 * 8
  const g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry())
  const plume = new T.InstancedBufferAttribute(new Float32Array(capacity * 4), 4).setUsage(T.DynamicDrawUsage)
  const tint = new T.InstancedBufferAttribute(new Float32Array(capacity * 2), 2).setUsage(T.DynamicDrawUsage)
  g.setAttribute('plume', plume)
  g.setAttribute('tint', tint)
  const cloud = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { grain: {value: grain()} },
    vertexShader: `
      attribute vec4 plume;
      attribute vec2 tint;
      varying vec2 vUV, shade;
      void main(){
        vec4 p = viewMatrix * vec4(plume.xyz,1.);
        p.xy += position.xy * plume.w * vec2(tint.y < 0. ? .46 : 1., 1.);
        vUV = uv;
        shade = tint;
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      uniform sampler2D grain;
      varying vec2 vUV, shade;
      void main(){
        vec2 d = vUV * 2. - 1.;
        float f = max(0., 1. - dot(d,d));
        if(shade.y < 0.) gl_FragColor = vec4(1.,.21+.57*f,.08,shade.x*f);
        else {
          float n = texture2D(grain, vUV*.46 + vec2(shade.y,.3)).r;
          gl_FragColor = vec4(mix(vec3(.21,.19,.175),vec3(.69,.7,.73),n), shade.x*f*f*(.36+n));
        }
        #include <colorspace_fragment>
      }`
  }))
  cloud.frustumCulled = cloud.visible = false
  scene.add(cloud)
  const point = new T.Vector3(), sources = []
  let count, limit, range, lite
  return {
    begin(low) {
      lite = low
      limit = low ? 3 : 6
      range = low ? 26 ** 2 : 43 ** 2
      count = 0
    },
    add(m, distance2) {
      if (distance2 >= range) return
      let i = count
      while (i && sources[i-1].distance2 > distance2) i--
      if (i >= limit) return
      const slot = sources[Math.min(count, limit-1)] ?? {}
      for (let j = Math.min(count, limit-1); j > i; j--) sources[j] = sources[j-1]
      slot.distance2 = distance2
      slot.house = m
      sources[i] = slot
      if (count < limit) count++
    },
    finish(t, gust, sky) {
      let n = 0, hearths = 0
      const angle = sky?.wind ? Math.PI/2 - sky.angle*Math.PI/180 : .36 + .42 * Math.sin(t * .115)
      const windX = gust * Math.cos(angle), windZ = gust * Math.sin(angle)
      for (let j = 0; j < count; j++) {
        const {house: m, distance2} = sources[j]
        const seed = m.position.x * .27 + m.position.z * .57
        const fade = Math.min(1, (1 - distance2/range)*3)
        m.updateWorldMatrix(true, false)
        // Near a bakery, spend a few of this chimney's particles on warm
        // loaves. The normal and low detail budgets do not change.
        const steam = m.bread && m.fittings.visible && distance2 < (lite ? 10 : 16)**2 ? (lite ? 2 : 4) : 0
        if (steam) {
          const {x,y,z} = point.copy(m.bread).applyMatrix4(m.matrixWorld)
          for (let i = 0; i < steam; i++) {
            const clock = t*.61 + seed + i/steam
            const a = clock - Math.floor(clock)
            const side = i%2 ? 1 : -1
            plume.setXYZW(n, x+side*.84+.1*Math.sin(t*3+i)+windX*a*a*.36,
              y+a*.92, z+windZ*a*a*.36, .34+.49*a)
            tint.setXY(n++, .42*Math.sin(Math.PI*a)*(1-distance2/(lite ? 100 : 256)), .72+a*.12)
          }
        }
        if (m.vent) {
          const {x,y,z} = point.copy(m.vent).applyMatrix4(m.matrixWorld)
          const steps = (lite ? 5 : 9) - steam
          for (let i = 0; i < steps; i++) {
            const clock = t*.21 + seed + i/steps
            const a = clock - Math.floor(clock)
            const drift = a*a*5
            plume.setXYZW(n, x+drift*windX+a*.36*Math.sin(2*t+seed+a*5),
              y+a*(m.cold ? 5.1 : 4.2), z+drift*windZ, .82+(m.cold ? 2.96 : 2.55)*a)
            tint.setXY(n++, fade*(lite ? .56 : .41)*(m.cold ? 1.24 : 1)*(1-a)*Math.min(1,a*16), i*.71+a*.28)
          }
        }
        if (m.hearth && distance2 < (lite ? 12 : 20)**2 && ++hearths <= (lite ? 1 : 2)) {
          const {x,y,z} = point.copy(m.hearth).applyMatrix4(m.matrixWorld)
          const cycle = (t + seed)/3.7
          const age = (cycle - Math.floor(cycle))*3.7
          if (age < 1) for (let i = 0; i < (lite ? 4 : 8); i++) {
            const a = (age-i*.026) * 1.3
            if (a < 0 || a >= 1) continue
            const angle = i*2.4 + seed + Math.floor(cycle)
            plume.setXYZW(n, x+a*(.52*Math.cos(angle)+gust*.47), y+a*(2.85+.52*Math.sin(i)-2.36*a),
              z+.41*a*Math.sin(angle), .115)
            tint.setXY(n++, 1-a*a, -1)
          }
        }
      }
      cloud.visible = n > 0
      g.instanceCount = n
      if (n) plume.needsUpdate = tint.needsUpdate = true
    }
  }
}
