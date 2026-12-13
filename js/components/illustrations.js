import { detailedGarmentSVG, detailedModels } from './detailed-illustration.js';
import { escapeHTML, safeColor } from '../utils/html.js';
import { customGarmentSVG } from './custom-illustration.js';
let sequence = 0;
export function garmentSVG(garment) {
 if(detailedModels.includes(garment.illustration.model)||garment.illustration.design)return detailedGarmentSVG(garment);
  if(garment.illustration.customized)return customGarmentSVG(garment);
  const { illustration: info } = garment;
  const color = safeColor(garment.primaryColor);
  const secondary = safeColor(garment.secondaryColors[0] || '#E7E3DB');
  const collar = safeColor(info.collarColor || color);
  const trim = safeColor(info.trimColor || color);
  const model = info.model;
  const uid = `garment-${++sequence}`;
  let shape = '';
  if (['tee','trim-tee','polo'].includes(model)) {
    shape = `<path d="M65 39 88 29Q110 39 132 29l23 10 29 43-27 17-15-22 5 108H73l5-108-15 22-27-17Z" fill="${color}"/><path d="m65 39 13 38m77-38-13 38M76 177h68" class="seam"/>`;
    if (model === 'polo') {
      shape += `<path d="m88 29 22 13-13 21-15-26Zm44 0-22 13 13 21 15-26Z" fill="${collar}"/><path d="M107 44v39h7V44" fill="${color}"/><circle cx="110.5" cy="59" r="1.5" fill="#EAE6DE"/><circle cx="110.5" cy="73" r="1.5" fill="#EAE6DE"/>`;
      if (info.trimColor) shape += `<path d="m85 37 12 20 10-15m28-5-12 20-10-15m-26-8 10 18 7-9m28-9-10 18-7-9" stroke="${trim}" stroke-width="1.6" fill="none"/>`;
      if (info.logo) shape += `<text x="129" y="83" fill="${secondary}" stroke="none" font-family="Arial,sans-serif" font-size="9" font-weight="bold">${escapeHTML(info.logo)}</text>`;
      if (garment.id === 'PL07') shape += `<path d="M125 80h16m-16 4h16" stroke="${secondary}"/>`;
    } else {
      shape += `<path d="M88 29q22 26 44 0l-4-2q-18 19-36 0Z" fill="${color}"/>`;
      if (model === 'trim-tee') shape += `<path d="M89 30q21 24 42 0m-40 4q19 23 38 0" stroke="${secondary}" stroke-width="1.8" fill="none"/>`;
    }
    if (info.sleeveTrim) shape += `<path d="m39 78 26 16m-23-20 26 16m113-12-26 16m23-20-26 16" stroke="${model === 'polo' ? collar : secondary}" stroke-width="2"/>`;
    if (info.texture) shape += `<path d="M85 93h50v76H85Z" fill="url(#${uid}-texture)" stroke="none"/>`;
  } else if (['jeans','slim','cargo','chino','elastic-shorts','sport-shorts'].includes(model)) {
    const short = model.includes('shorts') || model === 'chino';
    const hem = short ? model === 'sport-shorts' ? 158 : 148 : 195;
    const slim = model === 'slim' || model === 'cargo';
    shape = `<path d="M70 28h80l${short ? 13 : 4} ${hem-28}h-${slim ? 30 : 38}l-${slim ? 14 : 8}-${hem-82}h-2l-${slim ? 14 : 8} ${hem-82}H${short ? 57 : 66}Z" fill="${color}"/><path d="M70 40h80M110 40v43M75 46q3 21-7 27m77-27q-3 21 7 27" class="seam"/>`;
    if (['jeans','slim','chino'].includes(model)) shape += `<path d="M81 28v14m58-14v14m-32 1v29q12 2 12-12V40M76 53l13-4m-20 ${hem-8}h29m25 0h29" stroke="${secondary}" stroke-width="1.1" fill="none"/><circle cx="111" cy="34" r="2" fill="${secondary}"/>`;
    else shape += `<path d="M75 32v6m7-6v6m7-6v6m7-6v6m28-6v6m7-6v6m7-6v6m7-6v6" class="seam"/>`;
    if (info.drawstring) shape += '<path d="M109 38q-13-10-11 0 8 8 13 0 10-9 11-1 0 7-11 1m0 0-7 25m7-25 7 22" fill="none" stroke="#E3DDCF" stroke-width="2"/>';
    if (model === 'cargo') shape += `<path d="M68 87h27v33H67Zm57 0h27l1 33h-28ZM68 94h27m30 0h27M68 185h27m30 0h27" fill="${color}"/><path d="M70 190h22m36 0h22" class="seam"/>`;
    if (model === 'sport-shorts') shape += '<path d="m66 74 15 6m73-6-15 6" class="seam"/>';
  } else {
    const retro = model === 'retro-shoe';
    const accent = garment.id === 'C02' ? secondary : garment.id === 'C01' ? safeColor(garment.secondaryColors[1]) : secondary;
    shape = `<path d="M37 104q12 5 21-13l9-18q14 12 36 12l24 26 38 9q20 3 22 19l-2 17H34q-8-13 3-52Z" fill="${color}"/><path d="M33 140q72 7 154-2l-2 18q-71 9-151 0Z" fill="${garment.id === 'C04' ? '#ECECE8' : '#FAFAF7'}"/><path d="M37 150h144M63 81l-9 51m79-18q-14 10-11 27" class="seam"/>`;
    shape += garment.id === 'C02' ? `<path d="M66 113q-3 17 12 13l59-25-55 15q-11 5-16-3Z" fill="${accent}" stroke="none"/>` : `<path d="M66 123q30 3 51-21l12 12q-24 22-61 18Z" fill="${retro ? '#FFFFFF' : accent}" stroke-opacity=".15"/>`;
    shape += `<path d="m92 91 15-5m-8 12 15-5m-8 12 15-5m-8 12 15-5" stroke="${garment.id === 'C02' ? '#AAA7A3' : '#FFFFFF'}" stroke-width="3"/>`;
    if (retro) shape += '<path d="M145 127h2m6 2h2m6 2h2M42 111h10" class="seam"/>';
  }
  return `<svg class="garment-svg" viewBox="0 0 220 220" role="img" aria-labelledby="${uid}-title"><title id="${uid}-title">${escapeHTML(garment.name)} — ${escapeHTML(info.details)}</title><defs><pattern id="${uid}-texture" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".6" fill="#FFFFFF" opacity=".26"/></pattern></defs><ellipse cx="110" cy="204" rx="59" ry="5" fill="#202020" opacity=".055"/><g stroke="#202020" stroke-opacity=".3" stroke-width="1.4" stroke-linejoin="round">${shape}</g></svg>`;
}
