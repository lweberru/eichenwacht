// Isolate the flight clock in combat fixtures without moving actors or regenerating mana.
export function finishFlights(g) {
  while (g.projectiles.pending.length) {
    g.now = Math.max(g.now, Math.min(...g.projectiles.pending.map((shot) => shot.at)))
    g.projectiles.tick()
  }
}
