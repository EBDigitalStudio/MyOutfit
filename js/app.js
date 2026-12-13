import { loadWardrobe } from './services/wardrobe-service.js';
import { generateOutfits } from './engine/outfit-generator.js';
import { renderNavigation } from './components/navigation.js';
import { showGarment } from './components/modal.js';
import { startRouter } from './router.js';
import { renderHome } from './pages/home.js';
import { renderWardrobe, bindWardrobe } from './pages/wardrobe.js';
import { renderGenerator, bindGenerator } from './pages/generator.js';
import { renderFavorites, bindFavorites } from './pages/favorites.js';
import { renderHistory, bindHistory } from './pages/history.js';
import { renderStatistics, bindStatistics } from './pages/statistics.js';
import { renderSettings, bindSettings } from './pages/settings.js';
import { getState, getTheme, subscribe } from './services/storage.js';
import { withUsage } from './services/statistics-service.js';
import { setCatalog } from './services/runtime.js';
import { initializePWA } from './services/pwa.js';
import { isMigrationNoticeDismissed, dismissMigrationNotice } from './services/migration-notice.js';
import { toast } from './components/toast.js';
let theme=getTheme();
const media=window.matchMedia('(prefers-color-scheme: dark)');
function applyTheme() { document.documentElement.dataset.theme=theme==='system'?(media.matches?'dark':'light'):theme; }
media.addEventListener('change',applyTheme);applyTheme();renderNavigation();
window.addEventListener('myoutfit-theme',()=>{theme=getTheme();applyTheme();});
window.addEventListener('storage',()=>{theme=getTheme();applyTheme();});
const main=document.querySelector('#contenido');
try {
 const wardrobe=await loadWardrobe();
 const {curated,rules}=wardrobe;setCatalog({curated,rules});let activeRoute='inicio',activeParams=new URLSearchParams();
 function render(route,params,refresh=false){
  activeRoute=route;activeParams=params;const state=getState(),items=withUsage(state.items,state.history),activeItems=items.filter(item=>item.status!=='archived');
  const recommendation=route==='inicio'?generateOutfits(items,curated,rules,{...state.settings,history:state.history,preferences:state.preferences}).results[0]:null;
  const views={inicio:()=>renderHome(activeItems,recommendation,state.settings.name),guardarropa:()=>renderWardrobe(items,params),generador:renderGenerator,favoritos:renderFavorites,historial:renderHistory,estadisticas:()=>renderStatistics(activeItems),configuracion:()=>renderSettings(theme)};
  main.innerHTML=views[route]();
  if(route==='inicio'&&state.inventoryConflicts?.length){try{if(!isMigrationNoticeDismissed()){const notice=document.createElement('aside'),message=document.createElement('span'),close=document.createElement('button');notice.className='panel migration-notice';notice.setAttribute('role','status');message.textContent='Actualización del guardarropa: se corrigió S05 y se conservó tu diseño anterior. Exportá una copia JSON desde Configuración para conservar también ese diseño.';close.className='icon-button migration-notice-close';close.type='button';close.setAttribute('aria-label','Cerrar aviso');close.textContent='×';notice.append(message,close);main.prepend(notice);}}catch(error){toast(error.message,true);}}
  if(route==='guardarropa') bindWardrobe(items,params);
  if(route==='generador') bindGenerator({items,curated,rules},refresh?new URLSearchParams():params);
  if(route==='favoritos') bindFavorites({rules,curated});
  if(route==='historial') bindHistory({rules});
  if(route==='estadisticas') bindStatistics();
  if(route==='configuracion') bindSettings();
  document.querySelector('.sidebar-profile strong').textContent=state.settings.name;
  document.querySelectorAll('.avatar').forEach(avatar=>{avatar.textContent=state.settings.name.charAt(0).toUpperCase();avatar.setAttribute('aria-label',state.settings.name);});
 }
 startRouter(render);subscribe(()=>render(activeRoute,activeParams,true));
 main.addEventListener('click',event=>{const id=event.target.closest('[data-garment]')?.dataset.garment;if(id){const item=withUsage(getState().items,getState().history).find(item=>item.id===id);if(item)showGarment(item);}});
 main.addEventListener('click',event=>{if(!event.target.closest('.migration-notice-close'))return;try{dismissMigrationNotice();main.querySelector('.migration-notice')?.remove();}catch(error){toast(error.message,true);}});
 initializePWA();
} catch(error) {
 console.error('Error al cargar MyOutfit:',error);
 main.innerHTML='<section class="empty-state large-empty" role="alert"><h1>No pudimos abrir tu guardarropa</h1><p>Abrí MyOutfit mediante HTTP o HTTPS y permití el almacenamiento local. Comprobá que los archivos de la aplicación estén disponibles.</p><p id="startup-error"></p><button class="button" id="retry">Volver a intentar</button></section>';
 document.querySelector('#startup-error').textContent=error.message;
 document.querySelector('#retry').addEventListener('click',()=>location.reload());
}
