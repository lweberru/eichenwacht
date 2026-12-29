import { trades, taverns } from './provinces.js'

// Coordinates refer to the fitted +Z frontage in metres. The counters stay
// within the existing footprint. Signs and awnings hang above walking height.
const wood = 0x663925,
  oak = 0xa95e31,
  dark = 0x38211b,
  iron = 0x384657
const gold = 0xf1ba58,
  linen = 0xffe6af,
  sea = 0x215267
const signs = {
  baker: [-0.85, 3.99, 0x79301d],
  forge: [2.26, 3.38, 0x52242b],
  tailor: [0.76, 3.24, 0x642e53],
  herbs: [1.01, 3.94, 0x21523d],
  post: [-1.53, 4.09, 0x803728],
  jewels: [-1.53, 4.09, 0x33244b],
  fish: [-1.14, 2.93, sea],
  port: [-1.14, 2.93, 0x233d59],
  wood: [-1.14, 2.93, 0x59412c],
  inn: [0, 4.09, 0x513122],
}

// Keep even the lower trim clear of the 2.86 m door and its lintel.
// The brackets, panel, pivot and lettering use the same local datum.
function board(trade, front) {
  const [x, depth, paint] = signs[trade]
  const inn = trade === 'inn'
  const y = inn ? 4.86 : 4.72, z = front ?? depth
  return {x, y, z, paint, cy:y-.89, cz:z+.22, w:inn ? 2.66 : 2.08}
}
export function hangName(trim, trade, city, front) {
  if (!Object.hasOwn(signs,trade)) return
  const label = trade==='inn' ? taverns[city] : trade==='tailor' ? 'Schneiderei' : trades[trade][0]
  const b = board(trade,front)
  const hinge = trade === 'inn' ? {y:b.y-.34, z:b.z+.04} : null
  trim.board = {hinge, label, x:b.x, y:b.cy, z:b.cz+.075, w:b.w, h:.48}
}

export function guild(draw, trade, signFront, reach = 1.82) {
  const { box, beam, moving, scaled } = draw
  const { x, y, z, paint, cy, cz, w } = board(trade, signFront)
  for (const s of [-1, 1]) box(wood, x + s * .31, y, z + .03 - reach/2, .095, .135, reach)
  const panel = () => {
    box(dark,x,cy,cz,w+.07,.54,.14)
    for (const s of [-1,1]) {
      const u = x + s*.31
      beam(iron,u,y-.34,z+.04,u,cy+.25,cz,.05)
      box(oak,x,cy+s*.27,cz,w+.12,.05,.17)
    }
  }
  if (trade === 'inn') moving(y-.34,z+.04,'board',panel)
  else panel()
  scaled(x,y,z,.72,() => emblem(draw, trade, x,y,z,paint))
}

