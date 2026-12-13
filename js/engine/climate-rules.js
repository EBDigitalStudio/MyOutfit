import { luminosity } from './color-compatibility.js';
export function climateCompatibility(outfit,climate,rules) {
 const values=rules.climates[climate];
 if(!values)return null;
 let top=values[outfit.top.category]??75;
 if(outfit.top.category==='camisas'&&outfit.top.illustration.sleeveType==='short'&&['Cálido','Mucho calor'].includes(climate))top=96;
 const shoeValue=outfit.shoes.illustration.model==='sandals'&&['Cálido','Mucho calor'].includes(climate)?98:values[outfit.shoes.category]??75;
 const base=top*.35+(values[outfit.bottom.category]??75)*.5+shoeValue*.15;
 return outfit.outer?base*.8+(['Mucho calor','Cálido'].includes(climate)?30:88)*.2:base;
}
export function hourPreference(outfit,hour) {
 if(!['Día','Noche'].includes(hour)) return null;
 const light=(luminosity(outfit.top.primaryColor)+luminosity(outfit.bottom.primaryColor))/2;
 return hour==='Día'?80+light*15:95-light*15;
}
