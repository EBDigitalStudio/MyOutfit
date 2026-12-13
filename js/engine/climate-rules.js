import { luminosity } from './color-compatibility.js';
export function climateCompatibility(outfit,climate,rules) {
 const values=rules.climates[climate];
 return values ? (values[outfit.top.category]*.35+values[outfit.bottom.category]*.5+values[outfit.shoes.category]*.15) : null;
}
export function hourPreference(outfit,hour) {
 if(!['Día','Noche'].includes(hour)) return null;
 const light=(luminosity(outfit.top.primaryColor)+luminosity(outfit.bottom.primaryColor))/2;
 return hour==='Día'?80+light*15:95-light*15;
}
