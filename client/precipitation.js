import * as T from './vendor/three.module.min.js'
import { winter } from './climate.js'

// One depth-tested batch. Drops are anchored to the world, not to the
// camera. Only the centre of the recycling volume follows the character.
export function precipitation(scene) {
  const capacity = 5200
  let mesh
  const uniforms = {
    centre: { value: new T.Vector3() },
    seconds: { value: 0 },
    storm: { value: 0 },
    flow: { value: new T.Vector2() },
    snow: { value: 0 },
    light: { value: 1 },
  }
  function create() {
    const geometry = new T.InstancedBufferGeometry()
    geometry.setAttribute(
      'position',
      new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3),
    )
    geometry.setIndex([0, 1, 2, 0, 2, 3])
    const seeds = new Float32Array(capacity * 4)
    let seed = 3921
    for (let i = 0; i < seeds.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      seeds[i] = seed / 4294967296
    }
    geometry.setAttribute('drop', new T.InstancedBufferAttribute(seeds, 4))
    const material = new T.ShaderMaterial({
      depthWrite: false,
      transparent: true,
      uniforms,
      vertexShader: `
        attribute vec4 drop;
        uniform vec3 centre;
        uniform float seconds, storm, snow;
        uniform vec2 flow;
        varying vec2 uvDrop;
        varying float opacity;
        void main(){
          float t=seconds, k=drop.w;
          vec3 extent=vec3(42.,26.,42.);
          vec3 gust=vec3(1.75+storm*2.7,-13.-k*5.,.65);
          vec3 drift=vec3(.39+storm*1.35,-1.15-k*.87,.25);
          vec3 velocity=mix(gust,drift,snow);
          velocity.xz=flow*mix(2.8,1.26,snow);
          vec3 location=drop.xyz*extent + t*velocity;
          float phase=t*(.75+k)+drop.x*37.;
          location.xz+=snow*vec2(sin(phase)*.64,cos(.65*phase)*.43);
          vec3 offset=mod(location-centre+extent*.5,extent)-extent*.5;
          vec4 view=viewMatrix*vec4(centre+offset,1.);
          vec2 direction=(mat3(viewMatrix)*velocity).xy;
          float stretch=length(direction)/length(velocity);
          vec2 axis=normalize(direction+vec2(.0001));
          vec2 across=vec2(axis.y,-axis.x);
          float radius=mix(.018,.049,snow)*(.66+k*.65);
          float halfLength=mix(.08+.21*stretch,radius,snow);
          view.xy+=across*position.x*radius + axis*position.y*halfLength;
          uvDrop=position.xy;
          vec3 edge=abs(offset)/extent;
          opacity=(.48+.38*k)*(1.-smoothstep(.38,.5,max(max(edge.x,edge.z),edge.y)))
            *smoothstep(.7,3.8,-view.z);
          gl_Position=projectionMatrix*view;
        }`,
      fragmentShader: `
        uniform float snow, light;
        varying vec2 uvDrop;
        varying float opacity;
        void main(){
          float distance2=dot(uvDrop,uvDrop);
          float edge=1.-smoothstep(.1,1.,distance2);
          float gleam=mix(.24+.3*uvDrop.y+.18,sqrt(edge),snow);
          gl_FragColor=vec4(mix(vec3(.55,.74,1.),vec3(.96,.985,1.),snow)*light,edge*gleam*opacity);
          #include <colorspace_fragment>
        }`,
    })
    mesh = new T.Mesh(geometry, material)
    mesh.name = 'precipitation'
    mesh.frustumCulled = false
    mesh.renderOrder = 2
    scene.add(mesh)
  }
  return (p, sky, outside, base, t, night, low, blizzard=false, climate) => {
    if (!outside || (sky !== 'rain' && sky !== 'storm')) {
      if (mesh) mesh.visible = false
      return
    }
    if (!mesh) create()
    const storm = sky === 'storm'
    mesh.visible = true
    mesh.geometry.instanceCount = low ? (storm ? 2100 : 1300) : storm ? capacity : 3400
    uniforms.centre.value.set(p.x, base + 6, p.z)
    uniforms.seconds.value = t
    uniforms.snow.value = climate ? +!!climate.snow : +(blizzard || winter(p.x, p.z))
    const angle=(climate?.angle??70)*Math.PI/180
    uniforms.flow.value.set(Math.sin(angle),Math.cos(angle)).multiplyScalar(climate ? .15+.77*climate.wind : storm?1.5:.65)
    if(climate) mesh.geometry.instanceCount=Math.floor(mesh.geometry.instanceCount*climate.intensity)
    uniforms.storm.value = +storm
    uniforms.light.value = 1 - night * 0.56
  }
}
