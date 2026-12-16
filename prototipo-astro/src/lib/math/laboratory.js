// Deterministic teaching models, not a PLC runtime.
import {parseDir,solapanBits} from './addressing.js';
import {PLC_TIPOS,convertir} from './numeric-types.js';
export const MAX_SAMPLES=120;
function integer(n,min,max){return Number.isSafeInteger(n)&&n>=min&&n<=max}
export function binarySamples(text){
 const tokens=String(text).trim().split(/[\s,;]+/);
 if(tokens.length>MAX_SAMPLES||tokens.some(x=>x!=='0'&&x!=='1'))throw Error('Introduce de 1 a 120 muestras 0/1 separadas por espacios.');
 return tokens.map(x=>x==='1');
}
export function timerTrace(mode,pt,dt,input){
 if(!['TON','TOF','TP'].includes(mode)||!integer(pt,1,3600000)||!integer(dt,1,60000)||!Array.isArray(input)||!input.length||input.length>MAX_SAMPLES||input.some(x=>typeof x!=='boolean'))throw Error('Temporizador: PT 1–3600000 ms, ciclo 1–60000 ms y 1–120 muestras booleanas.');
 let previous=false,q=false,start=null,et=0;
 return input.map((value,i)=>{
  const t=i*dt,rising=value&&!previous,falling=!value&&previous;
  if(mode==='TON'){
   if(!value){start=null;et=0;q=false}
   else{if(start===null)start=t;et=Math.min(pt,t-start);q=et>=pt}
  }else if(mode==='TOF'){
   if(value){start=null;et=0;q=true}
   else{if(falling)start=t;et=start===null?0:Math.min(pt,t-start);q=start!==null&&et<pt}
  }else{
   // A pulse is not retriggered while active. Expiry is evaluated at a sample.
   if(start!==null&&t-start>=pt){q=false;et=pt;start=null}
   if(start===null&&rising){start=t;q=true;et=0}
   if(start!==null){et=Math.min(pt,t-start);q=true}
   else if(!value)et=0;
  }
  previous=value;return {t,input:value,q,et};
 });
}
export function hysteresisTrace(low,high,initial,values){
 if(!Number.isFinite(low)||!Number.isFinite(high)||low>=high||Math.abs(low)>1e9||Math.abs(high)>1e9||typeof initial!=='boolean'||!Array.isArray(values)||!values.length||values.length>MAX_SAMPLES||values.some(v=>!Number.isFinite(v)||Math.abs(v)>1e9))throw Error('Umbrales finitos, inferior < superior y 1–120 muestras entre −10⁹ y 10⁹.');
 let q=initial;
 return values.map((value,i)=>{const before=q;if(value>=high)q=true;else if(value<=low)q=false;return {i,value,q,changed:q!==before}});
}
export function numericSamples(text){
 const tokens=String(text).trim().split(/[\s;]+/);
 if(tokens.some(t=>!/^[-+]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(t)))throw Error('Separa las muestras con espacios o punto y coma. Admite coma decimal.');
 return tokens.map(t=>Number(t.replace(',','.')));
}
export function memoryReport(addresses){
 if(!Array.isArray(addresses)||addresses.length<1||addresses.length>128)throw Error('Introduce entre 1 y 128 direcciones.');
 const entries=addresses.map((value,i)=>{const dir=parseDir(value);if(!dir)throw Error('Dirección inválida en línea '+(i+1)+': '+value);return {value,dir}});
 const overlaps=[];
 for(let i=0;i<entries.length;i++)for(let j=i+1;j<entries.length;j++)if(solapanBits(entries[i].dir,entries[j].dir))overlaps.push([i,j]);
 const areas=['E','A','M'].map(area=>{
  const intervals=entries.filter(e=>e.dir.area===area).map(e=>[e.dir.bitInicio,e.dir.bitFin]).sort((a,b)=>a[0]-b[0]);
  const merged=[];
  for(const [lo,hi] of intervals){const last=merged.at(-1);if(last&&lo<=last[1]+1)last[1]=Math.max(last[1],hi);else merged.push([lo,hi])}
  // Union of bytes touched, distinct from union of bits.
  const bytes=[];for(const [lo,hi] of merged){const l=Math.floor(lo/8),h=Math.floor(hi/8),last=bytes.at(-1);if(last&&l<=last[1]+1)last[1]=Math.max(last[1],h);else bytes.push([l,h])}
  return {area,bits:merged.reduce((n,[l,h])=>n+h-l+1,0),bytes:bytes.reduce((n,[l,h])=>n+h-l+1,0),first:bytes[0]?.[0]??null,last:bytes.at(-1)?.[1]??null};
 });
 return {entries,overlaps,areas};
}
export function memoryWindow(report,area,start,count=8){
 if(!['E','A','M'].includes(area)||!integer(start,0,Math.floor(Number.MAX_SAFE_INTEGER/8)-20)||!integer(count,1,16))throw Error('Ventana de memoria inválida.');
 return Array.from({length:count},(_,i)=>({byte:start+i,bits:Array.from({length:8},(_,b)=>{const bit=(start+i)*8+7-b;return report.entries.filter(e=>e.dir.area===area&&bit>=e.dir.bitInicio&&bit<=e.dir.bitFin).map(e=>e.value)})}));
}
export function compareTypes(value,pattern=false){
 if(typeof value!=='string'||value.length>100)throw Error('Entrada inválida o demasiado larga.');
 const rows=Object.entries(PLC_TIPOS).map(([type,def])=>({type,bits:def.bits,signed:def.signado,min:String(def.min),max:String(def.max),result:convertir(value,type,pattern)}));
 if(!rows[0].result.valido)throw Error(rows[0].result.error);
 return rows.map(({result,...row})=>({...row,valid:!result.desbordado,decimal:result.desbordado?'—':result.decimal,hex:result.desbordado?'—':result.hexadecimal,binary:result.desbordado?'—':result.binario}));
}
export function analyzeSequence(states,transitions,initial){
 const ids=new Set(states.map(s=>s.id)),errors=[];
 if(ids.size!==states.length)errors.push('Estados duplicados.');
 if(!ids.has(initial))errors.push('Estado inicial inexistente.');
 const seen=new Set();
 for(const t of transitions){if(!ids.has(t.origen)||!ids.has(t.destino))errors.push('Transición con estado inexistente.');const key=JSON.stringify([t.origen,t.evento]);if(seen.has(key))errors.push('Evento ambiguo: '+t.origen+' / '+t.evento);seen.add(key)}
 const reached=new Set(),queue=ids.has(initial)?[initial]:[];
 while(queue.length){const id=queue.shift();if(reached.has(id))continue;reached.add(id);for(const t of transitions)if(t.origen===id&&ids.has(t.destino)&&!reached.has(t.destino))queue.push(t.destino)}
 return {errors,unreachable:[...ids].filter(id=>!reached.has(id))};
}
export function nextState(states,transitions,current,event){
 const result=analyzeSequence(states,transitions,current);if(result.errors.length)throw Error(result.errors.join(' '));
 return transitions.find(t=>t.origen===current&&t.evento===event)?.destino??current;
}
