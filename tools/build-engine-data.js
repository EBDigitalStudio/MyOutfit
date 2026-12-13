// Fuente reproducible de los dos archivos de configuración inicial del motor.
import { writeFile } from 'node:fs/promises';
const rows = `01,R03,S02,C05
02,R01,S03,C05
03,R02,S02,C03
04,R04,S05,C05
05,R01,S01,C05
06,R02,S04,C01
07,R04,S03,C05
08,R03,S04,C04
09,R04,J01,C05
10,R01,J03,C05
11,R03,J02,C05
12,R02,J02,C03
13,R01,J02,C02
14,R03,J01,C05
15,R04,J02,C03
16,R02,J03,C01
17,R01,P01,C05
18,R04,P01,C05
19,R01,P02,C03
20,R03,P02,C05
21,R02,P02,C01
22,R01,P01,C02
23,R04,P02,C05
24,R01,P02,C04
25,PL01,S05,C05
26,PL01,J02,C03
27,PL02,S02,C05
28,PL02,J02,C03
29,PL03,S01,C03
30,PL03,S04,C01
31,PL04,S05,C05
32,PL04,J03,C05
33,PL05,S02,C05
34,PL05,P02,C04
35,PL06,S03,C05
36,PL06,J03,C03
37,PL07,S02,C05
38,PL07,J01,C05
39,PL08,S03,C04
40,PL08,J02,C02
41,PL09,S05,C03
42,PL09,P02,C05
43,R01,S06,C02
44,R02,S06,C01
45,R04,S06,C05
46,PL01,S06,C04
47,PL10,S02,C03
48,PL10,S05,C05
49,PL10,J01,C03
50,PL10,J02,C05
51,PL10,S04,C01
52,PL10,P02,C05`;
const curated = rows.split('\n').map(row => { const [number,top,bottom,shoes]=row.split(','); return {number,top,bottom,shoes}; });
const families={negro:'#202124',blanco:'#FAFAF7',gris:'#909295',marino:'#242D45',denim:'#49617B',celeste:'#9EC3DF',menta:'#A3C5C1',oliva:'#74786B',militar:'#383F29',beige:'#B9B3A3',caqui:'#B5AD94',camel:'#8B7450',chocolate:'#503329',terracota:'#895D4C',rojo:'#EA2525'};
const matrix=Object.fromEntries(Object.keys(families).map(a=>[a,Object.fromEntries(Object.keys(families).map(b=>[b,a===b?86:a==='blanco'||b==='blanco'?96:a==='gris'||b==='gris'?87:76]))]));
const favorable={negro:['caqui','oliva','camel','gris','beige'],marino:['caqui','camel','gris','beige','celeste','menta'],chocolate:['caqui','beige','gris','denim'],beige:['oliva','terracota'],menta:['gris','denim'],terracota:['caqui','denim'],celeste:['caqui','gris'],militar:['beige','caqui','negro']};
for(const [a,others] of Object.entries(favorable)) for(const b of others) matrix[a][b]=matrix[b][a]=96;
const rules={
 version:1, weights:{color:40,occasion:25,style:20,climate:10,preferences:5},
 families, matrix, neutralFamilies:['negro','blanco','gris'], earthFamilies:['chocolate','terracota','camel','caqui','beige','oliva','militar'], nauticalFamilies:['blanco','marino','celeste'],
 color:{pairWeights:[.5,.25,.25],secondaryWeight:.12,uniformPenalty:7,contrastThreshold:.12,redAccentPenalty:7,originalReferenceBonus:1.5,unknownPair:76},
 garmentFamilies:{R01:'negro',R02:'marino',R03:'chocolate',R04:'beige',J01:'denim',J02:'negro',J03:'denim',S01:'camel',S02:'caqui',S03:'oliva',S04:'gris',S05:'marino',S06:'negro',P01:'militar',P02:'caqui',PL01:'gris',PL02:'marino',PL03:'marino',PL04:'menta',PL05:'gris',PL06:'marino',PL07:'terracota',PL08:'gris',PL09:'celeste',PL10:'blanco',C01:'marino',C02:'negro',C03:'marino',C04:'gris',C05:'blanco'},
 styles:['Casual','Casual elegante','Minimalista','Urbano','Deportivo','Náutico','Tonos tierra'],
 // Cada perfil enumera niveles en el orden de styles; no son exclusiones.
 modelStyles:{tee:[96,69,96,94,92,76,75],'trim-tee':[94,94,92,82,76,85,90],polo:[91,98,88,66,48,93,80],jeans:[96,91,91,92,40,74,72],slim:[95,88,92,91,38,78,72],chino:[96,98,96,65,43,98,96],'elastic-shorts':[96,70,86,81,79,80,84],'sport-shorts':[80,32,60,86,99,40,40],cargo:[88,61,73,99,76,45,94],'sport-shoe':[88,48,62,94,97,65,52],'casual-shoe':[98,97,95,91,68,96,85],'retro-shoe':[98,98,99,91,65,97,91]},
 garmentStyleOverrides:{J01:{'Casual elegante':97},J02:{'Casual elegante':97,Urbano:98}},
 occasions:{Universidad:{Casual:.6,Minimalista:.4},Cine:{Casual:.7,'Casual elegante':.3},Cita:{'Casual elegante':.75,Casual:.25},Restaurante:{'Casual elegante':.8,Casual:.2},Paseo:{Casual:.8,Deportivo:.2},'Salida con amigos':{Casual:.6,Urbano:.4},'Fiesta informal':{'Casual elegante':.5,Urbano:.5},'Reunión familiar':{Casual:.5,'Casual elegante':.5},'Actividad deportiva':{Deportivo:1},'Uso cotidiano':{Casual:1}},
 climates:{'Mucho calor':{remeras:97,polos:87,jeans:47,shorts:99,joggers:53,calzados:82},'Cálido':{remeras:95,polos:95,jeans:75,shorts:98,joggers:76,calzados:88},'Templado':{remeras:90,polos:94,jeans:97,shorts:83,joggers:96,calzados:93},'Fresco':{remeras:67,polos:69,jeans:97,shorts:42,joggers:97,calzados:90}},
 hours:['Día','Noche']
};
await writeFile('data/curated-outfits.json',JSON.stringify(curated,null,2)+'\n');
await writeFile('data/compatibility-rules.json',JSON.stringify(rules,null,2)+'\n');
