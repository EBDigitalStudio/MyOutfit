import { updateState } from './storage.js';
import { snapshotOutfit } from './outfits-service.js';
import { validateUsage } from './validation.js';
import { today } from '../utils/dates.js';
export async function saveUsage(result,fields,{id=null,laundry=false}={}){
 const record={...snapshotOutfit(result),id:id||crypto.randomUUID(),date:fields.date||today(),occasion:fields.occasion||'Uso cotidiano',notes:fields.notes||''};validateUsage(record);
 return updateState(state=>{const index=state.history.findIndex(row=>row.id===record.id);if(id&&index<0)throw new Error('El uso ya no existe.');if(index<0)state.history.push(record);else state.history[index]=record;
  if(laundry&&!id)for(const garmentId of Object.values(record.ids)){const item=state.items.find(row=>row.id===garmentId);if(!item||item.status==='archived')continue;if(item.availableQuantity!=null){item.availableQuantity=Math.max(0,item.availableQuantity-1);if(item.availableQuantity===0)item.status='laundry';}else item.status='laundry';}
 });
}
export const removeUsage=id=>updateState(state=>{state.history=state.history.filter(row=>row.id!==id);});
