import * as T from './vendor/three.module.min.js'
import { ornament } from './avatarRegalia.js'

// Local axes match the standing body (+Z forward). The relief faces the back.
// One cached, vertex-coloured mesh per design, independent of body and pose.
const gold=0xf5c265, bronze=0x9e5424, dark=0x34212a, ivory=0xffecc0, jade=0x199481
function design(id) {
  const parts=[]
  const add=(shape,c,x,y,z,rz=0)=>parts.push([shape.rotateZ(rz).translate(x,y,z),c])
  const block=(c,x,y,z,w,h,d,r)=>add(new T.BoxGeometry(w,h,d),c,x,y,z,r)
  const oval=(c,x,y,z,w,h,d)=>add(new T.SphereGeometry(1,12,8).scale(w,h,d),c,x,y,z)
  const ring=(x,y,z,r,t)=>add(new T.TorusGeometry(r,t,5,18),gold,x,y,z)
  const gem=(x,y,z,r,c)=>add(new T.OctahedronGeometry(r),c,x,y,z)
  if(id==='lute'){
    oval(bronze,0,-.08,0,.175,.21,.095)
    oval(0xffc476,0,-.08,-.064,.165,.196,.035)
    oval(dark,0,-.02,-.099,.044,.044,.005)
    ring(0,-.02,-.1,.048,.006)
    block(dark,0,.265,-.05,.061,.41,.057)
    block(gold,0,.48,-.05,.08,.096,.06)
    block(bronze,0,-.18,-.099,.145,.024,.021)
    for(const s of [-1,1]) for(let i=0;i<2;i++){
      oval(ivory,s*.05,.455+i*.05,-.05,.02,.014,.014)
      block(ivory,s*(.006+i*.012),.15,-.11,.003,.68,.003)
    }
  } else if(id==='lamp'){
    ring(0,.224,0,.066,.013)
    add(new T.CylinderGeometry(.13,.11,.26,6),0xffbd3b,0,0,0)
    for(const s of [-1,1]){
      add(new T.CylinderGeometry(.15,.15,.035,6),bronze,0,.137*s,0)
      add(new T.CylinderGeometry(.143,.143,.014,6),gold,0,.11*s,0)
    }
    add(new T.CylinderGeometry(.042,.16,.08,6),dark,0,.185,0)
    for(let i=0;i<6;i++)block(dark,.126*Math.sin(i*Math.PI/3),0,.126*Math.cos(i*Math.PI/3),.02,.28,.02)
    gem(0,0,-.13,.047,ivory)
  } else if(id==='tack'){
    for(const s of [-1,1]){
      block(jade,s*.479,1.31,-.246,.027,.265,.255)
      for(const r of [-1,1]) block(gold,s*.5,1.31,-.246,.018,.2,.2,r*.05)
      gem(s*.513,1.31,-.246,.095,bronze)
      gem(s*.566,1.31,-.246,.054,ivory)
      for(let i=-1;i<=1;i++)add(new T.ConeGeometry(.032,.132,7).rotateX(Math.PI),gold,s*.49,1.14,-.246+i*.08)
    }
  } else {
    ring(0,.175,0,.056,.012)
    oval(dark,0,0,0,.191,.19,.04)
    ring(0,0,-.028,.168,.017)
    if(id==='crown'){
      for(let i=-2;i<=2;i++){
        const h=.19-.03*Math.abs(i)
        add(new T.CylinderGeometry(.039,.015,h,6),gold,i*.052,.003,-.06,-i*.15)
        gem(i*.065,h*.52,-.06,.028,0x68d9ff)
      }
      block(bronze,0,-.075,-.07,.226,.055,.04)
      gem(0,-.069,-.101,.043,0xff5448)
    } else if(id==='fang'){
      for(const s of [-1,1]){
        add(new T.ConeGeometry(.062,.28,10).rotateX(Math.PI),ivory,s*.064,-.018,-.067,-s*.21)
        ring(s*.09,.109,-.073,.052,.012)
      }
      gem(0,.089,-.088,.055,0xdc4528)
    } else {
      block(jade,0,0,-.045,.223,.223,.03,Math.PI/4)
      for(let i=0;i<8;i++)add(new T.ConeGeometry(.029,.135,4).translate(0,.07,0),i%2?ivory:gold,0,0,-.078,i*Math.PI/4)
      gem(0,0,-.1,.045,0x1e7471)
    }
  }
  return parts
}
export function keepsakeModel(id) {
  const mesh=ornament('souvenir-'+id,()=>design(id))
  mesh.name='souvenir-'+id
  return mesh
}
export function dressMount(rider) {
  const seat = rider.getObjectByName('saddle') || rider
  seat.add(keepsakeModel('tack'))
}
