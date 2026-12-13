import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { generateOutfits, replacementFilters, surpriseOutfit, shuffleOutfits } from '../js/engine/outfit-generator.js';
import { validateCurated, outfitKey } from '../js/services/wardrobe-service.js';
import { evaluateOutfit, classification } from '../js/engine/scoring.js';
import { styleProfile } from '../js/engine/style-compatibility.js';
import { familyOf, colorPair } from '../js/engine/color-compatibility.js';
import { explainOutfit } from '../js/engine/explanations.js';
const read=async file=>JSON.parse(await readFile(new URL(`${file==='wardrobe.json'?'./fixtures/wardrobe-v3.json':file==='curated-outfits.json'?'./fixtures/curated-v3.json':'../data/'+file}`,import.meta.url),'utf8'));
const [items,curated,rules]=await Promise.all(['wardrobe.json','curated-outfits.json','compatibility-rules.json'].map(read));
const generate=(filters={})=>generateOutfits(items,curated,rules,{minScore:0,...filters});
const all=generate();
test('producto cartesiano: 770 combinaciones únicas, sin límite codificado',()=>{
 assert.equal(all.results.length,770);assert.equal(all.theoreticalCount,770);assert.equal(new Set(all.results.map(item=>item.key)).size,770);
 const extra={...items[0],id:'R05'};
 assert.equal(generateOutfits([...items,extra],curated,rules,{minScore:0}).results.length,825);
 const archived=items.map(item=>item.id==='R01'?{...item,status:'archived'}:item);
 assert.equal(generateOutfits(archived,curated,rules,{minScore:0,availableOnly:false}).results.length,715);
});
test('52 originales exactos: válidos, únicos y distribución 25/16/11',()=>{
 assert.equal(validateCurated(curated,items).length,52);
 assert.equal(new Set(curated.map(outfitKey)).size,52);
 assert.deepEqual(curated.map(row=>row.number),Array.from({length:52},(_,i)=>String(i+1).padStart(2,'0')));
 const counts={shorts:0,jeans:0,joggers:0};for(const row of curated) counts[items.find(item=>item.id===row.bottom).category]++;
 assert.deepEqual(counts,{shorts:25,jeans:16,joggers:11});
 assert.deepEqual(curated[0],{number:'01',top:'R03',bottom:'S02',shoes:'C05'});
 assert.deepEqual(curated[51],{number:'52',top:'PL10',bottom:'P02',shoes:'C05'});
 assert.equal(all.results.filter(item=>item.originalNumber).length,52);
 assert.throws(()=>validateCurated([...curated,curated[0]],items));
 assert.throws(()=>validateCurated([{number:'01',top:'C01',bottom:'S01',shoes:'C05'}],items));
});
test('fijar R01: 55; R01+C05: 11; fijar las tres: 1',()=>{
 assert.equal(generate({top:'R01'}).eligibleCount,55);
 assert.equal(generate({top:'R01',shoes:'C05'}).eligibleCount,11);
 const result=generate({top:'R01',bottom:'J02',shoes:'C05',minScore:100});
 assert.equal(result.results.length,1);assert.equal(result.eligibleCount,1);
 assert.equal(result.results[0].key,outfitKey({top:'R01',bottom:'J02',shoes:'C05'}));
 assert.equal(result.results[0].belowMinimum,true);
});
test('restricciones estrictas: nunca sustituye IDs, categorías ni colores',()=>{
 assert.ok(generate({top:'R01'}).results.every(item=>item.garments.top.id==='R01'));
 assert.equal(generate({top:'R01',topCategory:'polos'}).results.length,0);
 assert.equal(generate({top:'NO-EXISTE'}).results.length,0);
 assert.equal(generate({top:'R01',topColor:'blanco'}).results.length,0);
 assert.equal(generate({top:'R01',bottom:'J02',shoes:'C05',bottomColor:'azul'}).results.length,0);
 const filtered=generate({topCategory:'polos',bottomCategory:'jeans',topColor:'blanco',shoesColor:'blanco'});
 assert.equal(filtered.results.length,3);assert.ok(filtered.results.every(r=>r.garments.top.id==='PL10'&&r.garments.shoes.id==='C05'));
});
test('disponibilidad: null permitido; cero y estados no disponibles excluidos',()=>{
 const changed=items.map(item=>item.id==='R01'?{...item,availableQuantity:0}:item);
 assert.equal(generateOutfits(changed,curated,rules,{top:'R01',minScore:0}).results.length,0);
 assert.equal(generateOutfits(changed,curated,rules,{top:'R01',minScore:0,availableOnly:false}).results.length,55);
 for(const status of ['laundry','unavailable','archived']) {
  const modified=items.map(item=>item.id==='R01'?{...item,status}:item);
  assert.equal(generateOutfits(modified,curated,rules,{top:'R01',minScore:0}).results.length,0);
 }
});
test('puntuaciones acotadas, reproducibles y orden estable incluso en empates',()=>{
 const again=generate();assert.deepEqual(all.results,again.results);
 assert.ok(all.results.every(item=>Number.isInteger(item.score)&&item.score>=0&&item.score<=100));
 for(let i=1;i<all.results.length;i++){const a=all.results[i-1],b=all.results[i];assert.ok(a.score>b.score||(a.score===b.score&&a.key<b.key));}
 assert.deepEqual(generateOutfits([...items].reverse(),curated,rules,{minScore:0}).results.map(x=>x.key),all.results.map(x=>x.key));
});
test('contextos ausentes excluyen pesos; todos activos respetan 40/25/20/10/5',()=>{
 const outfit=all.results[0].garments;
 const neutral=evaluateOutfit(outfit,{},rules);
 assert.equal(neutral.breakdown.length,1);assert.equal(neutral.breakdown[0].weight,1);assert.equal(neutral.score,Math.round(neutral.colors.score));
 assert.deepEqual(evaluateOutfit(outfit,{climate:'',style:'',occasion:'',hour:''},rules),neutral);
 const active=evaluateOutfit(outfit,{style:'Casual',occasion:'Cine',climate:'Cálido',hour:'Día'},rules);
 assert.deepEqual(active.breakdown.map(x=>x.weight),[.4,.25,.2,.1,.05]);
 const partial=evaluateOutfit(outfit,{occasion:'Cita'},rules);assert.equal(partial.breakdown.length,2);assert.equal(partial.breakdown[0].weight,40/65);
});
test('preferencias contextualizan sin excluir combinaciones',()=>{
 for(const context of [{occasion:'Restaurante',style:'Casual elegante',climate:'Fresco',hour:'Noche'},{occasion:'Actividad deportiva',style:'Deportivo',climate:'Mucho calor',hour:'Día'}]){
  const result=generate(context);assert.equal(result.results.length,770);assert.ok(result.results.every(x=>x.score>=0&&x.score<=100));
 }
});
test('se pueden consultar las 52 recomendaciones originales sin alterar su número',()=>{
 const results=generate({originalsOnly:true}).results;assert.equal(results.length,52);
 assert.deepEqual(results.map(x=>x.originalNumber).sort(),curated.map(x=>x.number));
 const contextual=generate({originalsOnly:true,style:'Deportivo',occasion:'Actividad deportiva'});assert.equal(contextual.results.length,52);
});
test('cambiar una prenda conserva las otras dos y los filtros aplicables',()=>{
 const original=generate({top:'R01',bottom:'J02',shoes:'C05'}).results[0];
 for(const slot of ['top','bottom','shoes']){
  const filters=replacementFilters(original,slot,{minScore:0,occasion:'Cita',availableOnly:true});
  assert.equal(filters.occasion,'Cita');assert.equal(filters.availableOnly,true);assert.equal(filters[slot],'');
  const results=generate(filters).results;assert.ok(results.length>1);
  for(const result of results) for(const fixed of ['top','bottom','shoes'].filter(key=>key!==slot))assert.equal(result.garments[fixed].id,original.garments[fixed].id);
 }
 const filters=replacementFilters(original,'top',{topCategory:'remeras',topColor:'negro',minScore:0});assert.equal(generate(filters).results.length,1);
});
test('Sorprendeme respeta mínimo y filtros, evita repetición inmediata',()=>{
 const results=generate({top:'R01',shoes:'C05',minScore:85}).results;assert.ok(results.length>1);
 const first=surpriseOutfit(results,null,()=>0,85),second=surpriseOutfit(results,first.key,()=>0,85);
 assert.notEqual(first.key,second.key);assert.equal(second.garments.top.id,'R01');assert.equal(second.garments.shoes.id,'C05');assert.ok(second.score>=85);
 assert.equal(surpriseOutfit([],null,()=>0),null);assert.equal(surpriseOutfit([first],first.key,()=>0),first);
 assert.equal(surpriseOutfit([first],null,()=>0,100),null);
 const shuffled=shuffleOutfits(results,()=>.5);assert.deepEqual(shuffled.map(x=>x.key).sort(),results.map(x=>x.key).sort());assert.ok(shuffled.every(x=>results.find(y=>y.key===x.key).score===x.score));
});
test('mínimo predeterminado 70 y clasificación de fronteras',()=>{
 assert.ok(generateOutfits(items,curated,rules).results.every(x=>x.score>=70));
 assert.deepEqual([0,59,60,69,70,79,80,89,90,100].map(classification),['Poco recomendable','Poco recomendable','Aceptable','Aceptable','Buena','Buena','Muy buena','Muy buena','Excelente','Excelente']);
});
test('perfiles y reglas favorecen estilos sin prohibir colores',()=>{
 const by=id=>items.find(item=>item.id===id);
 assert.ok(styleProfile(by('S02'),rules)['Casual elegante']>styleProfile(by('S06'),rules)['Casual elegante']);
 assert.ok(styleProfile(by('S06'),rules).Deportivo>styleProfile(by('J01'),rules).Deportivo);
 assert.ok(colorPair(by('R03'),by('S02'),rules).score>85);
 assert.ok(colorPair(by('PL04'),by('C05'),rules).score>85);
 const unknown={...by('R01'),id:'new',primaryColor:'#924BCC',engineColorFamily:'violeta'};
 assert.equal(familyOf(unknown,rules),'violeta');assert.ok(Number.isFinite(colorPair(unknown,by('C05'),rules).score));
});
test('explicaciones derivadas de prendas y avisos de clima/deporte',()=>{
 const a=all.results[0],b=all.results[1];assert.notDeepEqual(explainOutfit(a).reasons,explainOutfit(b).reasons);
 assert.ok(explainOutfit(a).reasons.join(' ').includes(a.garments.top.name));
 assert.ok(explainOutfit(a,{climate:'Fresco'}).notes.some(text=>text.includes('temperaturas bajas')));
 assert.ok(explainOutfit(a,{style:'Deportivo'}).notes.some(text=>text.includes('equipamiento técnico')));
});
