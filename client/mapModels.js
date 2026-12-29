import { footprint } from './townMap.js'
import { objects } from './world.js'
import { depths } from './depths.js'
import { BRIDGES, river, streamBridges } from './land.js'

let models
function collect() {
  const kinds = new Set([
    'palace',
    'keep',
    'tower',
    'venue',
    'farm',
    'barn',
    'mill',
    'ruin',
    'lodge',
    'drowHouse',
    'beacon',
    'arch',
    'watch',
    'tailor',
    'inn',
    'tree',
  ])
  return [
    ...objects.filter(
      (o) =>
        o.x < 400 &&
        (kinds.has(o.type) ||
          (o.type === 'relic' && o.cover) ||
          o.type === 'district' ||
          o.type === 'hall' ||
          footprint(o)),
    ),
    ...depths.map((d) => ({ ...d.gate, type: 'gate', title:d.name })),
    ...BRIDGES.map((z) => ({ x: river(z), z, type: 'bridge', a: Math.PI / 2, halfLen: 6 })),
    ...streamBridges.map((b) => ({ ...b, type: 'bridge', a: b.a })),
  ]
}

// Small solid models at the actual building, tree and gate positions. Sort
// along the current viewing direction, not the north axis of the paper chart.
export function miniatures(g, cam, view, survey, bounds) {
  const { X, Z, scale, cos, sin } = cam
  models ??= collect()
  const visible = []
  for (const o of models) {
    const { x, z, type } = o
    if (type === 'tree' && (view.zoom < 2 || (view.zoom < 4 && +o.id.slice(1) % 4))) continue
    if (o.barrier && !o.cover && view.zoom < 2) continue
    if (!survey.known(x, z)) continue
    const px = X(x, z),
      py = Z(z, x)
    if (px < -60 || px > 960 || py < -60 || py > 1040) continue
    visible.push({ o, depth: x * sin + z * cos })
  }
  visible.sort((a, b) => a.depth - b.depth)
  g.lineJoin = 'round'
  for (const { o } of visible) {
    const { x, z, type } = o,
      angle = o.a || 0,
      ca = Math.cos(angle),
      sa = Math.sin(angle)
    const h = cam.height(x, z)
    const project = (u, v, y) => {
      const a = x + ca * u + sa * v,
        b = z - sa * u + ca * v
      return [X(a, b), Z(b, a, h) + y * (-scale * Math.sqrt(1 - cam.depth * cam.depth))]
    }
    let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
    const face = (color, ...points) => {
      g.beginPath()
      for (const [u,v] of points) {
        g.lineTo(u,v)
        left=Math.min(left,u)
        right=Math.max(right,u)
        top=Math.min(top,v)
        bottom=Math.max(bottom,v)
      }
      g.closePath()
      g.fillStyle = color
      g.fill()
      g.strokeStyle = '#13232288'
      g.lineWidth = 0.65
      g.stroke()
    }
    function block(u, v, w, d, y, roof, wall, shade, baseY = 0) {
      const base = [
        [-w, -d],
        [w, -d],
        [w, d],
        [-w, d],
      ]
      const ring = (e) => base.map(([a, b]) => project(a + u, b + v, e))
      const low = ring(baseY),
        top = ring(baseY + y),
        point = project(u, v, baseY + y + roof)
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4
        if (low[j][0] < low[i][0]) face(i % 2 ? shade : wall, low[i], low[j], top[j], top[i])
      }
      if (!roof) return face(wall, ...top)
      const palette =
        type === 'tree'
          ? ['#355444', '#23453c', '#517d54', '#83a168']
          : type === 'venue' || type === 'barn'
            ? ['#9b452d', '#653327', '#bb623a', '#dc965c']
            : ['#35516b', '#203647', '#517891', '#89a6b0']
      for (let pass = 0; pass < 2; pass++)
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4
          if (Number(top[j][0] < top[i][0]) === pass) face(palette[i], top[i], top[j], point)
        }
    }
    const plot = footprint(o)
    if (plot?.kind === 'wood') block(0, 0, plot.w, plot.d, 1, 0, '#976a43', '#6c4930')
    else if (plot?.kind === 'stone') block(0, 0, plot.w, plot.d, o.cover, 0, '#aa9681', '#796354')
    else if (type === 'farm' || type === 'barn') block(0, 0, o.hx, o.hz, 4.9, 3.7, '#c29767', '#876740')
    else if (type === 'ruin') block(0, 0, o.hx, o.hz, o.cover, 0, '#a59786', '#706656')
    else if (type === 'mill' || type === 'beacon') block(0, 0, o.r, o.r, 8, 2.5, '#d6c6a9', '#876740')
    else if (type === 'arch') {
      for (const x of [-3.4, 3.4]) block(x, 0, 1, 1.15, 5, 0, '#ae9a83', '#75665b')
      block(0, 0, 4.4, 1.15, 1.5, 1.25, '#ae9a83', '#75665b', 5)
    }
    else if (plot?.kind === 'roof')
      block(0, 0, plot.w, plot.d, o.cover - 2, 2, '#ecd19a', '#946e4a')
    else if (type === 'tree') {
      const r = Math.min(2.4, (o.s || 1) * 1.3)
      block(0, 0, r, r, 0.5, r * 3.3, '#334838', '#29372a')
    } else if (type === 'bridge') {
      block(0, 0, 1.45, o.halfLen, 1, 0, '#caa777', '#74523a')
    } else if (type === 'gate') {
      block(0, 0, 3, 1.8, 5, 0, '#8e8998', '#5a5265')
      face(
        '#31213f',
        project(-1.6, 2, 0),
        project(1.6, 2, 0),
        project(1.6, 2, 3),
        project(0, 2, 4.4),
        project(-1.6, 2, 3),
      )
    } else if (type === 'palace') {
      block(0, 0, 5, 4, 8, 4, '#c1ad8a', '#816e5d')
      for (const u of [-5, 5]) block(u, 0, 2, 2, 10, 5, '#dfceac', '#978775')
    } else {
      const tall = ['tower', 'watch', 'keep'].includes(type)
      const r = tall || ['relic', 'lodge', 'drowHouse'].includes(type) ? o.r : 3
      block(0, 0, r, r, tall ? 10 : 4, tall ? 4 : 2.5, '#ecd19a', '#946e4a')
    }
    if(bounds && right>=0 && left<=900 && top<=900 && bottom>=0)bounds.push({o,left,top,right,bottom})
  }
}
