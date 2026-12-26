import * as T from './vendor/three.module.min.js'
import { eliteScale } from './combat.js'
import { bossInsignia } from './bossModels.js'

export function dressElite(m, rank, type) {
  const tint = rank === 'boss' ? 0xb9edff : 0xffc054
  const colors = new Map()
  m.traverse((piece) => {
    if (!piece.material?.isMeshStandardMaterial) return
    const mat = piece.material
    if (!colors.has(mat)) {
      const shaded = mat.clone()
      // MeshStandardMaterial.clone resets custom face UV flags.
      shaded.defines = { ...mat.defines }
      shaded.onBeforeCompile = mat.onBeforeCompile
      shaded.customProgramCacheKey = mat.customProgramCacheKey
      if (rank === 'champion') {
        shaded.emissive.setHex(tint)
        shaded.emissiveIntensity = 0.068
      }
      colors.set(mat, shaded)
    }
    piece.material = colors.get(mat)
  })
  m.shades = colors
  if (rank === 'boss') bossInsignia(m, type)
  m.scale.multiplyScalar(eliteScale[rank])
  const halo = new T.Mesh(
    new T.RingGeometry(0.88, 0.96, 48),
    new T.MeshBasicMaterial({ color: tint, side: T.DoubleSide })
  )
  halo.rotation.x = -Math.PI / 2
  halo.position.y = 0.12
  m.eliteRing = halo
  m.add(halo)
  colors.set(halo, halo.material)
}

export function releaseElite(m) {
  m.bossSkin?.dispose()
  m.shades?.forEach((mat, part) => {
    mat.dispose()
    if (part.isMesh) part.geometry.dispose()
  })
}
