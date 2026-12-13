import { detailedGarmentSVG, detailedModels } from './detailed-illustration.js';
import { safeColor as c, escapeHTML as e } from '../utils/html.js';
let sequence=0;
export function customGarmentSVG(item){
 if(detailedModels.includes(item.illustration.model)||item.illustration.design)return detailedGarmentSVG(item);
 const v=item.illustration,fill=c(item.primaryColor),secondary=c(item.secondaryColors[0]||'#FFFFFF'),seam=c(v.seamColor||'#808080');
 const stroke=v.seams===false?'none':seam,uid=`custom-${++sequence}`;
 let art='';
 if(['remeras','polos'].includes(item.category)){
  const paths={short:'M65 39 88 29Q110 39 132 29l23 10 29 43-27 17-15-22 5 108H73l5-108-15 22-27-17Z',long:'M65 39 88 29Q110 39 132 29l23 10 44 106-24 9-33-77 5 108H73l5-108-33 77-24-9Z',sleeveless:'M78 39 88 29Q110 39 132 29l10 10q-12 28 0 38l5 108H73l5-108q12-10 0-38Z'};
  art=`<path d="${paths[v.sleeveType]||paths.short}" fill="${fill}"/>`;
  if(v.collarType==='polo'||v.model==='polo')art+=`<path d="m88 29 22 13-13 21-15-26Zm44 0-22 13 13 21 15-26Z" fill="${c(v.collarColor||fill)}"/><path d="M110 44v38" stroke="${stroke}"/>`;
  else art+=`<path d="${v.collarType==='v'?'M88 29 110 56 132 29':'M88 29q22 26 44 0'}" fill="${c(v.collarColor||fill)}" stroke="${c(v.trimColor||fill)}" stroke-width="3"/>`;
  if(v.buttons)art+='<circle cx="111" cy="61" r="2" fill="#EAE6DE"/><circle cx="111" cy="74" r="2" fill="#EAE6DE"/>';
  if(v.pockets)art+=`<path d="M122 82h17v20l-8 5-9-5Z" fill="${fill}" stroke="${stroke}"/>`;
  if(v.sleeveTrim&&v.sleeveType!=='sleeveless')art+=`<path d="${v.sleeveType==='long'?'m23 142 23 9m151-9-23 9':'m39 78 26 16m-23-20 26 16m113-12-26 16m23-20-26 16'}" fill="none" stroke="${c(v.sleeveColor||secondary)}" stroke-width="3"/>`;
  if(v.trimColor&&v.collarType==='polo')art+=`<path d="m85 37 12 20 10-15m28-5-12 20-10-15" fill="none" stroke="${c(v.trimColor)}" stroke-width="2"/>`;
  if(v.logo)art+=`<text x="127" y="77" stroke="none" fill="${secondary}" font-size="9">${e(v.logo)}</text>`;
  art+=`<path d="M76 177h68" stroke="${stroke}"/>`;
  if(v.texture)art+=`<path d="M85 112h50v57H85Z" fill="url(#${uid}-texture)" stroke="none"/>`;
 }else if(item.category!=='calzados'){
  const short=item.category==='shorts',hem=short?(v.model==='sport-shorts'?158:148):195,slim=['slim','cargo'].includes(v.model);
  art=`<path d="M70 28h80l${short?13:4} ${hem-28}h-${slim?30:38}l-${slim?14:8}-${hem-82}h-2l-${slim?14:8} ${hem-82}H${short?57:66}Z" fill="${fill}"/><path d="M70 40h80M110 40v43M68 ${hem-8}h29m26 0h29" stroke="${stroke}" fill="none"/>`;
  if(v.pockets)art+=`<path d="M75 46q3 21-7 27m77-27q-3 21 7 27" stroke="${stroke}" fill="none"/>${v.model==='cargo'?`<path d="M68 87h27v33H67Zm57 0h27l1 33h-28Z" fill="${fill}" stroke="${stroke}"/>`:''}`;
  if(v.buttons)art+=`<circle cx="111" cy="34" r="2" fill="${secondary}"/><path d="M81 28v14m58-14v14" stroke="${stroke}"/>`;
  if(v.drawstring)art+=`<path d="M109 38q-13-10-11 0 8 8 13 0 10-9 11-1 0 7-11 1m0 0-7 25m7-25 7 22" fill="none" stroke="${secondary}" stroke-width="2"/>`;
  if(v.model==='cargo')art+=`<path d="M68 185h27m30 0h27" stroke="${stroke}"/>`;
 }else{
  art=`<path d="M37 104q12 5 21-13l9-18q14 12 36 12l24 26 38 9q20 3 22 19l-2 17H34q-8-13 3-52Z" fill="${fill}"/><path d="M33 140q72 7 154-2l-2 18q-71 9-151 0Z" fill="${c(v.soleColor||'#FFFFFF')}"/><path d="M37 150h144M63 81l-9 51m79-18q-14 10-11 27" fill="none" stroke="${stroke}"/>`;
  if(v.sideStripe)art+=`<path d="M66 123q30 3 51-21l12 12q-24 22-61 18Z" fill="${c(v.stripeColor||secondary)}"/>`;
  if(v.laces)art+=`<path d="m92 91 15-5m-8 12 15-5m-8 12 15-5m-8 12 15-5" stroke="${c(v.laceColor||'#FFFFFF')}" stroke-width="3"/>`;
  if(v.model==='retro-shoe')art+=`<path d="M145 127h2m6 2h2m6 2h2" stroke="${stroke}"/>`;
 }
 return `<svg class="garment-svg" viewBox="0 0 220 220" role="img" aria-labelledby="${uid}"><title id="${uid}">${e(item.name)} — ${e(v.details)}</title><defs><pattern id="${uid}-texture" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".6" fill="#FFFFFF" opacity=".26"/></pattern></defs><ellipse cx="110" cy="204" rx="59" ry="5" fill="#202020" opacity=".055"/><g stroke="#202020" stroke-opacity=".3" stroke-width="1.4" stroke-linejoin="round">${art}</g></svg>`;
}
