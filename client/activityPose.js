import { activityTime } from './activity.js'
const { sin, cos, PI } = Math
const TAU = 2 * PI
export function ramp(u, a, b) {
  const t = Math.max(0, Math.min(1, (u - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
// Palm targets in the torso's coordinate system (forward is +Z). The two
// cameras share the contact points, props and timing, including the release.
export function activityPose(action, now) {
  const u = activityTime(action, now)
  if (u === undefined) return
  const { kind } = action
  const items = []
  const add = (...args) => items.push(args)
  const weight = ramp(u, 0, 0.17) * (1 - ramp(u, 0.81, 1))
  const beat = TAU * u,
    wave = sin(beat),
    pulse = sin(beat * 3),
    rock = cos(beat * 2)
  const reach = ramp(u, 0.21, 0.56) * (1 - ramp(u, 0.67, 0.91))
  let r = [-0.29, 0.26, 0.41],
    l = [0.29, 0.26, 0.41],
    pitch = 0,
    yaw = 0,
    roll = 0,
    gaze = 0,
    nod = 0.18,
    squat = 0
  let openR = 0.25,
    openL = 0.25,
    tiltR = 0,
    tiltL = 0
  // Sparks, flour, vapour and notes rise from a moving point on the tool.
  function particles(type, pos, n, cycles, scale = 1) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996,
        t = (u * cycles + i / n) % 1
      const w = type === 'spark' ? 0.37 : 0.16
      add(
        type,
        [pos[0] + sin(a + t) * w * t, pos[1] + t * (0.44 + 0.08 * sin(a)), pos[2] + cos(a) * w * t],
        [0.14 * t, 0.36 * sin(a + t), sin(a + t) * 0.36],
        sin(t * PI) * scale,
      )
    }
  }
  switch (kind) {
    case 'forage':
    case 'track': {
      // Settle on one knee, brush a print, then look down the trail.
      const follow = ramp(u, 0.47, 0.77)
      squat = 0.468 - 0.357 * follow
      pitch = 0.887 - 0.69 * follow
      r = [-0.25 + 0.162 * sin(beat * 1.35), 0.323 + 0.48 * follow, 0.658 - 0.052 * follow]
      l = [0.374, 0.116, 0.39]
      yaw = -0.19 * wave
      gaze = 0.48 * wave
      nod = 0.22 - 0.43 * follow
      openR = 0.91
      openL = 0.72
      const dust = ramp(u, 0.18, 0.39) * (1 - ramp(u, 0.44, 0.628))
      if (dust) particles('mist', [r[0], r[1] + 0.026, r[2] + 0.01], 4, 1.8, 0.384 * dust)
      break
    }
    case 'map': {
      const look = ramp(u, 0.34, 0.61) * (1 - ramp(u, 0.76, 0.9))
      r = [-0.23, 0.443 + 0.158 * look, 0.54]
      l = [0.184, 0.369 + 0.02 * wave, 0.471]
      add('map', [0.064, l[1] + 0.051, 0.5], [-0.42, 0, -0.04])
      add('compass', [r[0] + 0.052, r[1] + 0.039, r[2]], [-0.51, 0.7 * wave, 0], 0.82)
      nod = 0.54 - 0.77 * look
      yaw = 0.27 * wave
      gaze = 0.53 * wave
      openL = 0.53
      openR = 0.36
      break
    }
    case 'flute': {
      const dy = 0.015 * rock
      l = [0.032, 0.91 + dy, 0.329]
      r = [-0.36, 0.838 + dy, 0.492]
      add('flute', [0.075, 0.947 + dy, 0.251], [0, 0.49, 0.19])
      roll = 0.081 * wave
      yaw = -0.221 + 0.155 * wave
      nod = 0.026 * rock
      gaze = -0.24
      openR = 0.24 + 0.11 * sin(beat * 7)
      openL = 0.23 + 0.1 * sin(beat * 11)
      particles('note', [-0.56, 0.915, 0.46], 3, 1)
      break
    }
    case 'lute': {
      const y = 0.313 + 0.02 * rock
      const x = 0.35 + 0.055 * sin(beat * 1.7)
      l = [x, y + 0.196 + 0.018 * wave, 0.482]
      r = [-0.175 + 0.051 * pulse, y + 0.042 + 0.146 * sin(beat * 4), 0.601]
      add('lute', [-0.17, y, 0.418], [-0.19, -0.045, 0.344])
      nod = 0.182 + 0.063 * pulse
      gaze = 0.25 * wave
      yaw = 0.21 + 0.18 * wave
      roll = 0.077 * rock
      openR = 0.52
      openL = 0.16
      particles('note', [0.643, 0.738, 0.49], 3, 1, 0.75)
      break
    }
    case 'tactics': {
      // Bring the fist to the chest, then spread both arms for the call.
      const call = ramp(u, 0.21, 0.45) * (1 - ramp(u, 0.72, 0.94))
      r = [-0.08 - 0.62 * call, 0.51 + 0.21 * call, 0.27 + 0.09 * call]
      l = [0.35 + 0.34 * call, 0.28 + 0.32 * call, 0.38]
      openR = 0.05
      openL = 0.22 + 0.64 * call
      pitch = 0.17 - 0.31 * call
      nod = 0.16 - 0.48 * call
      yaw = 0.27 * wave
      squat = 0.11 * (1 - call)
      break
    }
    case 'voice':
      r = [-0.054, 0.562, 0.246]
      l = [0.46 + 0.085 * wave, 0.54 + 0.17 * rock, 0.496]
      openL = 0.92
      openR = 0.7
      nod = -0.3 + 0.06 * rock
      roll = 0.085 * wave
      yaw = 0.22 * wave
      particles('note', [0.21, 1, 0.28], 3, 1)
      break
    case 'meditation':
      r = [-0.154 - 0.11 * reach, 0.262 + 0.32 * reach, 0.45]
      l = [-r[0], r[1], r[2]]
      openR = openL = 0.85
      tiltR = tiltL = -1.05
      squat = 0.132
      nod = 0.28 - 0.42 * reach
      for (const s of [-1, 1]) particles('mist', [s * l[0], l[1], l[2]], 3, 1.3, 0.73)
      break
    case 'hide':
      squat = 0.28
      pitch = 0.42
      gaze = 0.69 * wave
      r = [-0.095, 0.827, 0.295]
      l = [0.33, 0.16, 0.42]
      break
    case 'tame':
    case 'vet': {
      const pet = kind === 'vet'
      const height =
        { hare: -0.183, fox: -0.043, boar: 0.05, wolf: 0.248, owl: 0.254, stag: 0.377, wyrm: 0.423 }[
          action.animal
        ] ?? 0
      squat = (pet ? 0.38 : 0.23) - 0.66 * height
      pitch = 0.36 + 0.24 * reach - 0.4 * height
      r = [-0.156, 0.325 - 0.042 * reach + 0.41 * height, 0.44 + 0.211 * reach]
      l = [0.26, 0.46 + 0.08 * wave, 0.42 + 0.14 * reach]
      openL = 0.91
      openR = 0.67
      tiltR = -0.79
      nod = 0.27 + 0.08 * rock
      add(
        pet ? 'trout' : { fish: 'trout', ruby: 'ruby', herb: 'herb' }[action.food] || 'loaf',
        [r[0], r[1] + 0.11, r[2] + 0.025],
        [0.08, 0.32, 0],
        (1 - ramp(u, 0.62, 0.76)) * 0.84,
      )
      break
    }
    case 'call':
      r = [-0.077, 0.922, 0.29]
      l = [0.43, 0.57 + 0.123 * rock, 0.453 - 0.2 * rock]
      openL = 0.62 + 0.24 * rock
      nod = -0.149
      gaze = 0.28 * wave
      break
    case 'greet':
    case 'release':
      r = [-0.5 + 0.13 * pulse, 0.991 + 0.039 * wave, 0.35]
      l = [0.32, 0.08, 0.28]
      openR = 0.96
      gaze = -0.135
      nod = 0.11 * rock
      roll = 0.14 * wave
      if (kind === 'release') {
        r[0] -= 0.12 * reach
        r[1] -= 0.43 * reach
      }
      break
    case 'speak':
      r = [-0.34 + 0.185 * wave, 0.414 + 0.138 * rock, 0.483]
      l = [0.32, 0.29 - 0.103 * rock, 0.379 - 0.12 * wave]
      openL = 0.73
      openR = 0.85
      yaw = 0.22 * wave
      nod = 0.123 * pulse
      break
    case 'cooking': {
      const bake = ramp(u, 0.5, 0.66),
        lift = ramp(u, 0.606, 0.78)
      const knead = (1 - lift) * sin(beat * 4)
      const y = 0.168 + 0.245 * lift
      r = [-0.1 - 0.152 * lift, y + 0.137 + 0.042 * knead, 0.504 + 0.102 * knead]
      l = [-r[0], y + 0.137 - 0.042 * knead, 0.504 - 0.102 * knead]
      r[1] -= 0.15 * lift
      l[1] -= 0.15 * lift
      add('board', [0, y, 0.503])
      add('dough', [0, y + 0.112, 0.514 + 0.028 * knead], null, (1 - bake) * (0.98 + 0.072 * knead))
      add('loaf', [0, y + 0.122, 0.503], null, bake)
      if (bake) particles('mist', [0, y + 0.192, 0.5], 5, 2, bake)
      pitch = 0.34 - 0.23 * lift - 0.055 * knead
      nod = 0.4 - 0.21 * lift
      openR = openL = 0.72 - 0.56 * lift
      squat = 0.26 * (1 - lift)
      break
    }
    case 'firemaking':
      squat = 0.49
      pitch = 0.82
      r = [-0.19 + 0.159 * pulse, 0.245, 0.565 + 0.096 * pulse]
      l = [0.13, 0.185, 0.519]
      add('tinder', [0, 0.163, 0.579])
      add('pick', r, [0.39, 0, 0.24], 0.71)
      particles('spark', [0, 0.24, 0.63], 6, 3)
      yaw = 0.095 * pulse
      break
    case 'extinguish': {
      const y = 0.236 + 0.37 * reach,
        z = 0.352 + 0.216 * reach
      r = [-0.2, y, 0.425]
      l = [0.187, y + 0.094 * reach, 0.471]
      add('bucket', [0, y, z], [reach * 1.702, 0, 0], 1.22)
      if (reach) particles('mist', [0, y, z + 0.247], 6, 2, reach)
      pitch = 0.24 * reach
      yaw = -0.4 * wave
      break
    }
    case 'light':
      r = [-0.14 + 0.253 * reach, 0.611 + 0.08 * pulse, 0.376]
      l = [0.224, 0.468, 0.376]
      add('pick', r, [0.18, 0, 0.18])
      particles('spark', [0.14, 0.566, 0.418], 4, 2)
      yaw = 0.326 * wave
      break
    case 'smith':
    case 'craft': {
      const strike = 0.5 - 0.5 * cos(3 * beat)
      const metal = kind === 'smith'
      r = [-0.221 + 0.139 * strike, 0.745 - 0.306 * strike, 0.271 + 0.109 * strike]
      l = [0.208, 0.222, 0.565]
      add(metal ? 'ingot' : 'board', [0, 0.214, 0.61], null, 0.9)
      add('hammer', r, [-0.18 + 2.118 * strike, 0, -0.076], metal ? 1 : 0.91)
      if (strike > 0.55) particles('spark', [-0.18, 0.276, 0.647], 6, 3, (strike - 0.55) * 2)
      pitch = 0.12 + 0.21 * strike
      nod = 0.37 - 0.14 * strike
      yaw = 0.29 * (strike - 0.5)
      squat = 0.136 + 0.061 * strike
      break
    }
    case 'alchemy': {
      const pour = ramp(u, 0.48, 0.7)
      const x = 0.083
      l = [0.205, 0.283, 0.456]
      add('bowl', [x, 0.284, 0.461], null, 1 - pour)
      r = [x - 0.09 + 0.078 * pulse - 0.138 * pour, 0.495 + 0.028 * rock, 0.47 + 0.073 * cos(beat * 3)]
      add('pestle', r, [-0.22, 0, -0.29], 1 - pour)
      add('bottle', [l[0] - 0.084, l[1] + 0.085 + pour * 0.116, l[2]], null, pour)
      l[1] += 0.182 * pour
      particles('mist', [x, 0.422, 0.465], 4, 2, 0.79)
      yaw = -0.164 * pulse
      nod = 0.353
      pitch = 0.15
      break
    }
    case 'inscription':
    case 'read':
    case 'study': {
      const writing = kind === 'inscription'
      l = [0.22, 0.395, 0.472]
      add('letter', [0, 0.432, 0.49], [-0.418, 0, 0])
      r = writing
        ? [-0.139 + 0.104 * wave, 0.608 + 0.041 * pulse, 0.387 + 0.033 * rock]
        : [-0.228, 0.406, 0.437]
      if (writing) add('quill', r, [0, 0, 0.262 + 0.11 * pulse])
      if (kind === 'study') particles('spark', [0, 0.473, 0.447], 6, 1)
      gaze = 0.18 * wave
      nod = 0.424 + 0.054 * rock
      pitch = 0.125
      break
    }
    case 'locks':
    case 'tinker': {
      const unlock = ramp(u, 0.55, 0.76)
      l = [0.185, 0.27, 0.54]
      r = [-0.07 + 0.066 * rock, 0.412 + 0.063 * pulse, 0.425]
      add(kind === 'locks' ? 'lock' : 'ingot', [0.075, 0.289, 0.587], [-0.293, 0, -unlock * 0.33], 0.8)
      add('pick', r, [0.41 * rock, 0, 0.445 + 0.25 * pulse])
      if (unlock) particles('spark', [0, 0.335, 0.54], 3, 1, unlock)
      yaw = 0.135 * wave
      squat = kind === 'locks' ? 0.339 : 0.078
      pitch = 0.351
      nod = 0.357
      break
    }
    case 'tailoring':
    case 'bandage': {
      const wrap = kind === 'bandage'
      l = [0.055, 0.389, 0.464]
      r = wrap
        ? [0.01 - 0.137 * cos(3 * beat), 0.38 + 0.112 * pulse, 0.467 + 0.116 * cos(3 * beat)]
        : [-0.14 - 0.142 * rock, 0.518 - 0.155 * rock, 0.446]
      add('roll', r, [PI / 2, 0, 0])
      if (!wrap) add('fabric', [0.041, 0.336, 0.474], [-0.246, 0, 0])
      else add('roll', [0.129, 0.348, 0.439], [0.04, 0, 0.937], 1.22)
      pitch = 0.152
      nod = 0.376
      yaw = 0.094 * pulse
      break
    }
    case 'fletcher':
      l = [0.206, 0.362, 0.49]
      r = [-0.221 + 0.137 * pulse, 0.36, 0.484]
      add('arrow', [0.02, 0.377, 0.493], [beat * 3, 0.04, 0.019])
      tiltR = pulse * 0.8
      nod = 0.258
      yaw = 0.187 * wave
      break
    case 'steal':
    case 'loot': {
      const down = kind === 'loot'
      squat = down ? 0.403 : 0.23
      pitch = down ? 0.823 : 0.191
      gaze = 0.72 * wave
      yaw = 0.223 * reach
      r = [-0.12, 0.324 - 0.13 * reach, 0.343 + 0.295 * reach]
      l = [0.402, 0.231, 0.12]
      openR = 0.741 * (1 - reach)
      add('pouch', r, null, 0.776 * ramp(u, 0.492, 0.63))
      break
    }
    case 'trade':
    case 'handover':
    case 'offering': {
      const raise = kind === 'offering'
      r = [-0.126, 0.313 + reach * (raise ? 0.526 : 0.094), 0.302 + 0.31 * reach]
      l = [0.128, r[1], r[2]]
      add(
        raise ? 'ruby' : kind === 'trade' ? 'coin' : 'pouch',
        [0, r[1] + 0.044, r[2]],
        [-0.424, 0.35 * wave, 0],
        (1 - ramp(u, 0.693, 0.856)) * 1.12,
      )
      nod = raise ? -0.247 * reach : 0.217 * rock
      openR = openL = 0.71
      break
    }
    case 'drink':
    case 'eat':
      r = [-0.249 + 0.195 * reach, 0.374 + 0.508 * reach, 0.418 - 0.084 * reach]
      l = [0.312, 0.157, 0.298]
      add(
        kind === 'drink' ? 'bottle' : 'loaf',
        r,
        [kind === 'drink' ? -1.608 * reach : -0.362 * reach, 0.364, 0.099 * pulse],
        kind === 'drink' ? 1 : 0.791 - 0.243 * ramp(u, 0.41, 0.741),
      )
      nod = (kind === 'drink' ? -0.326 : 0.127 * rock) * reach
      break
    case 'move':
    case 'door':
      r = [-0.214, 0.42, 0.336 + 0.333 * reach]
      l = [0.214, 0.437, 0.338 + (kind === 'move' ? 0.333 * reach : 0)]
      pitch = 0.275 * reach
      yaw = kind === 'door' ? 0.531 * wave : 0
      openR = openL = 0.87
      break
    case 'dress':
      r = [0.114, 0.554 - 0.154 * rock, 0.271]
      l = [-0.083, 0.261 + 0.09 * rock, 0.281]
      nod = 0.366
      openR = openL = 0.65
      break
    case 'draw':
      r = [0.121 * wave - 0.229, 0.1 + 0.39 * reach, 0.242 + 0.212 * reach]
      l = [0.12, 0.241, 0.286]
      yaw = -0.31 * wave
      break
    default:
      return
  }
  return {
    kind,
    items,
    r,
    l,
    pitch,
    yaw,
    roll,
    nod,
    gaze,
    openR,
    openL,
    tiltR,
    tiltL,
    weight,
    squat,
    angle: action.angle,
  }
}
