import * as T from './vendor/three.module.min.js'
import { grain } from './surfaces.js'

// A distant sky shares its horizon colour with the scene fog. No sky textures
// are downloaded, and the dome is culled in the overhead view.
export function atmosphere(scene) {
  const haze = new T.Fog(0xffedcb, 15, 48)
  const dusk = new T.Color(0x263552)
  const uniforms = {
    horizon: { value: haze.color },
    night: { value: 0 },
    clouds: { value: 0 },
    time: { value: 0 },
    flash: { value: 0 },
    detail: { value: grain() },
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(1, 32, 16),
    new T.ShaderMaterial({
      uniforms,
      depthWrite: false,
      side: T.BackSide,
      vertexShader: `varying vec3 ray;
  void main(){
    ray=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
      fragmentShader: `varying vec3 ray;uniform vec3 horizon;
  uniform float night,clouds,time,flash; uniform sampler2D detail;
  void main(){
    vec3 n=normalize(ray);
    float h=max(.0,n.y);
    vec3 sun=normalize(vec3(-34.,37.,9.));
    float light=max(0.,dot(n,sun));
    vec3 upper=mix(vec3(.12,.36,.64),vec3(.003,.007,.023),night);
    vec3 col=mix(horizon,upper,(1.-exp(-3.65*h))*(1.-.55*clouds));
    vec2 uv=n.xz/(h+.125)*.088+vec2(time*.0013,0.);
    float mist=texture2D(detail,uv).a*.62+texture2D(detail,2.4*uv).a*.28+
               texture2D(detail,6.1*uv).a*.1;
    float veil=smoothstep(.48-.15*clouds,.65,mist)*smoothstep(.0,.21,h);
    col=mix(col,horizon*(1.12-.32*clouds),veil*.74);
    vec3 glow=mix(vec3(1.,.75,.43),vec3(.65,.78,1.),night);
    col+=glow*(.26*pow(light,14.)+.8*pow(light,380.)+1.6*smoothstep(.9992,.9996,light))*(1.-clouds*.85)*(1.-veil*.81);
    col+=vec3(.46,.61,.92)*flash*(.42+.86*veil);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }`,
    }),
  )
  sky.renderOrder = -10
  scene.add(sky)
  return (lens, weather, night, inside, t, w, flash=0) => {
    sky.visible = lens.perspective && !inside
    if (!lens.perspective) {
      scene.fog = null
      return
    }
    const clouds = (weather === 'storm' ? 1 : weather === 'rain' ? 0.66 : w?.fog ? .72 : 0)*(w?.intensity??1)
    haze.color.set(inside ? scene.background : clouds ? 0x9caab5 : 0xffe6c1)
    if (w?.fog) haze.color.set(0xa6bcb9)
    if (w?.snow) haze.color.set(0xc0cfdd)
    if (w?.region==='steppe' && w.wind && !w.rain) haze.color.set(0xe4b883)
    if (!inside) haze.color.lerp(dusk, night)
    // Only distant scenery dissolves into haze. Combat visibility is server-side.
    const range=Math.min(lens.range,w?.range??48)
    const banks=w?.fog ? w.intensity : 0
    haze.near = lens.distance + Math.max(1.6, range * (.29 + .33*banks))
    haze.far = lens.distance + range + Math.min(17,(lens.range-range)*.66)*banks
    scene.fog = haze
    sky.position.set(lens.x, lens.y, lens.z)
    sky.scale.setScalar(lens.far * 0.94)
    uniforms.night.value = night
    uniforms.clouds.value = clouds
    uniforms.flash.value = flash
    uniforms.time.value = t
  }
}
