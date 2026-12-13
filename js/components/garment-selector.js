import { isAvailable } from '../services/statistics-service.js';
import { openDialog } from './dialog.js';
import { garmentSVG } from './illustrations.js';
import { slots } from '../services/wardrobe-service.js';
import { categories } from '../config.js';
import { escapeHTML as e, normalize } from '../utils/html.js';
export function openGarmentSelector(items,slot,selected,onSelect) {
 const eligible=items.filter(item=>slots[slot].includes(item.category)&&item.status!=='archived');
 const dialog=openDialog(`<div class="selector-heading"><p class="eyebrow">FIJÁ TU PUNTO DE PARTIDA</p><h2 id="dialog-title">Elegí ${slot==='top'?'la parte superior':slot==='bottom'?'la parte inferior':slot==='outer'?'el saco':'el calzado'}</h2><p>La prenda elegida se mantendrá fija. Los demás filtros siguen aplicándose.</p><label class="search-field"><input type="search" id="selector-search" aria-label="Buscar prenda para fijar" placeholder="Nombre, marca, código o color"></label><div class="selector-categories" role="group" aria-label="Categoría de la selección">${['',...slots[slot]].map(cat=>`<button class="filter-chip" data-selector-category="${cat}" aria-pressed="${cat===''}">${cat?categories[cat]:'Todas'}</button>`).join('')}</div><button class="text-link" id="unpin">${slot==='outer'?'Sin saco':'Dejar en automático'}</button>${slot==='outer'?'<button class="text-link" id="outer-auto">Saco automático</button>':''}</div><label class="editor-field"><span>Tipo de prenda</span><select id="selector-model"><option value="">Todos</option>${[...new Set(eligible.map(x=>x.illustration.model))].map(model=>`<option value="${e(model)}">${e(({tee:'Remera',polo:'Polo','football-shirt':'Camiseta de fútbol','short-shirt':'Camisa manga corta','long-shirt':'Camisa manga larga','striped-shirt':'Camisa a rayas','diamond-shirt':'Camisa estampada',jeans:'Jean',slim:'Jean slim',chino:'Short chino','sport-shorts':'Bermuda deportiva','elastic-shorts':'Short casual',cargo:'Jogger','dress-trousers':'Pantalón de vestir','sport-shoe':'Zapatilla deportiva','casual-shoe':'Zapatilla casual','retro-shoe':'Zapatilla retro','moc-shoe':'Zapato casual',derby:'Zapato formal',sandals:'Sandalias',blazer:'Saco'})[model]||model)}</option>`).join('')}</select></label><p id="selector-count" class="muted" role="status"></p><div class="selector-grid" id="selector-grid"></div>`,{className:'selector-dialog'});
 let category='';const search=dialog.querySelector('#selector-search');
 function draw(){
  const matches=eligible.filter(item=>(!category||item.category===category)&&(!dialog.querySelector('#selector-model').value||item.illustration.model===dialog.querySelector('#selector-model').value)&&normalize([item.name,item.id,item.brand||'',item.colorFamily].join(' ')).includes(normalize(search.value)));
  dialog.querySelector('#selector-count').textContent=`${matches.length} prendas`;
  dialog.querySelector('#selector-grid').innerHTML=matches.length?matches.map(item=>`<button class="selector-item" data-pick="${e(item.id)}" aria-pressed="${selected===item.id}">${garmentSVG(item)}<span class="card-category">${categories[item.category]} · ${e(item.id)}</span><strong>${e(item.name)}</strong><small>${selected===item.id?'Seleccionada':isAvailable(item)?'Disponible':'No disponible'}</small></button>`).join(''):'<p class="catalog-empty">No hay prendas para esa búsqueda.</p>';
 }
 dialog.querySelector('#selector-model').addEventListener('change',draw);
 search.addEventListener('input',draw);
 dialog.querySelectorAll('[data-selector-category]').forEach(button=>button.addEventListener('click',()=>{category=button.dataset.selectorCategory;dialog.querySelectorAll('[data-selector-category]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));draw();}));
 dialog.querySelector('#outer-auto')?.addEventListener('click',()=>{dialog.close();onSelect('');});
 dialog.querySelector('#unpin').addEventListener('click',()=>{dialog.close();onSelect(slot==='outer'?'__none__':'');});
 dialog.querySelector('#selector-grid').addEventListener('click',event=>{const id=event.target.closest('[data-pick]')?.dataset.pick;if(id){dialog.close();onSelect(id);}});
 draw();search.focus();
}
