import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { initialState } from '../js/services/storage.js';
import { validateGarment, validateSettings } from '../js/services/validation.js';
import { validateBackup, mergeBackup } from '../js/services/backup-service.js';
import { usageByGarment, statistics, isAvailable } from '../js/services/statistics-service.js';
import { generateOutfits } from '../js/engine/outfit-generator.js';
import { evaluateOutfit } from '../js/engine/scoring.js';
import { outfitKey } from '../js/services/wardrobe-service.js';
import { customGarmentSVG } from '../js/components/custom-illustration.js';
const load=async file=>JSON.parse(await readFile(new URL(`${file==='wardrobe.json'?'./fixtures/wardrobe-v3.json':file==='curated-outfits.json'?'./fixtures/curated-v3.json':'../data/'+file}`,import.meta.url),'utf8'));
const [items,curated,rules]=await Promise.all(['wardrobe.json','curated-outfits.json','compatibility-rules.json'].map(load));
const state=initialState(items),garments={top:items.find(x=>x.id==='R01'),bottom:items.find(x=>x.id==='S02'),shoes:items.find(x=>x.id==='C05')};
const outfit={key:outfitKey(garments),ids:{top:'R01',bottom:'S02',shoes:'C05'},snapshot:garments};
const usage={...outfit,id:'usage-1',date:'2026-12-13',occasion:'Cine',notes:''};
const backup=()=>({app:'MyOutfit',schemaVersion:1,exportedAt:'2026-12-13T12:00:00Z',...structuredClone(state),theme:'system'});
test('validación de cantidades y modelos, disponibilidad parcial',()=>{
 assert.equal(isAvailable({...items[0],quantity:3,availableQuantity:2,status:'laundry'}),true);
 assert.equal(isAvailable({...items[0],quantity:3,availableQuantity:0}),false);
 assert.equal(isAvailable({...items[0],quantity:0,availableQuantity:null}),false);
 assert.equal(isAvailable({...items[0],quantity:3,availableQuantity:2,status:'archived'}),false);
 assert.throws(()=>validateGarment({...items[0],quantity:1,availableQuantity:2}));
 assert.throws(()=>validateGarment({...items[0],quantity:null,availableQuantity:2}));
 assert.throws(()=>validateGarment({...items[0],illustration:{...items[0].illustration,model:'<script>'}}));
 assert.throws(()=>validateSettings({...state.settings,pageSize:999}));
});
test('el historial es la única fuente de contadores y se recalcula tras correcciones',()=>{
 const history=[usage,{...usage,id:'usage-2',date:'2026-12-10'}];
 assert.deepEqual(usageByGarment(history).get('R01'),{timesWorn:2,lastWornAt:'2026-12-13'});
 assert.equal(usageByGarment(history.slice(1)).get('R01').lastWornAt,'2026-12-10');
 assert.equal(usageByGarment([]).size,0);
 const stats=statistics({...state,history});assert.equal(stats.usageCount,2);assert.equal(stats.uniqueOutfits,1);assert.equal(stats.total,30);assert.equal(stats.combinations,770);assert.equal(stats.unknownQuantities,30);
 assert.equal(statistics({...state,history},'2026-12-12').usageCount,1);
});
test('evitar recientes excluye el outfit completo y respeta límites por día',()=>{
 const args={top:'R01',minScore:0,history:[usage],avoidRecent:true,recentDays:7,today:'2026-12-13'};
 const results=generateOutfits(items,curated,rules,args).results;assert.equal(results.length,54);assert.ok(results.every(row=>row.key!==usage.key));
 assert.equal(generateOutfits(items,curated,rules,{...args,today:'2026-12-20'}).results.length,55);
 assert.equal(generateOutfits(items,curated,rules,{...args,bottom:'S02',shoes:'C05'}).results.length,0);
 assert.equal(generateOutfits(items,curated,rules,{...args,history:[]}).results.length,55);
});
test('preferencias moderadas, sin sustituir restricciones; menor uso primero',()=>{
 const liked=evaluateOutfit(garments,{preferences:[{...outfit,value:1}]},rules).score;
 const disliked=evaluateOutfit(garments,{preferences:[{...outfit,value:-1}]},rules).score;
 assert.ok(liked>disliked&&liked-disliked<=4);
 assert.equal(generateOutfits(items,curated,rules,{top:'R01',topCategory:'polos',preferences:[{...outfit,value:1}]}).results.length,0);
 const result=generateOutfits(items,curated,rules,{minScore:0,sort:'usage',history:[usage]}).results;
 assert.ok(!Object.values(result[0].garments).some(item=>Object.values(usage.ids).includes(item.id)));
});
test('backup íntegro, referencias conservadas y combinación sin duplicados',()=>{
 const data=backup();data.favorites=[{...outfit,savedAt:'2026-12-13T12:00:00Z',name:'Mi favorito',rating:5}];data.history=[usage];
 assert.equal(validateBackup(data).items.length,30);
 data.items=data.items.filter(item=>item.id!=='R01');assert.doesNotThrow(()=>validateBackup(data));
 const merged=mergeBackup(state,data);assert.equal(merged.items.length,30);assert.equal(merged.favorites.length,1);assert.equal(mergeBackup(merged,data).history.length,1);
 const bad=structuredClone(data);bad.history[0].ids.top='missing';assert.throws(()=>validateBackup(bad));
});
test('importación rechaza versiones, duplicados, fechas y datos maliciosos antes de escribir',()=>{
 assert.throws(()=>validateBackup({...backup(),schemaVersion:999}));
 const duplicated=backup();duplicated.items.push(duplicated.items[0]);assert.throws(()=>validateBackup(duplicated));
 const wrongDate=backup();wrongDate.history=[{...usage,date:'2026-02-31'}];assert.throws(()=>validateBackup(wrongDate));
 const malicious=JSON.parse(JSON.stringify(backup()));malicious['__proto__']={polluted:true};assert.throws(()=>validateBackup(malicious));
 const hex=backup();hex.items[0].primaryColor='red" onload="alert(1)';assert.throws(()=>validateBackup(hex));
});
test('SVG personalizado sigue escapando textos y admite los modelos existentes',()=>{
 for(const item of items){const svg=customGarmentSVG({...item,name:'<script>alert(1)</script>',illustration:{...item.illustration,customized:true,buttons:true,pockets:true,seams:true}});assert.ok(svg.startsWith('<svg'));assert.ok(!svg.includes('<script>'));assert.ok(!svg.includes('undefined'));}
});
