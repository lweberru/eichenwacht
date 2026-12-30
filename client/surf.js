import * as T from './vendor/three.module.min.js'
import { east, south, bank, piers } from './land.js'

// One small moving window per coastline. The shared borders of adjacent
// windows always use the same metre samples and the same absolute phase.
export function surfStrip(eastern,center,lite) {
  const pos=[],wave=[],idx=[]
  const shore=eastern?east:south
  const step=lite?2:1, span=lite?54:80
  const rows=lite?20:32
  for(let u=center-span;u<=center+span;u+=step) {
    const edge=shore(u), x=eastern?edge:u,z=eastern?u:edge
    const tide=Math.min(1,Math.max(0,bank(x-(eastern?3:0),z-(eastern?0:3))*.75))
    const harbor=piers.some(p=>Math.hypot(p.x-x,p.z-z)<12)
    const exposure=tide*(harbor ? .19 : 1)
    for(let i=0;i<=rows;i++) {
      const d=10*i/rows-.82, k=pos.length/3, a=k-rows-1
      pos.push(x+(eastern?d:0),.031,z+(eastern?0:d))
      wave.push(u,d,exposure)
      if(i && u>center-span) {
        if(eastern)idx.push(a-1,k-1,a,a,k-1,k)
        else idx.push(a-1,a,k-1,a,k,k-1)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('wave',new T.Float32BufferAttribute(wave,3))
  geo.setIndex(idx)
  return geo
}

export function breakers(scene,shared) {
  const swell={value:1}
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,fog:true,
    uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),time:shared.time,daylight:shared.daylight,
      grain:shared.grain,swell},
    vertexShader:`attribute vec3 wave;
      uniform float time,swell;
      varying vec3 coast;
      varying float front;
      #include <fog_pars_vertex>
      void main(){
        float u=wave.x,d=wave.y;
        float phase=d+.29*sin(.44*u+time*.41)+.55*sin(.157*u-time*.28)+time*1.72;
        front=phase;
        float rise=pow(.5+.5*cos(phase*1.31),6.);
        float lip=smoothstep(-.35,1.52,d)*(1.-smoothstep(3.,9.,d));
        float surge=wave.z*swell*(.83+.17*sin(.38*u+.6*time));
        vec3 p=position;
        p.y+=surge*lip*(.032+rise*.315);
        coast=vec3(u,d,surge);
        vec4 mvPosition=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader:`uniform float time,daylight;
      uniform sampler2D grain;
      varying vec3 coast;
      varying float front;
      #include <fog_pars_fragment>
      void main(){
        float d=coast.y;
        float a=texture2D(grain,coast.xy*vec2(.165,.23)+vec2(.014,.14)*time).a;
        float b=texture2D(grain,coast.xy*.72+vec2(.04,-.11)*time).r;
        float t=front*1.31+(a-.5)*1.62;
        float crest=smoothstep(.70,1.,cos(t));
        float spill=smoothstep(.08,.99,cos(t-.86));
        float breakage=1.-smoothstep(2.,5.3,d+1.6*(a-.5));
        float swash=d+.25+.38*cos(t*.57)+.45*(a-.5);
        float lace=1.-smoothstep(.0,.13,abs(swash-.096));
        float streak=smoothstep(.19,.62,a+.18*sin(coast.x*1.41+time));
        float foam=(crest+.56*spill)*(.19+.81*breakage)*smoothstep(.46,.79,b+.32*a)*(.42+.64*streak)+lace*.65;
        float fade=smoothstep(-.04,.08,swash)*(1.-smoothstep(6.,9.,d))*smoothstep(-.82,-.5,d);
        vec3 color=mix(vec3(.015,.205,.226),vec3(.17,.61,.58),.37+.36*cos(t+.7));
        color=mix(color,vec3(.91,.985,1.),clamp(foam,0.,1.));
        float wet=smoothstep(-.5,.4,d);
        gl_FragColor=vec4(color*daylight,clamp(fade*coast.z*(foam+.21+wet*.28),0.,1.));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  })
  const strips=[]
  function show(eastern,u,gap,lite,outside) {
    const index=eastern?1:0
    let mesh=strips[index]
    const center=Math.round(u/32)*32
    if(!outside || Math.abs(gap)>(lite?52:85) || u < -705 || u>396) {
      if(mesh)mesh.visible=false
      return
    }
    if(!mesh || mesh.userData.center!==center || mesh.userData.lite!==lite) {
      const geometry=surfStrip(eastern,center,lite)
      if(!mesh){
        mesh=strips[index]=new T.Mesh(geometry,material)
        scene.add(mesh)
      } else {
        mesh.geometry.dispose()
        mesh.geometry=geometry
      }
      mesh.userData={center,lite}
    }
    mesh.visible=true
  }
  return (p,outside,lite,weather)=>{
    swell.value=weather==='storm'?1.33:weather==='wind'?1.05:.79
    show(true,p.z,east(p.z)-p.x,lite,outside)
    show(false,p.x,south(p.x)-p.z,lite,outside)
  }
}
