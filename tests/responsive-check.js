// Ejecutar con el servidor local activo. MYOUTFIT_BROWSER=webkit habilita WebKit.
import { chromium, webkit } from '../.test-tools/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const engine=process.env.MYOUTFIT_BROWSER || 'chrome';
const browser=await (engine==='webkit'?webkit:chromium).launch(engine==='webkit'?{headless:true}:{channel:'chrome',headless:true});
const base=process.env.MYOUTFIT_TEST_URL || 'http://127.0.0.1:4173';
const widths=[320,360,375,390,393,414,430,768,1280];
const routes=['inicio','guardarropa','generador','favoritos','historial','estadisticas','configuracion'];
const artifacts='.test-tools/artifacts/responsive';
await mkdir(artifacts,{recursive:true});
let checked=0;
try {
 for(const width of widths){
  const context=await browser.newContext({viewport:{width,height:844},isMobile:width<1000,hasTouch:width<1000,deviceScaleFactor:1});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  async function verifyDates(selector,columns){
   const grid=page.locator(selector);
   for(const theme of ['light','dark']){
    await page.emulateMedia({colorScheme:theme});
    for(const date of ['','2026-01-10']){
     for(const input of await grid.locator('input[type=date]').all())await input.fill(date);
     const {boxes,gap,aligned}=await grid.evaluate(el=>{
      const fields=[...el.querySelectorAll('input,select')];
      const boxes=fields.map(field=>field.getBoundingClientRect().toJSON());
      const aligned=fields.every((field,i)=>{
       const label=field.parentElement.getBoundingClientRect();
       return Math.abs(boxes[i].left-label.left)<1&&Math.abs(boxes[i].right-label.right)<1;
      });
      return {boxes,aligned,gap:parseFloat(getComputedStyle(el).columnGap)};
     });
     const label=JSON.stringify({width,selector,theme,date,boxes});
     assert.ok(aligned&&gap>0,label);
     assert.equal(boxes.length,selector.startsWith('#history-content')?4:2);
     for(const [i,box] of boxes.entries()){
      assert.ok(box.left>=0&&box.right<=width&&Math.abs(box.width-boxes[0].width)<1&&box.height===boxes[0].height,label);
      if(i%columns)assert.ok(box.top===boxes[i-1].top&&Math.abs(box.left-boxes[i-1].right-gap)<1,label);
      if(i>=columns)assert.ok(box.top>boxes[i-columns].bottom&&box.left===boxes[i-columns].left,label);
     }
     checked++;
    }
   }
  }
  async function verify(label){
   const metrics=await page.evaluate(()=>{
    const client=document.documentElement.clientWidth;
    const outside=[...document.querySelectorAll('body *')].filter(el=>el instanceof HTMLElement || el instanceof SVGSVGElement).filter(el=>{
     const box=el.getBoundingClientRect();return box.width>0&&(box.left<-.5||box.right>client+.5);
    }).map(el=>`${el.tagName}.${el.getAttribute('class')||''}`);
    const clipped=[...document.querySelectorAll('.featured-outfit,.outfit-piece,.quick-card,.summary-card,.garment-card,.result-card,.pin-slot,.selector-item,.large-empty,dialog')].filter(el=>el.clientWidth>0&&el.scrollWidth>el.clientWidth+1).map(el=>el.className);
    const hero=document.querySelector('.featured-outfit')?.getBoundingClientRect();
    const heroOutside=hero?[...document.querySelectorAll('.outfit-piece,.outfit-piece .garment-svg')].some(el=>{const box=el.getBoundingClientRect();return box.left<hero.left-.5||box.right>hero.right+.5||box.top<hero.top-.5||box.bottom>hero.bottom+.5;}):false;
    return {client,scroll:document.documentElement.scrollWidth,outside,clipped,heroOutside};
   });
   assert.equal(metrics.client,width,`${label}: ancho de viewport inesperado`);
   assert.ok(metrics.scroll<=metrics.client,`${label}: ${JSON.stringify(metrics)}`);
   assert.deepEqual(metrics.outside,[],`${label}: elementos fuera del viewport`);
   assert.deepEqual(metrics.clipped,[],`${label}: contenido interno recortado`);
   assert.equal(metrics.heroOutside,false,`${label}: ilustración fuera de la tarjeta`);
   checked++;
  }
  const testedRoutes=width<=430?routes:['generador','historial'];
  for(const theme of ['light','dark']){
   await page.emulateMedia({colorScheme:theme});
   for(const route of testedRoutes){
    await page.goto(`${base}/#${route}`);await page.locator('main h1').waitFor();
    await verify(`${width}/${theme}/${route}`);
    if(theme==='light'&&(width===375||route==='inicio'))await page.screenshot({path:`${artifacts}/${engine}-${width}-${route}.png`,fullPage:true});
   }
  }
  await page.goto(`${base}/#generador`);await page.locator('#generator-form').waitFor();
  for(const slot of ['bottom','shoes','outer','top']){
   const trigger=page.locator(`[data-select-slot="${slot}"]`);
   await trigger.focus();
   await trigger.press('Enter');
   assert.ok(await page.locator('.selector-dialog').evaluate(el=>el.contains(document.activeElement)&&!document.activeElement.matches('input')));
   if(slot==='top')break;
   await page.keyboard.press('Escape');
   await page.locator('dialog').waitFor({state:'detached'});
   assert.ok(await trigger.evaluate(el=>el===document.activeElement));
  }
  await verify(`${width}/selector`);
  if(width===320)await page.screenshot({path:`${artifacts}/${engine}-${width}-selector.png`});
  await page.locator('[data-pick=PL10]').click();await verify(`${width}/prenda-fijada`);
  await page.locator('[data-result="0"]').click();await verify(`${width}/detalle-outfit`);
  await page.keyboard.press('Escape');
  await page.locator('dialog').waitFor({state:'detached'});
  await page.locator('[data-use="0"]').click();
  await verifyDates('#usage-form .form-grid',width===320?1:2);
  await page.getByRole('button',{name:'Guardar uso',exact:true}).click();
  await page.locator('#usage-form').waitFor({state:'detached'});
  await page.goto(`${base}/#historial`);
  await page.locator('.history-entry').waitFor();
  await page.locator('.history-entry figcaption span').last().evaluate(el=>el.textContent='P'.repeat(80));
  for(const theme of ['light','dark']){
   await page.emulateMedia({colorScheme:theme});
   await verify(`${width}/${theme}/historial-con-datos`);
  }
  await verifyDates('#history-content .library-filters',width>=1280?4:2);
  const count=()=>page.locator('#history-count').textContent();
  assert.equal(await count(),'1 uso registrado');
  await page.locator('[name=start]').fill('2026-01-11');
  assert.equal(await count(),'0 usos registrados');
  await page.locator('[name=start]').fill('2026-01-10');
  await page.locator('[name=end]').fill('2026-01-10');
  assert.equal(await count(),'1 uso registrado');
  await page.locator('[data-edit-usage="0"]').click();
  await verifyDates('#usage-form .form-grid',width===320?1:2);
  await page.locator('#usage-form [data-cancel]').click();
  await page.goto(`${base}/#estadisticas`);
  await page.locator('#stats-start').waitFor();
  await verifyDates('.real-statistics .library-filters',2);
  await page.goto(`${base}/#guardarropa`);await page.locator('.garment-card').first().click();await verify(`${width}/detalle-prenda`);
  assert.deepEqual(errors,[],'Errores JavaScript');
  console.log(`${engine}: ${width}px, ${testedRoutes.length} secciones en ambos temas y pruebas interactivas OK`);
  await context.close();
 }
 console.log(`${checked} estados responsive aprobados; scrollWidth <= clientWidth, sin elementos fuera de pantalla ni recortes internos.`);
} finally {await browser.close();}
