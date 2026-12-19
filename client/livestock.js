// Body, head, legs and tail have separate pivots. Geometry is shared by species.
export function livestock(type, root, { part, cyl, oval, sweep }) {
  const cow = type === 'cow',
    hide = cow ? 0xeee0bf : 0xd08b76,
    patch = cow ? 0x422f28 : 0xba6756
  const piece = (x, y, z, key, draw) => part(root, x, y, z, type + key, draw)
  const y = cow ? 1.03 : 0.56
  const length = cow ? 0.81 : 0.59
  const body = piece(0, y, 0, 'body', () => {
    oval(hide, 0, 0, 0, 0.39, cow ? 0.46 : 0.34, length)
    for (const s of [-1, 1]) {
      oval(hide, 0, 0.02, s * length * 0.64, 0.35, cow ? 0.413 : 0.305, 0.38)
      if (cow) {
        oval(patch, s * 0.27, 0.045, 0.36, 0.115, 0.326, 0.298)
        oval(patch, s * 0.281, 0.15, -0.45, 0.108, 0.237, 0.271)
        oval(patch, s * 0.214, 0.28, -0.35, 0.116, 0.147, 0.21)
      }
    }
    if (cow) oval(0xcd8c74, 0, -0.334, -0.435, 0.245, 0.21, 0.23)
  })
  const head = piece(0, y + (cow ? 0.16 : 0), length * 0.83, 'head', () => {
    oval(hide, 0, 0.01, 0.11, 0.286, cow ? 0.334 : 0.275, 0.363)
    oval(patch, 0, 0.066, 0.312, 0.238, 0.253, 0.219, 0.31)
    oval(hide, 0, -0.04, 0.408, 0.132, 0.247, 0.173, -0.57)
    oval(cow ? 0xa57462 : 0xef9981, 0, -0.14, 0.525, 0.204, 0.137, 0.116)
    for (const side of [-1, 1]) {
      oval(0x482423, side * 0.091, -0.118, 0.624, 0.038, 0.045, 0.014)
      oval(0x211810, side * 0.185, 0.087, 0.436, 0.034, 0.038, 0.04)
      oval(0xffe6b8, side * 0.19, 0.103, 0.467, 0.011, 0.01, 0.009)
      oval(patch, side * 0.258, 0.189, 0.206, 0.139, 0.061, 0.084, 0, 0, side * (cow ? 0.18 : 1))
      if (cow)
        sweep(
          'horn' + side,
          0xf1d1a2,
          [
            [0.15 * side, 0.244, 0.189],
            [0.288 * side, 0.347, 0.21],
            [0.362 * side, 0.481, 0.255],
          ],
          0.061,
          0.008,
        )
    }
  })
  const tail = piece(0, y + 0.146, -length, 'tail', () => {
    sweep(
      'tail-' + type,
      hide,
      cow
        ? [
            [0, 0, 0],
            [0, -0.31, -0.144],
            [0, -0.611, -0.124],
          ]
        : [
            [0, 0, 0],
            [0.08, 0.08, -0.14],
            [0, 0.14, -0.17],
            [-0.045, 0.06, -0.123],
          ],
      0.036,
      0.022,
    )
    if (cow) oval(patch, 0, -0.61, -0.12, 0.06, 0.147, 0.064)
  })
  const legs = []
  for (const side of [-1, 1])
    for (const dir of [-1, 1]) {
      const h = y * 0.86
      const joint = piece(side * 0.214, h, dir * length * 0.66, 'leg', () => {
        oval(hide, 0, -h * 0.19, 0, 0.124, h * 0.36, 0.155)
        cyl(hide, 0, -h * 0.64, 0.016, 0.083, h * 0.57, 0.76)
        oval(0x392c28, 0, -h + 0.069, 0.039, 0.096, 0.083, 0.131)
      })
      legs.push({ joint, phase: dir * side })
    }
  root.animate = (t, k, hit) => {
    const bite = Math.max(0, Math.sin(t * 1.41))
    head.rotation.x = (cow ? 0.96 : 0.63) * bite + Math.sin(9 * t) * 0.049 - hit * 0.26
    head.position.y = y + (cow ? 0.16 : 0) - bite * (cow ? 0.49 : 0.114)
    head.rotation.y = Math.sin(t * 0.86) * 0.216
    tail.rotation.z = Math.sin(t * 2.7) * 0.51
    body.rotation.z = Math.sin(t * 4) * 0.026
    for (const { joint, phase } of legs) joint.rotation.x = k * phase * 0.38
  }
  return root
}
