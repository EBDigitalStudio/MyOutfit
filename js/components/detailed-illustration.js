import { safeColor as c, escapeHTML as e } from '../utils/html.js';
let sequence=0;
export const detailedModels=['short-shirt','long-shirt','striped-shirt','diamond-shirt','football-shirt','blazer','dress-trousers','moc-shoe','derby','sandals'];
export function detailedGarmentSVG(item){
 const v=item.illustration,uid=`detail-${++sequence}`,fill=c(item.primaryColor),accent=c(v.trimColor||item.secondaryColors[1]||'#263C91'),dark=c(v.collarColor||item.secondaryColors[0]||'#171D29'),seam=c(v.seamColor||'#80858D'),button=c(v.buttonColor||'#E5E4E0');
 const pattern=v.pattern||({'striped-shirt':'stripes','diamond-shirt':'diamonds'}[v.model])||'plain';
 const fabric=pattern==='plain'?fill:`url(#${uid}-${pattern})`;
 const pocket=v.pockets?`<path d="M124 79h18v22l-9 5-9-5Z" fill="${fabric}" stroke="${seam}"/><path d="M124 83h18" stroke="${seam}"/>`:'';
 const buttons=(ys,x=110)=>v.buttons===false?'':ys.map(y=>`<circle cx="${x}" cy="${y}" r="1.8" fill="${button}"/>`).join('');
 let art='';
 if(item.category==='camisas'){
  const short=v.sleeveType?v.sleeveType==='short':v.model==='short-shirt';
  art=`<path d="${short?'M68 39 89 28h42l21 11 29 43-25 15-13-22 4 103q-37 18-74 0l4-103-13 22-25-15Z':'M68 39 89 28h42l21 11 43 119-25 8-27-91 4 103q-37 18-74 0l4-103-27 91-25-8Z'}" fill="${fabric}"/>`;
  if(v.checkedTrim)art+=`<path d="M89 29h42v15H89Zm17 16h7v137h-7Z" fill="url(#${uid}-check)"/>`;
  art+=`<path d="M108 47v137m5-137v137" stroke="${seam}" opacity=".65"/><path d="m89 28 21 15-14 20-14-26Zm42 0-21 15 14 20 14-26Z" fill="${fill}"/>${buttons([63,83,103,123,143,164])}${pocket}`;
  if(short)art+=`<path d="m41 79 24 15m90 0 24-15" class="seam"/>`;
  else art+=`<path d="m28 146 25 8-3 12-25-8Zm139 8 25-8 3 12-25 8Z" fill="${fabric}"/>${buttons([157],41)}${buttons([157],179)}`;
  if(v.checkedTrim)art+='<path d="m130 84 4-4 4 4-4 4Z" fill="#6C8297"/>';
 }else if(v.model==='football-shirt'||v.design==='beige-basic'){
  art=`<path d="M65 39 88 29Q110 39 132 29l23 10 29 43-27 17-15-22 5 108H73l5-108-15 22-27-17Z" fill="${fill}"/><path d="M88 29q22 26 44 0" fill="none" stroke="${dark}" stroke-width="7"/>`;
  if(v.model==='football-shirt'){
   art+=`<path d="M88 29q22 26 44 0m-49 6-16 6m66-6 16 6m-111 40 26 16m91 0 26-16" fill="none" stroke="${accent}" stroke-width="2"/><path d="m68 40 17-7m50 0 17 7m-113 40 26 16m90 0 26-16" stroke="${dark}" stroke-width="6"/><path d="m76 129 8 12-2 43H73Zm68 0-8 12 2 43h9Z" fill="${accent}"/>`;
   art+=`<path d="M122 67q9 4 18 0v14q-1 11-9 15-8-4-9-15Z" fill="none" stroke="${dark}" stroke-width="2"/><path d="M124 77h14m-14 5h14m-10-11v7m6-7v7m-7 5v7m5-7v7" stroke="${dark}"/><text x="125" y="82" font-size="4" fill="${dark}" stroke="none">FCB</text><path d="m87 67 5 8-5 13-5-13Zm-7 1 5 5-3 9-5-7Zm14 0-5 5 3 9 5-7Z" fill="${dark}"/><circle cx="110" cy="117" r="13" fill="${dark}"/><path d="M101 112q10-4 19 1m-18 4q9-3 16 1m-14 4q6-2 12 1" fill="none" stroke="${fill}" stroke-width="2" stroke-linecap="round"/><text x="110" y="142" text-anchor="middle" font-size="10" fill="${dark}" stroke="none">Spotify</text>`;
  }else art+='<path d="m129 77 4-4 4 4-4 4Z" fill="#777C7D"/><path d="M132 175h11v10h-11Z" fill="#223047"/><path d="M134 178h7m-7 3h7" stroke="#CED1D1" stroke-width="1"/>';
 }else if(v.model==='blazer'){
  art=`<path d="M70 38 92 26h36l22 12 39 130-23 8-24-90 5 104h-35l-4-15-5 15H73l5-104-24 90-23-8Z" fill="${fill}"/><path d="m92 26 18 65 18-65-18 13Z" fill="#121216"/><path d="m92 26-13 28 14 4-9 13 26 37-9-59Zm36 0 13 28-14 4 9 13-26 37 9-59Z" fill="${fill}" stroke="#606065"/><path d="M110 108v70" stroke="${seam}"/>${v.buttons===false?'':Array.from({length:v.buttonCount||2},(_,i)=>`<circle cx="113" cy="${120+i*18}" r="2.5" fill="#0D0D10"/>`).join('')}${v.pockets===false?'':'<path d="M80 139h21v8H80Zm41 0h19v8h-19ZM123 78h16" fill="#29292D"/>'}`;
 }else if(v.model==='dress-trousers'||v.design?.includes('chino')||v.design==='denim'){
  const short=item.category==='shorts',hem=short?148:195;
  art=`<path d="M70 28h80l${short?13:4} ${hem-28}h-38l-8-${hem-82}h-2l-8 ${hem-82}H${short?57:66}Z" fill="${fill}"/>`;
  if(v.texture)art+=`<path d="M70 28h80l13 120h-38l-8-66h-2l-8 66H57Z" fill="url(#${uid}-fine)"/>`;
  art+=`<path d="M70 40h80M81 28v14m58-14v14m-29-2v40q9 0 9-12V40" fill="none" stroke="${seam}"/>${v.buttons===false?'':`<circle cx="111" cy="34" r="2.5" fill="${c(v.buttonColor||'#303641')}"/>`}`;
  if(v.pockets!==false)art+=`<path d="${v.design==='denim'?'M75 46q3 21-7 27m77-27q-3 21 7 27M78 49h13v10':'M73 47 91 44 70 68m77-21-18-3 21 24'}" fill="none" stroke="${seam}"/>`;
  if(v.model==='dress-trousers')art+=`<path d="M88 77 83 187m49-110 5 110" fill="none" stroke="#77777D" opacity=".6"/>`;
  if(v.wash)art+='<path d="m83 83-5 72m59-72 5 72" stroke="#8BA2B8" opacity=".16" stroke-width="13"/>';
  if(v.design==='textured-chino')art+='<path d="M141 55h3v7h-3Z" fill="#B54846"/><path d="M144 55h3v7h-3Z" fill="#EFEDE6"/><path d="M147 55h3v7h-3Z" fill="#263C72"/>';
 }else if(v.model==='sandals'){
  art=`<path d="M78 173q-14-21-9-55l15-54q9-24 28-24 33 0 39 24l4 86q-1 43-44 45-23 0-33-22Z" fill="${c(v.soleColor||'#232323')}"/><path d="M82 169q-14-24-6-51l14-53q5-18 23-18 29 0 31 22l5 78q0 38-37 41-20 0-30-19Z" fill="${c(v.insoleColor||'#78634E')}"/><path d="M83 74q31-14 63 0l2 23q-33-14-71 0Zm-9 48q35-14 76 1v24q-41-15-79 0Z" fill="${fill}"/><path d="M81 158q24 19 62-1l-2 19q-32 22-57 0Z" fill="${fill}"/><path d="M83 79q31-12 60-1m-67 50q34-12 71 1m-61 40q24 16 52-1" fill="none" stroke="${seam}" stroke-dasharray="2 2"/><path d="M129 72h15v23h-15Zm2 49h16v24h-16Z" fill="none" stroke="#9A9B90" stroke-width="3"/><path d="M87 85h8v4h-8Zm-8 49h8v4h-8Z" fill="${accent}"/>`;
 }else{
  const moc=v.model==='moc-shoe';
  art=`<path d="M35 120 42 91q19 10 29-12l25 9 28 27 44 8q24 6 23 26l-3 13H34Z" fill="${fill}"/><path d="M34 148q78 10 156-1l-2 15q-81 12-154 0Z" fill="${c(v.soleColor||'#171719')}"/><path d="M36 161h36v8H36Z" fill="${fill}"/>`;
  if(moc)art+=`<path d="M115 119q42-5 61 15 9 13-13 15l-57-5q-14-13 9-25Z" fill="none" stroke="${seam}" stroke-dasharray="2 2"/><path d="M43 110 66 130 94 124m-48 18 42-5" fill="none" stroke="${seam}"/><path d="M56 117h1m5 3h1m5 3h1" stroke="${seam}" stroke-width="2"/>`;
  else art+=`<path d="m72 89 18 2 30 28-23 10-25-22Zm29 0 19 25-9 13-22-26Z" fill="${fill}" stroke="#55555B"/><path d="M125 122q-4 13 6 27" fill="none" stroke="#37373D"/>`;
  if(v.laces!==false)for(let i=0;i<3;i++)art+=`<circle cx="${84+i*7}" cy="${100+i*7}" r="2.5" fill="${moc?'#A9A49B':'#333337'}"/><circle cx="${97+i*7}" cy="${95+i*7}" r="2.5" fill="${moc?'#A9A49B':'#333337'}"/><path d="m${84+i*7} ${100+i*7} 13-5" stroke="${c(v.laceColor||fill)}" stroke-width="2"/>`;
 }
 return `<svg class="garment-svg" viewBox="0 0 220 220" role="img" aria-labelledby="${uid}"><title id="${uid}">${e(item.name)} — ${e(v.details)}</title><defs><pattern id="${uid}-stripes" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 0h8v8H0Z" fill="${fill}"/><path d="M2 0v8" stroke="${c(v.patternColor||'#D3DBDF')}" stroke-width="2"/></pattern><pattern id="${uid}-diamonds" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 0h9v9H0Z" fill="${fill}"/><path d="m4 2 2 2-2 2-2-2Z" fill="${c(v.patternColor||'#879BB6')}"/></pattern><pattern id="${uid}-check" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0h6v6H0Z" fill="#DFE4E6"/><path d="M2 0v6M0 2h6" stroke="#667D91" stroke-width="2"/></pattern><pattern id="${uid}-fine" width="4" height="4" patternUnits="userSpaceOnUse"><path d="m0 1 4 2" stroke="#BAC4CE" opacity=".22" stroke-width=".6"/></pattern></defs><ellipse cx="110" cy="204" rx="59" ry="5" fill="#202020" opacity=".055"/><g stroke="#202020" stroke-opacity=".3" stroke-width="1.2" stroke-linejoin="round">${art}</g></svg>`;
}
