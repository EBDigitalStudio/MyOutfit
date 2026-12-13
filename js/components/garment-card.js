import { isAvailable } from '../services/statistics-service.js';
import { states } from '../services/validation.js';
import { garmentSVG } from './illustrations.js';
import { categories } from '../config.js';
import { escapeHTML, safeColor } from '../utils/html.js';
export const swatches = item => [item.primaryColor, ...item.secondaryColors].map(color => `<span class="swatch" style="--swatch:${safeColor(color)}" title="${safeColor(color)}"></span>`).join('');
export function garmentCard(item) {
  return `<button class="garment-card" data-garment="${escapeHTML(item.id)}" aria-label="Ver ${escapeHTML(item.name)}"><span class="garment-art"><span class="garment-id">${escapeHTML(item.id)}</span>${garmentSVG(item)}<span class="availability">${isAvailable(item) ? 'Disponible' : states[item.status] || 'No disponible'}</span></span><span class="garment-info"><span class="card-category">${categories[item.category]}</span><strong>${escapeHTML(item.name)}</strong><span class="swatches">${swatches(item)}<span>${escapeHTML(item.colorFamily)}</span></span></span></button>`;
}
