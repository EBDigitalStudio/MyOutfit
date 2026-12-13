import { toast } from '../components/toast.js';
export async function initializePWA(){
 if(!('serviceWorker' in navigator)||!window.isSecureContext)return;
 try{
  const registration=await navigator.serviceWorker.register(new URL('../../sw.js',import.meta.url),{scope:new URL('../../',import.meta.url).pathname,updateViaCache:'none'});
  let accepting=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(accepting)location.reload();});
  function offerUpdate(){if(!registration.waiting||document.querySelector('#pwa-update'))return;const banner=document.createElement('aside');banner.id='pwa-update';banner.className='pwa-update';banner.setAttribute('role','status');banner.innerHTML='<span>Hay una nueva versión. Guardá tus cambios antes de actualizar.</span><button class="button">Actualizar ahora</button>';banner.querySelector('button').addEventListener('click',()=>{if(document.querySelector('dialog[open]')){toast('Terminá de guardar o cerrá el formulario abierto antes de actualizar.',true);return;}accepting=true;registration.waiting?.postMessage({type:'ACTIVATE_UPDATE'});});document.body.append(banner);}
  offerUpdate();registration.addEventListener('updatefound',()=>{const worker=registration.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed'){if(navigator.serviceWorker.controller)offerUpdate();else toast('MyOutfit está lista para usar sin conexión.');}});});
  window.addEventListener('online',()=>registration.update().catch(()=>{}));
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')registration.update().catch(()=>{});});
 }catch{toast('No se pudo preparar el modo sin conexión. La aplicación sigue disponible; intentá de nuevo con conexión.',true);}
}
