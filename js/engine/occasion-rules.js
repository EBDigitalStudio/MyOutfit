import { mainStyleScore,occasionStyle,strictFormal,mainStyleOf } from './context-rules.js';
import { styleCompatibility } from './style-compatibility.js';
export function occasionCompatibility(outfit,occasion,rules,context={}) {
 const style=strictFormal(context)?'Formal':occasionStyle(occasion,context);
 if(occasion&&style){const score=mainStyleScore(outfit,style,context);return mainStyleOf(context)==='Casual'&&['Cita','Cena'].includes(occasion)?Math.max(score,mainStyleScore(outfit,'Casual')*.9):score;}
 const preference=rules.occasions[occasion];
 if(!preference)return null;
 const base=Object.entries(preference).reduce((sum,[style,weight])=>sum+styleCompatibility(outfit,style,rules)*weight,0);
 const customBonus=Object.values(outfit).filter(item=>item.customProfile&&item.compatibleOccasions.includes(occasion)).length;
 return Math.min(100,base+customBonus);
}
export function recommendedOccasions(outfit,rules) {
 return Object.keys(rules.occasions).filter(name=>name!=='Actividad deportiva'&&(name!=='Evento formal'||mainStyleScore(outfit,'Formal')>=90)).map(name=>({name,score:occasionCompatibility(outfit,name,rules)})).sort((a,b)=>b.score-a.score || a.name.localeCompare(b.name,'es')).slice(0,3).map(item=>item.name);
}
