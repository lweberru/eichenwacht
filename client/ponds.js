import * as T from './vendor/three.module.min.js'
import { bankPoint, pools } from './pondSites.js'
import { random } from './world.js'
import { ground } from './relief.js'
import { batch } from './natureMesh.js'

const {sin,cos,PI}=Math
const tau=2*PI
function shore(s,lite) {
  const rand=random(71931+s.seed), {tri,oval,geometry}=batch()
  const edge=(a,k,h)=>{const [x,z]=bankPoint(s,a,k);return [x,h,z]}
  for(let i=0;i<48;i++){
    const a=tau*i/48,b=tau*(i+1)/48
    const l=edge(a,.98,.003),r=edge(b,.98,.003)
    const m=edge(a,1.04,.054),n=edge(b,1.04,.054)
    const u=edge(a,1.13,-.06),v=edge(b,1.13,-.06)
    tri(0x584b32,l,m,r);tri(0x675538,m,n,r)
    tri(0x748142,m,u,n);tri(0x657635,u,v,n)
  }
  for(let i=0;i<(lite?20:44);i++){
    const a=rand()*tau,[x,z]=bankPoint(s,a,.96+rand()*.1), w=.056+rand()**2*.24
    oval([0x70685a,0x897a60,0x526132,0x56574c][i%4],x,.016,z,w,w*.46,w*.69,a)
  }
  // Patchy reed beds with bent blades and brown seed heads.
  for(let i=0;i<(lite?3:5);i++){
    const a=i*2.35+s.angle
    for(let j=0;j<(lite?6:11);j++){
      const [x,z]=bankPoint(s,a+rand()*.41,.81+.18*rand()), h=.46+.64*rand()
      const left=[x-.014,0,z],right=[x+.014,0,z+.009],top=[x+.058,h,z+.07]
      tri(0x96a242,left,right,top)
      if(j%3===0)oval(0x7d4421,top[0],h-.04,top[2],.032,.129,.032)
      for(let f=0;f<3;f++){
        const angle=f*2.4+j,dx=.28*cos(angle),dz=.28*sin(angle)
        const mid=[x+dx*.32,h*.46,z+dz*.32],tip=[x+dx,h*(.46+.38*rand()),z+dz]
        const side=[mid[0]+dz*.19,mid[1],mid[2]-dx*.19]
        tri(0x516e25,left,mid,side);tri(f?0x88aa35:0xbcb84b,side,mid,tip)
      }
    }
  }
  function lily(x,z,r,flower) {
    const a=rand()*tau
    for(let i=0;i<11;i++){
      const ray=j=>[x+cos(a+j*tau/12)*r,.014+.005*sin(j*4),z+sin(a+j*tau/12)*r]
      tri(i%3?0x347139:0x528733,[x,.006,z],ray(i+1),ray(i))
      if(flower) {
        const b=i*tau/11, w=i%2?.127:.088
        tri(i%2?0xf9d3dd:0xfff9ee,[x,.02,z],[x+w*cos(b-.48),.081,z+w*sin(b-.48)],
          [x+w*cos(b),i%2?.103:.154,z+w*sin(b)])
      }
    }
    if(flower)oval(0xffbf36,x,.079,z,.055,.05,.055)
  }
  for(let i=0;i<(lite?6:12);i++){
    const [x,z]=bankPoint(s,i*2.4,.51+rand()*.24)
    if(Math.hypot(x+.73,z)<.51)continue
    lily(x,z,.11+rand()*.12,i%3===0)
  }
  lily(-.73,0,.24,false)
  // Frog faces +X. Its hind feet and throat move separately.
  oval(0x64932d,0,.084,0,.137,.087,.104,0,1)
  oval(0x93bd32,.108,.115,0,.088,.072,.10,0,1)
  oval(0xe3da8a,.125,.076,0,.071,.047,.085,0,2)
  for(const k of [-1,1]){
    oval(0x4a782b,-.066,.062,k*.085,.113,.063,.056,k*.42,3)
    oval(0x9ca837,-.11,.029,k*.125,.079,.019,.036,-k*.32,3)
    oval(0x97be43,.103,.057,k*.081,.032,.069,.023,0,1)
    oval(0x9eb32f,.107,.166,k*.055,.037,.04,.034,0,1)
    oval(0xf4af24,.127,.175,k*.065,.028,.024,.026,0,1)
    oval(0x131e18,.145,.176,k*.072,.016,.018,.02,0,1)
  }
  // A single dragonfly with two pairs of hinged wings.
  oval(0x1db9ba,0,0,0,.14,.018,.019,0,4)
  oval(0x145267,.103,0,0,.039,.037,.035,0,4)
  for(const k of [-1,1]) for(const f of [-1,1]){
    const a=[.038,0,0],b=[f*.082,.012,k*.18],c=[f*.056+.047,.02,k*.133]
    tri(0xacf1ed,a,b,c,5)
    tri(0x4ba7ad,a,[b[0]-.009,b[1],b[2]],b,5)
  }
  const geo=geometry()
  geo.boundingSphere=new T.Sphere(new T.Vector3(),5)
  return geo
}

