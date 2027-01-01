import * as T from './vendor/three.module.min.js'

// The pivot is at chest height. Ground shadows and markers stay upright.
export function attachFlightRig(root, body, rider) {
  const pivot = root.flightRig = new T.Group(), seat = new T.Group()
  root.flightBody = body
  pivot.position.y = 1.18
  seat.position.y = -1.18
  seat.add(body, rider)
  pivot.add(seat)
  root.add(pivot)
}

// Use rendered motion for local and remote riders. Positive yaw turns
// toward local +X, so the top of the rider banks there with negative roll.
export function flightPose(root, distance, dt) {
  const rig = root.flightRig, height = root.flightHeight || 0
  const rise = height - (rig.lastHeight ?? height)
  const turn = root.rotation.y - (rig.lastYaw ?? root.rotation.y)
  rig.lastHeight = height
  rig.lastYaw = root.rotation.y
  if (!height || distance >= 3 || !(dt > 0)) {
    rig.rotation.set(0, 0, 0)
    return
  }
  const fade = Math.min(1, height / 1.6)
  const limit = v => Math.max(-1, Math.min(1, v))
  const pitch = -.31 * limit(rise / (6 * dt))
  const bank = -.47 * limit(Math.atan2(Math.sin(turn), Math.cos(turn)) / (1.7 * dt)) *
    Math.min(1, distance / (dt * 9))
  const blend = 1 - Math.exp(-7 * dt)
  rig.rotation.x += (pitch * fade - rig.rotation.x) * blend
  rig.rotation.z += (bank * fade - rig.rotation.z) * blend
}

