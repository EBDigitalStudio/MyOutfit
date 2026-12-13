// Herramienta opcional de desarrollo; los PNG resultantes ya se incluyen en assets.
import { chromium } from '../.test-tools/node_modules/playwright/index.mjs';
import { readFile } from 'node:fs/promises';
const svg=await readFile('assets/icons/app-icon.svg','utf8');
const browser=await chromium.launch({channel:'chrome',headless:true});
try{const page=await browser.newPage();for(const [name,size] of [['icon-192',192],['icon-512',512],['icon-maskable-512',512],['apple-touch-icon',180]]){await page.setViewportSize({width:size,height:size});await page.setContent(`<style>html,body{margin:0;width:100%;height:100%}svg{width:100%;height:100%;display:block}</style>${svg}`);await page.screenshot({path:`assets/icons/${name}.png`});}}finally{await browser.close();}
