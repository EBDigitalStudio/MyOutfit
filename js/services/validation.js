import { categories } from '../config.js';
import { validDate } from '../utils/dates.js';
export const models={remeras:['tee','trim-tee'],polos:['polo'],camisetas:['football-shirt'],camisas:['short-shirt','long-shirt','striped-shirt','diamond-shirt'],pantalones:['dress-trousers'],sacos:['blazer'],jeans:['jeans','slim'],shorts:['chino','elastic-shorts','sport-shorts'],joggers:['cargo'],calzados:['sport-shoe','casual-shoe','retro-shoe','moc-shoe','derby','sandals']};
export const states={available:'Disponible',in_use:'En uso',laundry:'Para lavar',archived:'Archivada'};
export function requireValue(test,message){if(!test)throw new Error(message);}
export function text(value,max=160){requireValue(typeof value==='string'&&value.length<=max,'Hay un texto inválido o demasiado largo.');return value;}
export function id(value){requireValue(typeof value==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(value)&&!['__proto__','constructor','prototype'].includes(value),'ID de prenda o registro inválido.');return value;}
export function hex(value){requireValue(typeof value==='string'&&/^#[\da-f]{6}$/i.test(value),'Usá un color HEX válido, por ejemplo #24382F.');return value;}
const list=value=>{requireValue(Array.isArray(value)&&value.length<=30,'Lista de etiquetas inválida.');return value.map(x=>text(x,80));};
export function validateGarment(item){
 requireValue(item&&typeof item==='object','Prenda inválida.');id(item.id);text(item.name);requireValue(item.name.trim().length>0,'Ingresá el nombre de la prenda.');
 requireValue(Object.hasOwn(categories,item.category),'Categoría inválida.');text(item.subcategory);if(item.brand!==null)text(item.brand);
 hex(item.primaryColor);requireValue(Array.isArray(item.secondaryColors)&&item.secondaryColors.length<=8,'Colores secundarios inválidos.');item.secondaryColors.forEach(hex);text(item.colorFamily,40);
 requireValue(Object.hasOwn(states,item.status),'Estado inválido.');
 for(const key of ['quantity','availableQuantity'])requireValue(item[key]===null||(Number.isInteger(item[key])&&item[key]>=0&&item[key]<=10000),'Las cantidades deben ser enteros positivos o quedar vacías.');
 requireValue(item.quantity!==null||item.availableQuantity===null,'Confirmá la cantidad total antes de indicar unidades disponibles.');
 requireValue(item.availableQuantity===null||item.availableQuantity<=item.quantity,'La cantidad disponible no puede superar el total.');
 list(item.compatibleStyles);list(item.compatibleOccasions);list(item.seasons);
 requireValue(Number.isFinite(item.formality)&&item.formality>=1&&item.formality<=5,'Formalidad inválida.');text(item.thermalComfort,40);
 const visual=item.illustration;requireValue(visual&&models[item.category].includes(visual.model),'El modelo SVG no corresponde a la categoría.');text(visual.details,600);
 for(const key of ['collarColor','trimColor','sleeveColor','soleColor','stripeColor','laceColor','seamColor','patternColor','buttonColor','insoleColor'])if(visual[key]!=null)hex(visual[key]);
 for(const key of ['sleeveTrim','drawstring','approximate','buttons','pockets','laces','seams','sideStripe','customized'])if(visual[key]!=null)requireValue(typeof visual[key]==='boolean','Detalle visual inválido.');
 if(visual.collarType!=null)requireValue(['round','v','polo','classic'].includes(visual.collarType),'Cuello inválido.');
 if(visual.sleeveType!=null)requireValue(['short','long','sleeveless'].includes(visual.sleeveType),'Mangas inválidas.');
 if(visual.logo!=null)text(visual.logo,20);if(visual.texture!=null)text(visual.texture,30);
 if(item.suitId!=null)text(item.suitId,80);
 if(item.size!=null)text(item.size,80);
 if(item.layer!=null)requireValue(['outer','top','bottom'].includes(item.layer),'Capa inválida.');
 if(visual.pattern!=null)requireValue(['plain','stripes','diamonds'].includes(visual.pattern),'Patrón inválido.');
 if(visual.buttonCount!=null)requireValue([1,2,3].includes(visual.buttonCount),'Cantidad de botones inválida.');
 if(item.engineColorFamily!=null)text(item.engineColorFamily,40);
 if(item.customProfile!=null)requireValue(typeof item.customProfile==='boolean','Perfil inválido.');
 return structuredClone(item);
}
export function validateSettings(settings){
 text(settings.name,60);requireValue(settings.name.trim().length>0,'Ingresá tu nombre.');
 requireValue(Number.isInteger(settings.minScore)&&settings.minScore>=0&&settings.minScore<=100,'Compatibilidad mínima inválida.');
 requireValue([6,12,24,36].includes(settings.pageSize),'Cantidad de resultados inválida.');
 requireValue([3,7,14,30].includes(settings.recentDays),'Período inválido.');
 for(const key of ['style','occasion','climate','hour'])text(settings[key],80);
 for(const key of ['mainStyle','season','outerMode','formalMode','eventLevel'])if(settings[key]!=null)text(settings[key],80);
 for(const key of ['avoidRecent','availableOnly'])requireValue(typeof settings[key]==='boolean','Preferencia inválida.');
 return settings;
}
export function validateUsage(record){id(record.id);requireValue(validDate(record.date),'Fecha de uso inválida.');text(record.occasion,80);text(record.notes,2000);}
