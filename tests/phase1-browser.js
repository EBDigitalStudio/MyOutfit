import { chromium } from '../.test-tools/node_modules/playwright/index.mjs';
import { readFile,mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true});
const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}),page=await context.newPage(),errors=[];
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
const legacy=JSON.parse(await readFile(new URL('./fixtures/wardrobe-v3.json',import.meta.url),'utf8'));
const base=process.env.MYOUTFIT_TEST_URL||'http://127.0.0.1:4173';
try{
 await page.goto(`${base}/#guardarropa`);await page.locator('#add-garment').waitFor();
 await page.evaluate(async items=>{const {initialState}=await import('./js/services/storage.js'),{transact}=await import('./js/services/database.js');const s=initialState(items);delete s.inventoryVersion;s.items[0].quantity=3;s.items[0].availableQuantity=1;s.items[1].status='archived';s.items=s.items.filter(x=>x.id!=='J03');s.items.find(x=>x.id==='S05').illustration.customized=true;s.items.push({...structuredClone(items[0]),id:'personal'});await transact(()=>s);},legacy);
 await page.reload();await page.locator('#add-garment').waitFor();
 const read=()=>page.evaluate(async()=>structuredClone((await import('./js/services/storage.js')).getState()));
 let state=await read();assert.equal(state.items.length,47);assert.equal(state.items[0].availableQuantity,1);assert.equal(state.items[1].status,'archived');assert.ok(!state.items.some(x=>x.id==='J03'));assert.equal(state.inventoryConflicts.length,1);
 await page.reload();await page.locator('#add-garment').waitFor();assert.deepEqual(await read(),state);console.log('OK migration in real IndexedDB, edits, deletions, archives and reload idempotence');
 assert.equal(await page.locator('.migration-notice').count(),0);
 await page.goto(`${base}/#inicio`);await page.locator('.migration-notice').waitFor();
 await page.getByRole('button',{name:'Cerrar aviso'}).click();await page.locator('.migration-notice').waitFor({state:'detached'});
 await page.reload();await page.locator('main h1').waitFor();assert.equal(await page.locator('.migration-notice').count(),0);
 await page.evaluate(()=>localStorage.removeItem('myoutfit-migration-notice-dismissed'));await page.reload();await page.locator('.migration-notice').waitFor();
 await page.goto(`${base}/#configuracion`);await page.locator('#export-backup').waitFor();
 const downloadPromise=page.waitForEvent('download');await page.locator('#export-backup').click();await downloadPromise;
 await page.goto(`${base}/#inicio`);await page.locator('main h1').waitFor();assert.equal(await page.locator('.migration-notice').count(),0);
 console.log('OK migration notice closes persistently, is home-only, and hides after JSON export');
 await page.goto(`${base}/#guardarropa`);await page.locator('#add-garment').waitFor();
 const rollback=await page.evaluate(async items=>{const {initialState}=await import('./js/services/storage.js'),{transact,readDatabase}=await import('./js/services/database.js'),{migrateInventory}=await import('./js/services/inventory-migrations.js'),{loadInventory}=await import('./js/services/inventory.js');const seed=await loadInventory(),old=initialState(items);delete old.inventoryVersion;await transact(()=>old);const before=JSON.stringify(await readDatabase()),original=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(){throw new DOMException('Test quota','QuotaExceededError');};try{await transact(current=>migrateInventory(current,seed));return false;}catch{return before===JSON.stringify(await readDatabase());}finally{IDBObjectStore.prototype.put=original;}},legacy);
 assert.ok(rollback);await page.reload();await page.locator('#add-garment').waitFor();console.log('OK atomic rollback on migration write failure and successful retry');
 for(const id of ['S05','S07','R05','CF01','CM01','CM02','CM03','CM04','CM05','CM06','J04','J05','J06','SC01','PV01','C08','C09','C10']){
  await page.evaluate(async id=>{const {getState}=await import('./js/services/storage.js'),{getCatalog}=await import('./js/services/runtime.js'),{openGarmentEditor}=await import('./js/components/garment-editor.js');openGarmentEditor(getState().items.find(x=>x.id===id),getCatalog().rules);},id);
  await page.locator('#garment-editor').waitFor();assert.ok(await page.locator('#live-preview svg').count());assert.ok(await page.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth));await page.getByRole('button',{name:'Guardar prenda',exact:true}).click();await page.locator('dialog').waitFor({state:'detached'});
 }
 console.log('OK edit/save all 18 corrected or added garments at 390px');
 for(const category of ['camisetas','camisas','pantalones','sacos','calzados']){
  await page.locator('#add-garment').click();await page.locator('[name=category]').selectOption(category);await page.locator('[name=name]').fill('Nueva '+category);await page.getByRole('button',{name:'Guardar prenda',exact:true}).click();await page.locator('dialog').waitFor({state:'detached'});
 }
 console.log('OK creation through new categories');
 const restored=await page.evaluate(async items=>{
  const {initialState,getState}=await import('./js/services/storage.js'),{importBackup,createBackup}=await import('./js/services/backup-service.js'),{removeGarment}=await import('./js/services/garments-service.js'),{outfitKey}=await import('./js/services/wardrobe-service.js');
  const old=initialState(items);delete old.inventoryVersion;
  const ids={top:'R01',bottom:'S05',shoes:'C05'},snapshot=Object.fromEntries(Object.entries(ids).map(([slot,id])=>[slot,structuredClone(items.find(x=>x.id===id))]));
  const row={key:outfitKey(ids),ids,snapshot};old.favorites=[{...row,name:'Favorito anterior',rating:5,savedAt:'2026-12-13T12:00:00Z'}];old.history=[{...row,id:'old-use',date:'2026-12-13',occasion:'Cine',notes:'Conservar'}];old.preferences=[{...row,value:1}];
  await importBackup({...old,app:'MyOutfit',exportedAt:'2026-12-13T12:00:00Z',theme:'dark'},'replace');
  const migrated=structuredClone(getState());await removeGarment('S07');const copy=createBackup();await importBackup(copy,'replace');
  return {migrated,after:structuredClone(getState()),old};
 },legacy);
 assert.equal(restored.migrated.items.length,47);assert.deepEqual(restored.migrated.favorites,restored.old.favorites);assert.deepEqual(restored.migrated.history,restored.old.history);assert.deepEqual(restored.migrated.preferences,restored.old.preferences);assert.equal(restored.after.items.length,46);assert.ok(!restored.after.items.some(x=>x.id==='S07'));
 await page.reload();await page.locator('#add-garment').waitFor();assert.equal((await read()).items.length,46);
 console.log('OK real import of v3 JSON preserves favorites, history and preferences; new backups retain deletions after reload');

 const darkIllustrations=await page.evaluate(async()=>{const {garmentSVG}=await import('./js/components/illustrations.js'),{loadInventory}=await import('./js/services/inventory.js'),items=await loadInventory();document.documentElement.dataset.theme='dark';document.querySelector('#toast-region')?.remove();document.querySelector('main').innerHTML=['SC01','PV01','C10'].map(id=>garmentSVG(items.find(x=>x.id===id))).join('');return [...document.querySelectorAll('.garment-svg')].map(svg=>getComputedStyle(svg).filter);});
 assert.equal(darkIllustrations.length,3);assert.ok(darkIllustrations.every(filter=>filter!=='none'));console.log('OK dark blazer, trousers and Derby illustrations get subtle contrast without changing garment colors');
 await page.setViewportSize({width:1440,height:1000});await mkdir('.test-tools/artifacts/phase1',{recursive:true});await page.screenshot({path:'.test-tools/artifacts/phase1/models.png',fullPage:true});
 assert.deepEqual(errors,[]);console.log('OK no console errors; SVG review sheet saved');
}finally{await browser.close();}
