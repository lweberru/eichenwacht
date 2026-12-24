// The boss can move while the warning is active. The server fixes the origin
// when the cast starts, and the same circle is used for both warning and wave.
export function quakeCue({ boss, me, now }, lang) {
  const q = boss?.quake
  if (!(q?.until > now) || !(q.delay > 0) || !(q.r > 0) || me.death || me.room) return
  const outside = Math.hypot(me.x - q.x, me.z - q.z) > q.r
  const left = Math.min(q.delay, q.until - now)
  const seconds = (Math.ceil(left / 100) / 10).toFixed(1)
  const text = lang === 'en'
    ? 'Worldquake · ' + seconds + ' s · ' + (outside ? 'Out of range' : 'Shield & heal')
    : 'Weltenbeben · ' + seconds.replace('.', ',') + ' s · ' + (outside ? 'Außer Reichweite' : 'Schutz & Heilung')
  return { text, outside, remaining: Math.ceil(100 * left / q.delay) + '%' }
}
