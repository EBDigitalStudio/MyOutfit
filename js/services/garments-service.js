import { updateState } from './storage.js';
import { validateGarment } from './validation.js';
export async function saveGarment(item,{create=false}={}){
 const validated=validateGarment(item);validated.timesWorn=null;validated.lastWornAt=null;
 return updateState(state=>{const index=state.items.findIndex(row=>row.id===item.id);if(create&&index>=0)throw new Error('Ese ID ya existe.');if(!create&&index<0)throw new Error('La prenda ya no existe.');if(index<0)state.items.push(validated);else state.items[index]=validated;});
}
export const setGarmentStatus=(id,status)=>updateState(state=>{const item=state.items.find(row=>row.id===id);if(!item)throw new Error('La prenda ya no existe.');const next={...item,status};if(status==='available'&&next.availableQuantity===0)next.availableQuantity=next.quantity===null?null:next.quantity;validateGarment(next);Object.assign(item,next);});
export const removeGarment=id=>updateState(state=>{state.deletedBaseIds=[...new Set([...(state.deletedBaseIds||[]),id])];state.items=state.items.filter(item=>item.id!==id);});
