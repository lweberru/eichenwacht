// Local coordinates around the socket. Each stroke is a strip, built once
// and animated by the shared material. Turn is the signed sweep in radians.
export const runeTints = {
  ember: 0xff6122,
  frost: 0x59dfff,
  storm: 0x9b79ff,
  blood: 0xff1649,
  split: 0xffac38,
  iron: 0xb5dcff,
  mirror: 0x70ffe9,
  life: 0x80f866,
  thorns: 0xa6ec36,
  guardian: 0x46aaff,
  precision: 0xffdc68,
  rage: 0xff492b,
  skill: 0x62efe6,
  power: 0xff9140,
  hunt: 0xd7ff70,
  wind: 0x68eeff,
  freedom: 0xffeba0,
  stamina: 0xa0ff70,
  travel: 0xffae5c,
  shadow: 0xa870ff,
  focus: 0x6da6ff,
  healing: 0xffcf42,
  mind: 0xac8aff,
  renewal: 0x53ffb0,
  community: 0xff92c9,
}

const { sin, cos, PI } = Math
const tau = PI * 2
const polar = (a, r, z = 0) => [r * cos(a), r * sin(a), z]
const points = (count, sample) => Array.from({ length: count + 1 }, (_, i) => sample(i / count))
export function motif(kind, line) {
  function circle(radius, turn = 0, count = 32, x = 0, y = 0, tilt = 0) {
    line(
      points(count, (t) => {
        const a = t * tau
        return [x + radius * cos(a), y + radius * sin(a) * cos(tilt), radius * sin(a) * sin(tilt)]
      }),
      turn,
    )
  }
  function rays(n, inner, outer, turn, width = 0.045) {
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n
      line([polar(a, inner), polar(a, outer, 0.08)], turn, width)
    }
  }
  const both = [-1, 1]
  switch (kind) {
    case 'treant':
      for (const s of both) {
        line(
          points(30, (t) => [
            s * (0.14 + 0.24 * sin(t * PI) + 0.045 * sin(t * 17)),
            0.48 - t,
            0.065 * cos(7 * t),
          ]),
          s * 0.32,
        )
        for (const y of [-0.32, -0.1, 0.12, 0.32]) {
          const x = s * (0.38 - Math.abs(y) * 0.38)
          line(
            [
              [x, y],
              [x + s * 0.21, y - 0.07],
              [x + s * 0.1, y - 0.14],
              [x, y],
            ],
            s * 0.32,
          )
        }
      }
      break
    case 'troll':
      for (const s of both)
        for (const r of [0.32, 0.5])
          line(
            [
              [0, r * 0.96],
              [s * r, r * 0.55],
              [s * r * 0.78, -r * 0.45],
              [0, -r],
            ],
            s * 0.55,
            0.048,
          )
      rays(4, 0.05, 0.22, -2)
      break
    case 'drake':
      for (let i = 0; i < 6; i++) {
        const a = (i * PI) / 3
        line([polar(a, 0), polar(a, 0.6)], 2.3, 0.043)
        for (const s of both) line([polar(a, 0.32), polar(a + s * 0.37, 0.49)], 2.3)
      }
      circle(0.23, -3, 6)
      break
    case 'wyrm':
      circle(0.42, -1.3, 36)
      for (const s of both)
        line(
          points(28, (t) => [0.5 * cos(PI * t), s * (0.12 + 0.34 * sin(PI * t)), 0.1 * sin(t * PI * 2)]),
          s * 2,
          0.05,
        )
      circle(0.16, 2, 8)
      break
    case 'dragon':
      for (const s of both)
        for (let i = 0; i < 3; i++)
          line(
            points(10, (t) => [
              s * (0.46 - 0.11 * i) * sin(t * PI * 0.72),
              -0.44 + t * (0.96 - 0.23 * i) + 0.1 * sin(t * 6),
              0.06 * sin(t * 7),
            ]),
            s * 0.8,
            0.055,
          )
      break
    case 'orcChief':
      for (const s of both)
        for (const r of [0.24, 0.38, 0.52])
          line(
            points(16, (t) => polar((t - 0.5) * 2.1 + (s === 1 ? 0 : PI), r)),
            s * 0.8,
            0.042,
          )
      circle(0.17, 4, 4)
      break
    case 'golem':
      for (const s of both) {
        circle(0.37, s * 2.7, 6, 0, s * 0.18, 0.82)
        circle(0.48, s * 2.7, 6, 0, s * 0.18, 0.82)
      }
      rays(6, 0.05, 0.27, -2)
      break
    case 'bear':
      for (const i of [-1, 0, 1])
        line(
          points(16, (t) => [0.17 * i + 0.28 - 0.6 * t + 0.1 * sin(t * PI), 0.45 - 0.9 * t, 0.08 * i]),
          0.55,
          0.058,
        )
      line(
        points(22, (t) => polar(t * PI * 1.52, 0.49)),
        -2.5,
      )
      break
    case 'iron': // Interlocking steel hexagons
      for (const s of both) circle(0.39, s * 1.1, 6, s * 0.085)
      rays(6, 0.38, 0.54, 1.1)
      break
    case 'mirror':
      for (const s of both) {
        circle(0.48, s * 2.4, 4, 0, 0, 0.46)
        circle(0.33, s * 2.4, 4)
      }
      break
    case 'life':
      line(
        points(52, (t) => {
          const a = t * tau
          return [
            0.46 * sin(a) ** 3,
            0.027 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)),
            0.06 * cos(a),
          ]
        }),
        0,
        0.045,
      )
      line(
        [
          [-0.5, 0],
          [-0.18, 0],
          [-0.08, 0.12],
          [0.02, -0.16],
          [0.09, 0],
          [0.5, 0],
        ],
        0,
      )
      break
    case 'thorns':
      for (const s of both) {
        line(
          points(24, (t) => [s * (0.2 + 0.19 * sin(t * PI)), t - 0.5, 0.08 * sin(t * tau)]),
          s * 0.42,
        )
        for (let j = -1; j <= 1; j++)
          line(
            [
              [s * 0.33, j * 0.22],
              [s * 0.54, j * 0.22 + 0.15],
              [s * 0.38, j * 0.22 + 0.085],
            ],
            s * 0.42,
          )
      }
      break
    case 'guardian':
      for (const r of [0.78, 1])
        line(
          [
            [0, 0.5],
            [0.4, 0.34],
            [0.36, -0.14],
            [0.21, -0.37],
            [0, -0.52],
            [-0.21, -0.37],
            [-0.36, -0.14],
            [-0.4, 0.34],
            [0, 0.5],
          ].map(([x, y]) => [x * r, y * r, 0.12 * (1 - Math.abs(x))]),
          0,
          0.035,
        )
      break
    case 'precision':
      circle(0.34)
      circle(0.17, 0, 16)
      rays(4, 0.23, 0.54, PI / 2)
      break
    case 'rage':
      for (let i = -1; i <= 1; i++)
        line(
          [
            [-0.42 + i * 0.18, -0.34],
            [-0.04 + i * 0.18, 0.04],
            [-0.15 + i * 0.18, 0.08],
            [0.25 + i * 0.18, 0.47],
          ],
          -0.5,
          0.065,
        )
      break
    case 'skill':
      for (const s of both)
        line(
          points(42, (t) => [0.5 * sin(t * tau), 0.29 * sin(t * tau * 2), s * 0.16 * cos(t * tau)]),
          s * PI,
        )
      break
    case 'power':
      for (let j = -1; j <= 1; j++)
        line(
          [
            [-0.35, j * 0.25 - 0.08],
            [0, j * 0.25 + 0.16],
            [0.35, j * 0.25 - 0.08],
          ],
          0,
          0.068,
        )
      break
    case 'hunt':
      for (const s of both) {
        line(
          [
            [0, -0.45],
            [s * 0.13, -0.09],
            [s * 0.34, 0.13],
            [s * 0.43, 0.49],
          ],
          0,
          0.044,
        )
        line(
          [
            [s * 0.34, 0.13],
            [s * 0.21, 0.41],
          ],
          0,
        )
        line(
          [
            [s * 0.13, -0.09],
            [s * 0.48, -0.02],
          ],
          0,
        )
      }
      break
    case 'wind':
      for (let j = 0; j < 3; j++)
        line(
          points(25, (t) => polar((j * tau) / 3 + 3.6 * t, 0.08 + 0.47 * t, 0.19 * t)),
          -5,
          0.043,
        )
      break
    case 'freedom':
      for (const s of both)
        for (let i = 0; i < 4; i++)
          line(
            [
              [s * 0.06, -0.32 + i * 0.083],
              [s * 0.32, 0.12 * i - 0.18],
              [s * (0.53 + 0.03 * i), 0.16 * i - 0.05],
            ],
            s * 0.46,
            0.035,
          )
      break
    case 'stamina':
      for (let i = 0; i < 4; i++)
        line(
          points(14, (t) => polar(((i + 0.78 * t) * PI) / 2, 0.44, 0.11 * sin(t * PI))),
          2.8,
          0.065,
        )
      rays(4, 0.13, 0.31, -2.8)
      break
    case 'travel':
      circle(0.34, 0, 24)
      for (let i = 0; i < 8; i++) {
        const a = (i * PI) / 4
        line([polar(a - 0.43, 0.22), polar(a, i % 2 ? 0.35 : 0.57), polar(a + 0.43, 0.22)], 0.75)
      }
      break
    case 'shadow':
      for (const s of both)
        line(
          points(36, (t) => polar(t * 4.9, 0.35 + s * 0.13 * sin(t * PI), s * 0.06)),
          -2.6,
          0.042,
        )
      break
    case 'focus':
      for (const s of both) circle(0.43, s * 2.7, 24, 0, 0, 1.07)
      circle(0.14)
      break
    case 'healing':
      circle(0.39, 0, 32)
      rays(12, 0.42, 0.53, 1.3, 0.025)
      for (const s of both)
        line(
          [
            [0, 0],
            [0, 0.28 * s],
          ],
          0,
          0.078,
        )
      line(
        [
          [-0.27, 0],
          [0.27, 0],
        ],
        0,
        0.078,
      )
      break
    case 'mind':
      for (const s of both)
        line(
          points(32, (t) => [s * 0.3 * sin(t * tau * 1.5), t - 0.5, s * 0.16 * cos(t * tau * 1.5)]),
          s * 0.46,
        )
      for (let i = 0; i < 3; i++) circle(0.065, 0, 8, 0, (i - 1) / 3)
      break
    case 'renewal':
      line(
        points(84, (t) => polar(t * tau, 0.52 * Math.abs(sin(3 * t * tau)), 0.085 * cos(6 * t * tau))),
        1.6,
        0.035,
      )
      break
    case 'community':
      for (let i = 0; i < 3; i++) circle(0.285, 1.75, 24, ...polar((i * tau) / 3, 0.225).slice(0, 2))
      break
  }
}
