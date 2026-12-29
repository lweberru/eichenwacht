import * as T from './vendor/three.module.min.js'

// The four piers are much farther apart than the view distance. Reuse
// one berth, even when crossing the world with a travel spell.
export function harbourMotion(scene, piers, boat, float) {
  const berth = new T.Group(), floats = [float, float.clone()]
  const g = new T.BufferGeometry()
  const ends = new T.BufferAttribute(new Float32Array(24), 3).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position', ends)
  const ropes = new T.LineSegments(g, new T.LineBasicMaterial({color:0x805631}))
  ropes.frustumCulled = berth.visible = false
  berth.add(boat, ropes, ...floats)
  scene.add(berth)
  const cleat = new T.Vector3()
  return (p, outside, t, weather, low) => {
    berth.visible = false
    if (!outside) return
    const radius = low ? 45 : 72
    for (const pier of piers) {
      if ((pier.x-p.x)**2 + (pier.z-p.z)**2 > radius*radius) continue
      berth.visible = true
      berth.position.set(pier.x, 0, pier.z)
      const wave = weather === 'storm' ? 1.55 : weather === 'wind' ? 1.22 : .88
      const a = t*1.63 + pier.z
      boat.position.set(5.33, .075 + .064*wave*Math.sin(a), -3.32)
      boat.rotation.set(.035*wave*Math.sin(a+.3), 1.39, .061*wave*Math.sin(a*.84), 'YXZ')
      boat.updateMatrix()
      for (let i=0; i<2; i++) {
        const f = floats[i], phase = a*1.27 + i*2.7
        f.visible = i === 0 || !low
        f.position.set(8.7+i*2.8, .075*wave*Math.sin(phase), 3.8+i*2.2)
        f.rotation.z = .24*wave*Math.cos(phase)
        // From the two jetty posts to the near gunwale, with a little slack.
        const post = i ? 6.3 : 2.7
        cleat.set(i ? -1.02 : -.94, i ? .84 : .80, i ? 1.75 : -2.29).applyMatrix4(boat.matrix)
        ends.setXYZ(i*4,post,.81,-1.62)
        for(let j=1; j<=2; j++) ends.setXYZ(i*4+j,(post+cleat.x)*.5,.23+cleat.y*.5,(-1.62+cleat.z)*.5)
        ends.setXYZ(i*4+3,cleat.x,cleat.y,cleat.z)
      }
      ends.needsUpdate = true
      return
    }
  }
}
