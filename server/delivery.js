import { scenes, keyHint, toolHint } from '../client/delivery.js'
import { nextLesson } from '../client/onboarding.js'
import { dist } from '../client/world.js'
import { depthAt } from '../client/depths.js'
import { clearShot } from '../client/cover.js'

function activeScene(g, p) {
  const ob = p.onboarding
  if (!ob?.delivery || ob.course || !g.guiding(p) || g.arena || p.room || p.instance ||
      p.trip || p.boat || p.death || p.jail || depthAt(p)) return []
  const step = nextLesson(ob)?.id
  if (step === 'cargo' && !ob.key) return ['cargo', 'wagon']
  return Object.hasOwn(scenes, step) ? [step] : []
}

export function showDelivery(g, p, entities, near) {
  for (const id of activeScene(g, p)) {
    const point = scenes[id]
    if (near(point)) entities.push({
      ...point, type: 'encounter', id: 'delivery/' + id, owner: p.name, index: 0,
      usable: true, help: point.name,
    })
  }
}

export function deliveryInteraction(g, p, id) {
  const step = activeScene(g, p).find(k => 'delivery/' + k === id)
  const point = scenes[step]
  if (!point || dist(p, point) > 2.35 || !clearShot(g, p, point)) return
  const ob = p.onboarding
  if (step === 'wagon') {
    ob.key = true
    return g.note(p, keyHint, 'gold')
  }
  if (step === 'cargo' && !ob.key) {
    if (!(p.bag.lockpick > 0)) return g.note(p, toolHint)
    p.bag.lockpick--
  }
  if (!g.completeOnboarding(p, step)) return
  const next = nextLesson(ob)
  if (next) g.note(p, next.hint)
}
