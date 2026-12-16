import {parseDir,solapanBits} from './math/addressing.js';
import {validarIdentificadorSCL} from './validation.js';
export const SIGNAL_WIDTH={BOOL:'X',BYTE:'B',SINT:'B',USINT:'B',WORD:'W',INT:'W',UINT:'W',DWORD:'D',DINT:'D',UDINT:'D',REAL:'D'};
export const SIGNAL_LIMIT=128;
export const SIGNAL_HEADERS=['Nombre','Tipo','Dirección','Grupo','Comentario'];
export function validateSignals(rows){
 if(!Array.isArray(rows)||rows.length>SIGNAL_LIMIT)throw Error('Máximo 128 señales.');
 const names=new Set();
 return rows.map((row,i)=>{
  if(!row||typeof row!=='object')throw Error('Fila inválida '+(i+1));
  const result={};for(const k of ['nombre','tipo','direccion','grupo','comentario']){const v=row[k]??'';if(typeof v!=='string'||v.length>(k==='comentario'?500:100))throw Error('Campo inválido en fila '+(i+1));result[k]=['nombre','tipo','direccion'].includes(k)?v.trim():v}
  result.tipo=result.tipo.toUpperCase();
  const id=result.nombre.toLowerCase(),dir=parseDir(result.direccion);
  if(!validarIdentificadorSCL(result.nombre).valido||names.has(id))throw Error('Nombre inválido o duplicado: '+result.nombre);
  if(!dir||!Object.hasOwn(SIGNAL_WIDTH,result.tipo)||dir.tipo!==SIGNAL_WIDTH[result.tipo])throw Error('Dirección o anchura incompatible: '+result.nombre+' / '+result.direccion+' / '+result.tipo);
  names.add(id);return result;
 });
}
export function signalConflicts(rows){
 const dirs=rows.map(r=>parseDir(r.direccion)),conflicts=rows.map(()=>[]);
 dirs.forEach((a,i)=>dirs.forEach((b,j)=>{if(i<j&&a&&b&&solapanBits(a,b)){conflicts[i].push(rows[j].nombre);conflicts[j].push(rows[i].nombre)}}));
 return conflicts;
}
export function parseSignalCSV(text){
 // Strict comma-separated CSV, double quotes and CRLF/LF. No guessing delimiters.
 if(typeof text!=='string'||text.length>150000)throw Error('CSV demasiado grande.');
 text=text.replace(/^\uFEFF/,'');let rows=[],row=[],field='',quoted=false,closed=false;
 function endField(){row.push(field);field='';closed=false}
 function endRow(){endField();rows.push(row);row=[];if(rows.length>SIGNAL_LIMIT+1)throw Error('Demasiadas filas.')}
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(quoted){if(c==='"'){if(text[i+1]==='"'){field+='"';i++}else{quoted=false;closed=true}}else field+=c;continue}
  if(c===','){endField();continue}
  if(c==='\r'||c==='\n'){if(c==='\r'&&text[i+1]==='\n')i++;endRow();continue}
  if(closed)throw Error('Texto después de comillas de cierre.');
  if(c==='"'){if(field.length)throw Error('Comillas inesperadas.');quoted=true;continue}
  field+=c;
 }
 if(quoted)throw Error('CSV con comillas sin cerrar.');
 if(field.length||row.length||closed)endRow();
 if(JSON.stringify(rows.shift())!==JSON.stringify(SIGNAL_HEADERS))throw Error('Cabecera esperada: '+SIGNAL_HEADERS.join(','));
 return validateSignals(rows.map(row=>{if(row.length!==5)throw Error('Cada fila debe tener cinco columnas.');return Object.fromEntries(['nombre','tipo','direccion','grupo','comentario'].map((k,i)=>[k,row[i]]))}));
}
export function parseSignalJSON(text){
 if(typeof text!=='string'||text.length>150000)throw Error('JSON demasiado grande.');
 const obj=JSON.parse(text);if(obj?.schemaVersion!==1||obj?.kind!=='tia-signal-list')throw Error('Formato JSON de lista de señales no reconocido.');
 return validateSignals(obj.signals);
}
