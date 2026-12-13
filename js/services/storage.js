import { INVENTORY_VERSION, migrateInventory } from './inventory-migrations.js';
import { readDatabase, transact, SCHEMA_VERSION } from './database.js';
export const defaultSettings={name:'Ángel',minScore:70,pageSize:12,recentDays:7,style:'',mainStyle:'',season:'',outerMode:'auto',formalMode:'',eventLevel:'',occasion:'',climate:'',hour:'',avoidRecent:false,availableOnly:true};
let state=null;
const listeners=new Set();
const channel=typeof window!=='undefined'&&typeof BroadcastChannel!=='undefined'?new BroadcastChannel('myoutfit-changes'):null;
channel?.addEventListener('message',async()=>{try{const fresh=await readDatabase();if(fresh&&fresh.revision>state?.revision){state=fresh;listeners.forEach(fn=>fn());}}catch{ /* Próxima lectura o escritura informará el error. */ }});
export const getState=()=>state;
export const subscribe=fn=>{listeners.add(fn);return ()=>listeners.delete(fn);};
export function initialState(items){return {schemaVersion:SCHEMA_VERSION,inventoryVersion:INVENTORY_VERSION,items:structuredClone(items),favorites:[],history:[],preferences:[],settings:{...defaultSettings},revision:0};}
export async function initializeStorage(loadSeed){
 state=await readDatabase();
 if(state&&state.schemaVersion!==SCHEMA_VERSION)throw new Error('La versión de tus datos requiere una versión más nueva de MyOutfit.');
 if(!state||(state.inventoryVersion||0)<INVENTORY_VERSION){const seed=await loadSeed();state=await transact(current=>current?migrateInventory(current,seed):initialState(seed));}
 if(state.schemaVersion!==SCHEMA_VERSION)throw new Error('La versión de tus datos requiere una versión más nueva de MyOutfit.');
 return state;
}
export async function updateState(mutator){
 try{state=await transact(current=>{if(!current)throw new Error('No se encontró el guardarropa guardado.');return mutator(current)||current;});}
 catch(error){throw new Error(error.name==='QuotaExceededError'?'No queda espacio para guardar. Exportá una copia y liberá espacio en el dispositivo.':`No se guardaron los cambios: ${error.message}`);}
 channel?.postMessage(state.revision);listeners.forEach(fn=>fn());return state;
}
export function getTheme(){try{return ['light','dark','system'].includes(localStorage.getItem('myoutfit-theme'))?localStorage.getItem('myoutfit-theme'):'system';}catch{return 'system';}}
export function saveTheme(theme){if(!['light','dark','system'].includes(theme))throw new Error('Tema inválido.');try{localStorage.setItem('myoutfit-theme',theme);}catch{throw new Error('No se pudo guardar el tema en este navegador.');}}
