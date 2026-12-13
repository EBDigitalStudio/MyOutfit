import {chromium} from '../.test-tools/node_modules/playwright/index.mjs';
import {expect} from '../.test-tools/node_modules/playwright/test.mjs';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const browser=await chromium.launch({channel:'chrome',headless:true});
const context=await browser.newContext({viewport:{width:1280,height:900}}),page=await context.newPage(),errors=[];
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
const base=process.env.MYOUTFIT_TEST_URL||'http://127.0.0.1:4173/';
const go=async hash=>{await page.goto(base+'#'+hash);await page.locator('main h1').waitFor();};
const state=()=>page.evaluate(async()=>structuredClone((await import('./js/services/storage.js')).getState()));
let checks=0;const check=(v,msg)=>{assert.ok(v,msg);checks++;console.log('OK '+msg);};
await mkdir('.test-tools/artifacts/phase2',{recursive:true});
async function bounds(label){const value=await page.evaluate(()=>{const width=document.documentElement.clientWidth;const bad=[...document.querySelectorAll('.style-choice,.pin-slot,.result-card,.outfit-preview figure,dialog[open],.formal-hub,.engine-field,.style-choice small')].filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&(r.left<-.5||r.right>width+.5||el.scrollWidth>el.clientWidth+1);}).map(el=>el.className);return {overflow:document.documentElement.scrollWidth>width,bad};});assert.deepEqual(value,{overflow:false,bad:[]},label);checks++;}
try{
 await go('inicio');check(await page.locator('.style-choice').count()===4,'four visual style entries');await page.locator('.style-choice').filter({hasText:'Formal'}).click();await page.locator('#generator-form').waitFor();check(await page.locator('main h1').textContent()==='Atuendos formales','formal sector from home');
 check(await page.locator('.result-card').count()===2,'two complete TRAJE01 suits');check(await page.locator('.result-card').first().locator('figure').count()===4,'shirt and jacket have separate illustrations');check((await page.locator('.result-card').first().textContent()).includes('CM03'),'white shirt prioritized');
 await page.locator('[data-favorite="0"]').click();await expect.poll(async()=>(await state()).favorites.length).toBe(1);check((await state()).favorites[0].ids.outer==='SC01','four-slot favorite');
 await page.locator('#outfit-results [data-use="0"]').click();await page.locator('[name=date]').fill('2026-12-13');await page.getByRole('button',{name:'Guardar uso',exact:true}).click();await expect.poll(async()=>(await state()).history.length).toBe(1);check((await state()).history[0].snapshot.outer.id==='SC01','four-slot usage');
 await go('favoritos');await page.locator('[data-result="0"]').click();await page.locator('[data-replace=top]').click();await page.locator('#generator-form').waitFor();check((await page.locator('[data-select-slot=outer]').textContent()).includes('SC01')||(await page.locator('[data-select-slot=outer]').textContent()).includes('Saco negro'),'favorite substitution preserves outer');
 await go('historial');await page.locator('[data-edit-usage="0"]').click();await page.locator('[data-usage-slot=outer]').click();await page.locator('#unpin').click();await page.getByRole('button',{name:'Guardar uso',exact:true}).click();await expect.poll(async()=>Boolean((await state()).history[0].ids.outer)).toBe(false);check((await state()).history.length===1,'history can remove optional outer without duplicating usage');
 await go('generador?mainStyle=Formal&top=CM03&bottom=S06&shoes=C09&outerMode=none&minScore=0');check(await page.locator('.result-card').count()===0,'formal conflict blocks incompatible pinned selection');await page.locator('#evaluate-separately').click();check(await page.locator('.result-card').count()===1,'explicit separate evaluation');check((await page.locator('.result-card').textContent()).includes('no recomendada'),'separate evaluation warning');
 await go('generador?mainStyle=Smart%20casual&season=Verano&occasion=Cena&top=CM01&bottom=S05&shoes=C08&outerMode=none');check(await page.locator('.result-card').count()===1,'smart casual + summer + dinner combined');
 await go('generador?mainStyle=Formal&outer=SC01');await page.locator('[data-select-slot=outer]').click();await page.locator('#unpin').click();check(await page.locator('[name=outerMode]').inputValue()==='none','selector explicitly removes jacket');check(await page.locator('.result-card .has-outer').count()===0,'no jacket after removal');
 const backupCheck=await page.evaluate(async()=>{const {createBackup,validateBackup,importBackup}=await import('./js/services/backup-service.js'),{getState}=await import('./js/services/storage.js');const b=validateBackup(createBackup());await importBackup(b,'replace');return getState().favorites[0].ids.outer==='SC01'&&getState().history.length===1;});check(backupCheck,'four-slot backup roundtrip');
 await page.reload();await page.locator('#generator-form').waitFor();check((await state()).favorites[0].ids.outer==='SC01','four-slot data survives reload');
 for(const width of [320,375,390,393,414,430]){
  await page.setViewportSize({width,height:844});
  for(const theme of ['light','dark']){
   await page.emulateMedia({colorScheme:theme});await go('inicio');await bounds(`${width}/${theme}/home`);
   await page.locator('.occasion-shortcuts summary').click();await bounds(`${width}/${theme}/occasions`);
   await go('generador?sector=formal&mainStyle=Formal&formalMode=suit');await bounds(`${width}/${theme}/formal`);
   await page.locator('[data-result="0"]').click();await bounds(`${width}/${theme}/four-piece-detail`);check(await page.locator('dialog figure').count()===4,`${width}/${theme}/four illustrations`);
   if(width===320||width===390)await page.screenshot({path:`.test-tools/artifacts/phase2/detail-${width}-${theme}.png`});
   await page.keyboard.press('Escape');await page.locator('dialog').waitFor({state:'detached'});await page.locator('[data-select-slot=outer]').click();await bounds(`${width}/${theme}/outer-selector`);await page.keyboard.press('Escape');await page.locator('dialog').waitFor({state:'detached'});
   await go('guardarropa');await page.locator('#add-garment').click();await page.locator('[name=category]').selectOption('sacos');await bounds(`${width}/${theme}/editor`);await page.keyboard.press('Escape');await page.locator('dialog').waitFor({state:'detached'});
   if(width===390){await go('inicio');await page.screenshot({path:`.test-tools/artifacts/phase2/home-${theme}.png`,fullPage:true});}
  }
  console.log(`Responsive advanced ${width}px both themes OK`);
 }
 await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));await context.setOffline(true);await go('generador?sector=formal&mainStyle=Formal&formalMode=suit');check(await page.locator('.result-card').count()===2,'formal sector works offline');await go('favoritos');check(await page.locator('.result-card .has-outer').count()===1,'four-slot favorite offline');await context.setOffline(false);
 assert.deepEqual(errors,[]);console.log(`RESULTADO: ${checks} comprobaciones fase 2 aprobadas; sin errores de consola.`);
}finally{await browser.close();}
