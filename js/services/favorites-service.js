import { getState, updateState } from './storage.js';
import { snapshotOutfit } from './outfits-service.js';
export const isFavorite=key=>Boolean(getState()?.favorites.some(row=>row.key===key));
export const toggleFavorite=result=>updateState(state=>{const index=state.favorites.findIndex(row=>row.key===result.key);if(index>=0)state.favorites.splice(index,1);else state.favorites.push({...snapshotOutfit(result),savedAt:new Date().toISOString(),name:'',rating:null});});
export const editFavorite=(key,name,rating)=>updateState(state=>{const row=state.favorites.find(item=>item.key===key);if(!row)throw new Error('El favorito ya no existe.');if(typeof name!=='string'||name.length>120||!(rating===null||(Number.isInteger(rating)&&rating>=1&&rating<=5)))throw new Error('Nombre o valoración inválida.');Object.assign(row,{name,rating});});
