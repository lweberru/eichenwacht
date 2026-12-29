// Species-specific, short vocalisations. The caller supplies the same bird
// objects used by the forest animation, including their current visibility.
export function forestVoices(random = Math.random) {
  let due, previous
  return (ctx, world, p, birds, horizontal) => {
    if (!birds?.length) {
      due = previous = undefined
      return
    }
    const now = ctx.currentTime
    due ??= now + .65 + random()*1.25
    if (now < due) return
    const start = Math.floor(random()*birds.length)
    let bird, distance
    for (let i=0; i<birds.length; i++) {
      const b = birds[(i+start)%birds.length]
      if (!b.visible) continue
      const d = Math.hypot(b.position.x-p.x,b.position.z-p.z)
      if (d >= 20) continue
      bird = b
      distance = d
      if (b !== previous) break
    }
    due = now + .6
    if (!bird) return
    previous = bird
    due = now + (random() < .18 ? 1.15 : 5.2 + random()*6.8)
    const voice = ctx.createOscillator(), amp = ctx.createGain()
    voice.connect(amp)
    let pan
    if (horizontal && ctx.createStereoPanner) {
      pan = ctx.createStereoPanner()
      pan.pan.value = Math.max(-.8,Math.min(.8,horizontal(bird.position.x-p.x,bird.position.z-p.z)/12))
      amp.connect(pan)
      pan.connect(world)
    } else amp.connect(world)
    const pitch = .92 + random()*.16
    const level = .032 * (1-distance/20)
    let t = now + .014
    amp.gain.setValueAtTime(0, now)
    function chirp(from, peak, end, length, gap, volume=1) {
      const f = pitch*(.97+.06*random())
      voice.frequency.setValueAtTime(from*f, t)
      voice.frequency.exponentialRampToValueAtTime(peak*f,t+length*.31)
      voice.frequency.exponentialRampToValueAtTime(end*f,t+length)
      amp.gain.setValueAtTime(0,t)
      amp.gain.linearRampToValueAtTime(volume*level,t+.009)
      amp.gain.exponentialRampToValueAtTime(.00001,t+length)
      t += length + gap
    }
    if (bird.name === 'finch') {
      const count = 4+Math.floor(random()*4)
      for (let i=0; i<count; i++) chirp(3650-i*140,4400-i*190,2310-i*100,.085,.023-i*.003,.75)
      chirp(2130,3900,3150,.16,0)
    } else if (bird.name === 'tit') {
      chirp(3860,3410,2700,.135,.044)
      chirp(2380,2950,3820,.117,.11,.82)
      chirp(3610,3240,2560,.14,0,.78)
    } else {
      voice.type = 'triangle'
      for (let i=0; i<2; i++) chirp(1060,1790,940,.175,.064,.94-i*.23)
    }
    voice.onended = () => { voice.disconnect(); amp.disconnect(); pan?.disconnect() }
    voice.start(now)
    voice.stop(t)
  }
}
