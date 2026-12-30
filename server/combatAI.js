import { monsterNet, monsterController } from './monsterAI.js'
import { dist, safe } from '../client/world.js'
import { species } from '../client/depths.js'
import { weapons } from '../client/progression.js'
import { arts } from '../client/martial.js'
import { teamRole } from './teamRoles.js'
import { halt } from './navigation.js'
import { books, observeBattle, battleOptions } from './battleObservation.js'
import { withField } from './fieldObservation.js'
import { clearShot } from '../client/cover.js'
import { approvedModels, approvedMonster, memory } from './combatModels.js'

// The installed v2 policy still controls movement and the action budget.
// Only refine an existing attack in a learned school, never replace support.
function schoolAttack(g,s,m,cmd) {
  const {p}=s
  if(p.weapon!=='magic'||!p.mastery||!(cmd?.op==='act'&&cmd.special==null||cmd?.spell==='fire'))return cmd
  const path=Object.keys(p.mastery.plan).sort((a,b)=>p.mastery.plan[b]-p.mastery.plan[a])[0]
  let key
  if(path==='frost'&&m.slow>g.now)key='splinter'
  if(path==='light'&&!(p.lightSparkUntil>g.now))key='ray'
  if(path==='storm')key='arcspark'
  if(path==='blood')key=p.bloodMark?.target===m.id&&p.bloodMark.until>g.now?'bloodreap':'bloodmark'
  if(!key||!p.book.includes(key))return cmd
  return battleOptions(g,s,m,[],undefined,true).commands.find(c=>c?.spell===key) || cmd
}
function tactical(row, group) {
  const { x } = row
  const mask = row.mask.slice()
  if (group === 'magic') {
    if (!x[86]) mask[5 + books.magic.indexOf('light')] = false
    for (const k of ['recall', 'portal', 'disguise']) mask[5 + books.magic.indexOf(k)] = false
    if (x[0] >= 0.96) mask[6] = mask[12] = false
    if (x[11] >= 0.96) mask[30] = mask[31] = false
    if (x[13]) mask[31] = false
  }
  if (!x[15]) mask[33] = false
  if (x[0] > 0.7) mask[35] = false
  if (x[1] > 0.55) mask[36] = false
  if (x[2] > 0.5) mask[37] = false
  return { ...row, mask }
}

// Distance to the tank is not part of v2. Keep formation outside the net.
export function formationMove(p, tank, facing, move) {
  if (!tank || tank.death || tank.hp <= 0 || dist(p, tank) <= 7) return move
  const angle = Math.atan2(tank.x - p.x, tank.z - p.z) - facing
  return [4, 2, 1, 3][(Math.round(angle / (Math.PI / 2)) + 4) % 4]
}

function pursuit(world, model, onLead) {
  const paths = new WeakMap()
  return function adjust(m, q, d, now, base) {
    if (!world || !q || !['wolf', 'bear', 'orc'].includes(m.type) || !clearShot(world, m, q)) {
      paths.delete(m)
      return base
    }
    let state = paths.get(m)
    if (!state || q !== state.target || now - state.seen > 200) {
      state = { target: q, block: [], predict: memory(model) }
      paths.set(m, state)
    }
    state.seen = now
    if (!state.last || now - state.last >= 300) {
      const path = state.block
      state.last = now
      path.push({ x: q.x, z: q.z })
      if (path.length > 5) path.shift()
      const delta = (i, j) => [path[i].x - path[j].x, path[i].z - path[j].z]
      const inputs = (i) => [...delta(i, i - 1), ...delta(i - 1, i - 2)].map((v) => v / 2)

      if (path.length >= 3) state.shift = state.predict(inputs(path.length - 1))
    }
    if (!state.shift || d <= 1.52 || base.dest !== q) return base
    onLead()
    const lead = Math.min(1, (d - 1.52) / (base.speed * 0.6), 3 / (Math.hypot(...state.shift) || 1))
    return { ...base, dest: { x: q.x + lead * state.shift[0], z: q.z + lead * state.shift[1] } }
  }
}

// Neither training nor a remote service runs on the simulation tick.
export function installCombat(g, dir) {
  const models = approvedModels(dir)
  try {
    models.monster = monsterNet(approvedMonster(dir))
  } catch (e) {
    if (e.code !== 'ENOENT') console.warn('Monster-KI nicht geladen')
  }
  useModels(g, models)
}

export function useModels(g, models) {
  const combat = combatController(g, models)
  const monsters = models.monster && monsterController(g, models.monster, models.gru)
  g.combatAI = combat
  g.monsterAI = monsters
}

export function combatController(g, models) {
  let enabled = g.db.settings?.learnedCombat !== false,
    calls = 0,
    leads = 0,
    errors = 0
  let predict = pursuit(g, models.gru, () => leads++)
  function fallback() {
    if (g.monsterAI?.enabled) g.monsterAI.switch(false, false)
    enabled = false
    g.experience?.resetContacts()
    errors++
    console.error('Kampf-KI · Modellfehler, bisherige Steuerung aktiv')
  }
  return {
    get enabled() { return enabled },
    status: () => ({ enabled, calls, leads, errors, model: models.label }),
    switch(on) {
      if (!on && g.monsterAI?.enabled) g.monsterAI.switch(false)
      if (enabled !== on) g.experience?.resetContacts()
      enabled = on
      predict = pursuit(g, models.gru, () => leads++)
      calls = leads = 0
      g.rules.learnedCombat = on
      g.db.settings = { ...g.rules }
    },
    chase(m, q, d, now, base) {
      if (enabled && !g.arena && !m.elite && !m.eventId && q && g.online.has(q.id)) {
        try {
          return predict(m, q, d, now, base)
        } catch {
          fallback()
        }
      }
      return base
    },
    fight(r, m, foes, party) {
      const { s } = r,
        { p } = s
      if (
        !enabled ||
        g.arena ||
        !p.automated ||
        !species[m.type]?.dmg ||
        m.name ||
        m.practice ||
        !g.mobs.includes(m) ||
        dist(p, m) > 18 ||
        p.boat ||
        p.mount ||
        s.art ||
        s.match ||
        safe(p)
      )
        return false
      let executing = false
      try {
        const row = withField(observeBattle(g, s, foes, m), g, s, m)
        const proposal = models.decide(tactical(row, weapons[p.weapon].group))
        if (!proposal) return false
        const { action } = proposal
        const cmd = schoolAttack(g,s,m,row.commands[action])
        if (action && (!cmd || !row.mask[action])) return false
        const facing = Math.atan2(m.x - p.x, m.z - p.z)
        let move = proposal.move
        if (s.teamRole?.key === 'heal')
          move = formationMove(
            p,
            party.find((q) => teamRole(g, q) === 'tank'),
            facing,
            move,
          )
        if (cmd?.art && (arts[cmd.art].stationary || arts[cmd.art].travel)) move = 0
        const angle = facing + [0, Math.PI, Math.PI / 2, -Math.PI / 2, 0][move]
        // Never retry with a second action if the engine already started one.
        executing = true
        halt(g, r)
        g.handle(s, { op: 'move', dx: move ? Math.sin(angle) : 0, dz: move ? Math.cos(angle) : 0, facing })
        if (action) g.handle(s, cmd)
        calls++
        return true
      } catch {
        fallback()
        return executing
      }
    },
  }
}
