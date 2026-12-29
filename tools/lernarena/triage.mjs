// Lab only. Observe actual healing, including later life-flow pulses.
// A critical episode starts below half health and ends at 60%, death or combat end.
import { sight } from '../../client/depths.js'
import { maxima } from '../../client/progression.js'
import { dist, spells } from '../../client/world.js'
import { activeEnchants, spellMana } from '../../client/enchanting.js'
import { availableSupply } from '../../client/martial.js'
import { groupTargets } from '../../server/combat.js'

function blocked(g, s, q, row) {
  const { p } = s
  if (p.hp <= 0 || p.death) return 'fallen'
  if (p.stunnedUntil > g.now || p.silencedUntil > g.now) return 'control'
  if (s.next > g.now || s.art) return 'busy'
  const d = dist(p, q)
  if (d > 18) return 'far'
  const commands = row.commands
  if (
    commands[30]?.id === q.id ||
    (commands[10] && d <= 7 && sight(p, q)) ||
    (commands[23] && groupTargets(g, p, 'chorus').includes(q))
  )
    return 'ready'
  if (commands[30] && d <= 10) return 'other'
  if (d > 10) return 'outsideSingle'
  if (!p.book.includes('heal')) return 'unknown'
  if (p.cooldowns?.heal > g.now) return 'cooldown'
  if (p.mp < spellMana(spells.heal, activeEnchants(p))) return 'mana'
  if (!availableSupply(p, 'herb')) return 'herbs'
  return 'unreachable'
}

export function triage(g, sessions) {
  const healer = sessions.find((s) => s.teamRole?.key === 'heal')
  const rows = sessions.map(({ p, teamRole }) => ({ p, role: teamRole?.key || 'solo', max: maxima(p).hp }))
  const counts = {}
  function add(key, n = 1) {
    counts[key] = (counts[key] || 0) + n
  }
  const support = g.support
  g.support = function (source, target, n, healing) {
    if (healing && n > 0 && source !== target) {
      const patient = rows.find((r) => r.p === target)
      if (patient) {
        add('externalHP', Math.round(n))
        if (patient.start !== undefined && !patient.helped) {
          patient.helped = true
          add('helped')
          add('delayMs', g.now - patient.start)
          if (g.now - patient.start <= 1500) add('prompt')
        }
      }
    }
    return support.call(this, source, target, n, healing)
  }
  function tick() {
    for (const r of rows) {
      if (r.dead) continue
      const hp = r.p.hp / r.max
      if (r.p.death || hp <= 0) {
        r.dead = true
        add('lost_' + r.role)
        if (r.start === undefined) add('noWindow')
        else if (!r.helped) {
          add('unassisted')
          if (r.ready) add('missedWindow')
        }
      } else if (hp >= 0.6) {
        r.start = undefined
      } else if (hp < 0.5 && r.start === undefined) {
        r.start = g.now
        r.ready = r.helped = false
        add('critical')
      }
    }
  }
  return {
    counts,
    tick,
    decision(s, row) {
      if (s !== healer) return
      for (const r of rows) {
        if (r.dead || r.p === s.p || r.start === undefined || r.helped) continue
        const reason = blocked(g, s, r.p, row)
        add('check_' + reason)
        if (reason === 'ready') r.ready = true
      }
    },
  }
}
