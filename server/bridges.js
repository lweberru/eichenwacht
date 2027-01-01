import { BRIDGES, river, streamBridges } from '../client/land.js'
import { along, gap } from '../client/drawbridges.js'

const warning = 4000, duration = 1000
const main = BRIDGES.map(z => ({x:river(z),z,s:1,c:0,halfLen:5.4,halfWid:1.56}))
const near = (b,p,d) => Math.abs(gap(b,p)) <= d && Math.abs(along(b,p)) <= b.halfLen + 1

export class Bridges {
  active = []
  constructor() {
    this.decks = [...main,...streamBridges]
  }
  // Request only from a moving helm approaching the span. Neither pedestrians
  // nor a second vessel can restart an existing warning.
  approach(p,dx,dz,now) {
    for (const [i,b] of this.decks.entries()) {
      if (!near(b,p,14) || gap(b,p)*(dz*b.s-dx*b.c) >= 0) continue
      const existing = this.active.find(a => a.i === i)
      if (existing) {
        delete existing.closing
        existing.seen = now
        continue
      }
      const {x,z,s,c,halfLen,halfWid} = b
      this.active.push({i,x,z,s,c,halfLen,halfWid,opens:now+warning,lift:0,seen:now})
    }
  }
  tick(boats,now) {
    for (let k=this.active.length-1;k>=0;k--) {
      const b=this.active[k]
      // Allow the captain to release the controls at the stop line. A boat
      // turning back before arrival releases its request. Keep the span
      // clear until even the stern of the longest vessel has passed.
      const waiting = boats.some(p => p.helm && near(b,p,15) &&
        (now-b.seen < 800 || (now < b.opens+duration+3000 && near(b,p,b.halfWid+4))))
      const underneath = b.lift > 0 && boats.some(p => near(b,p,b.halfWid+3.1))
      if (waiting || underneath) {
        delete b.closing
        b.lift = Math.min(1,Math.max(0,(now-b.opens)/duration))
      } else {
        b.closing ??= now
        b.lift = Math.max(0, Math.min(1,(b.closing-b.opens)/duration) - (now-b.closing)/duration)
        if (!b.lift) this.active.splice(k,1)
      }
    }
  }
}
