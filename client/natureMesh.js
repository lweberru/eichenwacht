import * as T from './vendor/three.module.min.js'

// Bake small coloured solids together. No object or material per pebble, leaf or limb.
const ico=new T.IcosahedronGeometry(1).attributes.position.array
export function batch() {
  const positions=[], colors=[], tags=[], color=new T.Color()
  function tri(c,a,b,d,tag=0) {
    color.setHex(c)
    positions.push(...a,...b,...d)
    for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b)
    tags.push(tag,tag,tag)
  }
  function oval(c,x,y,z,w,h,d,angle=0,tag=0) {
    const u=Math.cos(angle),v=Math.sin(angle)
    color.setHex(c)
    for(let i=0;i<ico.length;i+=3) {
      const px=ico[i]*w*1.14,pz=ico[i+2]*d*1.14
      positions.push(x+px*u-pz*v,y+ico[i+1]*h*1.14,z+px*v+pz*u)
      colors.push(color.r,color.g,color.b)
      tags.push(tag)
    }
  }
  function geometry() {
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    if(tags.some(Boolean))g.setAttribute('part',new T.Float32BufferAttribute(tags,1))
    g.computeVertexNormals()
    return g
  }
  return {tri,oval,geometry}
}
