import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {generateOutfits,replacementFilters,surpriseOutfit} from '../js/engine/outfit-generator.js';
import {outfitKey,theoreticalCombinations,contextConflict} from '../js/engine/outfit-structure.js';
import {validateCurated} from '../js/services/wardrobe-service.js';
import {evaluateOutfit} from '../js/engine/scoring.js';
import {snapshotOutfit,resolveOutfit} from '../js/services/outfits-service.js';
import {validateBackup} from '../js/services/backup-service.js';
import {initialState} from '../js/services/storage.js';
import {usageByGarment} from '../js/services/statistics-service.js';
const load=async name=>JSON.parse(await readFile(new URL(name,import.meta.url),'utf8'));
const [items,curated,rules,old]=await Promise.all(['../data/wardrobe.json','../data/curated-outfits.json','../data/compatibility-rules.json','./fixtures/curated-v3.json'].map(load));
const generate=f=>generateOutfits(items,curated,rules,{minScore:0,...f});
const outfit=(top,bottom,shoes,outer)=>Object.fromEntries(Object.entries({top,bottom,shoes,outer}).filter(([,id])=>id).map(([slot,id])=>[slot,items.find(x=>x.id===id)]));
test('47 garments, exact unchanged 52 originals and 30 unique valid additions',()=>{
 assert.equal(items.length,47);assert.deepEqual(curated.slice(0,52),old);assert.equal(validateCurated(curated,items).length,82);assert.equal(new Set(curated.map(outfitKey)).size,82);assert.deepEqual(curated.slice(52).map(x=>Number(x.number)),Array.from({length:30},(_,i)=>i+53));assert.equal(generate({originalsOnly:true}).results.length,82);
 assert.equal(outfitKey(curated[0]),JSON.stringify([curated[0].top,curated[0].bottom,curated[0].shoes]));assert.notEqual(outfitKey(curated[77]),outfitKey(curated[79]));
});
test('formal strict remains formal across heat, occasions and score threshold',()=>{
 for(const context of [{mainStyle:'Formal'},{occasion:'Evento formal'},{mainStyle:'Formal',climate:'Mucho calor',season:'Verano'},{eventLevel:'formal',occasion:'Oficina'}]){
  const result=generate(context);assert.ok(result.results.length>=2);for(const row of result.results){assert.ok(['CM03','CM06'].includes(row.garments.top.id));assert.equal(row.garments.bottom.id,'PV01');assert.equal(row.garments.shoes.id,'C10');assert.equal(contextConflict(row.garments,context),'');}
 }
});
test('complete suit uses TRAJE01 and white shirt ranks first for formal event',()=>{
 const result=generate({mainStyle:'Formal',formalMode:'suit',occasion:'Evento formal'});assert.equal(result.results.length,2);assert.equal(result.results[0].garments.top.id,'CM03');for(const row of result.results){assert.equal(row.garments.outer.suitId,row.garments.bottom.suitId);assert.equal(row.garments.outer.suitId,'TRAJE01');assert.ok(row.score>=85);assert.equal(row.colors.pairs.length,6);}
 assert.ok(generate({mainStyle:'Formal',outerMode:'none'}).results.every(x=>!x.garments.outer));
 assert.ok(generate({mainStyle:'Smart casual',top:'CM02',bottom:'J05',shoes:'C08',outer:'SC01'}).results.length);
});
test('simultaneous casual, smart, summer, occasion and secondary style',()=>{
 const smart=generate({mainStyle:'Smart casual',season:'Verano',occasion:'Cena',top:'CM01',bottom:'S05',shoes:'C08',outerMode:'none'}).results[0];assert.ok(smart.score>=85);assert.equal(smart.mainStyle,'Smart casual');
 const sporty=generate({mainStyle:'Casual',style:'Deportivo',top:'CF01',bottom:'J06',shoes:'C02',outerMode:'none'}).results[0];assert.ok(sporty.score>=80);
 const contexts=[{mainStyle:'Casual',occasion:'Cine',season:'Verano'},{mainStyle:'Smart casual',occasion:'Oficina'},{mainStyle:'Casual',occasion:'Cita'}];for(const c of contexts)assert.ok(generate(c).results.length);
 const legacy=generate({style:'Casual elegante',top:'CM01',bottom:'S05',shoes:'C08',outerMode:'none'}).results[0];assert.equal(legacy.mainStyle,'Smart casual');
});
test('pinned conflict never substitutes, separate evaluation stays low and out of surprise',()=>{
 const filters={mainStyle:'Formal',top:'CM03',bottom:'S06',shoes:'C09',outerMode:'none'};const result=generate(filters);assert.equal(result.results.length,0);assert.ok(result.conflicts.length);
 const separate=generate({...filters,evaluateSeparately:true}).results;assert.equal(separate.length,1);assert.equal(separate[0].garments.bottom.id,'S06');assert.ok(separate[0].score<40);assert.equal(surpriseOutfit(separate),null);
 assert.equal(generate({outer:'SC01',outerMode:'none'}).results.length,0);
});
test('replacement changes one position only, including adding/removing outer',()=>{
 const result=generate({formalMode:'suit'}).results[0];const f=replacementFilters(result,'top',{mainStyle:'Formal'});assert.equal(f.outer,'SC01');assert.equal(f.bottom,'PV01');assert.equal(f.shoes,'C10');assert.equal(f.top,'');
 const without=generate({mainStyle:'Formal',outerMode:'none'}).results[0];assert.equal(replacementFilters(without,'shoes').outerMode,'none');assert.equal(replacementFilters(result,'outer').outerMode,'auto');assert.equal(replacementFilters(result,'outer').top,result.garments.top.id);
});
test('four-slot snapshots, old backups, missing outer and usage counters roundtrip',()=>{
 const result=generate({formalMode:'suit'}).results[0],snapshot=snapshotOutfit(result),state=initialState(items);
 state.favorites=[{...snapshot,name:'Traje',rating:5,savedAt:'2026-12-13T12:00:00Z'}];state.history=[{...snapshot,id:'suit-use',date:'2026-12-13',occasion:'Evento formal',notes:''}];state.preferences=[{...snapshot,value:1}];
 const backup={app:'MyOutfit',exportedAt:'2026-12-13T12:00:00Z',theme:'system',...state};assert.doesNotThrow(()=>validateBackup(backup));assert.equal(usageByGarment(state.history).get('SC01').timesWorn,1);
 assert.equal(resolveOutfit(snapshot,items.filter(x=>x.id!=='SC01')).outer.id,'SC01');
 const bad=structuredClone(backup);bad.favorites[0].ids.outer='PV01';assert.throws(()=>validateBackup(bad));
 const classic=snapshotOutfit({garments:outfit('R01','J01','C05')});assert.equal(classic.key,'["R01","J01","C05"]');assert.equal(Object.keys(classic.ids).length,3);
});
test('theoretical structural count equals unrestricted generation, reacts to archives and avoids blind multiplication',()=>{
 const result=generate({});assert.equal(theoreticalCombinations(items),result.theoreticalCount);assert.equal(new Set(result.results.map(x=>x.key)).size,result.results.length);assert.ok(result.results.some(x=>x.garments.outer));assert.ok(result.results.some(x=>!x.garments.outer));
 const archived=items.map(x=>x.id==='SC01'?{...x,status:'archived'}:x);assert.ok(theoreticalCombinations(archived)<theoreticalCombinations(items));assert.ok(theoreticalCombinations(items)<22*16*8*2);
});
test('weights remain 40/25/20/10/5, finite scores and garment-grounded constraints',()=>{
 const result=evaluateOutfit(outfit('CM03','PV01','C10','SC01'),{mainStyle:'Formal',occasion:'Evento formal',climate:'Templado',hour:'Día'},rules);assert.deepEqual(result.breakdown.map(x=>x.weight),[.4,.25,.2,.1,.05]);
 for(const row of generate({}).results)assert.ok(Number.isFinite(row.score)&&row.score>=0&&row.score<=100);
});
