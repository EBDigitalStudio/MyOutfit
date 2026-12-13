import { summarize } from './inventory.js';
import { inPeriod } from '../utils/dates.js';
export function usageByGarment(history){
 const uses=new Map();for(const record of history)for(const garmentId of Object.values(record.ids)){const entry=uses.get(garmentId)||{timesWorn:0,lastWornAt:null};entry.timesWorn++;if(!entry.lastWornAt||record.date>entry.lastWornAt)entry.lastWornAt=record.date;uses.set(garmentId,entry);}return uses;
}
export function withUsage(items,history){const uses=usageByGarment(history);return items.map(item=>({...item,...(uses.get(item.id)||{timesWorn:0,lastWornAt:null})}));}
export const isAvailable=item=>item.status!=='archived'&&item.quantity!==0&&(item.availableQuantity!=null?item.availableQuantity>0:item.status==='available');
export function statistics(state,start='',end=''){
 const active=state.items.filter(item=>item.status!=='archived'),history=state.history.filter(row=>inPeriod(row.date,start,end));
 const ranked=withUsage(active,history).sort((a,b)=>b.timesWorn-a.timesWorn||a.id.localeCompare(b.id));
 const distribution=(rows,key)=>rows.reduce((map,item)=>{map[item[key]]=(map[item[key]]||0)+1;return map;},Object.create(null));
 return {...summarize(active),allVariants:state.items.length,archived:state.items.length-active.length,available:active.filter(isAvailable).length,knownPhysical:active.reduce((sum,item)=>sum+(item.quantity||0),0),unknownQuantities:active.filter(item=>item.quantity===null).length,favorites:state.favorites.length,usageCount:history.length,uniqueOutfits:new Set(history.map(row=>row.key)).size,ranked,colors:distribution(active,'colorFamily'),occasions:distribution(history,'occasion')};
}
