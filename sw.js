const VERSION="4.0.3";
const PREFIX='myoutfit:'+encodeURIComponent(self.registration.scope)+':';
const CACHE=PREFIX+VERSION;
const FILES=[
  "assets/icons/app-icon.svg",
  "assets/icons/apple-touch-icon.png",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "assets/icons/icon-maskable-512.png",
  "assets/icons/logo.svg",
  "css/advanced.css",
  "css/base.css",
  "css/components.css",
  "css/generator.css",
  "css/layout.css",
  "css/pages.css",
  "css/personal.css",
  "css/responsive.css",
  "css/variables.css",
  "data/compatibility-rules.json",
  "data/curated-outfits.json",
  "data/wardrobe.json",
  "index.html",
  "js/app.js",
  "js/components/color-picker.js",
  "js/components/confirmation-modal.js",
  "js/components/custom-illustration.js",
  "js/components/detailed-illustration.js",
  "js/components/dialog.js",
  "js/components/filter-panel.js",
  "js/components/form-fields.js",
  "js/components/garment-card.js",
  "js/components/garment-editor.js",
  "js/components/garment-selector.js",
  "js/components/history-editor.js",
  "js/components/icons.js",
  "js/components/illustrations.js",
  "js/components/modal.js",
  "js/components/navigation.js",
  "js/components/outfit-actions.js",
  "js/components/outfit-card.js",
  "js/components/outfit-detail.js",
  "js/components/outfit-preview.js",
  "js/components/toast.js",
  "js/config.js",
  "js/engine/climate-rules.js",
  "js/engine/color-compatibility.js",
  "js/engine/context-rules.js",
  "js/engine/explanations.js",
  "js/engine/filters.js",
  "js/engine/occasion-rules.js",
  "js/engine/outfit-generator.js",
  "js/engine/outfit-structure.js",
  "js/engine/scoring.js",
  "js/engine/style-compatibility.js",
  "js/pages/favorites.js",
  "js/pages/generator.js",
  "js/pages/history.js",
  "js/pages/home.js",
  "js/pages/settings.js",
  "js/pages/statistics.js",
  "js/pages/wardrobe.js",
  "js/router.js",
  "js/services/backup-service.js",
  "js/services/database.js",
  "js/services/favorites-service.js",
  "js/services/garments-service.js",
  "js/services/history-service.js",
  "js/services/inventory-migrations.js",
  "js/services/inventory.js",
  "js/services/migration-notice.js",
  "js/services/outfits-service.js",
  "js/services/preferences-service.js",
  "js/services/pwa.js",
  "js/services/runtime.js",
  "js/services/statistics-service.js",
  "js/services/storage.js",
  "js/services/validation.js",
  "js/services/wardrobe-service.js",
  "js/utils/dates.js",
  "js/utils/html.js",
  "manifest.json"
];
const ROOT=new URL('./',self.location.href);
const URLS=FILES.map(file=>new URL(file,ROOT).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(URLS.map(url=>new Request(url,{cache:'reload'})));})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);await self.clients.claim();})()));
self.addEventListener('message',event=>{if(event.data?.type==='ACTIVATE_UPDATE')self.skipWaiting();});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname))return;
 const clean=new URL(url);clean.search='';clean.hash='';
 const shell=request.mode==='navigate'&&(url.pathname===ROOT.pathname||url.pathname===new URL('index.html',ROOT).pathname);
 if(!shell&&!URLS.includes(clean.href))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);const hit=await cache.match(shell?new URL('index.html',ROOT).href:clean.href);if(hit)return hit;return fetch(request);})());
});
