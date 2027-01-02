import * as T from './vendor/three.module.min.js'
import { brook, courtHalf, pit } from './arenaRooms.js'
import { random } from './world.js'

const { cos, sin, PI } = Math
const tau = PI * 2

// Bake scenery into the existing court mesh. Keep tall silhouettes outside
// the floor or on an existing collider. Everything on the lanes is flush.
export function dressCourt({ room, part, cube, circle, ring, positions, colors, surfaces, stone, wall, trim, gilt }) {
  const rand = random(782 + room.id)
  const tint = new T.Color()
  function triangle(a,b,c,hex) {
    tint.setHex(hex)
    for (const [x,y,z] of [a,b,c]) {
      positions.push(x,y,z)
      colors.push(tint.r,tint.g,tint.b)
      surfaces.push(x/2,z/2,0)
    }
  }
  function leaf(x,y,z,a,h,r,w,base,tip) {
    const u = cos(a), v = sin(a)
    const start = [x,y,z], end = [x+u*r,y+h,z+v*r]
    const spine = [x+u*r*0.52,y+h*0.72+r*0.34,z+v*r*0.52]
    for (const sign of [-1,1]) {
      const side = [spine[0]+v*w*sign,spine[1]-w*0.45,spine[2]-u*w*sign]
      triangle(start,side,spine,base)
      triangle(spine,side,end,tip)
    }
  }
  function rosette(x,y,z,r,fronds) {
    for (let i=0;i<fronds;i++) {
      const a = i*2.4
      leaf(x,y,z,a,r*(0.14+rand()*0.49),r*(0.65+0.35*rand()),r*0.14,
        i%2 ? 0x154d39 : 0x32602a, i%3 ? 0x639738 : 0x459164)
    }
  }
  if (room.id === 1) {
    for (let i=0;i<490;i++) {
      const x = brook.half + 0.1 + (courtHalf-brook.half-0.6)*rand()**2
      const z = (rand()-0.5)*(courtHalf*2-1)
      const trail = brook.bridge*Math.min(1,(courtHalf-x)/12)
      if (Math.abs(Math.abs(z)-trail)<(x<5 ? brook.span : 2.3)) continue
      const h = (x<4.6 ? 0.31 : 0.14)*(1+rand())
      const u = i%2 ? -x : x
      for (let j=0;j<4;j++) {
        const a = j*1.6+i
        triangle([u+0.06*cos(a),0,z+0.06*sin(a)],[u-0.06*cos(a),0,z-0.06*sin(a)],
          [u+0.23*sin(a),h*(0.6+rand()*0.5),z-0.23*cos(a)], j%2 ? 0x587732 : 0x92a640)
      }
    }
    for (const o of room.blocks) if(o.tree) {
      for (let j=0;j<7;j++) {
        const a = tau*j/7
        rosette(o.x-room.x+1.32*cos(a),0,o.z-room.z+1.32*sin(a),0.44+rand()*0.44,6)
      }
    }
    return
  }

  const pitCourt = room.id === 2, basalt = room.id === 3
  const y = (pitCourt ? -pit.depth : 0) + 0.014
  function paving(a, r, length, width, color, bright = false) {
    part(sin(a)*r, y, cos(a)*r, width, 0.015, length, color, a, cube, 1, 0, bright ? 3 : 0)
  }
  if (basalt) {
    // Interrupted arcs inlaid with copper and a broken obsidian sigil.
    for (const radius of [5.4,6.1,10.8,11.3]) {
      for (let i=0;i<72;i++) {
        if ((i+Math.floor(radius))%18 < 3 || i%11 === 0) continue
        const a = tau*i/72
        paving(a,radius,0.12,radius*0.085,i%6 ? trim : gilt, i%6===0)
        if (i%3===0) paving(a,radius+0.24,0.36,0.09,gilt)
      }
    }
    for (let i=0;i<9;i++) {
      const a = i*tau/9
      let x = sin(a)*3.35, z = cos(a)*3.35
      for (let j=0;j<10;j++) {
        const angle = a + (rand()-0.5)*1.25, len=0.6+rand()*0.94
        part(x+len*sin(angle)/2,y+0.013,z+len*cos(angle)/2,0.095-j*0.007,0.01,len+0.04,0xff842e,angle,cube,1,0,3)
        x += len*sin(angle)
        z += len*cos(angle)
      }
    }
  } else {
    // A tiled sun in the pit, a blue and ivory compass around the fountain.
    const count = pitCourt ? 32 : 16
    for (let i=0;i<count;i++) {
      const a = tau*i/count
      const v = (r,d) => [sin(a+d)*r,y,cos(a+d)*r]
      const tip = v((i%2 ? 5.4 : 7.7) * (pitCourt ? 1.3 : 1),0)
      for (const sign of [-1,1])
        triangle(v(3.2,sign*2.82/count),v(4.5,0),tip,sign === 1 ? trim : gilt)
      paving(a, 8.6, 0.66, 0.24, trim)
    }
    for (const r of [8.14,9.12]) part(0,y,0,r,r,0.28,gilt,0,ring)
  }

  for (const o of room.blocks) {
    if (o.rim || o.tree || o.boundary || o.r || o.water) continue
    const x = o.x-room.x, z = o.z-room.z
    if (basalt) {
      const alongX = o.hx > o.hz
      for (const side of [-1,1]) {
        const u=x+(alongX ? side*(o.hx-0.55) : 0), v=z+(alongX ? 0 : side*(o.hz-0.55))
        for (let j=0;j<3;j++)
          part(u,2.52+j*0.24,v,0.91-j*0.17,0.25,0.91-j*0.17,j===1 ? trim : wall,0,circle)
        part(u,3.42,v,0.44,0.74,0.44,0xff982d,PI/4,cube,1,PI/4,3)
      }
    } else {
      for (let j=0;j<4;j++) {
        const a=j*PI/2, u=x+sin(a)*o.hx, v=z+cos(a)*o.hz
        part(u,1.66,v,0.94,1.76,0.12,pitCourt ? 0x305b42 : trim,a)
        for (const offset of [-0.46,0.46])
          part(u+cos(a)*offset,1.66,v-sin(a)*offset,0.08,1.96,0.16,gilt,a)
        for (const s of [0.47,0.27])
          part(u+sin(a)*(0.13-s*0.1),1.75,v+cos(a)*(0.13-s*0.1),s,s,0.08,s>0.3 ? gilt : wall,a,cube,1,PI/4)
      }
      if(pitCourt) rosette(x,3.33,z,1.64,17)
    }
  }

  // Frame the sky just beyond the parapet. The portals keep their full gap.
  const spire = new T.ConeGeometry(1,1,8)
  const bough = new T.SphereGeometry(1,7,4)
  for (let i=0;i<4;i++) {
    const a=PI*i/2, u=cos(a), v=sin(a)
    for (let j=-30;j<=30;j+=5) {
      if (i%2 && Math.abs(j)<7) continue
      const x = u*j - v*(courtHalf+2.6), z = v*j + u*(courtHalf+2.6)
      if (pitCourt) {
        for (let k=0;k<3;k++) {
          const r = 3.2+rand()*2.2
          part(x-v*(5+k*2)+u*(rand()-0.5)*5,1.3+rand()*2,z+u*(5+k*2)+v*(rand()-0.5)*5,
            r,r*(0.6+rand()*0.43),r,[0x23543c,0x366839,0x234f37][k],rand(),bough)
        }
        const h = 3.3 + rand()*3.5
        part(x,h/2,z,0.31,h,0.31,0x765034,0,circle)
        rosette(x,h,z,2.7+rand(),16)
        rosette(x,1.08,z,2.02,12)
        for(let l=0;l<4;l++) {
          const offset=rand()*3-1.5
          const length=0.24+rand()*1.04
          const bx=x+2.63*v+offset*u, bz=z-2.63*u+offset*v
          for(let k=0;k<6;k++)
            leaf(bx,1.38-length*k/6,bz,a+k*2.4,-0.23,0.19,0.084,0x295a2c,0x61843d)
        }
      } else if (basalt) {
        const h = 2.6 + rand()*4.6
        // Split stone ridges with occasional facets of amber between the rocks.
        for (let k=0;k<3;k++) {
          const rise = 4+rand()*7.2
          const bx=x-v*(4+k*2)+u*k, bz=z+u*(4+k*2)+v*k
          const peak=[bx+rand()*4-2,rise,bz+rand()*4-2]
          const foot=t=>[bx+6*cos(t),-1,bz+5*sin(t)]
          for(let l=0;l<7;l++) {
            const p=foot(l*tau/7), q=foot((l+1)*tau/7)
            const f=0.36+rand()*0.27
            const ridge=[p[0]+(peak[0]-p[0])*f, peak[1]*f, p[2]+(peak[2]-p[2])*f]
            triangle(p,q,ridge,0x282333)
            triangle(ridge,q,peak,[0x382f40,0x503749,0x3f3345][l%3])
          }
        }
        if(j%10===0) for(const side of [-1,0,1]) {
          const high = h*(side===0 ? 1.12 : 0.63)
          const bx = x+side*0.68*u+v, bz=z+side*0.68*v-u
          const crystal=(t,r,f)=>[bx+cos(t)*r+side*u*f, high*f, bz+sin(t)*r+side*v*f]
          for(let l=0;l<5;l++) {
            const t=l*tau/5, next=t+tau/5
            const p=crystal(t,0.44,0.33), q=crystal(next,0.44,0.33)
            const m=crystal(t,0.62,0.75), n=crystal(next,0.62,0.75)
            triangle(p,q,m,0x812d27)
            triangle(q,m,n,l%2 ? 0xb24b25 : 0xe87521)
            triangle(m,n,crystal(0,0,1),l%2 ? 0xffb141 : 0xf5831e)
          }
        }
        for(let k=-1;k<=1;k++) {
          const rise = h*(1-Math.abs(k)*0.45)
          part(x+k*u*1.42,rise/2,z+k*v*1.42,0.92,rise,0.92,0x393348,k,circle,1,0.06*k)
        }
        part(x,h-0.35,z,0.97,0.14,0.97,0xff963a,0,circle,1,0,3)
      } else {
        const banner = (i%2 ? -v : j) < 0 ? 0x224d83 : 0xa82d40
        part(x,2.25,z,1.12,4.5,1.12,stone,a,cube,1,0,2)
        for(const h of [0.58,3.94,4.45]) part(x,h,z,1.51,0.21,1.51,h===3.94 ? gilt : wall,a)
        part(x+v*0.6,2.8,z-u*0.6,0.91,2.05,0.06,banner,a)
        part(x+v*0.65,2.86,z-u*0.65,0.51,0.51,0.07,gilt,a,cube,1,PI/4)
        if (Math.abs(j)===30 || (i%2 && Math.abs(j)===10)) {
          const bx=x-v*2, bz=z+u*2
          part(bx,3.6,bz,2.38,7.2,2.38,wall,0,circle,1,0,2)
          for(const y of [5.1,6.96,7.32]) part(bx,y,bz,2.54,0.24,2.54,stone,0,circle)
          for(let k=0;k<12;k++) {
            const t=k*PI/6
            part(bx+2.32*sin(t),6.08,bz+2.32*cos(t),0.38,1.25,0.24,0x41323a,t)
          }
          part(bx,9.25,bz,2.94,3.86,2.94,0x24426a,PI/8,spire)
          part(bx,11.3,bz,0.18,0.69,0.18,gilt,0,circle)
        }
        if (j===30 || (i%2 && j===-10)) continue
        part(x+u*2.5,4.38,z+v*2.5,5,0.37,1.04,stone,a)
        part(x+u*2.5,4.62,z+v*2.5,5.08,0.11,1.08,gilt,a)
        for(let k=0;k<11;k++) {
          const t = (k+0.5)*PI/11
          const d = 2.5+cos(t)*2.12
          part(x+u*d,2.24+sin(t)*1.83,z+v*d,0.42,0.63,0.92,k===5 ? gilt : stone,-a,cube,
            k%2 ? 0.88 : 1, t)
        }
      }
    }
  }
  spire.dispose()
  bough.dispose()
}
