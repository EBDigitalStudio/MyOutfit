import { routes } from '../config.js';
import { icon } from './icons.js';
export function renderNavigation() {
  document.querySelector('#sidebar').innerHTML = `<a class="brand" href="./index.html">${icon('hanger')}<span>MyOutfit<span class="brand-dot">.</span></span></a><p class="brand-tagline">Your wardrobe. Your style.</p><span class="nav-caption">TU ESPACIO</span><nav aria-label="Navegación principal">${routes.map(([path, label, symbol], i) => `<a class="nav-link ${i === 5 ? 'nav-divider' : ''}" href="#${path}">${icon(symbol)}<span>${label}</span>${path === 'generador' ? '<span class="nav-new">NUEVO</span>' : ''}</a>`).join('')}</nav><div class="sidebar-note">${icon('sparkles')}<p>Menos dudas.<br><strong>Más tu estilo.</strong></p><span>Tu guardarropa, con otra mirada.</span></div><div class="sidebar-profile"><span class="avatar">Á</span><div><strong>Ángel</strong><small>Mi espacio personal</small></div></div>`;
  const labels = ['Inicio', 'Ropa', 'Generar', 'Favoritos', 'Historial'];
  document.querySelector('#mobile-nav').innerHTML = routes.slice(0, 5).map(([path, , symbol], i) => `<a href="#${path}">${icon(symbol)}<span>${labels[i]}</span></a>`).join('');
  document.querySelector('#stats-link').innerHTML = icon('chart');
  document.querySelector('#settings-link').innerHTML = icon('settings');
}
export function setActiveNavigation(route) {
  document.querySelectorAll('.nav-link, .bottom-nav a').forEach(link => {
    if (link.hash === `#${route}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

