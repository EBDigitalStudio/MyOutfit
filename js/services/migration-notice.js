const DISMISSED_KEY='myoutfit-migration-notice-dismissed';
export function isMigrationNoticeDismissed(){
 try{return localStorage.getItem(DISMISSED_KEY)==='true';}
 catch{throw new Error('No se pudo leer el estado del aviso en este navegador.');}
}
export function dismissMigrationNotice(){
 try{localStorage.setItem(DISMISSED_KEY,'true');}
 catch{throw new Error('No se pudo guardar que cerraste el aviso en este navegador.');}
}
