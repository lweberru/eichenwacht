import { openDeck } from './drawbridges.js'
import { BRIDGES, river, streamBridgeAt, onPier } from './land.js'

// A shared parabolic profile for the oak model, simple deck and walkers.
// Keep landings at the old height and vary the crown with the span.
export const crown = half => half>6 ? .96 : .76
export const arch = (u,half) => crown(half)*Math.max(0,1-u*u)
export function deckHeight(p,ice) {
  if(openDeck(p,ice)) return 0
  if(onPier(p)) return .204
  for(const z of BRIDGES) if(Math.abs(p.z-z)<1.56) {
    const u=(p.x-river(z))/5.4
    if(Math.abs(u)<=1) return .204+arch(u,5.4)
  }
  const b=streamBridgeAt(p)
  if(!b) return 0
  return .204+arch(((p.x-b.x)*b.s+(p.z-b.z)*b.c)/b.halfLen,b.halfLen)
}
