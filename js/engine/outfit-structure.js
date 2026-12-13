// Shared structural rules: no storage, UI or scoring dependencies.
export const slots={top:['remeras','polos','camisetas','camisas'],bottom:['jeans','shorts','joggers','pantalones'],shoes:['calzados'],outer:['sacos']};
export const requiredSlots=['top','bottom','shoes'];
export const slotLabels={top:'Parte superior',bottom:'Parte inferior',shoes:'Calzado',outer:'Saco / capa exterior'};
export const outfitKey=outfit=>JSON.stringify([...requiredSlots.map(slot=>outfit[slot]?.id||outfit[slot]),...(outfit.outer?[outfit.outer.id||outfit.outer]:[])]);
export const mainStyleOf=c=>c.mainStyle||(['Casual','Smart casual','Formal','Casual elegante'].includes(c.style)?(c.style==='Casual elegante'?'Smart casual':c.style):'');
export const strictFormal=c=>mainStyleOf(c)==='Formal'||c.occasion==='Evento formal'||['suit','formal'].includes(c.formalMode)||c.eventLevel==='formal';
export const darkJean=item=>item.category==='jeans'&&['negro','marino','denim'].includes(item.engineColorFamily||item.colorFamily)&&parseInt(item.primaryColor.slice(1,3),16)<80;
export const dressShirt=item=>item.category==='camisas'&&item.illustration.sleeveType!=='short'&&item.formality>=4&&(!item.illustration.pattern||item.illustration.pattern==='plain');
export const formalShoe=item=>item.category==='calzados'&&item.formality>=4&&['derby','formal-shoe'].includes(item.illustration.model);
export function structuralConflict({top,bottom,shoes,outer}){
 if(!top||!bottom||!shoes)return 'Faltan prendas para completar el outfit.';
 if(bottom.category==='pantalones'&&(top.category!=='camisas'||shoes.formality<3))return 'El pantalón de vestir requiere camisa y calzado apropiado.';
 if(formalShoe(shoes)&&(['shorts','joggers'].includes(bottom.category)||!['camisas','polos'].includes(top.category)))return 'El Derby requiere una parte superior arreglada y pantalón largo.';
 if(outer&&(!['camisas','polos'].includes(top.category)||!(bottom.category==='pantalones'||darkJean(bottom))||shoes.formality<2||['sport-shoe','sandals'].includes(shoes.illustration.model)))return 'El saco requiere prendas arregladas, pantalón de vestir o jean oscuro y calzado apropiado.';
 return '';
}
export function contextConflict(outfit,context={}){
 const structural=structuralConflict(outfit);if(structural)return structural;
 const {top,bottom,shoes,outer}=outfit;
 if(strictFormal(context)&&(!dressShirt(top)||bottom.category!=='pantalones'||!formalShoe(shoes)))return 'El contexto formal estricto requiere camisa de vestir lisa de manga larga, pantalón de vestir y zapatos formales.';
 if(context.formalMode==='suit'&&(!outer||!outer.suitId||outer.suitId!==bottom.suitId))return 'Traje completo requiere saco y pantalón del mismo conjunto.';
 if(context.formalMode==='semi'&&(top.category!=='camisas'||top.formality<3||!['pantalones','jeans'].includes(bottom.category)||shoes.formality<3))return 'El contexto semiformal requiere camisa arreglada, pantalón largo y calzado apropiado.';
 return '';
}
export function theoreticalCombinations(items){
 const active=items.filter(x=>x.status!=='archived'),groups=Object.fromEntries(Object.entries(slots).map(([k,cats])=>[k,active.filter(x=>cats.includes(x.category))]));let count=0;
 for(const top of groups.top)for(const bottom of groups.bottom)for(const shoes of groups.shoes)for(const outer of [null,...groups.outer])if(!structuralConflict({top,bottom,shoes,...(outer?{outer}:{})}))count++;
 return count;
}
