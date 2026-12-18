import { getState } from '../services/storage.js';
import { resolveOutfit } from '../services/outfits-service.js';
import { removeUsage } from '../services/history-service.js';
import { outfitPreview } from '../components/outfit-preview.js';
import { openHistoryEditor } from '../components/history-editor.js';
import { confirmAction } from '../components/confirmation-modal.js';
import { perform } from '../components/toast.js';
import { field, selectField } from '../components/form-fields.js';
import { escapeHTML as e, normalize } from '../utils/html.js';
import { inPeriod } from '../utils/dates.js';
export function renderHistory(){return `<div class="page-heading"><p class="eyebrow">CADA DÍA, UNA COMBINACIÓN</p><h1>Tu historial<span class="greeting-dot">.</span></h1><p>Los outfits que usaste y las historias que los acompañan.</p></div><div id="history-content"></div>`;}
export function bindHistory({rules}){
 const root=document.querySelector('#history-content'),state=getState();
 if(!state.history.length){root.innerHTML='<section class="empty-state large-empty"><h2>Tu primera página está por escribirse.</h2><p>Registrá un outfit con «Usar este outfit» desde el generador o tus favoritos.</p><a class="button" href="#generador">Elegí una combinación</a></section>';return;}
 root.innerHTML=`<div class="library-filters">${field('garment','Prenda','','search','placeholder="Nombre o código"')}${selectField('occasion','Ocasión',[['','Todas'],...new Set(state.history.map(row=>row.occasion))],'')}${field('start','Desde','','date')}${field('end','Hasta','','date')}</div><p id="history-count" role="status"></p><div id="history-list"></div>`;
 const controls=root.querySelector('.library-filters'),list=root.querySelector('#history-list');let results=[];
 function update(){const value=name=>controls.querySelector(`[name="${name}"]`).value;results=state.history.filter(row=>inPeriod(row.date,value('start'),value('end'))&&(!value('occasion')||row.occasion===value('occasion'))&&normalize(Object.values(row.snapshot).map(item=>`${item.id} ${item.name}`).join(' ')).includes(normalize(value('garment')))).sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id));root.querySelector('#history-count').textContent=`${results.length} ${results.length===1?'uso registrado':'usos registrados'}`;let previous='';list.innerHTML=results.map((row,index)=>{const heading=row.date!==previous?`<h2 class="history-date">${e(row.date)}</h2>`:'';previous=row.date;return `${heading}<article class="history-entry panel">${outfitPreview(row.snapshot,{names:true})}<div><p class="eyebrow">${e(row.occasion)}</p><p class="history-notes">${e(row.notes||'Sin notas')}</p><p class="filter-hint">Prendas tal como estaban al registrar el uso.</p><div class="form-actions"><button class="text-link" data-edit-usage="${index}">Corregir registro</button><button class="text-link danger-text" data-delete-usage="${index}">Eliminar registro</button></div></div></article>`;}).join('')||'<p class="notice">No hay usos en este período con esos filtros.</p>';}
 controls.addEventListener('input',update);controls.addEventListener('change',update);
 list.addEventListener('click',async event=>{const edit=event.target.closest('[data-edit-usage]'),remove=event.target.closest('[data-delete-usage]');if(edit){const row=results[Number(edit.dataset.editUsage)];openHistoryEditor({key:row.key,garments:resolveOutfit(row,state.items,{historical:true})},rules,row);}if(remove){const row=results[Number(remove.dataset.deleteUsage)];if(await confirmAction({title:'¿Eliminar este uso?',message:`Se quitará el registro del ${row.date} y se recalcularán los contadores. La disponibilidad de las prendas no cambia.`,accept:'Eliminar registro',destructive:true}))await perform(()=>removeUsage(row.id),'Registro eliminado');}});update();
}
