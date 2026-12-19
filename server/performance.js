import { duration } from '../client/activity.js'

// Attach a short-lived cue to the live session, never to the saved character.
// It travels with the visible actor, so there is no separate location broadcast.
export function perform(game, p, kind, target, food) {
  const s = game.online?.get(p.id)
  if (!s || s.away || s.p !== p || !Object.hasOwn(duration, kind)) return
  const angle = target && Math.atan2(target.x - p.x, target.z - p.z)
  const animal = kind === 'vet' ? p.pets?.[0] : kind === 'tame' ? target?.type : undefined
  s.activity = { kind, start: game.now, food, animal, angle: Number.isFinite(angle) ? angle : undefined }
}

export function visibleAction(s, now) {
  if (s.activity && now < s.activity.start + duration[s.activity.kind]) return s.activity
}
