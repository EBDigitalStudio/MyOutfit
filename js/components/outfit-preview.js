import { garmentSVG } from './illustrations.js';
import { escapeHTML as e } from '../utils/html.js';
export function outfitPreview(garments,{names=false}={}) {
 return `<div class="outfit-preview ${garments.outer?'has-outer':''}">${Object.values(garments).map(item=>`<figure>${garmentSVG(item)}${names?`<figcaption><span>${e(item.id)}</span><strong>${e(item.name)}</strong></figcaption>`:''}</figure>`).join('')}</div>`;
}
