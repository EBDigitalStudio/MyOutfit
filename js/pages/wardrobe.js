import { categories } from '../config.js';
import { summarize, filterInventory } from '../services/inventory.js';
import { garmentCard } from '../components/garment-card.js';
import { escapeHTML } from '../utils/html.js';
import { icon } from '../components/icons.js';
import { openGarmentEditor } from '../components/garment-editor.js';
import { getCatalog } from '../services/runtime.js';
export function renderWardrobe(items, params) {
 const {counts,total}=summarize(items);
 const chosen = categories[params.get('categoria')] ? params.get('categoria') : '';
 return `<div class="page-heading"><p class="eyebrow">TU COLECCIÓN PERSONAL</p><h1>Mi guardarropa<span class="greeting-dot">.</span></h1><p>Conocé lo que tenés. Descubrí lo que podés combinar.</p></div><div class="catalog-toolbar"><label class="search-field">${icon('search')}<input id="search" type="search" placeholder="Buscá por nombre, código, marca o color" aria-label="Buscar prendas"></label><label class="select-field"><span>Color</span><select id="color-filter"><option value="">Todos los colores</option>${[...new Set(items.map(item=>item.colorFamily))].sort().map(color=>`<option value="${escapeHTML(color)}">${escapeHTML(color)}</option>`).join('')}</select></label><label class="select-field"><span>Ordenar</span><select id="sort"><option value="category">Por categoría</option><option value="name">Nombre: A–Z</option></select></label></div><div class="category-filters" role="group" aria-label="Filtrar por categoría">${[['','Todas',total],...Object.entries(categories).map(([key,label])=>[key,label,counts[key]])].map(([key,label,count])=>`<button class="filter-chip" data-category="${key}" aria-pressed="${key===chosen}">${label}<span>${count}</span></button>`).join('')}</div><div class="catalog-meta"><p id="result-count" role="status" aria-live="polite"></p><span>Colores aproximados · Cantidades por confirmar</span></div><div id="garment-grid" class="garment-grid"></div>`;
}
export function bindWardrobe(items, params) {
 const tools=document.createElement('div');tools.className='wardrobe-actions';tools.innerHTML='<button class="button" id="add-garment">Agregar prenda</button><label class="editor-field"><span>Mostrar prendas</span><select id="archive-filter"><option value="active">Activas</option><option value="archived">Archivadas</option><option value="all">Todas</option></select></label>';document.querySelector('.catalog-toolbar').before(tools);
 tools.querySelector('#add-garment').addEventListener('click',()=>openGarmentEditor(null,getCatalog().rules));
 let category = categories[params.get('categoria')] ? params.get('categoria') : '';
 const query=document.querySelector('#search'), color=document.querySelector('#color-filter'), sort=document.querySelector('#sort');
 function update() {
  const archive=tools.querySelector('#archive-filter').value;
  const result=filterInventory(items.filter(item=>archive==='all'||(archive==='archived'?item.status==='archived':item.status!=='archived')),{query:query.value, category, color:color.value, sort:sort.value});
  document.querySelector('#result-count').textContent=`${result.length} de ${items.length} variantes`;
  document.querySelector('#garment-grid').innerHTML=result.length ? result.map(garmentCard).join('') : `<div class="empty-state catalog-empty">${icon('search')}<h2>No encontramos esas prendas</h2><p>Probá con otro nombre o ajustá los filtros.</p><button class="button" id="clear-filters">Limpiar filtros</button></div>`;
  document.querySelector('#clear-filters')?.addEventListener('click',()=>{ query.value='';color.value='';sort.value='category';category='';syncChips();update();query.focus(); });
 }
 function syncChips(){ document.querySelectorAll('[data-category]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.category===category))); }
 document.querySelectorAll('[data-category]').forEach(button=>button.addEventListener('click',()=>{category=button.dataset.category;syncChips();update();}));
 tools.querySelector('#archive-filter').addEventListener('change',update);query.addEventListener('input',update);color.addEventListener('change',update);sort.addEventListener('change',update);update();
}
