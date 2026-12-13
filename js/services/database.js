export const SCHEMA_VERSION = 1;
const DATABASE_VERSION = 1;
let connection;
export function openDatabase() {
 if (connection) return connection;
 connection = new Promise((resolve,reject)=>{
  if(!globalThis.indexedDB){reject(new Error('Este navegador no permite guardar datos con IndexedDB.'));return;}
  const request=indexedDB.open('myoutfit',DATABASE_VERSION);
  request.onupgradeneeded=event=>{
   // Migración 0 -> 1. Añadir aquí migraciones incrementales; nunca borrar datos.
   if(event.oldVersion<1)request.result.createObjectStore('documents');
  };
  request.onerror=()=>{connection=null;reject(request.error);};
  request.onblocked=()=>{connection=null;reject(new Error('Cerrá las otras pestañas de MyOutfit y volvé a intentar.'));};
  request.onsuccess=()=>{const db=request.result;db.onversionchange=()=>{db.close();connection=null;};resolve(db);};
 });
 return connection;
}
export async function readDatabase() {
 const db=await openDatabase();
 return new Promise((resolve,reject)=>{const request=db.transaction('documents').objectStore('documents').get('personal');request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});
}
// El mutador es síncrono y recibe el último estado leído dentro de la transacción.
// Una sola escritura atómica mantiene inventario, referencias e historial coherentes.
export async function transact(mutator) {
 const db=await openDatabase();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('documents','readwrite'),store=tx.objectStore('documents');let next,problem;
  const request=store.get('personal');
  request.onsuccess=()=>{try{next=mutator(request.result);if(next instanceof Promise)throw new Error('La transacción debe ser síncrona.');next.revision=(request.result?.revision||0)+1;store.put(next,'personal');}catch(error){problem=error;tx.abort();}};
  tx.oncomplete=()=>resolve(next);
  tx.onabort=tx.onerror=()=>reject(problem||tx.error||new Error('No se pudo completar el guardado.'));
 });
}
