import { outfitKey, contextConflict, strictFormal } from './outfit-structure.js';
import { normalizeFilters, eligibleItems } from './filters.js';
import { evaluateOutfit } from './scoring.js';
import { daysAgo, today } from '../utils/dates.js';
import { usageByGarment } from '../services/statistics-service.js';
export function generateOutfits(items,curated,rules,input={}) {
 const filters=normalizeFilters(input), originals=new Map(curated.map(row=>[outfitKey(row),row.number]));
 const tops=eligibleItems(items,'top',filters),bottoms=eligibleItems(items,'bottom',filters),shoes=eligibleItems(items,'shoes',filters);
 const availableOuters=eligibleItems(items,'outer',filters);
 const outers=filters.outer?availableOuters:filters.outerMode==='none'?[null]:filters.outerMode==='with'||filters.formalMode==='suit'?availableOuters:[null,...availableOuters];
 const allFixed=Boolean(filters.top&&filters.bottom&&filters.shoes), seen=new Set(),results=[],conflicts=new Set();
 if(filters.outer&&filters.outerMode==='none')return {results:[],eligibleCount:0,theoreticalCount:0,filters,conflicts:['Fijaste un saco y también seleccionaste Sin saco. Liberá el saco o cambiá ese filtro.']};
 const reference=filters.today||today(),start=daysAgo(([3,7,14,30].includes(Number(filters.recentDays))?Number(filters.recentDays):7)-1,reference);
 const recent=new Set((filters.history||[]).filter(row=>row.date>=start&&row.date<=reference).map(row=>row.key));
 const uses=usageByGarment(filters.history||[]);let eligibleCount=0,theoreticalCount=0;
 for(const top of tops)for(const bottom of bottoms)for(const shoe of shoes)for(const outer of outers){
  const garments={top,bottom,shoes:shoe,...(outer?{outer}:{})},key=outfitKey(garments);
  if(seen.has(key))continue;seen.add(key);
  const conflict=contextConflict(garments,filters);
  if(conflict&&!(allFixed&&filters.evaluateSeparately)){if(allFixed)conflicts.add(conflict);continue;}
  theoreticalCount++;
  const originalNumber=originals.get(key)||null;
  if(filters.originalsOnly&&!originalNumber)continue;
  if(filters.avoidRecent&&recent.has(key))continue;
  eligibleCount++;
  const evaluation=evaluateOutfit(garments,filters,rules,Boolean(originalNumber));
  if(!allFixed&&evaluation.score<filters.minScore)continue;
  results.push({key,garments,originalNumber,...evaluation,belowMinimum:evaluation.score<filters.minScore,separateEvaluation:Boolean(conflict)});
 }
 const usage=result=>Object.values(result.garments).reduce((sum,item)=>sum+(uses.get(item.id)?.timesWorn||0),0);
 results.sort((a,b)=>(filters.sort==='usage'?usage(a)-usage(b):0)||b.score-a.score||(a.key<b.key?-1:a.key>b.key?1:0));
 if(!results.length&&(filters.top||filters.bottom||filters.shoes||filters.outer)&&strictFormal(filters))conflicts.add('Las prendas fijadas no permiten completar este contexto formal. Modificá los filtros o fijá las tres prendas para evaluarlas por separado.');
 return {results,eligibleCount,theoreticalCount,filters,conflicts:[...conflicts]};
}
export function shuffleOutfits(results,random=Math.random){const copy=[...results];for(let i=copy.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;}
export function surpriseOutfit(results,previousKey=null,random=Math.random,minScore=0){const passing=results.filter(item=>item.score>=minScore&&!item.separateEvaluation);const alternatives=passing.length>1?passing.filter(item=>item.key!==previousKey):passing;return alternatives.length?alternatives[Math.floor(random()*alternatives.length)]:null;}
export function replacementFilters(outfit,slot,input={}){
 const filters=normalizeFilters(input);filters.evaluateSeparately=false;
 for(const key of ['top','bottom','shoes','outer'])filters[key]=key===slot?'':outfit.garments[key]?.id||'';
 filters.outerMode=slot==='outer'?'auto':outfit.garments.outer?'with':'none';
 return filters;
}
