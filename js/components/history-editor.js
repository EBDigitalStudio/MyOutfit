import { openDialog } from './dialog.js';
import { field, selectField, checkField } from './form-fields.js';
import { outfitPreview } from './outfit-preview.js';
import { saveUsage } from '../services/history-service.js';
import { today } from '../utils/dates.js';
import { perform } from './toast.js';
import { escapeHTML as e } from '../utils/html.js';
import { openGarmentSelector } from './garment-selector.js';
import { getState } from '../services/storage.js';
import { outfitKey } from '../services/wardrobe-service.js';
export function openHistoryEditor(result,rules,record=null){
 const dialog=openDialog(`<h2 id="dialog-title">${record?'Corregí el uso registrado':'Usar este outfit'}</h2>${outfitPreview(result.garments)}<form id="usage-form"><div class="form-grid">${field('date','Fecha de uso',record?.date||today(),'date','required')}${selectField('occasion','Ocasión',Object.keys(rules.occasions),record?.occasion||'Uso cotidiano')}</div><label class="editor-field"><span>Notas (opcional)</span><textarea name="notes" maxlength="2000">${e(record?.notes||'')}</textarea></label>${record?'':checkField('laundry','Mandar una unidad de cada prenda a lavar',false)}<p class="filter-hint">Registrar el uso no cambia la disponibilidad salvo que marques la opción de lavado. Corregir o eliminar un uso tampoco cambia las unidades.</p><div class="form-actions"><button class="button secondary-button" type="button" data-cancel>Cancelar</button><button class="button" type="submit">Guardar uso</button></div></form>`,{className:'outfit-dialog'});
 const form=dialog.querySelector('form');form.querySelector('[data-cancel]').addEventListener('click',()=>dialog.close());
 if(record){const changes=document.createElement('div');changes.className='form-actions';changes.innerHTML='<span>Corregir prendas:</span><button type="button" class="text-link" data-usage-slot="top">Parte superior</button><button type="button" class="text-link" data-usage-slot="bottom">Parte inferior</button><button type="button" class="text-link" data-usage-slot="shoes">Calzado</button>';form.prepend(changes);changes.querySelectorAll('[data-usage-slot]').forEach(button=>button.addEventListener('click',()=>{const data=new FormData(form),saved={...record,date:String(data.get('date')),occasion:String(data.get('occasion')),notes:String(data.get('notes'))},slot=button.dataset.usageSlot;dialog.close();openGarmentSelector(getState().items,slot,result.garments[slot].id,id=>{const item=getState().items.find(item=>item.id===id),garments={...result.garments};if(item)garments[slot]=item;openHistoryEditor({key:outfitKey(garments),garments},rules,saved);});}));}
 form.addEventListener('submit',async event=>{event.preventDefault();const data=new FormData(form);form.querySelector('[type=submit]').disabled=true;const ok=await perform(()=>saveUsage(result,{date:data.get('date'),occasion:data.get('occasion'),notes:data.get('notes')},{id:record?.id,laundry:data.has('laundry')}),'Uso guardado');if(ok)dialog.close();else form.querySelector('[type=submit]').disabled=false;});
}
