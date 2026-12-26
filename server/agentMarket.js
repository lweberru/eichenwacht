import { price, recipes, names, dist, markets } from '../client/world.js'
import { nextProject } from './agentGear.js'

const professions = { potion:'alchemy', bread:'cooking', ore:'ore', fish:'fish', wood:'wood', herb:'herb' }

// Only buy a missing ingredient from a real player at or below retail.
// No equipment, buybacks, automatic purchases between bots or shared purse.
export function ingredient(g,p,item) {
  if (!Object.hasOwn(professions,item)) return
  let best
  for (const o of g.db.offers) {
    if (o.item!==item || o.gold>price[item] || o.gold>p.bag.gold || o.gold<1 ||
        o.owner===p.id || (best && best.gold<=o.gold)) continue
    const seller=g.teams.characters.get(o.owner)
    if (seller && !seller.automated && !(p.team && seller.team===p.team) &&
        !(p.guild && seller.guild===p.guild)) best=o
  }
  return best
}

function reserve(p,project,item) {
  let n=project?.resource===item ? 2 : recipes[project?.item]?.cost[item] || 0
  for (const q of p.quests || [])
    n+=q.count*(q.item===item ? 1 : recipes[q.item]?.cost[item] || 0)
  return n + (item==='potion' || item==='bread' ? 2 : 5)
}

export function sellSurplus(g,r,preview=false) {
  const {p}=r.s, a=r.profile
  if (r.marketAt>g.now || (!preview && !markets.some(m=>dist(m,p)<=3.5))) return false
  const offers=g.db.offers
  if (offers.filter(o=>o.owner===p.id).length>=2) return false
  const project=r.project || nextProject(p,a)
  const goods=Object.keys(professions).filter(k=>a.weights[professions[k]]>=4)
  goods.sort((x,y)=>a.weights[professions[y]]-a.weights[professions[x]] ||
    (p.bag[y]||0)-(p.bag[x]||0))
  for (const item of goods) {
    const listed=offers.filter(o=>o.item===item)
    if (listed.length>=3 || listed.some(o=>o.owner===p.id)) continue
    const free=k=>(p.bag[k]||0)-reserve(p,project,k)
    if (free(item)<=0) {
      const recipe=recipes[item]
      if (!recipe || !Object.entries(recipe.cost).every(([k,n])=>free(k)>=n)) continue
      if (preview) return true
      r.marketAt=g.now+120000
      r.reason='Handwerk mit freien Zutaten'
      r.task='Fertigt '+names[item]+' für den Markt'
      g.handle(r.s,{op:'craft',item})
      return true
    }
    const gold=Math.round(price[item]*(0.8+0.04*a.traits.greed-0.08*listed.length))
    // Give cheaper human stock a chance to clear first.
    if (listed.some(o=>o.gold<=gold)) continue
    if (preview) return true
    r.marketAt=g.now+120000
    r.reason='Überschuss nach Abzug der Vorräte'
    r.task='Bietet '+names[item]+' für '+gold+' Gold an'
    g.handle(r.s,{op:'offer',item,gold})
    return true
  }
  return false
}