function emblem({ box, cyl, lump, beam }, trade, x,y,z,paint) {
  const line = (a, b, u, v, t = 0.085, c = gold) => beam(c, x + a, y + b, z + 0.14, x + u, y + v, z + 0.14, t)
  const plate = (r, d, c) => cyl(c, x, y, z + d, r, 0.08, 1, 12, Math.PI / 2)
  plate(0.77, -0.07, dark)
  plate(0.71, 0, gold)
  plate(0.63, 0.055, paint)
  for (const s of [-1, 1]) lump(linen, x + s * 0.56, y, z + 0.13, 0.045)
  switch (trade) {
    case 'baker':
    case 'herbs':
      line(0, -0.45, 0, 0.39, 0.066)
      for (const s of [-1, 1])
        for (let i = 0; i < 3; i++) {
          const h = -0.26 + i * 0.21
          line(0, h, s * (0.29 - i * 0.05), h + 0.2, 0.118, trade === 'herbs' ? 0xabe589 : gold)
        }
      break
    case 'forge':
      line(-0.35, -0.32, 0.24, 0.25, 0.115)
      line(-0.04, 0.42, 0.4, -0.01, 0.22)
      break
    case 'tailor':
      for (const s of [-1, 1]) {
        line(-s * 0.12, -0.14, s * 0.29, 0.37, 0.075, linen)
        cyl(gold, x + s * 0.18, y - 0.22, z + 0.14, 0.148, 0.055, 1, 10, Math.PI / 2)
        cyl(paint, x + s * 0.18, y - 0.22, z + 0.18, 0.075, 0.05, 1, 10, Math.PI / 2)
      }
      break
    case 'port':
      line(0, -0.4, 0, 0.4)
      line(-0.23, 0.2, 0.23, 0.2)
      for (const s of [-1, 1]) {
        line(0, -0.39, s * 0.33, -0.18)
        line(s * 0.33, -0.18, s * 0.38, 0)
      }
      break
    case 'fish':
      lump(0x8ddfdd, x + 0.08, y, z + 0.15, 0.38, 0.236, 0.082)
      for (const s of [-1, 1]) line(-0.23, 0, -0.41, s * 0.19, 0.12, linen)
      lump(iron, x + 0.25, y + 0.05, z + 0.23, 0.045)
      break
    case 'wood':
      for (const s of [-1, 1]) {
        line(-s * 0.32, -0.34, s * 0.29, 0.31)
        line(s * 0.18, 0.18, s * 0.39, 0.04, 0.16, linen)
      }
      break
    case 'jewels':
      box(0x4cc8ff, x, y, z + 0.15, 0.44, 0.44, 0.13, 0, 0, 0.785)
      for (const s of [-1, 1]) {
        line(0, -0.46, s * 0.43, 0, 0.057)
        line(0, 0.46, s * 0.43, 0, 0.057)
      }
      break
    case 'post':
      box(linen, x, y, z + 0.12, 0.8, 0.53, 0.05)
      for (const s of [-1, 1]) line(0, -0.07, s * 0.38, 0.24, 0.048, paint)
      lump(0xad271e, x, y - 0.06, z + 0.195, 0.097, 0.098, 0.047)
      break
    case 'inn':
      box(gold, x - 0.06, y - 0.05, z + 0.14, 0.42, 0.54, 0.08)
      for (const h of [-0.21, 0.13]) line(0.15, h, 0.34, h, 0.055)
      line(0.34, -0.21, 0.34, 0.13, 0.06)
      for (let i = -1; i <= 1; i++) lump(linen, x - 0.06 + i * 0.16, y + 0.23, z + 0.19, 0.145, 0.12, 0.08)
  }
}

function awning({ box, beam, moving }, x, y, z, w, paint) {
  const canvas = () => {
    for (let i = -4; i <= 4; i++) {
      const u = x + (i * w) / 9,
        dye = i % 2 ? linen : paint
      box(dye, u, y, z, w / 9, 0.08, 1.12, 0.34)
      box(dye, u, y - 0.29, z + 0.51, w / 9, 0.21, 0.076)
      box(dye, u, y - 0.39, z + 0.51, w / 13, w / 13, 0.07, 0, 0, 0.785)
    }
  }
  if (moving) moving(y,z,'awning',canvas)
  else canvas
  for (const s of [-1, 1])
    beam(wood, x + s * w * 0.49, y - 0.78, z - 0.59, x + s * w * 0.49, y - 0.2, z + 0.5, 0.09)
}
function rack({ box }, x, z, w, y = 1.05) {
  box(wood, x, y, z, w, 0.16, 0.66)
  for (const s of [-1, 1]) {
    box(dark, x + s * (w / 2 - 0.09), y / 2, z, 0.135, y, 0.42)
    box(oak, x, y + 0.09, z + s * 0.31, w, 0.17, 0.065)
  }
}

// An oval loaf with a flat base. The three diagonal cuts are recessed
// directly into the crust, with a raised lip and exposed crumb.
function loaf({facet}, x, width, height, crust) {
  const rings = [-1,-.87,-.68,-.54,-.46,-.38,-.24,-.08,0,.08,.24,.38,.46,.54,.68,.87,1]
  function point(u, j) {
    const angle = j * Math.PI / 5
    const radius = Math.pow(Math.max(0,1-Math.abs(u)**2.7),.53)
    const top = Math.cos(angle), side = Math.sin(angle)
    const cut = (Math.abs(u) === .46 || !u) && top > .1
    const lip = Math.abs(u) === .08 || Math.abs(u) === .38 || Math.abs(u) === .54
    const y = top * radius * (cut ? .68 : lip && top > .1 ? 1.08 : 1) + .022*radius*Math.sin(16*u+j*7)
    const inset = lip && top < .8 ? Math.sign(u) * (Math.abs(u) === .38 ? 1 : -1) * .039 : 0
    return [x + width * (u + inset + .36 * side * (1-u*u)), 1.3 + height * (.62 + Math.max(-.62,y)),
      3.39 + .254 * side * radius, .66 + .47 * y + .18 * Math.sin(13*u+angle)]
  }
  for (let i=1; i<rings.length; i++) for (let j=-5; j<5; j++) {
    const u = rings[i-1], v = rings[i]
    const a=point(u,j), b=point(v,j), c=point(v,j+1), d=point(u,j+1)
    const inside = j>=-2 && j<2 && [0,.46].includes(Math.abs(u))
    const color = inside ? 0xfabe6b : crust
    if (v !== 1) facet(color,a,c,b)
    if (u !== -1) facet(color,a,d,c)
  }
}

