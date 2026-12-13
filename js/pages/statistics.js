import { summarize } from '../services/inventory.js';
import { categories } from '../config.js';
import { icon } from '../components/icons.js';
import { statistics } from '../services/statistics-service.js';
import { getState } from '../services/storage.js';
import { escapeHTML as e } from '../utils/html.js';
export function inventorySummary(items) {
 const {total,counts,combinations}=summarize(items);
 return `<div class="summary-grid">${[[total,'Variantes de prendas','hanger'],[Object.keys(counts).length,'Categorías','chart'],[combinations,'Combinaciones teóricas','sparkles']].map(([value,label,symbol])=>`<div class="summary-card"><span class="summary-icon">${icon(symbol)}</span><div><strong>${value}</strong><span>${label}</span></div></div>`).join('')}</div>`;
}
export function distribution(items) {
 const {counts,total}=summarize(items);
 return `<div class="distribution">${Object.entries(categories).map(([key,label],i)=>`<a href="#guardarropa?categoria=${key}" class="distribution-row"><span class="category-dot dot-${i}"></span><span>${label}</span><span class="bar-track"><span class="bar-fill dot-${i}" style="--progress:${(total?counts[key]/total*100:0)}%"></span></span><strong>${counts[key]}</strong></a>`).join('')}</div>`;
}
export function bindStatistics(){
 const main=document.querySelector('main');
 main.querySelector('.notice')?.remove();
 const section=document.createElement('section');section.className='real-statistics';
 section.innerHTML='<div class="library-filters"><label class="editor-field"><span>Usos desde</span><input type="date" id="stats-start"></label><label class="editor-field"><span>Usos hasta</span><input type="date" id="stats-end"></label></div><div id="real-statistics"></div>';main.append(section);
 const rows=entries=>entries.map(([label,value])=>`<div class="stat-row"><span>${e(label)}</span><strong>${value}</strong></div>`).join('');
 const chart=entries=>{const max=Math.max(1,...entries.map(([,n])=>n));return entries.length?entries.map(([label,n])=>`<div class="chart-row"><span>${e(label||'Sin especificar')}</span><span class="bar-track"><span class="bar-fill dot-0" style="--progress:${n/max*100}%"></span></span><strong>${n}</strong></div>`).join(''):'<p class="muted">Todavía no hay registros para este período.</p>';};
 function draw(){const stats=statistics(getState(),section.querySelector('#stats-start').value,section.querySelector('#stats-end').value);section.querySelector('#real-statistics').innerHTML=`<div class="statistics-grid"><section class="panel"><h2>Tu inventario real</h2>${rows([['Variantes totales (incluye archivadas)',stats.allVariants],['Variantes disponibles',stats.available],['Variantes archivadas',stats.archived],['Unidades físicas confirmadas',stats.knownPhysical],['Variantes con cantidad sin confirmar',stats.unknownQuantities],['Outfits favoritos',stats.favorites]])}<p class="filter-hint">${stats.unknownQuantities?'La cantidad física es parcial: faltan cantidades por confirmar.':'Cantidad física total de las variantes activas.'}</p></section><section class="panel"><h2>Colores del guardarropa</h2>${chart(Object.entries(stats.colors))}</section><section class="panel"><h2>Tu historial en cifras</h2>${rows([['Usos registrados en el período',stats.usageCount],['Outfits distintos utilizados',stats.uniqueOutfits]])}${chart(Object.entries(stats.occasions))}</section><section class="panel"><h2>Más utilizadas</h2>${chart(stats.ranked.filter(item=>item.timesWorn>0).slice(0,5).map(item=>[item.name,item.timesWorn]))}</section><section class="panel"><h2>Menos utilizadas</h2>${chart([...stats.ranked].reverse().slice(0,5).map(item=>[item.name,item.timesWorn]))}</section><section class="panel"><h2>Sin usos en el período</h2><p class="filter-hint">Sin filtros de fecha, son prendas nunca utilizadas desde que empezaste a registrar.</p><ul>${stats.ranked.filter(item=>item.timesWorn===0).map(item=>`<li>${e(item.name)}</li>`).join('')||'<li>Todas las prendas tienen usos registrados.</li>'}</ul></section></div>`;}
 section.querySelectorAll('input').forEach(input=>input.addEventListener('change',draw));draw();
}
export function renderStatistics(items) {
 return `<div class="page-heading"><p class="eyebrow">UNA MIRADA A TU GUARDARROPA</p><h1>Tu estilo, en números.</h1><p>Un resumen real de las variantes que tenés registradas.</p></div>${inventorySummary(items)}<section class="panel"><h2>Distribución por categoría</h2>${distribution(items)}</section><p class="notice">Las combinaciones teóricas cuentan estructuras válidas de tres o cuatro prendas, con saco opcional y coherencia básica. No equivalen a recomendaciones compatibles: estilo, ocasión, clima, disponibilidad y mínimo se aplican en el generador.</p>`;
}
