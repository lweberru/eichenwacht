import * as T from './vendor/three.module.min.js'
import { grain } from './surfaces.js'

// A shared ring of curling tongues around each palm. All instances follow
// the current grip, but rise along world Y regardless of wrist orientation.
const { sin, cos, PI } = Math
const reach = [0, .085, .215, .315, .43]
const density = [0, 0, 4, 5, 6]
export function handFire(fx) {
  const phase = { value: 0 }
  const material = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { phase, noiseMap: {value:grain()} },
    vertexShader: `
      uniform float phase;
      varying vec3 plume;
      varying float facing, strength;
      void main() {
        float h=position.y+.5;
        float seed=dot(normalize(instanceMatrix[0].xz),vec2(1.7,2.1));
        float t=phase*6.4+seed;
        float curl=h*7.-t;
        float width=pow(max(0.,1.-h),.62)*smoothstep(0.,.21,h);
        vec3 p=position;
        p.xz*=width*(1.19+.23*sin(curl*1.6+position.z*2.));
        p.xz+=h*vec2(.72*sin(curl)+.39*sin(1.7*curl),.63*cos(curl*.84));
        p.y=h*(.89+.12*sin(t*.71)+.07*sin(t*1.37))-.21;
        vec4 mv=modelViewMatrix*instanceMatrix*vec4(p,1.);
        vec3 radial=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);
        vec3 eye=normalize(-mv.xyz);
        float pitch=dot(eye,viewMatrix[1].xyz);
        facing=dot(radial,eye)+.74*pitch*pitch;
        strength=instanceColor.r;
        plume=vec3(uv.x,h,seed);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `
      uniform sampler2D noiseMap;
      uniform float phase;
      varying vec3 plume;
      varying float facing, strength;
      void main() {
        float h=plume.y;
        vec2 uv=vec2(plume.x,h*.50-phase*.39);
        float n=texture2D(noiseMap,uv).a-.5;
        float wisps=texture2D(noiseMap,uv*2.+vec2(.13*n,-phase*.15)).a-.5;
        float heat=.56-h+.72*facing+n*.96+wisps*.52;
        vec3 rgb=mix(vec3(.86,.012,.001),vec3(1.,.19,.004),smoothstep(.15,.55,heat));
        rgb=mix(rgb,vec3(1.,.76,.055),smoothstep(.53,.87,heat));
        rgb=mix(rgb,vec3(1.,1.,.78),smoothstep(.84,1.18,heat));
        float a=smoothstep(.07,.34,h+.21*n)*(1.-smoothstep(.52,.98,h-.45*n));
        a*=smoothstep(-.19,.25,heat)*smoothstep(.18,.92,facing+n*.65);
        gl_FragColor=vec4(rgb,a*strength);
        #include <colorspace_fragment>
      }`,
  })
  // 12 visible players, two hands, up to six tongues each. No lights or
  // render objects per actor. Bloom and sparks share one depth-tested batch.
  const draw = fx.batch(new T.CylinderGeometry(1,1,1,10,10,true),144,false,material)
  draw.mesh.name = 'FX/handFire'
  const glow = fx.batch(new T.PlaneGeometry(2,2),192,false,new T.ShaderMaterial({
    transparent:true, depthWrite:false, blending:T.AdditiveBlending,
    vertexShader: `
      varying vec2 offset;
      varying vec3 energy;
      void main() {
        vec4 mv=modelViewMatrix*instanceMatrix[3];
        offset=position.xy;
        energy=instanceColor;
        vec2 size=vec2(instanceMatrix[0].x,instanceMatrix[1].y);
        mv.xy+=offset*size;
        mv.z+=min(.085,size.x*.3);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `
      varying vec2 offset;
      varying vec3 energy;
      void main(){
        float q=max(0.,1.-dot(offset,offset));
        gl_FragColor=vec4(energy,q*q*q);
        #include <colorspace_fragment>
      }`,
  }))
  glow.mesh.name = 'FX/handGlow'
  const point = new T.Vector3()
  function paint(hand,stage,power,time,detail) {
    const n = detail ? density[stage] : Math.min(3, density[stage])
    const pulse = .9 + .065*sin(time*4.4) + .035*sin(time*7.9)
    for (let i=0;i<n;i++) {
      const a = (i%3)*2*PI/3 + (i>=3 ? PI/3 : 0) + .21*sin(time*2.7+i) + time*.48
      const beat = time*(4.1+.45*i)+i*2.4
      const r = .069 + .009*sin(beat)
      const w = (.018 + stage*.011)*(1.12-.12*detail)
      const h = reach[stage]*(.89+.18*sin(beat)+.2*cos(i*2.7))
      point.set(hand.x+r*cos(a),hand.y-.034+.012*sin(beat),hand.z+r*sin(a))
      draw(point,0xffffff,power*pulse*(i < 3 ? 1 : detail),w,h,w,a)
    }
    point.copy(hand).y += .012*stage
    glow(point,0xff3d06,power*pulse*.32,.126+stage*.045,.14+stage*.055)
    const sparks = detail ? stage*2-1 : 1
    for (let i=0;i<sparks;i++) {
      const u = (time*(.85+.08*(i%3))+i*.618)%1
      const a = i*2.4 + .67*time
      const r = .089 + u*.054*sin(time*4+i)
      const s = .008 + .004*cos(i*5)
      point.set(hand.x+r*cos(a),hand.y+u*(reach[stage]+.17),hand.z+r*sin(a))
      glow(point,i%2 ? 0xff6515 : 0xffdc65,power*sin(u*PI)*(i===0?1:detail),s*1.32,s*2.7)
    }
  }
  return (left,right,stage,power,time,detail,t) => {
    phase.value = t
    paint(left,stage,power,time,detail)
    paint(right,stage,power,time+1.93,detail)
  }
}
