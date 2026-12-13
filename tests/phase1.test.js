import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { migrateInventory,NEW_IDS } from '../js/services/inventory-migrations.js';
import { validateGarment } from '../js/services/validation.js';
import { validateBackup } from '../js/services/backup-service.js';
import { initialState } from '../js/services/storage.js';
import { garmentSVG } from '../js/components/illustrations.js';
import { generateOutfits } from '../js/engine/outfit-generator.js';
const seed=JSON.parse(await readFile(new URL('../data/wardrobe.json',import.meta.url),'utf8'));
const old=JSON.parse(await readFile(new URL('./fixtures/wardrobe-v3.json',import.meta.url),'utf8'));
const legacy=()=>{const s=initialState(old);delete s.inventoryVersion;return s;};
test('migration v3 adds exactly 17 and retains personal data, idempotently',()=>{
 const state=legacy();state.settings.name='Personal';state.items[0].name='Edición';state.items[0].quantity=3;state.items[0].availableQuantity=1;
 state.items.push({...structuredClone(old[0]),id:'personal'});state.history=[{id:'kept'}];state.favorites=[{key:'kept'}];state.preferences=[{value:-1}];
 const result=migrateInventory(state,seed);assert.equal(result.items.length,48);assert.equal(result.items[0].name,'Edición');assert.equal(result.items[0].availableQuantity,1);assert.equal(result.settings.name,'Personal');assert.deepEqual(result.history,[{id:'kept'}]);assert.deepEqual(result.favorites,[{key:'kept'}]);assert.deepEqual(result.preferences,[{value:-1}]);
 const snapshot=structuredClone(result);assert.deepEqual(migrateInventory(result,seed),snapshot);
});
test('deletions, archives and conflicting new IDs are never restored or overwritten',()=>{
 const state=legacy();state.items=state.items.filter(x=>x.id!=='S05');state.items[0].status='archived';state.items.push({...structuredClone(seed.find(x=>x.id==='C08')),name:'Personal C08'});
 state.deletedBaseIds=['R05'];migrateInventory(state,seed);assert.ok(!state.items.some(x=>x.id==='S05'||x.id==='R05'));assert.equal(state.items[0].status,'archived');assert.equal(state.items.find(x=>x.id==='C08').name,'Personal C08');
 state.items=state.items.filter(x=>x.id!=='CM01');migrateInventory(state,seed);assert.ok(!state.items.some(x=>x.id==='CM01'));
});
test('S05 correction preserves user fields and previous customized design',()=>{
 const state=legacy(),s=state.items.find(x=>x.id==='S05');s.illustration.customized=true;s.customProfile=true;s.name='Mi short';s.status='archived';s.quantity=4;s.availableQuantity=2;const previous=structuredClone(s);
 migrateInventory(state,seed);assert.equal(s.primaryColor,'#293549');assert.equal(s.name,'Mi short');assert.equal(s.quantity,4);assert.equal(s.status,'archived');assert.deepEqual(state.inventoryConflicts[0].previous,previous);assert.equal(s.illustration.drawstring,false);
});
test('all new models validate and render without unsafe or missing SVG values',()=>{
 for(const item of seed){validateGarment(item);for(const customized of [false,true]){const svg=garmentSVG({...item,name:'<script>',illustration:{...item.illustration,customized}});assert.ok(!svg.includes('undefined')&&!svg.includes('<script>'));assert.ok(svg.includes('<title'));}}
 assert.equal(NEW_IDS.length,17);assert.notEqual(garmentSVG(seed.find(x=>x.id==='S05')),garmentSVG(seed.find(x=>x.id==='S07')));
 assert.equal(seed.find(x=>x.id==='SC01').layer,'outer');assert.equal(seed.find(x=>x.id==='SC01').suitId,seed.find(x=>x.id==='PV01').suitId);
});
test('old JSON backups remain valid and can migrate without losing snapshots',()=>{
 const backup={...legacy(),app:'MyOutfit',exportedAt:new Date().toISOString(),theme:'dark'};const result=migrateInventory(validateBackup(backup),seed);assert.equal(result.items.length,47);assert.equal(result.theme,'dark');assert.doesNotThrow(()=>validateBackup(result));
});
test('new engine categories have finite scores in every climate and conservative pairings',async()=>{
 const rules=JSON.parse(await readFile(new URL('../data/compatibility-rules.json',import.meta.url),'utf8'));
 for(const climate of Object.keys(rules.climates)){const result=generateOutfits(seed,[],rules,{minScore:0,climate});assert.ok(result.results.length>770);for(const row of result.results){assert.ok(Number.isFinite(row.score));assert.notEqual(row.garments.top.id,'SC01');if(row.garments.top.id==='CF01')assert.notEqual(row.garments.bottom.id,'PV01');}}
});
