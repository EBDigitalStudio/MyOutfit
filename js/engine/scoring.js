import { mainStyleScore,mainStyleOf,contextConflict,formalityLabel } from './context-rules.js';
import { clamp, colorCompatibility } from './color-compatibility.js';
import { styleCompatibility, rankStyles } from './style-compatibility.js';
import { occasionCompatibility, recommendedOccasions } from './occasion-rules.js';
import { climateCompatibility, hourPreference } from './climate-rules.js';
import { outfitKey } from '../services/wardrobe-service.js';
export const classification=score=>score>=90?'Excelente':score>=80?'Muy buena':score>=70?'Buena':score>=60?'Aceptable':'Poco recomendable';
export function evaluateOutfit(outfit,context,rules,isOriginal=false) {
 const main=mainStyleOf(context),mainScore=main?mainStyleScore(outfit,main,context):null;
 const colors=colorCompatibility(outfit,rules,isOriginal);
 const personal=context.preferences?.find(row=>row.key===outfitKey(outfit))?.value||0;
 const hour=hourPreference(outfit,context.hour);
 const preference=personal?clamp((hour??colors.score)+personal*15):hour;
 const candidates=[['color','Armonía de colores',colors.score],['occasion','Ocasión',occasionCompatibility(outfit,context.occasion,rules,context)],['style','Estilo',mainScore!==null?(context.style&&!['Casual','Smart casual','Formal','Casual elegante'].includes(context.style)?mainScore*.7+styleCompatibility(outfit,context.style,rules)*.3:mainScore):rules.styles.includes(context.style)?styleCompatibility(outfit,context.style,rules):null],['climate','Clima y comodidad',climateCompatibility(outfit,context.climate||(context.season==='Verano'?'Cálido':''),rules)],['preferences',personal?'Preferencias personales y horario':'Preferencia horaria',preference]];
 const active=candidates.filter(([, ,value])=>value!==null);
 const weightTotal=active.reduce((sum,[key])=>sum+rules.weights[key],0);
 const breakdown=active.map(([key,label,value])=>({key,label,value:Math.round(value*10)/10,weight:rules.weights[key]/weightTotal,raw:value}));
 let score=Math.round(clamp(breakdown.reduce((sum,criterion)=>sum+criterion.raw*criterion.weight,0)));
 const conflict=contextConflict(outfit,context);if(conflict)score=Math.min(score,39);
 const primary=main||(['Formal','Smart casual','Casual'].map(name=>({name,score:mainStyleScore(outfit,name,context)})).sort((a,b)=>b.score-a.score)[0].name);
 return {mainStyle:primary,formality:formalityLabel(outfit),conflict,score,label:classification(score),breakdown,colors,styles:rankStyles(outfit,rules),occasions:recommendedOccasions(outfit,rules)};
}
