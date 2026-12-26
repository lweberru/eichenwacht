import * as T from './vendor/three.module.min.js'
import { ornament } from './avatarRegalia.js'
import { runeItems } from './runeLore.js'
import { runeStone } from './runeStone.js'
import { combineEffects, socketEffect } from './runeEffects.js'

// The large inventory stone is too expensive to draw once per cuff. Bake
// the face, rim and glyph into one shared coloured mesh per stone instead.
function inlay(stone) {
  return ornament('socket-' + stone.id, () => {
    const source = runeStone(stone)
    source.updateMatrixWorld()
    return source.children.map((p) => [p.geometry.applyMatrix4(p.matrixWorld), p.material.color])
  })
}

// The local +Z surface of a boot at the shin is very different from its
// bounding box at the toe. Sample the centre line at the existing jewel.
export function inspectionEffect(model, id) {
  const stone = runeItems[id]
  if (!stone?.slot) return
  const holder = {},
    anchors = []
  const size = [0, 1.96, 1.01, 0.92, 2.52][stone.slot]
  for (const piece of model.children.filter((p) => p.isMesh)) {
    const pendant = stone.slot === 4
    const p = new T.Vector3(),
      a = piece.geometry.attributes.position
    const h = pendant ? 0 : stone.slot === 1 ? 0.512 : 0.543
    let z = -Infinity
    for (let i = 0; i < a.count; i++) {
      p.fromBufferAttribute(a, i)
      z = Math.max(z, p.z - 2 * Math.abs(p.y - h) - Math.abs(p.x))
    }
    const anchor = new T.Group()
    anchor.position.set(0, h, z).multiply(piece.scale).add(piece.position)
    model.add(anchor)
    const mark = inlay(stone)
    mark.scale.setScalar(size * 0.126)
    anchor.add(mark)
    anchors.push(anchor)
  }
  combineEffects(
    holder,
    anchors.map((a) => socketEffect(a, id, stone.slot, size, [0, 0, size * 0.045])),
  )
  return { ...holder.runeEffect, detach: () => anchors.forEach((a) => a.removeFromParent()) }
}
