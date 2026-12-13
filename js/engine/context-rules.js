import { dressShirt,formalShoe,darkJean,strictFormal,mainStyleOf,contextConflict } from './outfit-structure.js';
export function garmentStyle(item,style){
 const model=item.illustration.model;
 if(style==='Formal')return dressShirt(item)||item.category==='pantalones'||item.category==='sacos'||formalShoe(item)?98:item.category==='camisas'?65:15;
 if(style==='Smart casual'||style==='Casual elegante'){
  if(item.category==='camisetas'||model==='sport-shorts'||model==='sandals')return 25;
  if(model==='sport-shoe')return 42;if(item.category==='joggers')return 48;
  if(item.category==='camisas'||model==='moc-shoe'||item.category==='sacos'||item.category==='pantalones')return 97;
  if(darkJean(item)||['C03','C05'].includes(item.id))return 96;
  if(item.category==='polos'||model==='chino')return 94;
  if(item.category==='remeras')return item.illustration.model==='trim-tee'?90:82;
  return 82;
 }
 if(style==='Casual')return ['sacos','pantalones'].includes(item.category)||formalShoe(item)?42:item.category==='camisas'?82:96;
 return null;
}
export function mainStyleScore(outfit,style,context={}){
 const values=Object.values(outfit).map(x=>garmentStyle(x,style));if(values.some(x=>x===null))return null;
 let score=values.reduce((a,b)=>a+b,0)/values.length-(Math.max(...values)-Math.min(...values))*.12;
 if(style==='Formal'&&outfit.top.id==='CM03')score+=2;
 if(style==='Formal'&&outfit.top.id==='CM06'&&context.hour==='Noche')score+=2;
 if(style==='Formal'&&outfit.outer?.suitId&&outfit.outer.suitId===outfit.bottom.suitId)score+=2;
 return Math.max(0,Math.min(100,score));
}
export function occasionStyle(occasion,context={}){
 if(context.eventLevel==='relaxed'&&['Evento','Oficina'].includes(occasion))return 'Casual';
 if(context.eventLevel==='smart')return 'Smart casual';
 if(occasion==='Evento formal'||context.eventLevel==='formal')return 'Formal';
 if(['Cita','Cena','Oficina','Evento','Evento informal'].includes(occasion))return 'Smart casual';
 if(['Cine','Universidad','Paseo','Salida con amigos','Reunión familiar','Fiesta informal','Uso cotidiano'].includes(occasion))return 'Casual';
 return '';
}
export function formalityLabel(outfit){return dressShirt(outfit.top)&&outfit.bottom.category==='pantalones'&&formalShoe(outfit.shoes)?outfit.outer?'Traje formal':'Formal sin saco':outfit.top.category==='camisas'&&outfit.shoes.formality>=3?'Semiformal':'Informal / smart casual';}
export { mainStyleOf,strictFormal,contextConflict };
