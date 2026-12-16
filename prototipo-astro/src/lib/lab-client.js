import {binarySamples,timerTrace,numericSamples,hysteresisTrace,memoryReport,memoryWindow,compareTypes} from './math/laboratory.js';
import {exportarCSV,descargarArchivo} from './export.js';
import {generarLiteralTIME} from './math/time.js';
const root=document.querySelector('[data-lab]');
if(root){
 const $=id=>document.getElementById('lab-'+id),kind=root.dataset.lab,input=$('input');
 const defaults=[...root.querySelectorAll('input,textarea,select')].map(e=>[e,e.value]);
 let data=[],report=null,headers=[],rows=[];
 const num=id=>{const e=$(id);return !e||e.value.trim()===''?NaN:Number(e.value)};
 const bit=v=>v?1:0;
 const status=message=>{$('status').textContent=message};
 function element(tag,value){const e=document.createElement(tag);e.textContent=value;return e}
 function table(target,values){const body=$(target);body.replaceChildren();for(const line of values){const tr=document.createElement('tr');for(const v of line)tr.append(element('td',String(v)));body.append(tr)}}
 function metrics(values){$('metrics').replaceChildren();for(const [label,value] of values){const card=document.createElement('div');card.append(element('span',label),element('strong',value));$('metrics').append(card)}}
 const svg=$('chart'),ns='http://www.w3.org/2000/svg';
 function shape(tag,attrs,text){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(text!==undefined)e.textContent=text;svg.append(e);return e}
 function path(points,cls){shape('polyline',{points:points.map(p=>p.join(',')).join(' '),class:cls,fill:'none','stroke-width':2.5,'stroke-linejoin':'round'})}
 const xpos=i=>65+i*665/Math.max(1,data.length-1);
 function steps(y){const points=[];data.forEach((v,i)=>{if(i)points.push([xpos(i),y(data[i-1])]);points.push([xpos(i),y(v)])});return points}
 function chart(){
  svg.replaceChildren();
  const timer=kind==='timer';
  const low=num('low'),high=num('high');
  const label=(x,y,t)=>shape('text',{x,y,class:'lab-chart-text'},t);
  if(timer){
   for(const [y,l] of [[35,'IN'],[110,'Q'],[185,'ET']]){label(12,y,l);shape('line',{x1:65,x2:730,y1:y+25,y2:y+25,class:'lab-grid-line'})}
   path(steps(v=>v.input?25:60),'lab-trace-a');path(steps(v=>v.q?100:135),'lab-trace-b');path(steps(v=>210-45*v.et/num('pt')),'lab-trace-c');
  }else{
   const min=Math.min(low,...data.map(v=>v.value)),max=Math.max(high,...data.map(v=>v.value)),y=v=>150-115*(v-min)/(max-min);
   for(const [v,l] of [[low,'Inf.'],[high,'Sup.']]){shape('line',{x1:65,x2:730,y1:y(v),y2:y(v),class:'lab-threshold','stroke-dasharray':'5 4'});label(9,y(v)+4,l)}
   label(9,24,'Valor');label(9,190,'Q');path(data.map((v,i)=>[xpos(i),y(v.value)]),'lab-trace-a');path(steps(v=>v.q?170:210),'lab-trace-b');
  }
  if(data.length===1){const v=data[0];for(const [y,cls] of (timer?[[v.input?25:60,'lab-trace-a'],[v.q?100:135,'lab-trace-b'],[210-45*v.et/num('pt'),'lab-trace-c']]:[[170+(v.q?0:40),'lab-trace-b']]))shape('circle',{cx:65,cy:y,r:3,class:cls,fill:'currentColor'});}
  const stride=Math.max(1,Math.ceil(data.length/8));for(let i=0;i<data.length;i+=stride)label(xpos(i)-8,238,String(timer?data[i].t:i));
  shape('line',{id:'lab-marker',x1:65,x2:65,y1:12,y2:218,class:'lab-marker'});
 }
 function inspect(){const i=Number($('cursor').value),v=data[i];if(!v)return;const x=xpos(i),marker=document.getElementById('lab-marker');marker?.setAttribute('x1',x);marker?.setAttribute('x2',x);$('inspect').textContent=kind==='timer'?'t = '+v.t+' ms · IN '+bit(v.input)+' · Q '+bit(v.q)+' · ET '+v.et+' ms':'Muestra '+v.i+' · valor '+v.value+' · Q '+bit(v.q)}
 function windowRender(){
  if(!report)return;
  try{const values=memoryWindow(report,$('area').value,num('start'));const body=$('window');body.replaceChildren();for(const row of values){const tr=document.createElement('tr'),heading=element('th',row.byte);heading.scope='row';tr.append(heading);for(const owners of row.bits){const td=element('td',owners.length);td.dataset.occupied=owners.length>1?'overlap':owners.length?'used':'free';td.title=owners.join(', ')||'Libre';td.setAttribute('aria-label',owners.length?owners.length+' direcciones: '+owners.join(', '):'Libre');tr.append(td)}body.append(tr)}$('window-status').textContent=''}catch(e){$('window').replaceChildren();$('window-status').textContent=e.message}
 }
 function run(){
  $('results').hidden=true;$('export').disabled=true;report=null;rows=[];data=[];
  try{
   if(kind==='timer'){
    data=timerTrace($('mode').value,num('pt'),num('dt'),binarySamples(input.value));headers=['t_ms','IN','Q','ET_ms'];rows=data.map(v=>[v.t,bit(v.input),bit(v.q),v.et]);
    metrics([['PT',generarLiteralTIME(BigInt(num('pt')))],['Muestras',String(data.length)],['Q final',String(bit(data.at(-1).q))],['ET final',data.at(-1).et+' ms']]);
   }else if(kind==='hysteresis'){
    data=hysteresisTrace(num('low'),num('high'),$('initial').value==='1',numericSamples(input.value));headers=['muestra','valor','Q','cambio'];rows=data.map(v=>[v.i,v.value,bit(v.q),bit(v.changed)]);
    metrics([['Muestras',String(data.length)],['Cambios de Q',String(data.filter(v=>v.changed).length)],['Q final',String(bit(data.at(-1).q))]]);
   }else if(kind==='memory'){
    report=memoryReport(input.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean));headers=['direccion','area','bit_inicial','bit_final','bytes_tocados'];rows=report.entries.map(({value,dir:d})=>[value,d.area,d.bitInicio,d.bitFin,d.byteFin-d.byteInicio+1]);
    metrics([...report.areas.map(a=>[a.area+' · ocupación',a.bits+' bits / '+a.bytes+' bytes']),['Pares solapados',String(report.overlaps.length)]]);
    $('conflicts').replaceChildren(...(report.overlaps.length?report.overlaps.map(([i,j])=>element('li',report.entries[i].value+' ↔ '+report.entries[j].value)): [element('li','Sin solapamientos de bits.')]));
    windowRender();
   }else{
    data=compareTypes(input.value,$('mode').value==='pattern');headers=['tipo','bits','signo','min','max','decimal','hex','binario','estado'];rows=data.map(v=>[v.type,v.bits,v.signed?'Sí':'No',BigInt(v.min),BigInt(v.max),v.valid?BigInt(v.decimal):v.decimal,v.hex,v.binary,v.valid?'Válido':'Fuera de rango']);
    metrics([['Tipos compatibles con entrada',String(data.filter(v=>v.valid).length)],['Fuera de rango',String(data.filter(v=>!v.valid).length)]]);
   }
   table('rows',rows);
   if(svg){$('cursor').max=String(data.length-1);$('cursor').value='0';chart();inspect()}
   $('results').hidden=false;$('export').disabled=false;status('Cálculo completado · '+rows.length+' filas.');
  }catch(e){status(e.message)}
 }
 $('run').addEventListener('click',run);
 $('reset').addEventListener('click',()=>{defaults.forEach(([e,v])=>e.value=v);run()});
 $('export').addEventListener('click',()=>{if(rows.length)descargarArchivo(exportarCSV(headers,rows),'laboratorio-'+kind+'.csv')});
 $('cursor')?.addEventListener('input',inspect);
 $('area')?.addEventListener('change',()=>{const area=report?.areas.find(a=>a.area===$('area').value);$('start').value=String(area?.first??0);windowRender()});
 $('start')?.addEventListener('change',windowRender);
 root.addEventListener('input',e=>{if(e.target.id!=='lab-cursor'&&e.target.id!=='lab-start'&&e.target.id!=='lab-area'){$('results').hidden=true;$('export').disabled=true;status('Entradas modificadas. Ejecuta el cálculo.')}});
 run();
}
