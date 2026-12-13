// Actualizar VERSION al publicar cambios. Este generador es opcional: sw.js se publica listo.
import { readdir, writeFile } from 'node:fs/promises';
const VERSION='4.0.0';
async function walk(dir){const entries=await readdir(dir,{withFileTypes:true});const nested=await Promise.all(entries.map(item=>item.isDirectory()?walk(`${dir}/${item.name}`):`${dir}/${item.name}`));return nested.flat();}
const files=['index.html','manifest.json',...(await Promise.all(['css','js','data','assets'].map(walk))).flat()].sort();
const source=`const VERSION=${JSON.stringify(VERSION)};
const PREFIX='myoutfit:'+encodeURIComponent(self.registration.scope)+':';
const CACHE=PREFIX+VERSION;
const FILES=${JSON.stringify(files,null,2)};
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
`;
await writeFile('sw.js',source);console.log(`${files.length} recursos locales incluidos en sw.js`);