function poolGeometry(s) {
  const pos=[0,0,0],r=[0],idx=[]
  for(let i=0;i<48;i++){
    const [x,z]=bankPoint(s,tau*i/48)
    pos.push(x,0,z);r.push(1)
    idx.push(0,(i+1)%48+1,i+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('edge',new T.Float32BufferAttribute(r,1))
  g.setIndex(idx)
  return g
}

export function woodlandPools(scene,shared) {
  const cycle={value:0},close={value:0}
  const land=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  land.onBeforeCompile=shader=>{
    shader.uniforms.cycle=cycle
    shader.uniforms.closeUp=close
    shader.vertexShader='attribute float part; uniform float cycle,closeUp;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
      if(part>0.){
        if(closeUp<.5)transformed=vec3(0.,-.5,0.);
        else if(part<3.5){
          float leap=clamp((cycle-3.)/.57,0.,1.);
          float swim=smoothstep(5.,8.,cycle);
          if(part==3.)transformed.x+=min(0.,position.x)*.91*sin(leap*3.14159);
          if(part==2.)transformed.y-=.034*max(0.,sin((cycle-1.)*18.))*step(1.,cycle)*step(cycle,1.86);
          transformed.x+=-.73+1.18*(leap-swim);
          transformed.y+=.018+2.04*leap*(1.-leap)-.26*smoothstep(.86,1.,leap)*(1.-swim);
        } else {
          if(part==5.)transformed.y+=abs(position.z)*.53*sin(cycle*112.);
          float angleTime=cycle*1.12;
          float t=angleTime+.55*sin(angleTime*2.);
          float angle=1.5708+t;
          transformed.xz=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*transformed.xz+
            vec2(1.13*cos(t),.85*sin(t));
          transformed.y+=.62+.14*sin(3.*t);
        }
      }`)
  }
  const water=new T.ShaderMaterial({
    fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),time:shared.time,grain:shared.grain,daylight:shared.daylight,cycle,closeUp:close},
    vertexShader:`attribute float edge; varying vec2 p; varying float radius;
    #include <fog_pars_vertex>
    void main(){
      p=position.xz; radius=edge;
      vec4 mvPosition=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
    }`,
    fragmentShader:`varying vec2 p; varying float radius;
    uniform sampler2D grain; uniform float time,daylight,cycle,closeUp;
    #include <fog_pars_fragment>
    void main(){
      float wind=texture2D(grain,p*vec2(.13,.41)+vec2(.013,-.024)*time).a;
      float shade=texture2D(grain,p*.14+wind*.053).a;
      vec3 color=mix(vec3(.012,.091,.092),vec3(.11,.29,.167),smoothstep(.2,.93,radius+shade*.23));
      color=mix(color,vec3(.185,.146,.067),smoothstep(.85,1.,radius));
      color*=.54+shade*.87;
      color+=vec3(.57,.84,.92)*smoothstep(.59,.84,wind)*(.35+shade);
      float age=cycle-3.57;
      if(age>0. && age<2.1 && closeUp>.5){
        float dist=length(p-vec2(.45,0.))+.046*(wind-.5);
        float wave=age*1.14-dist;
        color+=vec3(.52,.75,.73)*smoothstep(.46,1.,cos(wave*29.))*
          smoothstep(-.05,.05,wave)*(1.-smoothstep(.0,.66,wave))*(1.-age/2.1);
      }
      gl_FragColor=vec4(color*daylight,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`
  })
  let last,shoreline,surface,quality
  const sound={gain:0,phase:0}
  return (p,t,outside,lite,homes)=>{
    let site
    const range=lite?20:32
    if(outside) for(const s of pools){
      if((s.x-p.x)**2+(s.z-p.z)**2<range*range){site=s;break}
    }
    if(site && homes?.some(h=>Math.hypot(site.x-h.x,site.z-h.z)<(h.r||4)+4))site=null
    if(!site){if(surface)surface.visible=shoreline.visible=false;return}
    if(last!==site||lite!==quality){
      if(surface){
        surface.geometry.dispose();shoreline.geometry.dispose()
        surface.geometry=poolGeometry(site);shoreline.geometry=shore(site,lite)
      } else {
        surface=new T.Mesh(poolGeometry(site),water)
        shoreline=new T.Mesh(shore(site,lite),land)
        shoreline.receiveShadow=true
        scene.add(surface,shoreline)
      }
      surface.position.set(site.x,ground(site.x,site.z)+.037,site.z)
      shoreline.position.copy(surface.position)
      last=site;quality=lite
    }
    surface.visible=shoreline.visible=true
    const d=Math.hypot(site.x-p.x,site.z-p.z)
    close.value=d<(lite?9:14)?1:0
    cycle.value=(t+site.seed*2.27)%11.22
    sound.gain=Math.max(0,1-d/10)
    sound.phase=cycle.value
    return sound
  }
}
