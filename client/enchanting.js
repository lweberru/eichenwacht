import { gear, runePower } from './gear.js'

export const ENCHANT_SKILL = 15

export const runes = {
  ember: {
    id: 'ember',
    name: 'Glutrune',
    slot: 'weapon',
    glyph: 'ᚲ',
    color: '#ff7b33',
    hex: 0xff6e26,
    desc: '+6 % Waffenschaden · 25 % Chance auf +4 Feuerschaden',
    cost: { resin: 2, shard: 1, rune: 1 },
    damageMult: 1.06,
    burnChance: 0.25,
    burnDamage: 4,
  },
  frost: {
    id: 'frost',
    name: 'Frostrune',
    slot: 'weapon',
    glyph: 'ᛁ',
    color: '#6cecff',
    hex: 0x58e4ff,
    desc: '+4 % Waffenschaden · verlangsamt Monster kurz (1,5 s)',
    cost: { dew: 2, shard: 1, rune: 1 },
    damageMult: 1.04,
    slowMs: 1500,
  },
  ward: {
    id: 'ward',
    name: 'Schutzrune',
    slot: 'armor',
    glyph: 'ᛉ',
    color: '#ffd666',
    hex: 0xf6c94c,
    desc: '+2 Rüstungsschutz · −3 % erlittener Schaden',
    cost: { ore: 2, herb: 1, rune: 1 },
    armorBonus: 2,
    mitigation: 0.03,
  },
  focus: {
    id: 'focus',
    name: 'Fokusrune',
    slot: 'arcane',
    glyph: 'ᚨ',
    color: '#cb88ff',
    hex: 0xc278ff,
    desc: '+6 % Zauber- & Heilwirkung · −1 Manakosten (mind. 1)',
    cost: { herb: 2, shard: 2, rune: 1 },
    spellMult: 1.06,
    manaSave: 1,
  },
}

export function runeFits(itemKey, runeId) {
  const v = gear[itemKey]
  const r = runes[runeId]
  if (!v || !r) return false
  if (r.slot === 'weapon') return Boolean(v.damage)
  if (r.slot === 'armor') return !v.damage && v.slot !== 'ring'
  if (r.slot === 'arcane') return v.slot === 'magic' || v.slot === 'ring'
  return false
}

export const spellMana = (spell, enchants) => Math.max(1, Math.round((spell.mana - enchants.manaSave) * (1 - (enchants.focus || 0)) * 100) / 100)

export function activeEnchants(p) {
  const out = {
    damageMult: 1,
    burnChance: 0,
    burnDamage: 0,
    slowMs: 0,
    armorBonus: 0,
    mitigation: 0,
    spellMult: 1,
    manaSave: 0,
    focus: runePower(p, 'focus'),
  }
  if (p?.runeVersion || !p?.enchants || !p?.equipment) return out
  const seen = new Set()
  for (const itemKey of Object.values(p.equipment)) {
    if (!itemKey || seen.has(itemKey)) continue
    seen.add(itemKey)
    const r = runes[p.enchants[itemKey]]
    if (!r || !runeFits(itemKey, r.id)) continue
    if (r.damageMult) out.damageMult = Math.max(out.damageMult, r.damageMult)
    if (r.burnChance) {
      out.burnChance = Math.max(out.burnChance, r.burnChance)
      out.burnDamage = Math.max(out.burnDamage, r.burnDamage)
    }
    if (r.slowMs) out.slowMs = Math.max(out.slowMs, r.slowMs)
    if (r.armorBonus) out.armorBonus += r.armorBonus
    if (r.mitigation) out.mitigation = Math.min(0.18, out.mitigation + r.mitigation)
    if (r.spellMult) out.spellMult = Math.max(out.spellMult, r.spellMult)
    if (r.manaSave) out.manaSave = Math.min(3, out.manaSave + r.manaSave)
  }
  return out
}
