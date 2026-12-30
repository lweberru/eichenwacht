// Surveyed flat clearings. Decoration only, never registered as water or obstacles.
export const pools = [
  [-123,22], [56,37], [82,86], [-428,-259], [-552,-251],
  [-206,-74], [-224,-10], [-434,72], [-336,110], [22,276],
].map(([x,z],i)=>({x,z,seed:i+1,r:2.55+.18*(i%4),angle:i*2.39}))

export function bankPoint(s,a,k=1) {
  const d=s.r*k*(.95+.10*Math.sin(3*a+s.seed)+.053*Math.cos(5*a)+.027*Math.sin(8*a+s.seed))
  const x=d*Math.cos(a), z=.77*d*Math.sin(a), u=Math.cos(s.angle), v=Math.sin(s.angle)
  return [x*u-z*v, x*v+z*u]
}

// Cheap cell rejection for the grass generator.
const grid=new Map()
const cell=(x,z)=>Math.floor(x/12)*256+Math.floor(z/12)
for (const s of pools) for (const x of [s.x-4,s.x+4]) for (const z of [s.z-4,s.z+4]) grid.set(cell(x,z),s)
export function inPool(x,z) {
  const s=grid.get(cell(x,z))
  if (!s || Math.abs(x-s.x)>4 || Math.abs(z-s.z)>4) return false
  const dx=x-s.x,dz=z-s.z,u=Math.cos(s.angle),v=Math.sin(s.angle)
  const [a,b]=bankPoint(s,Math.atan2((dz*u-dx*v)/.77,dx*u+dz*v),1.04)
  return dx*dx+dz*dz<=a*a+b*b
}
