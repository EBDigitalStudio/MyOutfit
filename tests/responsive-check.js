// Ejecutar con el servidor local activo. MYOUTFIT_BROWSER=webkit habilita WebKit.
import { chromium, webkit } from '../.test-tools/node_modules/playwright/index.mjs';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
const engine=process.env.MYOUTFIT_BROWSER || 'chrome';
const browser=await (engine==='webkit'?webkit:chromium).launch(engine==='webkit'?{headless:true}:{channel:'chrome',headless:true});
const base=process.env.MYOUTFIT_TEST_URL || 'http://127.0.0.1:4173';
const widths=[320,375,390,393,414,430];
const routes=['inicio','guardarropa','generador','favoritos','historial','estadisticas','configuracion'];
const artifacts='.test-tools/artifacts/responsive';
await mkdir(artifacts,{recursive:true});
let checked=0;
try {
 for(const width of widths){
  const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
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
  for(const theme of ['light','dark']){
   await page.emulateMedia({colorScheme:theme});
   for(const route of routes){
    await page.goto(`${base}/#${route}`);await page.locator('main h1').waitFor();
    await verify(`${width}/${theme}/${route}`);
    if(theme==='light'&&(width===375||route==='inicio'))await page.screenshot({path:`${artifacts}/${engine}-${width}-${route}.png`,fullPage:true});
   }
  }
  await page.goto(`${base}/#generador`);await page.locator('#generator-form').waitFor();
  await page.locator('[data-select-slot=top]').click();await verify(`${width}/selector`);
  if(width===320)await page.screenshot({path:`${artifacts}/${engine}-${width}-selector.png`});
  await page.locator('[data-pick=PL10]').click();await verify(`${width}/prenda-fijada`);
  await page.locator('[data-result="0"]').click();await verify(`${width}/detalle-outfit`);
  await page.keyboard.press('Escape');
  await page.goto(`${base}/#guardarropa`);await page.locator('.garment-card').first().click();await verify(`${width}/detalle-prenda`);
  assert.deepEqual(errors,[],'Errores JavaScript');
  console.log(`${engine}: ${width}px, 7 secciones en ambos temas + 4 estados interactivos OK`);
  await context.close();
 }
 console.log(`${checked} estados responsive aprobados; scrollWidth <= clientWidth, sin elementos fuera de pantalla ni recortes internos.`);
} finally {await browser.close();}
