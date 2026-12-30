import { model } from './models.js'
import { propBuilder, treasure } from './inventoryProps.js'

const { PI, sin, cos } = Math
const oak = 0x844421, edge = 0xb27338, iron = 0x37393e, gold = 0xe9b35f, steel = 0xa2c3d6
const templates = new Map()

// Only the rune changes the geometry. Coordinates, quest IDs and owners never
// enter this cache. The baked pieces share buffers across all nearby parties.
export function encounterProp(part, index) {
  const key = part === 'stone' ? part + index : part
  if (!templates.has(key)) {
    const prop = build(part, index)
    prop.traverse(o => {
      if (o.isMesh) o.castShadow = o.receiveShadow = true
    })
    templates.set(key, prop)
  }
  return templates.get(key).clone()
}

function build(part, index) {
  if (part === 'chest') return model({ type: 'cache', x: 0, z: 0 })
  if (part === 'leaf') return model({ type: 'herb', plant: 'herb', x: 0, z: 0, s: 1.15 })
  if (part === 'seal') {
    const scroll = treasure('parchment')
    scroll.rotation.set(-PI / 2, 0, -0.85)
    scroll.scale.setScalar(0.78)
    scroll.position.y = 0.18
    return scroll
  }
  const { box, rod, ring, oval, gem, finish } = propBuilder(part)
  function wheel(x, y, z) {
    ring(iron, x, y, z, 0.465, 0.039)
    ring(oak, x, y, z, 0.42, 0.049)
    for (let i = 0; i < 10; i++) {
      const a = i * PI / 5
      rod(edge, x - 0.23 * sin(a), y + 0.23 * cos(a), z, 0.031, 0.34, a, 0.021)
      oval(steel, x - 0.423 * sin(a), y + 0.423 * cos(a), z + 0.048, 0.016, 0.016, 0.009)
    }
    rod(oak, x, y, z, 0.11, 0.22).rotation.x = PI / 2
    rod(iron, x, y, z, 0.078, 0.24).rotation.x = PI / 2
    rod(gold, x, y, z, 0.04, 0.25).rotation.x = PI / 2
  }
  switch (part) {
    case 'raid-ship':
      for(let i=0;i<5;i++) box(i===4?edge:oak,0,i*0.18,0,4.35+i*0.42,0.2,1.12+i*0.31)
      for(const s of [-1,1]) {
        box(iron,s*2.83,0.54,0,0.2,1.45,2.1,-s*0.34)
        for(let i=-2;i<=2;i++) oval(i%2?iron:gold,i,0.64,s*1.21,0.32,0.32,0.06)
      }
      rod(oak,0,2.85,0,0.13,4.8,0,0.074)
      rod(edge,0,4.64,0,0.072,4.9,PI/2)
      for(let i=-4;i<=4;i++) box(i%2?0x24212c:0x372837,i*0.48,3.32,0.49-i*i*0.021,0.49,2.53,0.11).rotation.y=i*0.088
      gem(gold,0,3.23,0.58,0.48,0.91,0.09)
      break
    case 'raid-ram':
    case 'raid-cannon': {
      const ram=part==='raid-ram'
      for(const s of [-1,1]) {
        for(const x of ram?[-0.84,0.84]:[0]) {
          wheel(x,0.5,s*0.54)
          if(ram) {
            box(oak,x,1.26,s*0.37,0.17,1.54,0.17)
            box(iron,x,1.06,0,0.1,0.78,0.7)
            rod(gold,x,1.45,0,0.048,0.8)
          }
        }
        box(edge,0,0.6,s*0.38,ram?2.45:1.7,0.21,0.17)
        if(ram) box(iron,0,1.91,s*0.37,2.65,0.14,1.12).rotation.x=s*0.58
      }
      rod(ram?oak:iron,0,1,0,0.29,ram?3.5:2,ram?-PI/2:-1.33,0.22)
      for(const x of [-0.62,0.46,0.92]) rod(ram?iron:gold,x,ram?1:1+x*0.24,0,0.295,0.085,ram?-PI/2:-1.33)
      if(ram) gem(iron,1.74,1,0,0.43,0.39,0.39)
      else oval(0x16131e,0.99,1.25,0,0.04,0.18,0.18)
      break
    }
    case 'raid-bulwark': {
      // Splayed wings tie the approach to the stone piers. Keep the road open.
      for(const s of [-1,1]) {
        for(let i=0;i<10;i++) {
          const x=s*(2.15+i*.3),z=-i*.11,h=2.35+.14*Math.sin(i*4.6)
          box(i%3?oak:edge,x,h/2-.06,z,.31,h+.14,.36)
          gem(edge,x,h+.09,z,.21,.33,.23)
        }
        for(const y of [.48,1.81]){
          box(0x56301c,s*3.5,y,-.28,3.22,.19,.16).rotation.y=s*.35
          for(const i of [0,4,8]) gem(iron,s*(2.15+i*.3),y,.27-i*.11,.08,.08,.08)
        }
        box(0x58301d,s*2.15,1.96,0,.49,4.14,.55)
        for(const y of [.35,2.52,3.45,3.88]) box(iron,s*2.15,y,0,.56,.14,.62)
        gem(gold,s*2.15,4.12,0,.25,.32,.25)
        for(const face of [-1,1]) {
          box(0x15525a,s*2.74,2.68,.37*face,.87,1.44,.08)
          box(gold,s*2.74,2.68,.43*face,.41,.41,.08,PI/4)
          box(0x862d24,s*2.74,2.68,.48*face,.25,.25,.06,PI/4)
        }
      }
      box(oak,0,3.66,0,6.65,.34,.42)
      for(const face of [-1,1]){
        box(iron,0,3.64,.25*face,.85,.85,.14,PI/4)
        box(gold,0,3.64,.34*face,.62,.62,.12,PI/4)
        box(0x15525a,0,3.64,.42*face,.43,.43,.08,PI/4)
      }
      break
    }
    case 'raid-stock':
    case 'raid-gate': {
      const gate=part==='raid-gate'
      for(let i=-4;i<=4;i++) {
        const height=gate?1.95+0.12*(i%2):1.24
        box(i%2?edge:oak,i*0.36,height/2,0,0.34,height,gate?0.27:1.6)
        if(gate) rod(edge,i*0.36,height+0.13,0,0.18,0.3,0,0.01)
      }
      for(const s of [-1,1]) {
        for(const y of [0.26,1.07]) box(iron,0,y,s*(gate?0.15:0.81),3.29,0.13,0.07)
        box(gold,0,0.7,s*(gate?0.21:0.86),0.54,0.54,0.08,PI/4)
      }
      break
    }
    case 'raid-web':
    case 'raid-nest':
      if(part==='raid-nest') for(let i=-1;i<=1;i++) oval(0xe6dcc8,i*0.36,0.49,0.2*i*i,0.31,0.56,0.3,-i*0.34)
      for(let i=0;i<7;i++) rod(steel,0,0.83,0,0.016,1.7,i*PI/7)
      for(const r of [0.23,0.46,0.72]) ring(0xfaf0df,0,0.83,0,r,0.019)
      break
    case 'raid-bones':
      for(const s of [-1,1]) {
        rod(0xe8dbc4,0,0.13,0,0.062,1.12,PI/2).rotation.set(0,s*0.5,PI/2)
        oval(0xe8dbc4,s*0.24,0.26,0,0.19,0.22,0.18)
        for(const x of [-0.06,0.06]) oval(iron,s*0.24+x,0.27,0.15,0.052,0.05,0.036)
      }
      break
    case 'raid-rift':
    case 'raid-altar':
    case 'raid-mist':
    case 'raid-stone': {
      const hue=part==='raid-altar'?0xe33545:part==='raid-mist'?0x99de49:0x8669fe
      rod(iron,0,0.15,0,0.84,0.38,0,0.62)
      ring(gold,0,0.31,0,0.66,0.043,true)
      if(part==='raid-rift') {
        ring(iron,0,1.53,0,1.46,0.2)
        ring(hue,0,1.53,0,1.23,0.11)
      } else {
        for(let i=0;i<6;i++) gem(iron,0.43*sin(i*PI/3),0.53,0.43*cos(i*PI/3),0.14,0.54,0.14)
        gem(hue,0,0.94,0,0.39,0.76,0.39)
        ring(gold,0,0.95,0,0.34,0.035,true)
      }
      break
    }
    case 'captive':
      box(oak, -0.65, 0.64, 0, 0.17, 1.28, 0.17)
      for (const y of [0.26, 1.2]) box(iron, -0.65, y, 0, 0.19, 0.076, 0.19)
      for (let i = 0; i < 7; i++)
        ring(iron, -0.63 + i * 0.066, 0.26 - 0.08 * sin(i * PI / 6), 0.09, 0.049, 0.012, i % 2)
      rod(iron, -0.15, 0.26, 0.025, 0.119, 0.094)
      for (const y of [0.218, 0.302]) ring(gold, -0.15, y, 0.025, 0.12, 0.009, true)
      box(gold, -0.15, 0.26, 0.147, 0.082, 0.094, 0.035)
      break
    case 'supplyWheels':
      wheel(0, 0, -0.62)
      wheel(0, 0, 0.62)
      break
    case 'rim':
      wheel(0, 0.5, 0)
      break
    case 'supplyCart':
    case 'cart':
      // The cart rests on its handles until the second wheel is recovered.
      if (part === 'cart') wheel(0, 0.5, -0.62)
      if (part === 'supplyCart') {
        box(edge,0,0.98,0,1.3,0.55,0.86)
        for(const x of [-0.38,0.38]) box(iron,x,1.27,0,0.08,0.05,0.86)
      }
      for (let i = -2; i <= 2; i++) box(i % 2 ? edge : oak, 0, 0.65, 0.2 * i, 1.55, 0.1, 0.193)
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) box(i === 1 ? edge : oak, 0, 0.76 + 0.145 * i, s * 0.48, 1.6, 0.13, 0.07)
        for (const x of [-0.66, 0.66]) {
          box(iron, x, 0.87, s * 0.52, 0.084, 0.63, 0.035)
          for (const y of [0.78, 1.03]) oval(gold, x, y, s * 0.54, 0.023, 0.023, 0.012)
        }
        box(oak, 1.08, part==='supplyCart'?0.79:0.34, s * 0.35, 1.66, 0.08, 0.09, part==='supplyCart'?0.12:-0.36)
      }
      break
    case 'axle':
      rod(oak, 0, 0.13, 0, 0.095, 1.55, PI / 2)
      for (const s of [-1, 1]) {
        rod(iron, s * 0.59, 0.13, 0, 0.126, 0.16, PI / 2)
        rod(gold, s * 0.64, 0.13, 0, 0.13, 0.024, PI / 2)
        rod(steel, s * 0.74, 0.13, 0, 0.055, 0.22, PI / 2)
      }
      break
    case 'print':
      for (const s of [-1, 1]) {
        oval(0x482a19, s * 0.14, 0.042, s * 0.25, 0.13, 0.045, 0.113)
        for (const i of [-1.5, -0.5, 0.5, 1.5])
          oval(0x59311b, s * 0.14 + i * 0.09, 0.044, s * 0.25 + 0.2 - Math.abs(i) * 0.049, 0.043, 0.037, 0.059)
      }
      break
    case 'key':
      ring(gold, 0, 0.64, 0, 0.155, 0.035)
      for (const s of [-1, 1]) ring(gold, s * 0.052, 0.65, 0, 0.056, 0.016)
      rod(gold, 0, 0.28, 0, 0.04, 0.49)
      for (const y of [0.43, 0.49]) rod(iron, 0, y, 0, 0.055, 0.027)
      for (const y of [0.09, 0.18]) box(gold, 0.09, y, 0, 0.16, 0.055, 0.05)
      box(gold, 0.15, 0.05, 0, 0.049, 0.07, 0.05)
      break
    case 'snare':
      ring(iron, 0, 0.107, 0, 0.435, 0.05, true)
      for (let i = 0; i < 14; i++) {
        const a = i * PI / 7
        rod(steel, 0.43 * cos(a), 0.216, 0.43 * sin(a), 0.057, 0.166, 0, 0.002)
      }
      box(iron, 0, 0.081, 0, 0.99, 0.064, 0.124)
      rod(gold, 0, 0.14, 0, 0.17, 0.044)
      for (const s of [-1, 1]) rod(iron, s * 0.46, 0.126, 0, 0.07, 0.14, PI / 2)
      break
    case 'stone': {
      const color = [0xffab2e, 0x86d4ff, 0x40f9c9][index]
      for (const y of [0.09, 0.92]) rod(0x554f56, 0, y, 0, 0.43, 0.15)
      rod(0x393948, 0, 0.54, 0, 0.351, 0.74)
      for (const y of [0.22, 0.83]) ring(gold, 0, y, 0, 0.356, 0.021, true)
      gem(color, 0, 1.055, 0, 0.25, 0.19, 0.25)
      ring(gold, 0, 0.54, 0.344, 0.22, 0.017)
      if (index === 0) {
        oval(color, 0, 0.54, 0.36, 0.092, 0.092, 0.03)
        for (let i = 0; i < 8; i++) {
          const a = i * PI / 4
          gem(color, 0.15 * sin(a), 0.54 + 0.15 * cos(a), 0.36, 0.025, 0.05, 0.024, -a)
        }
      } else if (index === 1) {
        oval(color, 0, 0.54, 0.36, 0.15, 0.17, 0.03)
        oval(0x393948, 0.06, 0.566, 0.382, 0.128, 0.135, 0.026)
      } else for (const a of [0, PI / 2]) gem(color, 0, 0.54, 0.36, 0.05, 0.19, 0.04, a)
      break
    }
    case 'lantern':
      rod(iron, 0, 0.055, 0, 0.31, 0.11)
      rod(oak, 0, 0.49, 0, 0.065, 0.86)
      rod(gold, 0, 0.91, 0, 0.239, 0.062)
      for (const x of [-0.154, 0.154]) for (const z of [-0.154, 0.154])
        rod(iron, x, 1.15, z, 0.018, 0.47)
      rod(iron, 0, 1.44, 0, 0.29, 0.18, 0, 0.08)
      ring(gold, 0, 1.58, 0, 0.067, 0.016)
      break
    case 'garland':
      for(const x of [-2.4,2.4]){
        rod(oak,x,1.9,0,0.062,3.8,0,0.044)
        oval(gold,x,3.81,0,0.12,0.18,0.12)
        for(const y of [0.35,3.42]) rod(iron,x,y,0,0.09,0.12)
      }
      for(let i=-6;i<=6;i++){
        const x=i*0.37,y=3.14+0.07*x*x
        box(edge,x,y,0,0.405,0.042,0.042,0.14*x)
        const cloth=[0x147876,0xd78c32,0xad3743][(i+6)%3]
        box(cloth,x,y-0.18,0,0.28,0.36,0.025)
        box(cloth,x,y-0.36,0,0.20,0.20,0.018,PI/4)
        box(gold,x,y-0.22,0.022,0.1,0.1,0.02,PI/4)
      }
      break
    case 'camp':
      for(const x of [-1,1]){
        const post=rod(oak,x,0.94,-0.73,0.074,1.98,0,0.04)
        post.rotation.z=x*0.14
        box(0x923521,x*0.87,1.42,-0.72,0.48,0.78,0.04)
        box(gold,x*0.87,1.43,-0.68,0.23,0.23,0.04,PI/4)
        box(oak,x*0.92,0.24,-0.13,0.54,0.48,0.48)
        box(iron,x*0.92,0.26,-0.13,0.56,0.06,0.50)
      }
      // A fire burns between the supply crates.
    case 'flame':
      for (let i = 0; i < 3; i++) {
        const a = i * 2 * PI / 3
        const stick = rod(oak, sin(a) * 0.2, 0.47, cos(a) * 0.2, 0.064, 1.02)
        stick.rotation.set(-0.3, a, 0, 'YXZ')
      }
      rod(iron, 0, 0.94, 0, 0.18, 0.21, 0, 0.387)
      ring(gold, 0, 1.04, 0, 0.38, 0.034, true)
      for (let i = -1; i <= 1; i++) rod(0x41271f, 0, 1.05, i * 0.14, 0.063, 0.54, PI / 2)
      break
    default:
      throw new Error('Missing 3D quest prop: ' + part)
  }
  return finish()
}
