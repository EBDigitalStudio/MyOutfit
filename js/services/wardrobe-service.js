import { loadInventory } from './inventory.js';
import { initializeStorage } from './storage.js';
import { withUsage } from './statistics-service.js';
import { slots, outfitKey, requiredSlots } from '../engine/outfit-structure.js';
export { slots, outfitKey };
export function validateCurated(curated,items) {
 if(!Array.isArray(curated)) throw new Error('Las recomendaciones originales no son válidas.');
 const keys=new Set(),numbers=new Set();
 for(const row of curated) {
  if(!row.number || numbers.has(row.number) || keys.has(outfitKey(row))) throw new Error('Hay recomendaciones originales duplicadas.');
  for(const [slot,categories] of Object.entries(slots)) if((slot!=='outer'||row.outer)&&!items.some(item=>item.id===row[slot]&&categories.includes(item.category))) throw new Error(`Prenda original inválida: ${row[slot]}`);
  keys.add(outfitKey(row));numbers.add(row.number);
 }
 return curated;
}
async function readData(file) {
 const response=await fetch(new URL(`../../data/${file}`,import.meta.url));
 if(!response.ok) throw new Error(`No se pudo cargar ${file}.`);
 return response.json();
}
export async function loadWardrobe() {
 const [curated,rules]=await Promise.all([readData('curated-outfits.json'),readData('compatibility-rules.json')]);
 const state=await initializeStorage(async()=>{const seed=await loadInventory();validateCurated(curated,seed);return seed;});
 const items=withUsage(state.items,state.history);
 if(!rules.weights || !rules.matrix || !rules.styles?.length || !rules.climates || !rules.modelStyles) throw new Error('Las reglas del motor no son válidas.');
 return {items,curated,rules};
}
