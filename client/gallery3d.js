import * as T from './vendor/three.module.min.js'
import { gear } from './gear.js'
import { regaliaItem } from './regaliaItem.js'
import { treasure } from './inventoryProps.js'
import { keepsakeModel } from './keepsakeModels.js'

const templates=new Map()
async function model(key,slot){
  if(slot==='trophy') return keepsakeModel(key)
  if(slot==='book'){
    if(!templates.has(key)) templates.set(key,treasure(key))
    return templates.get(key)?.clone()
  }
  return regaliaItem(gear[key])
}

// Only the current interior requests models. Frames disappear with the back wall.
export async function fillGallery(root,wall,entries){
  await Promise.all(entries.map(async ([slot,key],i)=>{
    const item=await model(key,slot)
    if(!root.parent || !item) return
    const mount=new T.Group()
    mount.add(item)
    if(slot==='trophy') item.rotation.y=Math.PI
    if(slot==='weapon') item.rotation.z=-Math.PI*0.23
    const box=new T.Box3().setFromObject(mount)
    const size=box.getSize(new T.Vector3())
    const scale=Math.min(1.34/size.x,1.52/size.y,0.84/size.z)
    if(!Number.isFinite(scale)) return
    const center=box.getCenter(new T.Vector3()).multiplyScalar(scale)
    mount.scale.setScalar(scale)
    mount.position.set((i-(entries.length-1)/2)*1.76-center.x,2.38-center.y,0.49+size.z*scale/2-center.z)
    wall.add(mount)
  }))
}
