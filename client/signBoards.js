import * as T from './vendor/three.module.min.js'
import { t } from './i18n.js'

const width = 512,
  height = 100

// Cut a small anchor into the plank instead of repeating "harbour" on every port.
function inscription(ctx, board) {
  const town = t(board.name)
  const metres = board.distance + ' m'
  ctx.textBaseline = 'middle'
  ctx.font = 'bold 68px Georgia, serif'
  const townWidth = ctx.measureText(town).width
  ctx.font = 'bold 51px Georgia, serif'
  const distanceWidth = ctx.measureText(metres).width
  const gap = 22,
    inset = board.port ? 57 : 0
  const scale = Math.min(1, (width - inset - gap - distanceWidth - 8) / townWidth)
  const start = (width - inset - gap - distanceWidth - townWidth * scale) / 2
  for (const [offset, color] of [
    [3, '#ffd88b'],
    [0, '#281207'],
  ]) {
    ctx.save()
    ctx.translate(start, height / 2 + offset)
    ctx.fillStyle = ctx.strokeStyle = color
    if (board.port) {
      ctx.lineWidth = 6
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.arc(23, -22, 7, 0, Math.PI * 2)
      ctx.moveTo(23, -15)
      ctx.lineTo(23, 26)
      ctx.moveTo(10, -6)
      ctx.lineTo(36, -6)
      ctx.moveTo(3, 8)
      ctx.quadraticCurveTo(6, 23, 23, 26)
      ctx.quadraticCurveTo(40, 23, 43, 8)
      ctx.moveTo(11, 12)
      ctx.lineTo(3, 8)
      ctx.moveTo(35, 12)
      ctx.lineTo(43, 8)
      ctx.stroke()
    }
    ctx.font = 'bold 51px Georgia, serif'
    ctx.fillText(metres, inset + townWidth * scale + gap, 2)
    ctx.translate(inset, 0)
    ctx.scale(scale, 1)
    ctx.font = 'bold 68px Georgia, serif'
    ctx.fillText(town, 0, 0)
    ctx.restore()
  }
}

export function letteringGeometry(boards) {
  const positions = [],
    uv = [],
    indices = []
  boards.forEach((board, i) => {
    for (const [u, v] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]) {
      const { x, z } = board.point(0.39 + board.side * (u - 0.5) * 1.78, 0.207)
      positions.push(x, board.y + (v - 0.5) * 0.345, z)
      uv.push(u, 1 - (i + 1 - v) / boards.length)
    }
    const a = 4 * i
    indices.push(a, a + 1, a + 2, a, a + 2, a + 3)
  })
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

// One atlas and one draw per visible post. The plane faces outward and
// remains depth-tested against the planks, terrain, buildings and actors.
export function signLetters(boards) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height * boards.length
  const ctx = canvas.getContext('2d')
  boards.forEach((board, i) => {
    ctx.save()
    ctx.translate(0, i * height)
    inscription(ctx, board)
    ctx.restore()
  })
  const geometry = letteringGeometry(boards)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const material = new T.MeshLambertMaterial({
    map,
    side: T.FrontSide,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
  const letters = new T.Mesh(geometry, material)
  letters.receiveShadow = true
  letters.dispose = () => {
    geometry.dispose()
    material.dispose()
    map.dispose()
  }
  return letters
}
