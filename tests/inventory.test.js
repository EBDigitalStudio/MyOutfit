import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validateInventory, summarize, filterInventory } from '../js/services/inventory.js';
import { garmentSVG } from '../js/components/illustrations.js';
import { garmentCard } from '../js/components/garment-card.js';
const items=JSON.parse(await readFile(new URL('../data/wardrobe.json',import.meta.url),'utf8'));
test('47 variantes únicas y distribución exacta del inventario',()=>{
 assert.equal(validateInventory(items).length,47);
 assert.equal(new Set(items.map(x=>x.id)).size,47);
 assert.deepEqual(summarize(items),{total:47,counts:{remeras:5,polos:10,camisetas:1,camisas:6,pantalones:1,sacos:1,jeans:6,shorts:7,joggers:2,calzados:8},combinations:2558});
 assert.deepEqual(items.map(x=>x.id).sort(),['R01','R02','R03','R04','J01','J02','J03','S01','S02','S03','S04','S05','S06','P01','P02','PL01','PL02','PL03','PL04','PL05','PL06','PL07','PL08','PL09','PL10','C01','C02','C03','C04','C05','S07','R05','CF01','CM01','CM02','CM03','CM04','CM05','CM06','J04','J05','J06','SC01','PV01','C08','C09','C10'].sort());
});
test('cantidades y usos sin inventar, variantes disponibles',()=>{
 for(const item of items){assert.equal(item.quantity,null);assert.equal(item.availableQuantity,null);assert.equal(item.timesWorn,null);assert.equal(item.lastWornAt,null);assert.equal(item.status,'available');assert.ok(item.compatibleStyles.length);assert.ok(item.compatibleOccasions.length);assert.ok(item.seasons.length);}
});
test('búsqueda por nombre, código, marca y color, tolerante a tildes',()=>{
 assert.equal(filterInventory(items,{query:'marron chocolate'})[0].id,'R03');
 assert.equal(filterInventory(items,{query:'c05'})[0].id,'C05');
 assert.equal(filterInventory(items,{query:'aeropostale'})[0].id,'PL01');
 assert.equal(filterInventory(items,{query:'#503329'})[0].id,'R03');
 assert.equal(filterInventory(items,{query:'blanco',category:'calzados'}).length,1);
 assert.equal(filterInventory(items,{query:'inexistente'}).length,0);
});
test('filtros combinados y orden alfabético',()=>{
 assert.equal(filterInventory(items,{category:'polos'}).length,10);
 assert.deepEqual(filterInventory(items,{category:'jeans',color:'azul'}).map(x=>x.id),['J01','J03','J04','J05']);
 const sorted=filterInventory(items,{sort:'name'});
 assert.ok(sorted.every((item,i)=>!i || sorted[i-1].name.localeCompare(item.name,'es')<=0));
});
test('rechaza inventarios inválidos y duplicados',()=>{
 assert.throws(()=>validateInventory([]));assert.throws(()=>validateInventory([...items,items[0]]));
 assert.throws(()=>validateInventory([{...items[0],primaryColor:'bad'}]));
});
test('22 modelos SVG, títulos únicos y Puma C05 totalmente blanco',()=>{
 assert.equal(new Set(items.map(x=>x.illustration.model)).size,22);
 const svgs=items.map(garmentSVG);assert.ok(svgs.every(svg=>svg.startsWith('<svg') && !svg.includes('undefined')));
 assert.equal(new Set(svgs.map(svg=>svg.match(/aria-labelledby="([^"]+)"/)[1])).size,47);
 const white=items.find(x=>x.id==='C05');assert.equal(white.primaryColor,'#F9F9F6');assert.deepEqual(white.secondaryColors,['#FFFFFF']);
 assert.ok(!garmentSVG(white).includes('#174579'));
});
test('escapa texto de los datos en tarjetas e ilustraciones',()=>{
 const item={...items[0],name:'<img src=x onerror=alert(1)>'};
 assert.ok(!garmentCard(item).includes('<img'));assert.ok(garmentCard(item).includes('&lt;img'));
});
