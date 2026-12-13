const LEGACY_S05={"id": "S05", "name": "Short azul marino", "category": "shorts", "subcategory": "elastic-shorts", "brand": null, "primaryColor": "#203653", "secondaryColors": [], "colorFamily": "azul", "illustration": {"model": "elastic-shorts", "details": "Diseño casual aproximado", "collarColor": "#203653", "trimColor": null, "sleeveTrim": false, "logo": null, "drawstring": false, "texture": null, "approximate": true}, "compatibleStyles": ["Casual", "Relajado"], "compatibleOccasions": ["Día a día", "Salida informal"], "seasons": ["Primavera", "Verano"], "formality": 1, "thermalComfort": "Ligera", "quantity": null, "availableQuantity": null, "status": "available", "timesWorn": null, "lastWornAt": null};
export const INVENTORY_VERSION=4;
export const NEW_IDS=['S07','R05','CF01','CM01','CM02','CM03','CM04','CM05','CM06','J04','J05','J06','SC01','PV01','C08','C09','C10'];
// Called synchronously inside the document's readwrite transaction.
export function migrateInventory(current,seed){
 if((current.inventoryVersion||0)>=INVENTORY_VERSION)return current;
 const byId=new Map(seed.map(item=>[item.id,item]));
 const existing=new Set(current.items.map(item=>item.id));
 for(const id of NEW_IDS)if(!existing.has(id)&&!(current.deletedBaseIds||[]).includes(id))current.items.push(structuredClone(byId.get(id)));
 const item=current.items.find(item=>item.id==='S05'),base=byId.get('S05');
 if(item&&base){
  const customized=item.customProfile||item.primaryColor!==LEGACY_S05.primaryColor||JSON.stringify(item.illustration)!==JSON.stringify(LEGACY_S05.illustration);
  if(customized){
   current.inventoryConflicts=[...(current.inventoryConflicts||[]),{id:'S05',version:INVENTORY_VERSION,previous:structuredClone(item),message:'Se corrigió el diseño base de S05. Tu diseño anterior está conservado en esta copia y en la exportación JSON.'}];
  }
  // Only the explicitly requested base design is replaced. Personal fields stay intact.
  item.primaryColor=base.primaryColor;item.illustration=structuredClone(base.illustration);
  if(item.name===LEGACY_S05.name)item.name=base.name;
  if(item.subcategory===LEGACY_S05.subcategory)item.subcategory=base.subcategory;
  if(JSON.stringify(item.compatibleStyles)===JSON.stringify(LEGACY_S05.compatibleStyles))item.compatibleStyles=structuredClone(base.compatibleStyles);
 }
 current.inventoryVersion=INVENTORY_VERSION;
 return current;
}