// Staggered crown and pavilion facets, a narrow girdle and a flat table.
// A small tilt exposes the table to players standing at counter height.
function jewel({facet}, x, i, tint) {
  const n = [8,6,10,8,6][i]
  const angle = (i-2)*.14
  const heightScale = [.86,1.08,.96,1.17,.92][i]
  function stone(j, radius, height, light) {
    const a = angle + j * 2 * Math.PI / n
    const z = radius * Math.cos(a) * (i===1 || i===4 ? .8 : 1)
    if (height>0) height *= heightScale
    return [x + radius * Math.sin(a) * (i===3 ? .85 : 1),1.81 + height*.94 - z*.342,3 + z*.94 + height*.342,light]
  }
  for (let j=0; j<n; j++) {
    const light = [1.32,.45,.95,.25,1.65,.65][(j+i)%6]
    const a=stone(j,.234,0,light), b=stone(j+1,.234,0,light)
    const c=stone(j,.234,.026,1.4), d=stone(j+1,.234,.026,1.4)
    const e=stone(j+.5,.123,.147,.96), f=stone(j+1.5,.123,.147,.96)
    facet(tint, a, stone(j+.5,0,-.223,.23), b)
    facet(tint, a,b,c)
    facet(tint, c,b,d)
    facet(tint, c,d,e)
    facet(tint, e,d,f)
    // Colour the flat table like an internal reflection of the opposite cuts.
    const tip = stone(j+1,.046,.147,.38)
    const mid = stone(j+1,.11,.147,light * .35)
    facet(tint,e,f,mid)
    facet(tint,e,mid,tip)
    facet(tint,mid,f,tip)
    facet(tint,tip,f,stone(0,0,.147,.055))
    facet(tint,e,tip,stone(0,0,.147,.055))
  }
}

// The fish lie on their sides. A dark back, silver belly and forked
// fins keep the silhouette distinct even at walking distance.
function catchOfDay({facet, lump}, x, i) {
  const scale = 1 - .04 * Math.abs(i)
  const back = i % 2 ? 0x285765 : 0x377978
  const side = i % 2 ? 0x7dabb6 : 0x96c5be
  const point = (z,w,y) => [x + w*scale,1.21 + y,2.73 + z*.81*scale]
  const sections=[[-.26,0],[-.12,.126],[.07,.166],[.205,.132],[.32,0]]
  const ring = (k,j) => {
    const [z,w] = sections[k], a = j*Math.PI/3
    return point(z,w*Math.cos(a),w*.54*Math.sin(a))
  }
  for (let k=1; k<sections.length; k++) for (let j=0; j<6; j++) {
    const color = j===0 || j===5 ? back : j===2 || j===3 ? 0xe9e5cc : side
    const a=ring(k-1,j), b=ring(k-1,j+1), c=ring(k,j+1), d=ring(k,j)
    facet(color,a,b,c)
    facet(color,a,c,d)
  }
  for (const sign of [-1,1]) {
    const a=point(-.19,0,.026), b=point(-.34,.133*sign,0), c=point(-.266,0,.014)
    facet(back,a,b,c)
    facet(back,a,c,b)
  }
  facet(back, point(-.09,.087,.033), point(-.14,.18,.019), point(.05,.12,.034))
  facet(back, point(.13,.01,.088), point(-.012,-.06,.096), point(.065,.06,.085))
  lump(0xf6cb78,...point(.219,.037,.054),.035,.016,.034)
  lump(iron,...point(.222,.037,.067),.022,.013,.022)
}

