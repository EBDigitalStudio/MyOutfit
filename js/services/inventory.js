import { theoreticalCombinations } from '../engine/outfit-structure.js';
import { categories } from '../config.js';
import { normalize } from '../utils/html.js';
export function validateInventory(items) {
  if (!Array.isArray(items) || !items.length) throw new Error('El inventario está vacío o no es válido.');
  const ids = new Set();
  for (const item of items) {
    if (!item.id || ids.has(item.id) || !categories[item.category] || typeof item.name !== 'string' || !/^#[\da-f]{6}$/i.test(item.primaryColor) || !item.illustration || !Array.isArray(item.secondaryColors)) throw new Error('Hay prendas con datos inválidos en el inventario.');
    ids.add(item.id);
  }
  return items;
}
export async function loadInventory() {
  const response = await fetch(new URL('../../data/wardrobe.json', import.meta.url));
  if (!response.ok) throw new Error('No se pudo cargar el inventario.');
  return validateInventory(await response.json());
}
export function summarize(items) {
  const counts = Object.fromEntries(Object.keys(categories).map(key => [key, items.filter(item => item.category === key).length]));
  return { counts, total: items.length, combinations: theoreticalCombinations(items) };
}
export function filterInventory(items, { query = '', category = '', color = '', sort = 'category' } = {}) {
  return items.filter(item => (!category || item.category === category) && (!color || item.colorFamily === color) && normalize([item.id, item.name, item.brand || '', item.subcategory, categories[item.category], ...(item.compatibleStyles || []), item.suitId || '', item.colorFamily, item.primaryColor, ...item.secondaryColors].join(' ')).includes(normalize(query.trim())))
    .sort((a, b) => sort === 'name' ? a.name.localeCompare(b.name, 'es') : Object.keys(categories).indexOf(a.category) - Object.keys(categories).indexOf(b.category) || a.id.localeCompare(b.id));
}
