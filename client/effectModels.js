import * as T from './vendor/three.module.min.js'
import { GLTFLoader } from './vendor/GLTFLoader.js'
import { grain } from './surfaces.js'

// A single request for all views, including the motion and bestiary dioramas.
// Each scene owns its instance buffers, the immutable geometry is shared.
let loading, loaded
export function loadEffects(data) {
  if (!loading && (data || typeof window !== 'undefined')) {
    const loader = new GLTFLoader()
    const source = data ? loader.parseAsync(data, '') : loader.loadAsync('/art/weapons/effects.glb')
    loading = source
      .then(({ scene }) => {
        const models = {}
        for (const m of scene.children) {
          models[m.name] = m.geometry
          m.material.dispose()
        }
        loaded = models
        return models
      })
      .catch((err) => {
        loading = undefined
        console.warn('Effektmodelle nicht geladen', err)
      })
  }
  return loading
}
const empty = new T.BufferGeometry()
export function attachModel(mesh, name) {
  mesh.name = 'FX/' + name
  mesh.geometry = empty
  mesh.frustumCulled = false
  if (loaded?.[name]) mesh.geometry = loaded[name]
  else
    loadEffects()?.then((models) => {
      if (models?.[name]) mesh.geometry = models[name]
    })
}
function material(style, phase) {
  const solid = style === 'metal'
  const mat = new T.ShaderMaterial({
    uniforms: { phase, noiseMap: { value: grain() } },
    vertexColors: true,
    transparent: !solid,
    depthWrite: solid,
    side: T.DoubleSide,
    defines: { [style.toUpperCase()]: 1 },
    vertexShader: `
      uniform float phase;
      varying vec3 localPos, tint, paint, N, eye;
      varying float seed;
      void main(){
        vec3 p=position;
        seed=dot(instanceMatrix[3].xz,vec2(.73,.41));
        #ifdef PLUME
          float t=phase*6.+seed;
          p.x+=.22*p.y*sin(p.y*6.-t);
          p.z+=.31*p.y*cos(p.y*8.-t*.72);
          p.xz*=1.+.14*sin(p.y*12.-t*1.6);
        #endif
        localPos=position;
        paint=color;
        tint=instanceColor;
        mat4 matrix=modelViewMatrix*instanceMatrix;
        vec4 mv=matrix*vec4(p,1.);
        mat3 basis=mat3(matrix);
        vec3 scale=vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
        N=normalize(basis*(normal/max(scale,vec3(1.e-10))));
        eye=isOrthographic?vec3(0.,0.,1.):normalize(-mv.xyz);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader: `
      uniform sampler2D noiseMap;
      uniform float phase;
      varying float seed;
      varying vec3 localPos, tint, paint, N, eye;
      void main(){
        vec3 p=localPos;
        float strength=max(tint.r,max(tint.g,tint.b));
        vec3 hue=tint/max(.001,strength);
        vec3 n=normalize(N);
        float edge=pow(1.-clamp(abs(dot(n,eye)),0.,1.),2.);
        float key=abs(dot(n,vec3(-.4,.78,.47)));
        float glint=pow(abs(dot(n,normalize(vec3(-.5,.87,1.8)))),24.);
        float alpha=clamp(strength,0.,1.);
        vec3 rgb=hue*paint*(.48+.85*key)+.43*glint+.18*edge*hue;
        #ifdef METAL
          rgb=paint*(.45+.84*key)+glint*.65;
          alpha=1.;
        #endif
        #ifdef JEWEL
          rgb+=hue*(.48*edge+.27)+vec3(.7*glint);
          alpha*=.83;
        #endif
        #ifdef ICE
          float vein=texture2D(noiseMap,vec2(p.x+.5*p.z,p.y*1.7)*.33).a;
          float streak=smoothstep(.89,1.,sin(8.*p.y+vein*6.+phase*4.));
          rgb=paint*hue*(.6+key*.55)+vec3(.44*edge+.92*glint+.16*streak)+vec3(.02,.07,.17);
          alpha*=.83+.17*edge;
        #endif
        #ifdef PLUME
          vec2 uv=vec2(p.x*.22+p.z*.17+seed,p.y*.46-phase*.63);
          float billow=texture2D(noiseMap,uv).a;
          float curl=texture2D(noiseMap,uv*1.71+vec2(billow*.37,-phase*.22)).a;
          float heat=1.15-p.y*.91+(billow-.5)*1.6+(curl-.5)*1.45-edge*.17;
          alpha*=smoothstep(.21,.56,heat)*.88;
          rgb=mix(vec3(.48,.012,.002),vec3(1.,.165,.005),smoothstep(.27,.72,heat));
          rgb=mix(rgb,vec3(1.,.95,.45),smoothstep(.7,1.32,heat));
        #endif
        #ifdef SUN
          float hot=texture2D(noiseMap,vec2(p.x-p.y*.52,p.z+p.y*.63)*.37+vec2(.0,phase*.41)).a;
          rgb=mix(vec3(1.,.064,.002),vec3(1.,.96,.41),smoothstep(.26,.64,hot+.17*edge));
        #endif
        #ifdef ROCK
          vec2 uv=vec2(p.x-p.y*.51,p.z+p.y*.63)*.36;
          float cracks=abs(texture2D(noiseMap,uv).a-.47);
          float hot=(1.-smoothstep(.012,.065,cracks))*(.74+.26*sin(phase*9.+p.z*4.));
          rgb=paint*(.015+.044*key)+hue*(hot+.082)+vec3(1.,.75,.15)*pow(hot,4.);
        #endif
        #ifdef WIND
          float a=atan(p.x,p.z)/6.2831853;
          vec2 uv=vec2(a*2.-phase*.87,p.y*1.7-phase*.62);
          float cloud=texture2D(noiseMap,uv).a;
          float spiral=sin(6.2831853*(a*3.-p.y*4.-phase*1.66)+cloud*5.);
          float rim=smoothstep(.46,1.,spiral);
          alpha*=smoothstep(.08,.38,cloud-.11*spiral)*(1.-smoothstep(.68,1.,p.y))*(.23+rim*.36);
          rgb=mix(vec3(.052,.15,.19),hue,.13+.47*rim+.25*edge);
        #endif
        #ifdef GATE
          float a=atan(p.y,p.x)/6.2831853;
          float r=length(p.xy);
          float grain=texture2D(noiseMap,vec2(a*2.+phase*.41,r-phase*.72)).a;
          float wave=sin(6.2831853*(a*3.+r*2.+phase*.97)+grain*6.);
          rgb=hue*(.17+.28*wave)+vec3(.05,.02,.15)+vec3(.25,.98,1.)*pow(r,6.)*(1.+wave);
          alpha*=.4+.55*r;
        #endif
        if(alpha<.012)discard;
        gl_FragColor=vec4(rgb,alpha);
        #include <colorspace_fragment>
      }`,
  })
  mat.forceSinglePass = true
  return mat
}
export function effectModels(batch, phase) {
  const materials = {}
  function model(name, style, n) {
    const draw = batch(empty, n, false, (materials[style] ??= material(style, phase)))
    attachModel(draw.mesh, name)
    // Until the pack has arrived, continue drawing trails, lights and ground marks.
    return (...args) => {
      if (draw.mesh.geometry !== empty) draw(...args)
    }
  }
  const lens = new T.SphereGeometry(1, 48, 28)
  lens.type = 'PortalLens'
  lens.setAttribute(
    'color',
    new T.Float32BufferAttribute(new Float32Array(lens.attributes.position.count * 3).fill(1), 3)
  )
  return {
    arrow: model('arrow', 'metal', 100),
    quarrel: model('quarrel', 'metal', 32),
    leaf: model('leaf', 'flora', 900),
    thorn: model('thorn', 'flora', 140),
    shard: model('crystal', 'ice', 620),
    plate: model('aegis', 'jewel', 440),
    orb: model('stone', 'sun', 28),
    rock: model('stone', 'rock', 200),
    flame: model('plume', 'plume', 260),
    funnel: model('funnel', 'wind', 12),
    star: model('star', 'jewel', 1024),
    gate: batch(lens, 20, false, material('gate', phase)),
  }
}
