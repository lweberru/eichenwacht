// Validated against held-out rounds. Keep the new situational scores unmodified
// when a class-wide adjustment cannot outperform them.
export const duelWeights = {
  magic: { guard: 6, control: 10 },
  melee: { guard: 0, control: 0 },
  ranged: { guard: -8, control: 15 },
}
