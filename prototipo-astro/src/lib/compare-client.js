import {typeLabels,statusLabels,levelLabels,formatLabels,sourceLabels,flattenFields,selectedResources} from './library-model.js';
const root=document.getElementById('resource-comparison');
if(root) init(root);
async function init(root){
 const selects=[...root.querySelectorAll('select')],status=document.getElementById('compare-status'),output=document.getElementById('compare-output'),table=document.getElementById('compare-table');
 let resources;
 try{const response=await fetch(root.dataset.index);if(!response.ok)throw Error('HTTP '+response.status);const data=await response.json();if(data.schemaVersion!==1||!Array.isArray(data.resources))throw Error('Índice inválido');resources=data.resources}catch{status.textContent='No se pudo cargar el índice. Consulta las fichas individuales.';return}
 const text=(tag,value)=>{const e=document.createElement(tag);e.textContent=value;return e};
 const link=(href,name)=>{const e=text('a',name);e.href=href;return e};
 const list=(items,render)=>{if(!items.length)return text('span','No consta');const ul=document.createElement('ul');for(const item of items){const li=document.createElement('li');li.append(render(item));ul.append(li)}return ul};
 const descriptors=[
 ['Finalidad',r=>text('span',r.description||'Consultar ficha')],
 ['Tipo',r=>text('span',typeLabels[r.type]??r.type)],
 ['Estado',r=>{const e=text('span',statusLabels[r.status]??r.status);e.className='validation-badge validation-badge--'+r.status;return e}],
 ['Nivel',r=>text('span',levelLabels[r.level]??r.level)],
 ['TIA / compatibilidad declarada',r=>text('span',[...new Set([r.tia,...r.compat].filter(Boolean))].join(', ')||'No consta')],
 ['Familia PLC / panel HMI',r=>text('span',[...r.plc,...r.hmi].join(', ')||'No consta')],
 ['Fuente de biblioteca',r=>text('span',r.sources.map(x=>sourceLabels[x]??x).join(', ')||'Sin fuente declarada')],
 ['Compilación',r=>text('span',r.build||'No acreditada')],
 ['Ejecución',r=>text('span',r.run||'No acreditada')],
 ['Interfaz de fuente',r=>r.interface?list(flattenFields(r.interface.fields),f=>text('code',f.path+' : '+f.type+(f.direction?' · '+f.direction:''))):text('span','No hay interfaz extraída; consultar diseño en ficha')],
 ['Dependencias declaradas',r=>list(r.depends,d=>d.href?link(d.href,d.name):text('span',d.name+' (sin ficha resuelta)'))],
 ['Evidencias declaradas',r=>list(r.evidence,e=>e.href?link(e.href,e.file):text('span',e.file+' (sin descarga publicada)'))],
 ['Archivos publicados',r=>list(r.artifacts,a=>link(a.href,a.file+' · '+(formatLabels[a.type]??a.type)+' · '+a.size+' B'))]
 ];
 function render(update=false){
  const raw=selects.map(s=>s.value).filter(Boolean);const chosen=selectedResources(resources,raw,4);
  if(update){const url=new URL(location.href);if(raw.length)url.searchParams.set('ids',raw.join(','));else url.searchParams.delete('ids');history.replaceState(null,'',url)}
  table.replaceChildren();output.hidden=chosen.length<2||new Set(raw).size!==raw.length;
  if(new Set(raw).size!==raw.length){status.textContent='Selecciona recursos diferentes, sin duplicados.';return}
  if(chosen.length<2){status.textContent='Selecciona al menos dos recursos distintos.';return}
  status.textContent=chosen.length+' recursos comparados. Los estados son individuales.';
  const head=document.createElement('thead'),row=document.createElement('tr');let th=text('th','Característica');th.scope='col';row.append(th);
  for(const r of chosen){th=document.createElement('th');th.scope='col';th.append(link(r.href,r.name));row.append(th)}head.append(row);table.append(head);
  const body=document.createElement('tbody');for(const [label,fn] of descriptors){const tr=document.createElement('tr'),heading=text('th',label);heading.scope='row';tr.append(heading);for(const r of chosen){const td=document.createElement('td');td.append(fn(r));tr.append(td)}body.append(tr)}table.append(body)
 }
 const valid=new Set(resources.map(r=>r.id));const params=new URLSearchParams(location.search);const ids=[...new Set((params.get('ids')??'').split(',').filter(id=>valid.has(id)))].slice(0,4);selects.forEach((s,i)=>{s.value=ids[i]??'';s.addEventListener('change',()=>render(true))});render();root.dataset.ready='true';
}
