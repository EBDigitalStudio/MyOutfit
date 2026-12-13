import { SCHEMA_VERSION } from './database.js';
import { getState, getTheme, updateState, initialState } from './storage.js';
import { validateGarment, validateSettings, validateUsage, requireValue, text } from './validation.js';
import { outfitKey, slots } from './wardrobe-service.js';
function cleanData(value){
 if(Array.isArray(value))value.forEach(cleanData);
 else if(value&&typeof value==='object'){requireValue([Object.prototype,null].includes(Object.getPrototypeOf(value)),'El archivo contiene un objeto no permitido.');for(const key of Object.keys(value)){requireValue(!['__proto__','prototype','constructor'].includes(key),'El archivo contiene claves no permitidas.');cleanData(value[key]);}}
}
function unique(rows,key){const values=rows.map(row=>row[key]);requireValue(new Set(values).size===values.length,`Hay registros duplicados (${key}).`);}
function validateOutfit(row){
 requireValue(row&&row.ids&&row.snapshot,'Falta la instantánea de un outfit.');
 for(const slot of Object.keys(slots)){const item=validateGarment(row.snapshot[slot]);requireValue(item.id===row.ids[slot]&&slots[slot].includes(item.category),'Referencia o categoría incorrecta en un outfit.');}
 requireValue(row.key===outfitKey(row.ids),'La clave de un outfit no coincide con sus prendas.');
}
export function validateBackup(data){
 requireValue(data&&data.app==='MyOutfit','El archivo no es una copia de MyOutfit.');cleanData(data);
 requireValue(data.schemaVersion===SCHEMA_VERSION,'Versión de copia no compatible. No se modificaron tus datos.');
 requireValue(typeof data.exportedAt==='string'&&Number.isFinite(Date.parse(data.exportedAt)),'Fecha de exportación inválida.');
 for(const name of ['items','favorites','history','preferences'])requireValue(Array.isArray(data[name])&&data[name].length<=20000,`La lista ${name} es inválida o demasiado grande.`);
 data.items.forEach(validateGarment);unique(data.items,'id');
 for(const row of data.favorites){validateOutfit(row);text(row.name,120);requireValue(typeof row.savedAt==='string'&&Number.isFinite(Date.parse(row.savedAt)),'Fecha de favorito inválida.');requireValue(row.rating===null||(Number.isInteger(row.rating)&&row.rating>=1&&row.rating<=5),'Valoración inválida.');}unique(data.favorites,'key');
 for(const row of data.history){validateOutfit(row);validateUsage(row);}unique(data.history,'id');
 for(const row of data.preferences){validateOutfit(row);requireValue([-1,1].includes(row.value),'Preferencia inválida.');}unique(data.preferences,'key');
 validateSettings(data.settings);requireValue(['light','dark','system'].includes(data.theme),'Tema inválido.');
 // Las referencias ausentes son válidas únicamente porque cada slot incluye su snapshot validado.
 return structuredClone(data);
}
export function createBackup(){const state=getState();return {app:'MyOutfit',schemaVersion:SCHEMA_VERSION,exportedAt:new Date().toISOString(),items:state.items,favorites:state.favorites,history:state.history,preferences:state.preferences,settings:state.settings,theme:getTheme()};}
export function mergeBackup(current,incoming){
 const merge=(a,b,key)=>{const ids=new Set(a.map(row=>row[key]));return [...a,...b.filter(row=>!ids.has(row[key]))];};
 return {...current,items:merge(current.items,incoming.items,'id'),favorites:merge(current.favorites,incoming.favorites,'key'),history:merge(current.history,incoming.history,'id'),preferences:merge(current.preferences,incoming.preferences,'key')};
}
export async function importBackup(data,mode){const valid=validateBackup(data);requireValue(['merge','replace'].includes(mode),'Modo de importación inválido.');return updateState(state=>mode==='merge'?mergeBackup(state,valid):{schemaVersion:SCHEMA_VERSION,items:valid.items,favorites:valid.favorites,history:valid.history,preferences:valid.preferences,settings:valid.settings});}
export async function resetApplication(seed){seed.forEach(validateGarment);return updateState(()=>initialState(seed));}
export function downloadBackup(){const blob=new Blob([JSON.stringify(createBackup(),null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`myoutfit-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
