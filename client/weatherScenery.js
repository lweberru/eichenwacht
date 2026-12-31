import * as T from './vendor/three.module.min.js'
import { ground } from './relief.js'
import { random, clear, nearby, town, objects } from './world.js'
import { treeForm } from './treeGrowth.js'
import { winter, stormSlot, strikeTime, regionAt } from './climate.js'
import { grain } from './surfaces.js'
import { road, wet } from './land.js'

const V=T.Vector3, turn=Math.PI*2
// A branching tumbleweed or a forked lightning channel, baked as one mesh.
function branches(bolt=false) {
  const rand=random(bolt?641:987), positions=[], colors=[], indices=[]
  const stem=(a,b,r,end,tint,alpha=1)=>{
    const dir=b.clone().sub(a).normalize()
    const right=new V().crossVectors(dir,Math.abs(dir.y)>.94?new V(1,0,0):new V(0,1,0)).normalize()
    const up=new V().crossVectors(dir,right)
    const start=positions.length/3, color=new T.Color(tint)
    for (let i=0;i<3;i++) {
      const o=right.clone().multiplyScalar(Math.cos(turn*i/3)).addScaledVector(up,Math.sin(turn*i/3))
      for (const [q,s] of [[a,r],[b,end]]) {
        const v=q.clone().addScaledVector(o,s)
        positions.push(v.x,v.y,v.z)
        colors.push(color.r,color.g,color.b)
        if (bolt) colors.push(alpha)
      }
      const m=start+i*2,n=start+(i+1)%3*2
      indices.push(m,n,m+1,n,n+1,m+1)
    }
  }
  if (bolt) {
    // Start exactly at the impact point. The core and the blue corona
    // share one additive draw call, including the side channels.
    function fork(from,dx,dy,n,width) {
      for(let i=0;i<n;i++) {
        const to=from.clone().add(new V(dx+(rand()-.5)*.98,dy,(rand()-.5)*.75))
        stem(from,to,width*5,width*4.9,0x538bff,.09)
        stem(from,to,width*2.4,width*2.35,0x88beff,.21)
        stem(from,to,width,width*.98,0xeafaff)
        if(n>10 && i%4===2) fork(to,(rand()>.5?1:-1)*.68,-.46,5,width*.47)
        from=to
        if(n<10) width*=.78
      }
    }
    fork(new V(),.035,.85,37,.057)
  } else {
    const straw=[0xffdc92,0x995025,0xd7994f,0x6a371d,0xf4bc6b]
    function twig(from,axis,depth) {
      const tip=from.clone().addScaledVector(axis,[.17,.23,.29,.34][depth])
      const r=[.008,.014,.021,.033][depth]
      stem(from,tip,r,r*.65,straw[Math.floor(rand()*straw.length)])
      if (depth===0) return
      for(const sign of [-1,1]) {
        const dir=axis.clone().add(new V(rand()-.5,rand()-.5,rand()-.5).multiplyScalar(1.47*sign)).normalize()
        twig(tip,dir,depth-1)
      }
    }
    for (let i=0;i<32;i++) {
      const y=(i+.5)/16-1, r=Math.sqrt(1-y*y)
      twig(new V(),new V(r*Math.cos(i*2.4),y,r*Math.sin(i*2.4)),3)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,bolt?4:3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

// Three overlapping, twisted volumes with ragged edges. No screen-space filters.
function spiral() {
  const positions=[],uv=[],index=[]
  for(let layer=0;layer<3;layer++) {
    for(let i=0;i<=26;i++) for(let j=0;j<=16;j++) {
      const y=i/26, a=j/16*turn+layer*2.1+y*(5+layer)
      const r=(.17+y*y*1.25+.49*Math.exp(-y*24))*(.8+layer*.21+.13*Math.cos(a*3+5*y))
      const n=positions.length/3
      positions.push(r*Math.sin(a),y*4.9,r*Math.cos(a))
      uv.push(j/16+layer*.32,y)
      if (i&&j) index.push(n-18,n-1,n-17,n-17,n-1,n)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(index)
  return new T.Mesh(geo,new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{clock:{value:0},fade:{value:0},flow:{value:new T.Vector2()}},
    vertexShader:`
      uniform float clock;
      uniform vec2 flow;
      varying vec2 v;
      void main(){
        v=uv;
        vec3 p=position;
        float a=clock*2.7;
        p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;
        p.xz+=flow*v.y*v.y*1.32+vec2(sin(v.y*7.+clock*2.),cos(clock+v.y*6.))*v.y*.38;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec2 v;
      uniform float clock,fade;
      void main(){
        float a=v.x*6.283185;
        float wave=sin(a*3.+v.y*23.-clock*4.+sin(a*5.+v.y*10.-clock*3.));
        float wisp=sin(a*7.+v.y*43.-clock*5.+wave*1.3);
        float mask=smoothstep(0.,.04,v.y)*(1.-smoothstep(.42,1.,v.y+.08*wave));
        vec3 sand=mix(vec3(.34,.14,.052),vec3(1.,.85,.56),.46+.33*wave+.20*wisp);
        gl_FragColor=vec4(sand,(.19+.084*wave+.037*wisp)*fade*mask);
      }`
  }))
}

// Project the view ray onto the middle of each flattened puff. Its chord
// fades out at the silhouette, so no hard shell or camera-facing card shows.
function mistBanks() {
  const mesh = new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.ShaderMaterial({
    transparent:true, depthWrite:false,
    uniforms:{detail:{value:grain()}, clock:{value:0}, opacity:{value:0}, light:{value:1}},
    vertexShader:`
      varying vec3 localPos, ray;
      varying vec2 offset;
      void main(){
        mat4 mv=modelViewMatrix*instanceMatrix;
        vec4 eye=mv*vec4(position,1.);
        // Orthogonal instance axes with nonuniform scale. Invert only the linear part.
        mat3 axes=mat3(mv);
        vec3 dir=isOrthographic ? vec3(0.,0.,-1.) : eye.xyz;
        ray=(dir*axes)/vec3(dot(axes[0],axes[0]),dot(axes[1],axes[1]),dot(axes[2],axes[2]));
        localPos=position;
        offset=vec2(float(gl_InstanceID)*.391,float(gl_InstanceID)*.247);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec3 localPos, ray;
      varying vec2 offset;
      uniform sampler2D detail;
      uniform float clock,opacity,light;
      void main(){
        vec3 d=normalize(ray);
        vec3 p=localPos-d*dot(localPos,d);
        vec2 st=offset+vec2(p.z*.45+p.x*.18,p.y*.24+p.x*.23);
        float roll=texture2D(detail,st+vec2(clock*.013,clock*.008)).a;
        float curl=texture2D(detail,st*2.7+vec2(-clock*.024,roll*.18)).a;
        float density=smoothstep(.31,.67,roll*.68+curl*.32);
        p.y+=(roll-.5)*.62;
        float veil=1.-smoothstep(.06,.91,dot(p,p));
        gl_FragColor=vec4(vec3(.74,.84,.9)*light,opacity*veil*(.16+.84*density));
        #include <colorspace_fragment>
      }`
  }),22)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  return mesh
}

// Lock the impact point for the lifetime of the flash. Real fires take
// priority over a scenic strike, even if the player looks away.
export function stormSequence() {
  let hit
  return (state,p,frame,width,height,now,reduced=false)=>{
    if (state.weather!=='storm' || state.climate?.snow || (state.climate && state.climate.rain!==2) ||
        (!state.climate && winter(p.x,p.z)) || state.me.room || state.duel?.court!=null || state.league?.preview!=null) {
      hit=null
      return
    }
    const turn=Math.floor(now/stormSlot)
    const at=strikeTime(turn), age=now-at
    if (age<0 || age>3500 || state.now<at) return
    if (hit?.turn!==turn) {
      if (age>500) return
      let tree, nearest=36
      for (const b of state.blazes) {
        if (b.strike!==turn) continue
        const d=Math.hypot(b.x-p.x,b.z-p.z)
        if (d<nearest) { nearest=d; tree=objects[Number(b.id.slice(1))] }
      }
      // Pick a patch of visible terrain once, never chase the camera.
      const column=width*(.5+.23*Math.cos(turn*1.79))
      const spot=tree || frame.world(column,height*(.34+.09*Math.sin(turn*1.31))) ||
        frame.world(column,height*.54)
      const x=spot?.x ?? p.x+14*Math.sin(p.a), z=spot?.z ?? p.z+14*Math.cos(p.a)
      const distance=Math.hypot(x-p.x,z-p.z)
      // The channel runs down the trunk, visible even with the crown above the frame.
      const y=ground(x,z)+(tree ? Math.min(1.8,treeForm(tree).height*tree.s*.16) : 0)
      hit={turn,x,y,z,tree:!!tree,delay:Math.round(380+Math.min(2200,distance*57))}
    }
    const fade=Math.max(0,1-age/500)
    hit.flash=reduced ? 0 : fade*fade*(state.climate?.intensity??1)
    hit.age=age
    return hit
  }
}

export function weatherScenery(scene, glowTex) {
  let twister,weed,grit,mist,bolt,contact
  const obj=new T.Object3D(), roll=new V(),temp=new V()
  const tracks=[]
  function add(mesh,name) {
    mesh.name=name
    mesh.frustumCulled=false
    scene.add(mesh)
    return mesh
  }
  function patch(p,t,i,dx,dz,homes) {
    const old=tracks[i]
    if(old && (!old.speed || old.dx===dx && old.dz===dz) && old.end>t && Math.hypot(p.x-old.x,p.z-old.z)<32) return old
    const period=Math.floor(t/9),seed=random(period+i*399)
    const seconds=i?7:10, speed=i?2.45:1.04
    for(let n=0;n<10;n++) {
      const side=((period+i+n)%2?1:-1)*(3+seed()*12), start=seed()*9-13
      const x=p.x+dz*side+dx*start, z=p.z-dx*side+dz*start
      const obstacles=nearby({x,z},homes,22)
      let free=true
      for(let j=0;j<=seconds*2;j++) {
        const q={x:x+dx*j*.5*speed,z:z+dz*j*.5*speed}
        if (regionAt(q.x,q.z)!=='steppe' || town(q) || wet(q) || road(q.x,q.z)<.65 || !clear(q,obstacles,i?.49:.86)) { free=false; break }
      }
      if(free) return tracks[i]={x,z,dx,dz,start:t,end:t+seconds,speed,size:.47+.21*seed()}
    }
    return tracks[i]={x:p.x,z:p.z,end:t+2}
  }
  return (p,w,t,low,homes=[],night=0,strike=null)=>{
    if (twister) twister.visible=grit.visible=weed.visible=false
    if (mist) mist.visible=false
    if (bolt) bolt.visible=false
    if (contact) contact.visible=false
    if (strike?.flash) {
      bolt??=add(new T.Mesh(branches(true),new T.MeshBasicMaterial({vertexColors:true,
        transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true})),'weather-lightning')
      if (glowTex) {
        contact??=add(new T.Sprite(new T.SpriteMaterial({
          map:glowTex, blending:T.AdditiveBlending, depthWrite:false, fog:false, color:0xb8deff,
        })),'weather-contact')
        contact.visible=true
        contact.scale.setScalar(2+strike.flash*3)
        contact.position.set(strike.x,strike.y+.19,strike.z)
        contact.material.opacity=strike.flash
      }
      bolt.visible=true
      bolt.material.opacity=Math.min(1,strike.flash*1.6)
      bolt.position.set(strike.x,strike.y,strike.z)
      // Enter at an angle so the trunk does not hide the whole channel.
      bolt.rotation.set(0,strike.turn*2.4,strike.tree ? .46 : .09*Math.sin(strike.turn))
      bolt.scale.set(1+.25*Math.sin(strike.turn),1,1+.28*Math.cos(strike.turn))
    }
    if (!w) return
    const a=w.angle*Math.PI/180,dx=Math.sin(a),dz=Math.cos(a)
    if (w.fog || w.snow===2 || (w.region==='beach' && w.wind===2)) {
      mist??=add(mistBanks(),'weather-ground-mist')
      mist.visible=true
      const dense=w.fog===2
      mist.count=dense ? (low?9:22) : (low?6:14)
      const u=mist.material.uniforms
      u.clock.value=t
      u.light.value=1-night*.85
      u.opacity.value=w.intensity*(dense ? .73 : w.fog ? .49 : .32)
      const travel=t*[.29,.68,1.18][w.wind??0]
      // Wrap only beyond the visible fade. Stable locations while walking
      // and the same first nine banks on lower graphics settings.
      for(let i=0;i<mist.count;i++) {
        const drift=travel*(.82+.13*(i%4))
        const x=((i*15.37+3+drift*dx-p.x)%40+60)%40-20
        const z=((i*11.13-6+drift*dz-p.z)%40+60)%40-20
        const distance=Math.hypot(x,z)
        const fade=Math.max(.001,Math.min(1,(20-distance)/4,(distance-2)/3))
        const lift=.53+.32*(i%4)+.19*Math.sin(t*.37+i)
        obj.position.set(p.x+x,ground(p.x+x,p.z+z)+lift,p.z+z)
        obj.rotation.set(0,a+.35*Math.sin(i*9.1),0)
        obj.scale.set((2.2+.49*(i%3))*fade,(.76+.22*(i%4))*fade,(5.8+i%4)*fade)
        obj.updateMatrix()
        mist.setMatrixAt(i,obj.matrix)
      }
      mist.instanceMatrix.needsUpdate=true
    }
    if (w.region!=='steppe' || !w.wind || w.rain || w.snow || town(p)) return
    if (!twister) {
      twister=add(spiral(),'weather-dust-devil')
      grit=add(new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshLambertMaterial({color:0x9a5031}),82),'weather-grit')
      weed=add(new T.InstancedMesh(branches(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),3),'weather-tumbleweed')
    }
    weed.count=0
    for(let i=0;i<=(low?1:3);i++) {
      if (!i && w.wind<2) continue
      const path=patch(p,t,i,dx,dz,homes)
      if (!path.speed) continue
      const age=t-path.start, travel=age*path.speed
      const fade=Math.min(1,age*1.7,(path.end-t)*1.7)*w.intensity
      const x=path.x+path.dx*travel,z=path.z+path.dz*travel,y=ground(x,z)
      if(i) {
        const r=path.size*fade
        obj.position.set(x,y+r*.88+Math.abs(Math.sin(age*5))*.09,z)
        obj.scale.setScalar(r)
        obj.quaternion.setFromAxisAngle(roll.set(path.dz,0,-path.dx),travel/path.size)
        obj.updateMatrix()
        weed.setMatrixAt(weed.count++,obj.matrix)
      } else {
        twister.visible=grit.visible=true
        twister.position.set(x,y,z)
        const u=twister.material.uniforms
        u.clock.value=t
        u.fade.value=fade*(1-night*.7)
        u.flow.value.set(dx,dz)
        grit.count=low?32:82
        for(let j=0;j<grit.count;j++) {
          const h=(j*.379+age*.49)%1,theta=j*2.41+t*5-h*7
          const r=.32+h*h*1.12+.32*Math.sin(j)**2
          obj.position.copy(temp.set(x+r*Math.cos(theta)+dx*h*h,y+4.4*h*h,z+r*Math.sin(theta)+dz*h*h))
          obj.scale.set(.055,.032,.098).multiplyScalar((1-h)*fade)
          obj.rotation.set(j,theta,t+j)
          obj.updateMatrix()
          grit.setMatrixAt(j,obj.matrix)
        }
        grit.instanceMatrix.needsUpdate=true
      }
    }
    weed.visible=weed.count>0
    weed.instanceMatrix.needsUpdate=true
  }
}