export function workshop(draw, trade, paint, signFront) {
  const { box, beam, cyl, lump, moving } = draw
  if (signs[trade]) guild(draw, trade, signFront)
  switch (trade) {
    case 'baker':
      awning(draw, -0.88, 3.28, 3.58, 2.95, 0xa44328)
      rack(draw, -0.84, 3.39, 2.58, 1.22)
      loaf(draw, -1.68, .385, .18, 0xd88731)
      loaf(draw, -.84, .408, .20, 0xb35e22)
      loaf(draw, 0, .39, .17, 0xe39943)
      for (let i=0; i<26; i++) {
        const a = i * 2.4, u = .78 * Math.sin(i*1.83)
        const y = Math.cos(a) * Math.pow(1-Math.abs(u)**2.7,.53)
        if (y < .14 || Math.abs(u) < .1 || Math.abs(Math.abs(u)-.46) < .1) continue
        lump(linen, -.84+.408*(u+.36*Math.sin(a)*(1-u*u)), 1.43+.2*y,
          3.39+.254*Math.sin(a)*Math.pow(1-Math.abs(u)**2.7,.53),.023,.011,.014,a)
      }
      break
    case 'forge':
      // Open weapon rack to the right of the furnace.
      box(wood, 2.84, 0.32, 2.7, 1.25, 0.25, 0.46)
      box(dark, 2.84, 1.37, 2.69, 1.28, 0.13, 0.24)
      for (const s of [-1, 1]) box(wood, 2.84 + s * 0.56, 0.86, 2.69, 0.13, 1.56, 0.17)
      for (let i = -1; i <= 1; i++) {
        const x = 2.84 + i * 0.36,
          y = 1.78 - Math.abs(i) * 0.27
        box(0xb7c9cd, x, (y + 0.43) / 2, 2.86, 0.132, y - 0.43, 0.047)
        box(gold, x, y, 2.86, 0.34, 0.079, 0.12)
        cyl(iron, x, y + 0.2, 2.86, 0.05, 0.38)
        lump(gold, x, y + 0.41, 2.86, 0.075)
      }
      break
    case 'tailor':
      awning(draw, 0.81, 3.15, 2.62, 2.83, 0x803956)
      for (let i = 0; i < 5; i++) {
        const x = 0.81 + (i - 2) * 0.44,
          y = 2 + 0.23 * Math.cos(i * 2)
        const dye = [paint, 0xbd6b21, 0x267481, 0xa72b52, 0x4b4278][i]
        cyl(dye, x, 1.82, 2.65, 0.204, y - 1.42)
        cyl(linen, x, 1.85, 2.65, 0.067, y - 1.32)
        moving(1.67, 0, 'fabric', () => {
          box(dye, x, 1.08, 2.84, 0.395, 1.18, 0.08)
          box(gold, x, 0.56, 2.89, 0.395, 0.06, 0.02)
        })
      }
      break
    case 'herbs':
      for (let i = 0; i < 5; i++) {
        const x = 0.17 + i * 0.43,
          h = 2.46 + 0.12 * Math.sin(i * 3.4)
        moving(3.48, i * .65, 'hanging', () => {
          beam(wood, x, 3.48, 3.65, x, h, 3.19, 0.041)
          beam(0x496b2f, x, h+.036, 3.19, x, h-.38, 3.21, .023)
          for (let j=0; j<9; j++) {
            const a = j*2.4+i, z = 3.19, y = h-.031*j
            const tip=[x+.175*Math.cos(a),y-.26,z+.14*Math.sin(a)]
            const root=[x,y,z]
            const fold=[x+.14*Math.cos(a),y-.13,z+.14*Math.sin(a)]
            for (const s of [-1,1]) {
              const edge=[x+.108*Math.cos(a)+s*.062*Math.sin(a),y-.125,z+.11*Math.sin(a)-s*.062*Math.cos(a)]
              const c = [0x45752a,0x88aa44,0x385c30][(i+j)%3]
              draw.facet(c,root,edge,fold)
              draw.facet(c,root,fold,edge)
              draw.facet(c,fold,edge,tip)
              draw.facet(c,fold,tip,edge)
            }
          }
          for (const s of [-1,0,1]) lump(i % 2 ? 0xc68dd2 : 0xe9b446, x+s*.068, h-.5+.073*Math.abs(s), 3.21, .054,.098,.053)
        })
      }
      rack(draw, 1.04, 3.0, 2.1, 1.17)
      for (let i = -2; i <= 2; i++) {
        const x = 1.04 + i * 0.35
        cyl([0x4bbaa1, 0x793667, 0x70af34, 0xbc6835, 0x8353ae][i + 2], x, 1.42, 3.18, 0.133, 0.34, 0.78, 8)
        cyl(gold, x, 1.64, 3.18, 0.062, 0.17)
      }
      break
    case 'wood':
      // Plumb bob suspended from a projecting timber, above the log pile.
      box(wood, 2.99, 3.22, 2.93, .12, .13, 1.15)
      moving(3.2, 0, 'hanging', () => {
        beam(linen, 2.99, 3.2, 3.39, 2.99, 2, 3.39, .03)
        cyl(gold, 2.99, 1.97, 3.39, .14, .16)
        cyl(iron, 2.99, 1.73, 3.39, .018, .34, 8)
      })
      for (let i = 0; i < 6; i++) {
        const x = 2.72 + (i % 3) * 0.31,
          y = 0.22 + Math.floor(i / 3) * 0.31
        cyl(wood, x, y, 2.19, 0.164, 2.63, 1, 9, Math.PI / 2)
        cyl(0xd19c58, x, y, 3.52, 0.144, 0.04, 1, 9, Math.PI / 2)
      }
      break
    case 'fish':
      awning(draw, -1.23, 3.12, 2.56, 2.55, 0x276d86)
      rack(draw, -1.23, 2.73, 2.46)
      for (let i = -2; i <= 2; i++) {
        const x = -1.23 + i * 0.42
        catchOfDay(draw,x,i)
      }
      moving(3.24, 0, 'fabric', () => {
        for (let i = 0; i < 7; i++) {
          const x = 2.08 + i * 0.24
          beam(linen, x, 3.24, 2.08, 2.8 + (i - 3) * 0.14, 1.45, 2.54, 0.033)
        }
        for (let i = 0; i < 5; i++)
          beam(
            linen,
            2.12 + i * 0.064,
            3.12 - i * 0.37,
            2.13 + i * 0.093,
            3.48 - i * 0.064,
            3.12 - i * 0.37,
            2.13 + i * 0.093,
            0.034,
          )
      })
      break
    case 'port':
      cyl(wood, 2.92, 2.67, 2.62, 0.078, 5.3)
      cyl(gold, 2.92, 5.39, 2.62, 0.12, 0.2)
      moving(0, 2.95, 'flag', () => {
        for (let i = 0; i < 3; i++)
          for (let j = 0; j < 5; j++)
            box(i === 1 ? linen : sea, 2.95 + (j + .5) * .244, 5.1 - .29 * i, 2.61, .244, .3, .052)
      })
      for (const x of [2.29, 3.49]) {
        cyl(dark, x, 0.61, 3.31, 0.17, 1.22)
        for (let i = 0; i < 4; i++) cyl(0xbd995a, x, 0.74 + 0.1 * i, 3.31, 0.23, 0.088)
      }
      break
    case 'post':
      box(0x80291b, -0.62, 1.01, 2.79, 0.74, 1.86, 0.59)
      box(gold, -0.62, 1.59, 3.1, 0.59, 0.22, 0.07)
      box(dark, -0.62, 1.59, 3.14, 0.47, 0.088, 0.05)
      box(iron, -0.62, 2, 2.79, 0.86, 0.16, 0.73)
      cyl(wood, -.94, 2.46, 3.02, .036, .82)
      lump(gold, -.94, 2.91, 3.02, .074)
      moving(0, -.94, 'flag', () => {
        for (let i = 0; i < 5; i++) {
          const u = -.86 + i * .16
          box(0xae3224, u, 2.65, 3.02, .16, .38 - i * .057, .028)
          box(gold, u, 2.65, 3.02, .16, .066, .033)
        }
      })
      break
    case 'jewels':
      awning(draw, -1.65, 3.36, 3.19, 3.63, 0x553661)
      rack(draw, -1.75, 2.99, 2.98, 1.22)
      for (let i = -2; i <= 2; i++) {
        const x = -1.75 + i * 0.52
        cyl(iron, x, 1.43, 3, .19, .26, .69)
        cyl(gold, x, 1.55, 3, .155, .036)
        for (const side of [-1,1]) beam(gold,x+side*.072,1.55,3,x+side*.15,1.752,3,.035)
        const gem = [0x55cee9, 0xc41441, 0x196be8, 0x973dd2, 0x0db875][i + 2]
        moving(0, 0, 'gem', () => jewel(draw,x,i+2,gem))
      }
      break
    case 'inn':
    case 'council':
      for (const s of [-1, 1]) {
        const x = s * 3.62,
          z = trade === 'inn' ? 3.57 : 3.85
        box(oak, x, 6.58, z, 1.34, 0.12, 0.13)
        moving(6.58, 0, 'fabric', () => {
          box(paint, x, 5.2, z, 1.02, 2.71, 0.085)
          box(paint, x, 3.88, z, 0.73, 0.73, 0.084, 0, 0, 0.785)
          for (const side of [-1, 1]) box(gold, x + 0.46 * side, 5.2, z + 0.052, 0.054, 2.66, 0.044)
          box(gold, x, 5.31, z + 0.1, 0.55, 0.55, 0.052, 0, 0, 0.785)
          box(paint, x, 5.31, z + 0.13, 0.33, 0.33, 0.055, 0, 0, 0.785)
        })
      }
  }
}
