import { icon } from './icons.js';
export function openDialog(content,{className='',label='dialog-title'}={}) {
 document.querySelector('dialog')?.close();
 const trigger=document.activeElement,dialog=document.createElement('dialog');
 dialog.className=`app-dialog ${className}`;dialog.setAttribute('aria-labelledby',label);
 dialog.innerHTML=`<button class="icon-button close-dialog" aria-label="Cerrar">${icon('close')}</button>${content}`;
 document.body.append(dialog);document.body.classList.add('modal-open');
 dialog.querySelector('.close-dialog').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();});
 dialog.addEventListener('close',()=>{dialog.remove();if(!document.querySelector('dialog[open]'))document.body.classList.remove('modal-open');if(trigger?.isConnected)trigger.focus();},{once:true});
 dialog.showModal();return dialog;
}