// Sew a shallow, scalloped sail between each pair of wing fingers.
// The two windings share the figure material used for scales and harness.
function sail(a,b,c) {
  const pos=[], uv=[]
  function point(u,v) {
    const bow=Math.sin(Math.PI*v)
    const t=u*(1-.09*bow)
    return a.map((n,i)=>n+t*((1-v)*b[i]+v*c[i]-n)+(i===1?.13*bow*Math.sin(Math.PI*u):0))
  }
  function tri(...points) {
    for(const [u,v] of [...points,...points.reverse()]) {
      pos.push(...point(u,v))
      uv.push(u,v)
    }
  }
  for(let i=0;i<4;i++) for(let j=0;j<5;j++) {
    const u=i/4,U=(i+1)/4,v=j/5,V=(j+1)/5
    tri([u,v],[U,v],[U,V])
    if(i) tri([u,v],[U,V],[u,V])
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.computeVertexNormals()
  return geo
}

export function skyDragon(root,{part,lump,oval,form,sweep,shape}) {
  const hide=0x284976, dusk=0x162638, blue=0x416999, chest=0x9abdc7, gold=0xe6a848
  const ivory=0xffe6bd, glow=0x38f8e6, leather=0x5d2922, fin=0x238da5
  const piece=(parent,x,y,z,id,draw)=>part(parent,x,y,z,'skywing-'+id,draw)
  const spine=(id,color,path,a,b)=>sweep('skywing-'+id,color,path,a,b)
  const {sin,cos,PI}=Math
  const torso=piece(root,0,1.18,0,'body',()=>{
    form('skywing-breast',hide,[[-1.16,.19,.24],[-.85,.45,.46],[-.42,.51,.51],[0,.44,.49],[.51,.56,.58],[.87,.45,.47],[1.04,.28,.26]],.04,18,PI/2)
    oval(chest,0,-.17,.27,.39,.39,.69,0,0,0,1)
    for(const s of [-1,1]) {
      for(let j=0;j<6;j++) {
        const z=-.79+j*.29, x=s*(.43+.06*Math.abs(z))
        oval(j%2?hide:blue,x,.04,z,.075,.22,.21,.56,0,s*.2,1)
      }
      oval(leather,s*.45,0,-.14,.085,.5,.085,.18)
      oval(gold,s*.514,.04,-.15,.048,.12,.1)
      oval(glow,s*.556,.04,-.15,.023,.064,.053)
    }
    oval(leather,0,.448,-.1,.43,.115,.47,0,0,0,1)
    for(const z of [-.49,.22]) oval(gold,0,.5,z,.4,.11,.056)
  })
  const neck=piece(torso,0,.14,.59,'neck',()=>{
    spine('neck',hide,[[0,0,0],[0,.39,.4],[0,.85,.58],[0,1.02,.92]],.402,.255)
    for(let i=0;i<6;i++) {
      const t=i/6
      oval(chest,0,.02+t*.99,.45+t*.66,.266-.075*t,.129,.19,.58)
      spine('crest'+i,i%2?fin:blue,[[0,.17+t*.91,.06+t*.53],[0,.36+t*.94,-.08+t*.53],[0,.46+t*.96,-.24+t*.53]],.105,.007)
    }
    oval(gold,0,.38,.35,.4,.05,.41,-.49,0,0,1)
  })
  const head=piece(neck,0,1,.96,'head',()=>{
    oval(hide,0,.05,.02,.359,.326,.426,0,0,0,2)
    oval(chest,0,-.147,.3,.262,.111,.463,.08,0,0,1)
    oval(dusk,0,-.08,.38,.275,.065,.411,.08,0,0,1)
    oval(blue,0,.015,.4,.275,.15,.423,.12,0,0,1)
    for(const s of [-1,1]) {
      spine('horn'+s,ivory,[[s*.2,.2,-.12],[s*.33,.37,-.31],[s*.38,.41,-.57],[s*.43,.56,-.75]],.104,.006)
      spine('ear'+s,fin,[[s*.2,.01,-.12],[s*.41,.05,-.28],[s*.525,.16,-.52]],.106,.004)
      oval(gold,s*.228,.244,-.145,.133,.085,.13,-.7)
      oval(dusk,s*.288,.1,.205,.064,.094,.145,.12,-s*.34)
      oval(glow,s*.319,.097,.225,.045,.059,.095,.15,-s*.38)
      oval(dusk,s*.357,.097,.231,.018,.056,.016)
      oval(blue,s*.272,.195,.213,.096,.063,.193,.34,-s*.46)
      oval(dusk,s*.142,.048,.724,.045,.035,.077,.46)
      for(let j=0;j<3;j++) spine('tooth'+s+j,ivory,[[s*.248,-.04,.31+j*.111],[s*.249,-.096,.32+j*.111],[s*.23,-.16,.31+j*.111]],.03,.003)
    }
  })
  let base=torso
  const tail=[]
  for(let i=0;i<5;i++){
    const r=.31-.054*i
    base=piece(base,0,i?0:-.01,i?-.49:-.84,'tail'+i,()=>{
      spine('tail'+i,hide,[[0,0,.04],[0,0,-.24],[0,0,-.53]],r,r-.054)
      spine('spike'+i,fin,[[0,r*.72,-.16],[0,r+.12,-.26],[0,r+.21,-.37]],.07,.004)
      if(i===4) for(const s of [-1,1]) oval(fin,s*.07,0,-.55,.085,.04,.32,0,-s*.42)
    })
    tail.push(base)
  }
  const wings=[],legs=[]
  for(const s of [-1,1]){
    const wrist=[s*1.03,.27,.35]
    const fingers=[[s*3.18,.0,.68],[s*2.85,-.066,-.49],[s*2.08,-.13,-1.23],[s*1.04,-.16,-1.52],[0,-.15,-.93],[0,0,0]]
    const wing=piece(torso,s*.455,.23,.43,'wing'+s,()=>{
      spine('ulna'+s,blue,[[0,0,0],[s*.56,.19,-.02],wrist],.125,.081)
      spine('hook'+s,ivory,[wrist,[s*1.09,.39,.58],[s*1.13,.37,.72]],.055,.005)
      for(let j=0;j<fingers.length-1;j++){
        const end=fingers[j], mid=end.map((x,i)=>(x+wrist[i])*.5)
        spine('finger'+s+j,blue,[wrist,mid,end],j?.044:.084,.014)
        shape('skywing-sail'+s+j,()=>sail(wrist,end,fingers[j+1]),j%2?0x197585:0x1b8c99,0,0,0,1,1,1)
      }
    })
    wings.push({s,wing})
    for(const front of [-1,1]){
      const thigh=piece(torso,s*.395,-.02,front*.608,'thigh'+front,()=>{
        oval(hide,0,-.19,0,.204,.378,.235,-front*.28,0,0,1)
        lump(blue,0,-.44,front*.1,.161,.173,.19)
      })
      const shin=piece(thigh,0,-.445,front*.1,'foot'+front,()=>{
        spine('leg'+front,dusk,[[0,0,0],[0,-.28,-.103],[0,-.56,.02]],.133,.096)
        oval(blue,0,-.61,.086,.165,.113,.23,0,0,0,1)
        for(let j=-1;j<=1;j++)spine('claw'+j,ivory,[[j*.083,-.605,.16],[j*.1,-.622,.253],[j*.105,-.69,.359]],.043,.005)
      })
      legs.push({thigh,shin,s,front})
    }
  }
  root.isSkywing=true
  root.animate=(t,k,hit,water,stroke,effort=0,phase=t*5,run=0,jump=0)=>{
    const air=Math.min(1,(root.air||0)/1.8)
    const spread=Math.max(air,root.spread||0)
    const beat=sin(t*5.7)
    const walk=Math.min(1,effort)*(1-air)
    torso.position.y=1.18+.017*sin(t*2.8)+walk*.034*sin(2*phase)-.095*beat*air-.13*spread*(1-air)
    neck.rotation.x=.033*sin(t*2.4)+walk*.074*cos(phase)+.56*air
    head.rotation.x=-neck.rotation.x*.74+.05*cos(t*2.7)
    head.rotation.y=.108*sin(t*1.47)
    tail.forEach((v,i)=>{
      v.rotation.x=(i===0?-.41:i===2?.18:.08)*(1-air)+.06*sin(t*3-i*.65)
      v.rotation.y=.14*sin(t*2.16-i*.51)+walk*.054*cos(phase-i)
    })
    for(const {wing,s} of wings) {
      wing.rotation.order='YXZ'
      wing.rotation.y=s*1.34*(1-spread)
      wing.rotation.z=s*((.17+.036*sin(t*2.5))*(1-spread)+(.17+.55*beat)*spread)
      wing.rotation.x=.85*(1-spread)+.16*spread*cos(t*5.7)
      wing.scale.set(.55+.45*spread,1,.36+.64*spread)
    }
    for(const {thigh,shin,s,front} of legs) {
      const a=phase+(front*s>0?PI:0)
      thigh.rotation.x=walk*.58*cos(a)+air*(front===1?-.61:.88)
      shin.rotation.x=walk*.69*Math.max(0,sin(a))+(front===1?1.54:.48)*air+jump*.4
    }
    return torso.position.y+.025
  }
  return root
}
