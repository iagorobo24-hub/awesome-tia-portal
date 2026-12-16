import {analyzeSequence,nextState} from './math/laboratory.js';
import {descargarArchivo} from './export.js';
const $=id=>document.getElementById(id),read=id=>$(id).value.trim();
let states=[],transitions=[],current=null,trace=[];
const text=(tag,value)=>{const e=document.createElement(tag);e.textContent=value;return e};
function fail(message){$('alertaEstados').style.display=message?'block':'none';$('errorMensajeEstados').textContent=message}
function button(label,action){const b=text('button',label);b.type='button';b.className='btn-ghost';b.addEventListener('click',action);return b}
function invalidate(){current=null;trace=[];$('resultadoAnalisis').style.display='none';render()}
function render(){
 const initial=read('estadoInicial'),body=$('tbodyEstados'),trans=$('stateTransitions');body.replaceChildren();trans.replaceChildren();
 $('statesTable').hidden=!states.length;$('statesEmpty').hidden=!!states.length;
 $('transitionsTable').hidden=!transitions.length;$('transitionsEmpty').hidden=!!transitions.length;
 const selects=[$('transEstado'),$('transDestino')];for(const sel of selects){const v=sel.value;sel.replaceChildren(...states.map(s=>new Option(s.id,s.id)));if(states.some(s=>s.id===v))sel.value=v}
 for(const s of states){const row=document.createElement('tr');for(const value of [s.id,s.id===initial?'Sí':'—',transitions.filter(t=>t.origen===s.id).map(t=>t.evento+' → '+t.destino).join(', ')||'—'])row.append(text('td',value));const td=document.createElement('td');td.append(button('Eliminar '+s.id,()=>{states=states.filter(x=>x!==s);transitions=transitions.filter(t=>t.origen!==s.id&&t.destino!==s.id);invalidate()}));row.append(td);body.append(row)}
 for(const t of transitions){const tr=document.createElement('tr');for(const v of [t.origen,t.evento,t.destino])tr.append(text('td',v));const td=document.createElement('td');td.append(button('Eliminar transición '+t.evento,()=>{transitions=transitions.filter(x=>x!==t);invalidate()}));tr.append(td);trans.append(tr)}
 $('stateGraph').replaceChildren(...states.map(s=>{const e=text('span',s.id);if(s.id===current)e.setAttribute('aria-current','step');return e}));
 const events=transitions.filter(t=>t.origen===current);
 const diagram=$('stateDiagram');diagram.replaceChildren();if(current!==null){const node=text('strong',current);node.className='lab-graph-focus';diagram.append(node);const edges=document.createElement('div');edges.className='lab-state-edges';for(const t of events){const b=button(t.evento+' → '+t.destino,()=>{$('stateEvent').value=t.evento;$('stateStep').click()});edges.append(b)}if(!events.length)edges.append(text('p','Sin transiciones salientes'));diagram.append(edges)}$('stateEvent').replaceChildren(...events.map(t=>new Option(t.evento+' → '+t.destino,t.evento)));$('stateEvent').disabled=!events.length;$('stateStep').disabled=!events.length;
 $('stateCurrent').textContent=current===null?'Simulación no iniciada.':'Estado actual: '+current+(events.length?'':' · Sin eventos salientes');
 $('stateLog').replaceChildren(...trace.map(v=>text('li',v)));$('stateExport').disabled=!states.length;
}
function validate(){const a=analyzeSequence(states,transitions,read('estadoInicial'));if(a.errors.length)throw Error(a.errors.join(' '));return a}
$('btnAgregarEstado').addEventListener('click',()=>{const id=read('estadoInicial');if(!/^[A-Za-z_][A-Za-z0-9_]{0,49}$/.test(id)||states.length>=32||states.some(s=>s.id.toLowerCase()===id.toLowerCase())){fail('Estado inválido, duplicado o límite de 32 alcanzado.');return}states.push({id});fail('');invalidate()});
$('btnAgregarTransicion').addEventListener('click',()=>{const origen=read('transEstado'),destino=read('transDestino'),evento=read('transEvento');if(!origen||!destino||!evento||evento.length>80||transitions.length>=128||transitions.some(t=>t.origen===origen&&t.evento===evento)){fail('Transición incompleta, ambigua o límite de 128 alcanzado.');return}transitions.push({origen,evento,destino});$('transEvento').value='';fail('');invalidate()});
$('btnAnalizar').addEventListener('click',()=>{try{const a=validate();fail('');$('resAnalisisTexto').textContent=states.length+' estados · '+transitions.length+' transiciones. '+(a.unreachable.length?'No alcanzables: '+a.unreachable.join(', '):'Todos los estados son alcanzables.')+' Diseño documental, no control validado.';$('resultadoAnalisis').style.display='block'}catch(e){fail(e.message)}});
$('estadoInicial').addEventListener('input',invalidate);
$('btnLimpiar').addEventListener('click',()=>{states=[];transitions=[];$('estadoInicial').value='';$('transEvento').value='';fail('');invalidate()});
$('stateExample').addEventListener('click',()=>{if(states.length&&!confirm('¿Sustituir el diseño actual?'))return;states=['REPOSO','MARCHA','PARADA'].map(id=>({id}));transitions=[{origen:'REPOSO',evento:'START',destino:'MARCHA'},{origen:'MARCHA',evento:'STOP',destino:'PARADA'},{origen:'PARADA',evento:'RESET',destino:'REPOSO'}];$('estadoInicial').value='REPOSO';fail('');invalidate()});
$('stateStart').addEventListener('click',()=>{try{validate();current=read('estadoInicial');trace=['Inicio: '+current];fail('');render()}catch(e){fail(e.message)}});
$('stateStep').addEventListener('click',()=>{try{if(current===null)return;const event=read('stateEvent'),next=nextState(states,transitions,current,event);trace.push(current+' — '+event+' → '+next);if(trace.length>120)trace.shift();current=next;fail('');render()}catch(e){fail(e.message)}});
$('stateExport').addEventListener('click',()=>{try{validate();descargarArchivo(JSON.stringify({schemaVersion:1,status:'documental',initial:read('estadoInicial'),states,transitions},null,2),'secuencia.json','application/json')}catch(e){fail(e.message)}});
render();
