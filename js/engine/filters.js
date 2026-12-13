import { slots } from '../services/wardrobe-service.js';
import { isAvailable } from '../services/statistics-service.js';
export const defaultFilters={top:'',bottom:'',shoes:'',outer:'',outerMode:'auto',outerColor:'',sector:'',mainStyle:'',season:'',formalMode:'',eventLevel:'',evaluateSeparately:false,topCategory:'',bottomCategory:'',topColor:'',bottomColor:'',shoesColor:'',occasion:'',style:'',climate:'',hour:'',minScore:70,availableOnly:true,originalsOnly:false,sort:'score'};
export function normalizeFilters(input={}) {
 const filters={...defaultFilters,...input};
 if(filters.style==='Casual elegante')filters.style='Smart casual';
 if(filters.season==='Verano'&&!filters.climate)filters.climate='Cálido';
 const min=Number(filters.minScore);
 filters.minScore=Number.isFinite(min)?Math.max(0,Math.min(100,min)):70;
 return filters;
}
export function eligibleItems(items,slot,filters) {
 return items.filter(item=>slots[slot].includes(item.category) && item.status!=='archived'
  && (!filters[slot] || item.id===filters[slot])
  && (!filters[`${slot}Category`] || item.category===filters[`${slot}Category`])
  && (!filters[`${slot}Color`] || item.colorFamily===filters[`${slot}Color`])
  && (!filters.availableOnly || isAvailable(item)));
}
