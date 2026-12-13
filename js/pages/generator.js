import { filterPanel } from '../components/filter-panel.js';
import { openGarmentSelector } from '../components/garment-selector.js';
import { resultCard } from '../components/outfit-card.js';
import { openOutfitDetail } from '../components/outfit-detail.js';
import { generateOutfits, replacementFilters, shuffleOutfits, surpriseOutfit } from '../engine/outfit-generator.js';
import { defaultFilters, normalizeFilters } from '../engine/filters.js';
import { getState } from '../services/storage.js';
import { bindOutfitActions } from '../components/outfit-actions.js';
let sessionFilters=null,settingsKey='';
export function renderGenerator() {
 return `<div class="page-heading"><p class="eyebrow">NUEVAS FORMAS DE COMBINAR</p><h1>Generá tu outfit<span class="greeting-dot">.</span></h1><p>Tu guardarropa, con nuevas posibilidades. Elegí un punto de partida.</p></div><div id="formal-sector"></div><div id="generator-controls"></div><section id="generator-results" aria-label="Combinaciones recomendadas"><div class="section-title"><div><h2>Tus combinaciones</h2><p class="muted" id="engine-count" role="status" aria-live="polite"></p></div></div><p class="engine-message" id="engine-message" role="status"></p><div id="conflict-actions"></div><div class="result-grid" id="outfit-results"></div><div class="load-more"><button class="button secondary-button" id="load-more">Ver más combinaciones</button><span class="muted" id="visible-count"></span></div><p class="filter-hint">Evaluaciones estéticas orientativas, calculadas localmente. No son medidas científicas.</p></section>`;
}
export function bindGenerator({items,curated,rules},params=new URLSearchParams()) {
 const state=getState(),defaults={...defaultFilters,...state.settings};
 if(settingsKey!==JSON.stringify(state.settings)){settingsKey=JSON.stringify(state.settings);sessionFilters=null;}
 const pageSize=state.settings.pageSize;
 let filters={...(sessionFilters||defaults)},results=[],visible=pageSize,previousSurprise=null,message='';
 if([...params.keys()].length){filters={...defaults};for(const key of Object.keys(filters))if(params.has(key)){const value=params.get(key);filters[key]=['availableOnly','originalsOnly','avoidRecent'].includes(key)?value==='true':value;}filters=normalizeFilters(filters);}
 if(filters.sector==='formal'){document.querySelector('main h1').textContent='Atuendos formales';document.querySelector('#formal-sector').innerHTML=`<section class="panel formal-hub"><p>Trajes, camisas de vestir y opciones semiformales de tu guardarropa.</p><nav class="home-presets" aria-label="Tipos de atuendos formales"><a href="#generador?sector=formal&mainStyle=Formal&formalMode=suit&occasion=Evento%20formal">Traje completo</a><a href="#generador?sector=formal&mainStyle=Formal&outerMode=none">Formal sin saco</a><a href="#generador?sector=formal&mainStyle=Smart%20casual&formalMode=semi">Semiformal</a><a href="#generador?sector=formal&mainStyle=Smart%20casual&occasion=Oficina">Oficina</a><a href="#generador?sector=formal&mainStyle=Formal&occasion=Evento%20formal">Evento elegante</a></nav><p class="filter-hint">Fijá una camisa desde Parte superior para comparar las alternativas compatibles. Los conjuntos se reconocen por su identificador compartido.</p></section>`;}
 const controls=document.querySelector('#generator-controls'),grid=document.querySelector('#outfit-results');
 function readForm(){const form=controls.querySelector('form'),data=new FormData(form);for(const [key,value] of data)filters[key]=value;filters.availableOnly=form.elements.availableOnly.checked;filters.originalsOnly=form.elements.originalsOnly.checked;filters.avoidRecent=form.elements.avoidRecent.checked;filters=normalizeFilters(filters);sessionFilters={...filters};}
 function drawResults(){grid.innerHTML=results.length?results.slice(0,visible).map(resultCard).join(''):'<div class="empty-state catalog-empty panel"><h2>No hay combinaciones con estos filtros</h2><p>Probá bajar la compatibilidad mínima o liberar una prenda, categoría o color. Si fijaste una prenda no disponible, revisá la condición de disponibilidad. Tus filtros se conservan.</p></div>';document.querySelector('#load-more').hidden=results.length<=visible;document.querySelector('#visible-count').textContent=results.length?`Mostrando ${Math.min(visible,results.length)} de ${results.length}`:'';document.querySelector('#engine-message').textContent=message;}
 function run({randomPick=false}={}){
  readForm();const generated=generateOutfits(items,curated,rules,{...filters,history:getState().history,preferences:getState().preferences});
  const conflictActions=document.querySelector('#conflict-actions');conflictActions.innerHTML='';
  if(generated.conflicts.length&&!generated.results.length){message=generated.conflicts.join(' ');conflictActions.innerHTML='<button class="text-link" id="review-filters">Modificar filtros</button>'+(filters.top&&filters.bottom&&filters.shoes?'<button class="button secondary-button" id="evaluate-separately">Evaluar mi selección por separado</button>':'');conflictActions.querySelector('#review-filters').onclick=()=>{controls.scrollIntoView({block:'start'});controls.querySelector('[name=mainStyle]').focus();};conflictActions.querySelector('#evaluate-separately')?.addEventListener('click',()=>{filters.evaluateSeparately=true;message='Evaluación separada: esta selección no cumple el contexto solicitado.';run();});}
  results=filters.sort==='random'?shuffleOutfits(generated.results):generated.results;visible=pageSize;
  const count=results.length;
  document.querySelector('#engine-count').textContent=`${count} coincidencias · ${generated.eligibleCount} combinaciones elegibles antes del mínimo`;
  if(randomPick){const chosen=surpriseOutfit(results,previousSurprise,Math.random,filters.minScore);if(chosen){previousSurprise=chosen.key;results=[chosen];message=`Una sorpresa entre ${count} coincidencias. Volvé a tocar Sorprendeme para explorar otra.`;}else{results=[];message='No hay una sorpresa que alcance el mínimo elegido. Tu selección explícita puede evaluarse con Generá tu outfit.';}}
  if(filters.climate==='Fresco') message+=' El inventario es veraniego y no ofrece protección suficiente para temperaturas bajas.';
  if(filters.occasion==='Actividad deportiva'||filters.style==='Deportivo') message+=' Estilo deportivo no equivale a equipamiento técnico para cualquier deporte.';
  drawResults();
 }
 function buildControls(){
  controls.innerHTML=filterPanel(items,rules,filters,curated.length);
  const form=controls.querySelector('form');
  form.addEventListener('submit',event=>{event.preventDefault();message='';run();});
  form.addEventListener('change',()=>{filters.evaluateSeparately=false;message='';run();});
  form.elements.minScore.addEventListener('input',()=>{controls.querySelector('#min-label').textContent=form.elements.minScore.value;});
  form.addEventListener('reset',event=>{event.preventDefault();filters={...defaults};message='Filtros restablecidos.';buildControls();run();});
  controls.querySelectorAll('[data-select-slot]').forEach(button=>button.addEventListener('click',()=>{readForm();const slot=button.dataset.selectSlot;openGarmentSelector(items,slot,filters[slot],id=>{filters[slot]=id==='__none__'?'':id;if(slot==='outer')filters.outerMode=id==='__none__'?'none':id?'with':'auto';filters.evaluateSeparately=false;message=id?'Prenda fijada. Se mantienen todos los demás filtros.':'Prenda liberada.';buildControls();run();controls.querySelector(`[data-select-slot="${slot}"]`).focus();});}));
  controls.querySelectorAll('[data-unpin]').forEach(button=>button.addEventListener('click',()=>{readForm();filters[button.dataset.unpin]='';message='Prenda liberada.';buildControls();run();}));
  controls.querySelector('#surprise').addEventListener('click',()=>{message='';run({randomPick:true});});
  controls.querySelector('#all-originals').addEventListener('click',()=>{filters={...defaultFilters,originalsOnly:true,minScore:0,availableOnly:false};message='Las 82 recomendaciones seleccionadas, evaluadas sin filtros de contexto ni mínimo.';buildControls();run();});
 }
 grid.addEventListener('click',event=>{const button=event.target.closest('[data-result]');if(!button)return;const result=results[Number(button.dataset.result)];openOutfitDetail(result,{...filters,preferences:getState().preferences},slot=>{filters=replacementFilters(result,slot,filters);filters.sort='score';message='Las demás prendas están fijas. Las alternativas se ordenan por compatibilidad.';buildControls();run();controls.scrollIntoView({block:'start',behavior:'instant'});controls.querySelector(`[data-select-slot="${slot}"]`).focus();});});
 bindOutfitActions(grid,index=>results[index],rules);
 document.querySelector('#load-more').addEventListener('click',()=>{visible+=pageSize;drawResults();const next=grid.querySelectorAll('[data-result]')[visible-pageSize];next?.focus({preventScroll:true});});
 buildControls();run({randomPick:params.get('surprise')==='true'});
}
