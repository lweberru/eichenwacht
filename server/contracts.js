import {randomUUID} from 'node:crypto'
import {catalog} from '../client/martialEconomy.js'
import {gear} from '../client/gear.js'
import {rank,train} from '../client/progression.js'
import {materials} from '../client/contracts.js'
import {found} from './deeds.js'

// Settlement never takes a finished piece from the artisan. Only the posted
// ingredients are used, so existing sockets, wear and equipped items stay put.
function credit(p,items){
  for(const [item,n] of Object.entries(items)) p.bag[item]=(p.bag[item]||0)+n
}
function refund(g,o){
  const owner=g.teams.characters.get(o.owner)
  if(!owner) return
  credit(owner,o.deposit)
  g.note(owner,'Hinterlegung zurückerhalten.','gold')
}
export function expireContracts(g){
  const orders=g.db.contracts
  if(!orders?.length) return
  for(let i=orders.length-1;i>=0;i--)
    if(orders[i].until<=g.now) refund(g,orders.splice(i,1)[0])
}
export function contract(g,s,m,pay){
  const p=s.p
  if(!g.adventures||g.arena||s.match||p.room||p.trip||p.jail||p.instance||p.death||
     g.db.testProfiles?.[p.id]||s.supplyJob||g.trading.activeFor(p.id)) return
  expireContracts(g)
  const orders=g.db.contracts??=[]
  const fail=text=>g.note(p,text,'bad')
  const {recipes,names}=catalog(g.martial)
  if(m.action==='post'){
    const {item,qty,gold,hours}=m
    if(typeof item!=='string'||!Number.isInteger(gold)||gold<1||gold>999||
       ![1,6,24].includes(hours)||!Object.hasOwn(names,item)) return
    const craft=Object.hasOwn(gear,item) && Object.hasOwn(recipes,item)
    if(craft ? qty!==1 : !materials.includes(item)||![1,5,10].includes(qty)) return
    if(orders.length>=128||orders.filter(o=>o.owner===p.id).length>=3)
      return fail('Kein freier Auftragsplatz am Markt.')
    if(m.balance!==p.bag.gold) return fail('Prüfe deinen Goldbestand.')
    const deposit={gold,...(craft?recipes[item].cost:{})}
    if(!pay(p,deposit)) return fail('Gold oder Material für die Hinterlegung fehlt.')
    orders.push({id:randomUUID(),owner:p.id,item,qty,deposit,until:g.now+hours*3600000})
    return g.note(p,'Gesuch veröffentlicht.','gold')
  }
  const i=orders.findIndex(o=>o.id===m.id)
  if(i<0) return fail('Dieser Auftrag ist nicht mehr offen.')
  const o=orders[i],owner=g.teams.characters.get(o.owner)
  if(!owner) return
  if(owner===p){
    if(m.action==='cancel') refund(g,orders.splice(i,1)[0])
    return
  }
  if(m.action!=='fill') return
  const {item,qty,deposit}=o
  const recipe=gear[item] && recipes[item]
  if(recipe){
    if(rank(p,recipe.skill)<(recipe.level||0)) return fail('Deine Fertigkeit reicht noch nicht.')
    if(Object.entries(recipe.cost).some(([k,n])=>deposit[k]!==n)||
      Object.keys(deposit).length!==1+Object.keys(recipe.cost).length) return refund(g,orders.splice(i,1)[0])
  } else if(!materials.includes(item)||!pay(p,{[item]:qty})) return fail('Nicht genügend Stück im Rucksack.')
  orders.splice(i,1)
  if(recipe && !owner.bag[item] && rank(p,recipe.skill)>=25) (owner.makers??={})[item]=p.name
  credit(owner,{[item]:qty})
  credit(p,{gold:deposit.gold})
  if(recipe){
    train(p,recipe.skill)
    found(g,p,'recipes',item)
    g.event(p,'craft',p,undefined,{activity:recipe.skill})
  }
  g.note(p,'+'+deposit.gold+' Gold · '+names[item],'gold')
  g.note(owner,qty+' × '+names[item]+' · '+p.name,'gold')
}
