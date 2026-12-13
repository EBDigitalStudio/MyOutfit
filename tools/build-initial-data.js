import { mkdir, writeFile } from 'node:fs/promises';
const rows = [
['R01','Remera negra básica','remeras','#202124','negro',null,'tee','Lisa, cuello redondo'],
['R02','Remera azul marino básica','remeras','#1D355D','azul',null,'tee','Lisa, cuello redondo'],
['R03','Remera marrón chocolate','remeras','#503329','marrón',null,'tee','Lisa, cuello redondo'],
['R04','Remera beige Old Navy','remeras','#B9B3A3','beige','Old Navy','trim-tee','Textura tipo piqué, cuello redondo, doble línea blanca en cuello y mangas',['#FFFFFF']],
['J01','Jean azul índigo oscuro','jeans','#233E65','azul','Sonoma','jeans','Costuras doradas',['#BD9759']],
['J02','Jean negro lavado','jeans','#343436','negro','Sonoma','jeans','Tonos gris carbón',['#67676B']],
['J03','Jean azul clásico slim','jeans','#49617B','azul',null,'slim','Lavado azul, costuras claras, corte slim',['#BCC4CB']],
['S01','Short marrón camel','shorts','#8B7450','marrón',null,'elastic-shorts','Cintura elástica, cordón'],
['S02','Short beige caqui','shorts','#B5AD94','beige',null,'chino','Tipo chino, botón y presillas'],
['S03','Short verde oliva','shorts','#74786B','verde',null,'elastic-shorts','Cintura elástica, cordón'],
['S04','Short gris medio','shorts','#929493','gris',null,'elastic-shorts','Cintura elástica'],
['S05','Short azul marino','shorts','#203653','azul',null,'elastic-shorts','Diseño casual aproximado'],
['S06','Bermuda deportiva negra','shorts','#24292F','negro','AthletEx','sport-shorts','Cordón y bolsillos'],
['P01','Jogger cargo verde militar','joggers','#383F29','verde',null,'cargo','Bolsillos laterales, cintura y tobillos elásticos'],
['P02','Jogger cargo beige caqui','joggers','#B0A58A','beige',null,'cargo','Bolsillos laterales, cordón y tobillos elásticos'],
['PL01','Polo gris claro Aéropostale','polos','#B8B9B7','gris','Aéropostale','polo','Logo A87 bordó',['#651F34']],
['PL02','Polo azul grisáceo Old Navy','polos','#414D5C','azul','Old Navy','polo','Cuello blanco con doble línea azul',['#F4F1E8','#414D5C']],
['PL03','Polo azul marino Old Navy','polos','#242D45','azul','Old Navy','polo','Cuello marino con doble línea blanca',['#FFFFFF']],
['PL04','Polo verde menta Old Navy','polos','#A3C5C1','verde','Old Navy','polo','Cuello blanco con líneas verde menta',['#FFFFFF','#A3C5C1']],
['PL05','Polo gris carbón Old Navy','polos','#414345','gris','Old Navy','polo','Diseño completamente liso'],
['PL06','Polo azul muy oscuro Old Navy','polos','#292F36','azul','Old Navy','polo','Doble línea clara en el cuello',['#EEEDE6']],
['PL07','Polo marrón terracota','polos','#895D4C','marrón',null,'polo','Detalles claros en cuello y pecho',['#E8DCCB']],
['PL08','Polo gris liso','polos','#909295','gris',null,'polo','Sin detalles, color aproximado'],
['PL09','Polo celeste liso','polos','#9EC3DF','azul',null,'polo','Sin detalles, color aproximado'],
['PL10','Polo blanco y azul Old Navy','polos','#FAFAF7','blanco','Old Navy','polo','Cuello azul, doble línea blanca y bordes azules en mangas',['#174579','#FFFFFF']],
['C01','Nautica azul marino','calzados','#182943','azul','Nautica','sport-shoe','Deportivo, suela blanca y detalles rojos',['#FFFFFF','#C53A3A']],
['C02','Nike negro y rojo','calzados','#202020','negro','Nike','sport-shoe','Deportivo, logo rojo y suela blanca',['#EA2525','#FFFFFF']],
['C03','Puma azul marino casual','calzados','#252936','azul','Puma','casual-shoe','Franja, cordones y suela blancos',['#FFFFFF']],
['C04','Deportivo gris','calzados','#666970','gris',null,'sport-shoe','Detalles gris claro y suela clara',['#B8BBC1','#ECECE8']],
['C05','Puma totalmente blanco','calzados','#F9F9F6','blanco','Puma','retro-shoe','Estilo retro casual deportivo, franja blanca',['#FFFFFF']],
];
const data = rows.map(([id,name,category,primaryColor,colorFamily,brand,model,details,secondaryColors=[]]) => {
 const top = ['remeras','polos'].includes(category);
 const collarColor = ['PL02','PL04'].includes(id) ? secondaryColors[0] : id === 'PL10' ? '#174579' : primaryColor;
 return { id,name,category,subcategory:model,brand,primaryColor,secondaryColors,colorFamily,
 illustration:{ model, details, collarColor, trimColor: id === 'PL01' ? null : id === 'PL10' ? '#FFFFFF' : secondaryColors.at(-1) || null, sleeveTrim: ['R04','PL10'].includes(id), logo: id === 'PL01' ? 'A87' : null, drawstring: details.includes('cordón') || details.includes('Cordón'), texture: id === 'R04' ? 'pique' : null, approximate: ['S05','PL08','PL09'].includes(id) },
 compatibleStyles: category === 'polos' || model === 'chino' ? ['Casual','Casual elegante'] : ['Casual','Relajado'], compatibleOccasions: ['Día a día','Salida informal'], seasons: top || category === 'shorts' ? ['Primavera','Verano'] : ['Todo el año'], formality: category === 'polos' || model === 'chino' ? 2 : 1, thermalComfort: category === 'shorts' ? 'Ligera' : ['jeans','joggers'].includes(category) ? 'Media' : 'Ligera', quantity:null, availableQuantity:null, status:'available', timesWorn:null, lastWornAt:null };
});
await mkdir('data',{recursive:true});
await writeFile('data/wardrobe.json',JSON.stringify(data,null,2)+'\n');
