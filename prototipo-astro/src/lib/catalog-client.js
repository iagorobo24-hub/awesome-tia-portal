import {matchesResource,selectionManifest} from './library-model.js';
const root=document.getElementById('catalog');
if(root) init(root);
async function init(root){
 const $=id=>document.getElementById(id);
 const controls=[...root.querySelectorAll('[data-filter]')];
 const search=$('cat-search'),sort=$('cat-sort'),favorite=$('cat-favorite'),cards=$('cat-cards-view'),table=$('cat-table-view');
 const views=['cards','compact','table'];let view='cards',resources=[],visible=[],selected=new Set();
 const byCard=new Map([...cards.querySelectorAll('[data-resource]')].map(e=>[e.dataset.resource,e]));
 const byRow=new Map([...table.querySelectorAll('[data-resource]')].map(e=>[e.dataset.resource,e]));
 const say=message=>{$('cat-feedback').textContent=message};
 const saved=()=>{try{const a=JSON.parse(localStorage.getItem('tia-portal-favorites-v1')??'[]');return new Set(Array.isArray(a)?a:[])}catch{return new Set()}};
 function syncSelection(){
  root.querySelectorAll('[data-select-resource]').forEach(e=>e.checked=selected.has(e.dataset.selectResource));
  $('cat-selection-count').textContent=selected.size+' seleccionados';
  $('cat-clear-selection').disabled=!selected.size;$('cat-export').disabled=!selected.size;
  $('cat-compare').disabled=selected.size<2||selected.size>4;
 }
 function state(){return {q:search.value,...Object.fromEntries(controls.map(e=>[e.dataset.filter,e.value])),favorite:favorite.checked?'1':'',sort:sort.value,view}}
 function render(write=false,replace=false){
  const f=state();const s=saved();
  const activeCount=controls.filter(e=>e.value&&e.value!=="").length;
  document.getElementById('cat-active-filters').textContent=activeCount;
  visible=resources.filter(r=>matchesResource(r,f,s)).sort((a,b)=>{
   const key=f.sort==='type'?'type':f.sort==='status'?'status':'name';return a[key].localeCompare(b[key],'es')||a.name.localeCompare(b.name,'es')});
  const ids=new Set(visible.map(r=>r.id));
  for(const [id,e] of byCard)e.hidden=!ids.has(id);
  for(const [id,e] of byRow)e.hidden=!ids.has(id);
  for(const item of visible){cards.append(byCard.get(item.id));table.querySelector('tbody').append(byRow.get(item.id))}
  cards.hidden=view==='table';cards.classList.toggle('is-compact',view==='compact');table.hidden=view!=='table';
  views.forEach(v=>{const b=$('cat-view-'+v);b.classList.toggle('active',v===view);b.setAttribute('aria-pressed',String(v===view))});
  $('cat-empty').hidden=visible.length!==0;$('cat-summary').textContent=visible.length+' de '+resources.length+' recursos';
  $('cat-select-visible').disabled=!visible.length;syncSelection();
  if(write){const url=new URL(location.href);for(const [k,v] of Object.entries(f)){if(v)url.searchParams.set(k,v);else url.searchParams.delete(k)}url.searchParams.delete('tia');url.searchParams.delete('plc');if(url.href!==location.href)history[replace?'replaceState':'pushState']({},'',url)}
 }
 function restore(){
  const p=new URLSearchParams(location.search);search.value=p.get('q')??'';
  for(const e of controls){const k=e.dataset.filter;const fallback=k==='type'&&root.dataset.scopeTypes&&!root.dataset.scopeTypes.includes(',')?root.dataset.scopeTypes:'';e.value=p.get(k)??(k==='tiaVersion'?p.get('tia'):k==='plcFamily'?p.get('plc'):null)??fallback;if(e.selectedIndex<0)e.value=fallback}
  sort.value=p.get('sort')??'name';if(sort.selectedIndex<0)sort.value='name';
  favorite.checked=p.get('favorite')==='1';view=views.includes(p.get('view'))?p.get('view'):'cards';render();
 }
 try{
  const response=await fetch(root.dataset.index);if(!response.ok)throw Error('HTTP '+response.status);
  const index=await response.json();if(index.schemaVersion!==1||!Array.isArray(index.resources))throw Error('Índice inválido');
  resources=index.resources.filter(r=>byCard.has(r.id)&&byRow.has(r.id));if(resources.length!==byCard.size)throw Error('Catálogo e índice no coinciden');
 }catch(e){say('No se pudo cargar el índice interactivo. Las fichas siguen disponibles.');root.querySelectorAll('button:not([data-favorite]),select,input:not([data-favorite])').forEach(e=>e.disabled=true);return}
 // Read URL only after the canonical static index is available.
 restore();root.dataset.ready='true';
 for(const e of [...controls,sort,favorite])e.addEventListener('change',()=>render(true));
 search.addEventListener('input',()=>render(true,true));
 views.forEach(v=>$('cat-view-'+v).addEventListener('click',()=>{view=v;render(true)}));
 $('cat-reset').addEventListener('click',()=>{search.value='';controls.forEach(e=>e.value=e.dataset.filter==='type'&&!root.dataset.scopeTypes.includes(',')?root.dataset.scopeTypes:'');sort.value='name';favorite.checked=false;view='cards';render(true);search.focus()});
 root.addEventListener('change',e=>{const cb=e.target;if(cb.matches('[data-select-resource]')){if(cb.checked)selected.add(cb.dataset.selectResource);else selected.delete(cb.dataset.selectResource);syncSelection()}});
 $('cat-select-visible').addEventListener('click',()=>{visible.forEach(r=>selected.add(r.id));syncSelection()});
 $('cat-clear-selection').addEventListener('click',()=>{selected.clear();syncSelection()});
 $('cat-compare').addEventListener('click',()=>{if(selected.size<2||selected.size>4)return;const url=new URL(root.dataset.compare,location.href);url.searchParams.set('ids',[...selected].join(','));location.href=url.href});
 $('cat-export').addEventListener('click',()=>{if(!selected.size)return;const value=selectionManifest(resources,selected);const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)+'\n'],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='awesome-tia-seleccion.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);say('Manifiesto de selección generado.')});
 window.addEventListener('popstate',restore);
 window.addEventListener('storage',()=>{if(favorite.checked)render()});
 document.addEventListener('portal-favorites-changed',()=>{if(favorite.checked)render()});
}
