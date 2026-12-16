import {validateSignals,signalConflicts,parseSignalCSV,parseSignalJSON,SIGNAL_HEADERS} from './signal-model.js';
import {parseDir} from './math/addressing.js';
import {exportarCSV,descargarArchivo} from './export.js';
let variables=[],editing=null;
const $=id=>document.getElementById(id);
const fields={nombre:'varNombre',tipo:'varTipo',direccion:'varDireccion',grupo:'varGrupo',comentario:'varComentario'};
const value=id=>$(id).value.trim();
const msg=text=>{$('alertaVar').style.display=text?'block':'none';$('errorMensajeVar').textContent=text};
function cancel(){editing=null;$('btnAgregarFila').textContent='Agregar fila';$('varCancel').hidden=true;$('varNombre').value='';$('varComentario').value=''}
function render(){
 const conflicts=signalConflicts(variables),filter=value('varFilter').toLowerCase(),area=value('varArea'),body=$('tbodyVars');body.replaceChildren();let visible=0;
 variables.forEach((v,i)=>{
  if(area&&parseDir(v.direccion).area!==area||filter&&!Object.values(v).join(' ').toLowerCase().includes(filter))return;
  visible++;const tr=document.createElement('tr');tr.dataset.signal=v.nombre;
  for(const key of ['nombre','tipo','direccion','grupo','comentario']){const td=document.createElement('td');td.textContent=v[key];if(key==='direccion'&&conflicts[i].length){td.dataset.conflict='true';const note=document.createElement('small');note.textContent=' · Solapa con '+conflicts[i].join(', ');td.append(note)}tr.append(td)}
  const td=document.createElement('td');for(const [label,action] of [['Editar',()=>{editing=i;for(const [key,id] of Object.entries(fields))$(id).value=v[key];$('btnAgregarFila').textContent='Guardar cambios';$('varCancel').hidden=false;$('varNombre').focus()}],['Eliminar',()=>{variables.splice(i,1);cancel();render();$('varNombre').focus()}]]){const b=document.createElement('button');b.type='button';b.className='btn-ghost';b.textContent=label;b.setAttribute('aria-label',label+' '+v.nombre);b.addEventListener('click',action);td.append(b)}tr.append(td);body.append(tr)
 });
 const n=conflicts.filter(c=>c.length).length;msg(n?'Existen solapamientos de bits en '+n+' señales. Revisa antes de usar la lista.':'');
 $('signalsTable').hidden=visible===0;
 $('varSummary').textContent=visible+' de '+variables.length+' señales · '+variables.filter(v=>parseDir(v.direccion).area==='E').length+' entradas · '+variables.filter(v=>parseDir(v.direccion).area==='A').length+' salidas · '+variables.filter(v=>parseDir(v.direccion).area==='M').length+' marcas';
 $('btnExportarCSV').disabled=!variables.length;$('varExportJSON').disabled=!variables.length;
}
function add(){
 const row=Object.fromEntries(Object.entries(fields).map(([k,id])=>[k,$(id).value]));const next=[...variables];if(editing===null)next.push(row);else next[editing]=row;
 try{variables=validateSignals(next);cancel();render()}catch(e){msg(e.message)}
}
function replace(next){if(variables.length&&!window.confirm('¿Sustituir la lista actual por la nueva?'))return false;variables=next;cancel();render();return true}
$('btnAgregarFila').addEventListener('click',add);$('varCancel').addEventListener('click',cancel);
$('btnLimpiarTabla').addEventListener('click',()=>replace([]));
$('varExample').addEventListener('click',()=>replace(validateSignals([{nombre:'Marcha',tipo:'BOOL',direccion:'I0.0',grupo:'Motor',comentario:'Pulsador'},{nombre:'Confirmacion',tipo:'BOOL',direccion:'I0.1',grupo:'Motor',comentario:'Realimentación'},{nombre:'OrdenMotor',tipo:'BOOL',direccion:'Q0.0',grupo:'Motor',comentario:'Orden documental'},{nombre:'Presion',tipo:'INT',direccion:'IW2',grupo:'Proceso',comentario:'Valor crudo'}])));
$('varFilter').addEventListener('input',render);$('varArea').addEventListener('change',render);
$('btnExportarCSV').addEventListener('click',()=>descargarArchivo(exportarCSV(SIGNAL_HEADERS,variables.map(v=>[v.nombre,v.tipo,v.direccion,v.grupo,v.comentario])),'tabla_variables.csv'));
$('varExportJSON').addEventListener('click',()=>descargarArchivo(JSON.stringify({schemaVersion:1,kind:'tia-signal-list',status:'documental',signals:variables},null,2),'lista-senales.json','application/json'));
$('varLoad').addEventListener('click',async()=>{
 const status=$('varImportStatus'),file=$('varImport').files?.[0];if(!file){status.textContent='Selecciona un archivo.';return}
 try{if(file.size>300000)throw Error('Archivo demasiado grande.');const text=await file.text();let next;if(file.name.toLowerCase().endsWith('.csv'))next=parseSignalCSV(text);else if(file.name.toLowerCase().endsWith('.json'))next=parseSignalJSON(text);else throw Error('Extensión no admitida.');status.textContent=replace(next)?next.length+' señales importadas.':'Importación cancelada.'}catch(e){status.textContent='No se modificó la lista: '+e.message}
});
for(const id of ['varNombre','varDireccion','varComentario'])$(id).addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();add()}});
render();
