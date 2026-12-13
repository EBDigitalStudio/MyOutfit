import { updateState } from './storage.js';
import { snapshotOutfit } from './outfits-service.js';
import { validateSettings } from './validation.js';
export const saveSettings=settings=>{validateSettings(settings);return updateState(state=>{state.settings=structuredClone(settings);});};
export const setPreference=(result,value)=>updateState(state=>{if(![-1,0,1].includes(value))throw new Error('Preferencia inválida.');state.preferences=state.preferences.filter(row=>row.key!==result.key);if(value)state.preferences.push({...snapshotOutfit(result),value});});
export const resetPreferences=()=>updateState(state=>{state.preferences=[];});
