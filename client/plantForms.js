import * as T from './vendor/three.module.min.js'
import { random } from './world.js'

const { PI, sin, cos } = Math
const vector = (x=0,y=0,z=0) => new T.Vector3(x,y,z)
const radial = (a,r,y=0) => vector(sin(a)*r,y,cos(a)*r)
const tone = hex => new T.Color(hex)
const up = vector(0,1,0)

// The shape seed and the detailing seed are independent. Changing detail must
// never move an arm, a crown or a main branch.
export function plantForm(kind, variant, lite, vertex, indices) {
  const shape = random(48711 + variant*13271)
  const detail = random(9733 + variant*79)
  let count = 0
  function put(pos,color,weight=0) {
    vertex(pos,color,weight)
    return count++
  }

  // A folded blade with a raised midrib, also used for petals.
  function blade(base,tip,side,arch,start,end,fold=0.25) {
    const mid=base.clone().lerp(tip,0.44).addScaledVector(up,arch)
    const color=start.clone().lerp(end,0.5)
    const i=put(base,start)
    put(mid.clone().sub(side),color)
    put(mid.clone().addScaledVector(up,fold*side.length()),color.clone().multiplyScalar(1.3))
    put(mid.clone().add(side),color.clone().multiplyScalar(0.82))
    put(tip,end)
    indices.push(i,i+1,i+2,i,i+2,i+3,i+1,i+4,i+2,i+2,i+4,i+3)
  }

  // Each cross section gives a centre, radius, inclination and optional shade.
  // The moving frame keeps ribs continuous even around the elbow of an arm.
  function sweep(rows,yaw,n,base,{ribs=false,flat=1,spines=false}={}) {
    const side=radial(yaw+PI/2,flat)
    for (const [j,[pos,width,angle,shade=1]] of rows.entries()) {
      const normal=radial(yaw,cos(angle),-sin(angle))
      const ring=count
      for(let i=0;i<n;i++) {
        const a=i*2*PI/n
        const axis=normal.clone().multiplyScalar(cos(a)).addScaledVector(side,sin(a))
        const hollow=ribs && i%2
        const pt=pos.clone().addScaledVector(axis,width*(hollow?0.86:1))
        const light=shade*(0.95+0.12*sin(2*a+j*0.57)+0.05*cos(i*7+j))
        const col=base.clone().multiplyScalar(light*(hollow?0.55:1))
        if (ribs && (j===0 || sin(i*8+j*4.29)>0.93)) col.lerp(tone(0xb68b4b),j===0?0.54:0.23)
        put(pt,col)
        if (j) {
          const b=ring+i,c=ring+(i+1)%n
          indices.push(b-n,c-n,b,c-n,c,b)
        }
      }
    }
    const last=count-n
    for(let i=1;i<n-1;i++) indices.push(last,last+i,last+i+1)
    if (!lite && spines) {
      // Small, forked groups of warm spines along the raised ribs.
      for(let j=1;j<rows.length-2;j++) {
        const [p,w,turn]=rows[j], [q,v,tilt]=rows[j+1]
        const along=Math.max(1,Math.floor(p.distanceTo(q)/0.18))
        for(let l=0;l<along;l++) for(let i=0;i<n;i+=4) {
          const t=(l+0.22+0.5*detail())/along
          const a=(i+(l%2)*2)*2*PI/n
          const axis=angle=>radial(yaw,cos(angle),-sin(angle)).multiplyScalar(cos(a)).addScaledVector(side,sin(a))
          const dir=axis(turn)
          const b=p.clone().addScaledVector(dir,w).lerp(q.clone().addScaledVector(axis(tilt),v),t)
          const root=b.clone().addScaledVector(dir,-0.009)
          const edge=radial(yaw+a+PI/2,0.014)
          const k=put(root.clone().sub(edge),tone(0x754623))
          put(root.clone().add(edge),tone(0xba8641))
          put(b.clone().addScaledVector(dir,0.049).addScaledVector(up,0.034),tone(0xffedb5))
          put(b.clone().addScaledVector(dir,0.037).addScaledVector(up,-0.022),tone(0xffd57a))
          indices.push(k,k+1,k+2,k,k+3,k+1)
        }
      }
    }
  }

  function flower(base,size,red) {
    const inner=tone(red?0xb92243:0xd54d12), outer=tone(red?0xff7c91:0xffbc35)
    const n=lite?5:12
    for(let i=0;i<n;i++){
      const a=i*2.4, r=size*(i<6?1:0.56)
      blade(base,base.clone().add(radial(a,r,size*(i<6?0.58:1.04))),
        radial(a+PI/2,size*0.42),size*0.08,inner,outer)
    }
    sweep([[base,size*0.22,0],[base.clone().addScaledVector(up,size*0.83),size*0.26,0]],0,5,tone(0xffdc59))
  }

  if(kind==='column') {
    const skin=tone([0x509561,0x679b44,0x498b77][variant])
    const h=[3.09,2.72,3.38][variant], bend=[0.13,-0.22,0.26][variant]
    const spine=t=>vector(bend*t*t+0.044*sin(6*t),h*t,0.083*sin(4*t))
    const trunk=[]
    for(let j=0;j<=6;j++) {
      const t=j/6
      trunk.push([spine(t),0.212+0.036*sin(t*4.6),0,0.6+t*0.5])
    }
    trunk.unshift([vector(0,-0.19,0),0.246,0,0.52])
    const tip=spine(1)
    trunk.push([tip.clone().addScaledVector(up,0.109),0.144,0],[tip.clone().addScaledVector(up,0.17),0.062,0])
    sweep(lite?trunk.filter((_,i)=>i!==2 && i!==4 && i!==6):trunk,0,lite?12:24,skin,{ribs:true,spines:true})
    flower(tip.clone().addScaledVector(up,0.16),0.13,variant===1)
    // Azimuth, attachment height, reach and length of the upright section.
    const arms=[
      [[1.38,0.31,0.75,1.08],[4.05,0.47,0.59,0.75],[5.98,0.22,0.48,0.34]],
      [[1.18,0.43,0.62,0.58],[3.57,0.2,0.81,1.25]],
      [[1.76,0.28,0.86,1.55],[4.39,0.16,0.72,0.81],[5.81,0.51,0.54,0.66],[3.05,0.38,0.53,0.36]],
    ][variant]
    for(const [a,t,reach,rise] of arms) {
      const base=spine(t), w=0.112+0.039*rise
      const at=(d,y)=>base.clone().add(radial(a,d*reach,y))
      const rows=[[at(0.1,0),w*0.76,1.36,0.54],[at(0.48,0.05),w,1.29,0.77],
        [at(0.78,0.15),w*1.03,0.92],[at(0.95,0.3),w,0.43],[at(1,0.48),w,0.08]]
      const drift=(shape()-0.47)*0.23
      const end=at(1+drift,rise+0.48)
      rows.push([end,w*0.93,0],[end.clone().addScaledVector(up,w*0.57),w*0.77,0],
        [end.clone().addScaledVector(up,w*0.91),w*0.34,0])
      sweep(lite?rows.filter((_,i)=>i!==1 && i!==3):rows,a,lite?10:20,skin.clone().multiplyScalar(0.85+shape()*0.32),{ribs:true,spines:true})
      if(rise>0.6) flower(end.clone().addScaledVector(up,w*0.85),0.108,variant!==1)
    }
    return
  }

  if (kind==='pear') {
    // Broad flattened pads with a thicker centre, rim buds and real spines.
    function pad(start,a,tilt,h,depth) {
      const axis=radial(a,sin(tilt),cos(tilt))
      const at=t=>start.clone().addScaledVector(axis,h*t)
      const rows=[[at(0),h*0.12,tilt,0.52],[at(0.31),h*0.28,tilt,0.79],
        [at(0.65),h*0.34,tilt],[at(0.89),h*0.26,tilt],[at(1),h*0.11,tilt]]
      sweep(rows,a,lite?6:10,tone(depth?0x48835a:0x79a94b),{flat:0.49,spines:true})
      if(depth) {
        for(const sign of [-1,1]) {
          pad(at(0.87),a+sign*(0.25+shape()*0.56),tilt*0.68+sign*(0.48+shape()*0.51),h*0.8,depth-1)
        }
      } else flower(at(0.98),0.074,shape()>0.45)
    }
    pad(vector(0,-0.07,0),0.6,0.13+variant*0.16,0.51,2)
    pad(vector(0.08,-0.05,0.07),-1.6,0.58,0.41,1)
    return
  }

  if(kind==='palm') {
    const h=[5.15,4.87,5.48][variant], lean=[0.6,1.08,-0.36][variant]
    const axis=t=>vector(lean*t*(1.9-t),t*h,0.27*sin(t*4.2))
    const rows=[[axis(-0.04),0.34,0,0.6]]
    const rings=lite?8:17
    for(let i=0;i<rings;i++) {
      const t=i/rings, w=0.18+0.12*(1-t)**4+0.07*t**6
      rows.push([axis(t),w,0,0.65],[axis(t+0.79/rings),w+0.046,0,1.24])
    }
    const crown=axis(1)
    rows.push([crown,0.18,0])
    sweep(rows,0,lite?6:10,tone(0x93633d))
    for(let i=0;i<15;i++) {
      const a=i*2.4+shape()*0.32, t=i/14
      const length=(1.34+1.23*sin(PI*t))*(0.9+0.23*shape())
      const lift=2.84*t-1.42+shape()*0.28
      const at=s=>crown.clone().add(radial(a,length*s,lift*s+3.18*s*(1-s)))
      const old=i<2 && variant!==1
      const base=tone(old?0x946131:0x235935), tip=tone(old?0xd39a49:0x99bf42)
      const n=lite?6:13
      for(let j=0;j<n;j++) {
        const s=(j+0.5)/n
        const offset=radial(a+PI/2,0.045*(1-s)+0.012)
        const start=at(j/n), end=at((j+1)/n)
        const k=put(start.clone().sub(offset),base)
        put(start.clone().add(offset),tip)
        put(end.clone().sub(offset),base)
        put(end.clone().add(offset),tip)
        indices.push(k,k+1,k+2,k+2,k+1,k+3)
        const width=(0.12+0.44*sin(s*PI))*(0.91+0.18*detail())
        for(const sign of [-1,1]) {
          const root=start.clone().lerp(end,0.5), point=at(s+0.11).add(radial(a+sign*PI/2,width,-0.48*width))
          blade(root,point,radial(a,lite?0.235:0.11),0.057,base,
            tip.clone().multiplyScalar(0.7+t*0.52+detail()*0.28))
        }
      }
    }
    for(let i=0;i<5;i++){
      const nut=crown.clone().add(radial(i*2.4,0.26,-0.2-0.18*shape()))
      sweep([[-0.18,0.05],[0,0.14],[0.14,0.09]].map(([dy,r])=>[nut.clone().addScaledVector(up,dy),r,0]),
        0,lite?4:7,tone(0x96602a))
    }
    return
  }

  // Hazel grows from a stool of uneven stems, each with several leafy fans.
  const bark=tone(0x664026), green=tone([0x719f2c,0x538449,0x9ca53b][variant])
  for(let i=0;i<9;i++){
    const a=2.4*i+shape()*0.44, reach=0.12+i*0.108
    const h=(1.6-reach*0.67)*(0.85+0.31*shape())
    const at=t=>radial(a+0.3*t,reach*t**1.4,h*t)
    const stem=[[vector(0,-0.12,0),0.037,0],[at(0.54),0.026,0.38],[at(1),0.009,0.65]]
    sweep(stem,a,lite?3:5,bark)
    for(let j=0;j<5;j++){
      const root=at(0.29+0.16*j), yaw=a+j*2.4
      const fork=root.clone().add(radial(yaw,0.22,0.14))
      blade(root,fork,radial(yaw+PI/2,0.019),0.02,bark,bark)
      const light=0.54+j*0.15+shape()*0.24
      const leaves=lite?3:9
      for(let k=0;k<leaves;k++){
        const angle=yaw+k*2.4
        const tip=fork.clone().add(radial(angle,0.19+detail()*0.18,detail()*0.39-0.16))
        blade(fork,tip,radial(angle+PI/2,lite?0.165:0.111),0.058,
          tone(0x24451d),green.clone().multiplyScalar(light+detail()*0.47),0.43)
      }
    }
  }
}
