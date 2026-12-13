import { mainStyleScore } from './context-rules.js';
import { clamp, familyOf } from './color-compatibility.js';
export function styleProfile(item,rules) {
 const values=rules.modelStyles[item.illustration.model] || rules.styles.map(()=>75);
 const profile=Object.fromEntries(rules.styles.map((name,i)=>[name,values[i]??75]));
 if(item.customProfile)for(const name of item.compatibleStyles)if(Object.hasOwn(profile,name))profile[name]=Math.max(profile[name],92);
 const family=familyOf(item,rules);
 profile['Tonos tierra']=clamp(profile['Tonos tierra']*.3+(rules.earthFamilies.includes(family)?100:rules.neutralFamilies.includes(family)?74:40)*.7);
 profile['Náutico']=clamp(profile['Náutico']*.4+(rules.nauticalFamilies.includes(family)?100:['caqui','beige'].includes(family)?95:52)*.6);
 return {...profile,...rules.garmentStyleOverrides[item.id]};
}
export function styleCompatibility(outfit,style,rules) {
 const main=mainStyleScore(outfit,style);if(main!==null)return main;
 const profiles=Object.values(outfit).map(item=>styleProfile(item,rules));
 const values=profiles.map(profile=>profile[style]??75);
 // Una prenda muy distante del estilo reduce suavemente la coherencia conjunta.
 return clamp(values.reduce((sum,n)=>sum+n,0)/values.length-(Math.max(...values)-Math.min(...values))*.08);
}
export function rankStyles(outfit,rules) {
 return rules.styles.map(name=>({name,score:styleCompatibility(outfit,name,rules)})).sort((a,b)=>b.score-a.score || a.name.localeCompare(b.name,'es'));
}
