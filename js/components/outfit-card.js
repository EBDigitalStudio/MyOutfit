import { garmentSVG } from './illustrations.js';
import { icon } from './icons.js';
import { escapeHTML as e } from '../utils/html.js';
import { outfitPreview } from './outfit-preview.js';
import { outfitActions } from './outfit-actions.js';
export function outfitCard(recommendation) {
 if(!recommendation) return '<section class="panel"><h2>Tu próximo outfit está por llegar</h2><p>No hay una combinación disponible con estas prendas.</p><a class="text-link" href="#guardarropa">Revisar mi guardarropa</a></section>';
 const selected=Object.values(recommendation.garments);
 const params=new URLSearchParams(Object.fromEntries(Object.entries(recommendation.garments).map(([slot,item])=>[slot,item.id])));
 return `<section class="featured-outfit"><div class="outfit-copy"><span class="pill">${icon('sparkles')} RECOMENDADO PARA VOS</span><h2>Simple.<br>Natural.<br>Muy vos.</h2><p>${e(recommendation.styles[0].name)} · ${recommendation.score}/100<br>${e(recommendation.label)} armonía según nuestras reglas.</p><a class="button button-light" href="#generador?${e(params)}">Explorá este outfit ${icon('arrow')}</a><small>Evaluación estética orientativa · Generado desde tu guardarropa</small></div><div class="outfit-composition ${selected.length===4?'has-outer':''}">${selected.map((item,i)=>`<button class="outfit-piece piece-${i}" data-garment="${e(item.id)}" aria-label="Ver ${e(item.name)}">${garmentSVG(item)}<span>${e(item.colorFamily)}</span></button>`).join('')}<span class="outfit-caption">EL EQUILIBRIO ESTÁ EN LO SIMPLE</span></div></section>`;
}
export function resultCard(result,index) {
 return `<article class="result-card"><div class="result-top"><span class="score-badge">${result.score}<small>/100 · ${result.label}</small></span>${result.originalNumber?`<span class="original-badge">${Number(result.originalNumber)<=52?'Original':'Selección'} ${e(result.originalNumber)}</span>`:''}</div>${outfitPreview(result.garments)}<div class="result-body"><p class="eyebrow">${e(result.mainStyle||result.styles[0].name)}</p><p class="filter-hint">${e(result.formality||'')}</p>${result.conflict?`<p class="notice">${e(result.conflict)} Evaluación separada, no recomendada para este contexto.</p>`:''}<ul class="result-garments">${Object.values(result.garments).map(item=>`<li><span>${e(item.id)}</span> ${e(item.name)}</li>`).join('')}</ul><p class="result-occasions">${result.occasions.map(e).join(' · ')}</p>${result.belowMinimum?'<p class="below-minimum">Tu selección está por debajo del mínimo elegido. Abrí el detalle para ver posibles mejoras.</p>':''}<button class="text-link" data-result="${index}">Ver outfit y explicación ${icon('arrow')}</button>${outfitActions(result,index)}</div></article>`;
}
