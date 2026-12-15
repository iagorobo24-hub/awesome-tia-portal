import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import * as S from '../math/scaling.js';
import * as B from '../math/bits.js';
import * as N from '../math/numeric-types.js';
import * as T from '../math/time.js';
import * as A from '../math/addressing.js';
import * as V from '../validation.js';
import {generarLlamadaSCL} from '../scl-generation.js';
const counts={};
function run(name,fn){test(name,fn)}
let seed=123456789;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
run('scale: 2048 deterministic cases vs independent weighted-endpoint formula',()=>{
 for(let i=0;i<2048;i++){
  const a=(random()%65536)-32768,b=(random()%65536)-32768,x=(random()%65536)-32768,lo=(random()%20000)-10000,hi=(random()%20000)-10000;
  const got=S.escalar(x,a,b,lo,hi);
  const want=a===b?lo:((b-x)*lo+(x-a)*hi)/(b-a);
  assert.ok(Math.abs(got.valor-want)<=1e-8*Math.max(1,Math.abs(want)));
  assert.equal(got.estado,a===b?'degenerado':x<Math.min(a,b)||x>Math.max(a,b)?'fuera_rango':'ok');
 }
});
run('scale: INT endpoints, reversed ranges and degenerate branch',()=>{
 for(const a of [-32768,0,32767])for(const b of [-32768,0,32767]){
  assert.equal(S.escalar(a,a,b,-100,100).valor,-100);
  assert.equal(S.escalar(b,a,b,-100,100).valor,a===b?-100:100);
 }
});
run('scale: inverse roundtrip at integral points (256)',()=>{
 for(let i=0;i<256;i++){const x=random()%27649;const y=S.escalar(x,0,27648,0,100).valor;assert.equal(S.escalarInverso(y,0,27648,0,100).valor,x)}
});
run('scale: inverse degenerate raw range must not report valid solution',()=>assert.equal(S.escalarInverso(50,100,100,0,100).estado,'error'));
run('scale: impossible inverse outside INT must not report ok',()=>assert.notEqual(S.escalarInverso(1000,0,27648,0,100).estado,'ok'));
run('scale: finite inputs must not produce accepted Infinity',()=>{let x=S.escalar(32767,0,1,-1e308,1e308);assert.ok(x.estado==='error'||Number.isFinite(x.valor))});
run('scale: REAL precision difference quantified (not bit-identical native)',()=>{const f=Math.fround;let x=S.escalar(30000,0,27648,0,100).valor;let y=f(f(f(30000)/f(27648))*f(100));console.log('DOUBLE_VS_FLOAT32',x,y,Math.abs(x-y));assert.ok(Math.abs(x-y)<0.0001)});
for(const [id,t] of Object.entries(N.PLC_TIPOS)){
 run('numeric '+id+' boundaries and 256 bit patterns',()=>{
  let mod=1n<<BigInt(t.bits),mask=mod-1n;
  for(const n of [t.min,t.max,0n]){let x=N.convertir(String(n),id,false);assert.equal(x.valorBigInt,n);assert.equal(x.desbordado,false)}
  for(let i=0;i<256;i++){const n=BigInt(random())&mask;const expected=t.signado&&n>=mod/2n?n-mod:n;const x=N.convertir('16#'+n.toString(16),id,true);assert.equal(x.valorBigInt,expected);assert.equal(x.binario.length,t.bits);assert.equal(x.desbordado,false)}
  for(const n of [t.min-1n,t.max+1n])assert.equal(N.convertir(String(n),id,false).desbordado,true);
 });
}
run('numeric decimal integral strings supported by documented grammar',()=>{for(const s of ['255.0','0.00','-1.000'])assert.equal(N.parseEntradaPLC(s),BigInt(s.split('.')[0]))});
run('numeric decimal 12 must not be interpreted as binary suffix',()=>assert.equal(N.parseEntradaPLC('12'),12n));
run('numeric decimal 112 must not be interpreted as binary suffix',()=>assert.equal(N.parseEntradaPLC('112'),112n));
run('numeric documented FFh hexadecimal suffix',()=>assert.equal(N.parseEntradaPLC('FFh'),255n));
run('bits exhaustive byte truth tables (65536 operand pairs)',()=>{
 for(let a=0;a<256;a++)for(let b=0;b<256;b++){
  assert.equal(B.opAnd(BigInt(a),BigInt(b),8).valorDecimal,a&b);
  assert.equal(B.opOr(BigInt(a),BigInt(b),8).valorDecimal,a|b);
  assert.equal(B.opXor(BigInt(a),BigInt(b),8).valorDecimal,a^b);
 }
});
run('bits 8/16/32 shift, toggle and mask properties (768 cases)',()=>{
 for(const bits of [8,16,32])for(let i=0;i<256;i++){
  const mask=(1n<<BigInt(bits))-1n,x=BigInt(random())&mask,k=random()%bits;
  assert.equal(B.opShl(x,k,bits).valor,(x<<BigInt(k))&mask);
  assert.equal(B.opShr(x,k,bits).valor,x>>BigInt(k));
  assert.equal(B.opNot(x,bits).valor,mask^x);
  assert.equal(B.toggleBit(B.toggleBit(x,k,bits).valor,k,bits).valor,x);
  assert.equal(B.getBit(B.setBit(x,k,bits).valor,k,bits),1);
  assert.equal(B.getBit(B.clearBit(x,k,bits).valor,k,bits),0);
 }
});
run('bits fractional shift returns validation rather than throwing',()=>assert.equal(B.opShl(1n,1.5,8).valido,false));
run('time exact signed bounds and 2048 literal roundtrips',()=>{
 for(const x of [T.TIME_MIN_MS,T.TIME_MAX_MS,0n,-1n,1n,...Array.from({length:2048},()=>BigInt(random())-2147483648n)]){
  const literal=T.generarLiteralTIME(x),got=T.analizarLiteralTIME(literal);
  assert.equal(got.valido,true,literal);assert.equal(got.ms,x,literal)
 }
});
run('time rejects overflow one ms either side',()=>{for(const n of [T.TIME_MIN_MS-1n,T.TIME_MAX_MS+1n])assert.throws(()=>T.generarLiteralTIME(n))});
run('time decimal exact 1.001 seconds = 1001 ms',()=>{const got=T.analizarLiteralTIME('T#1.001s');assert.equal(got.valido,true);assert.equal(got.ms,1001n)});
run('time decimal exact 1.005 seconds = 1005 ms',()=>{const got=T.analizarLiteralTIME('T#1.005s');assert.equal(got.valido,true);assert.equal(got.ms,1005n)});
run('address overlap 4096 pairs against independently enumerated bit sets',()=>{
 const arr=[];for(let n=0;n<8;n++)for(const form of ['MB','MW','MD','IB','QW'])arr.push(A.parseDir(form+n));for(let n=0;n<3;n++)for(let k=0;k<8;k++)arr.push(A.parseDir('M'+n+'.'+k));
 function set(d){let start=d.numero*8+(d.bit??0),len={X:1,B:8,W:16,D:32}[d.tipo];return new Set(Array.from({length:len},(_,i)=>d.area+':'+(start+i)))}
 for(const a of arr)for(const b of arr){const sa=set(a),sb=set(b);assert.equal(A.solapanBits(a,b),[...sa].some(x=>sb.has(x)))}
});
run('address unsafe integer rejected',()=>assert.equal(A.parseDir('MW9007199254740993'),null));
run('address generation rejects negative byte',()=>assert.equal(A.generarDir('M','W',-1),null));
run('address generation rejects fractional bit',()=>assert.equal(A.generarDir('M','X',1,1.5),null));
run('validation integer full string (no partial parse)',()=>assert.equal(V.validarInt('12abc').valido,false));
run('validation REAL full string (no partial parse)',()=>assert.equal(V.validarReal('1.5abc').valido,false));
run('validation displacement full string',()=>assert.equal(V.validarDesplazamiento('1.5',8).valido,false));
run('validation range rejects NaN',()=>assert.equal(V.validarRango(NaN,0,10).valido,false));
const fc={iValorCrudo:'13824',iRawMin:'0',iRawMax:'27648',rEscalaMin:'0.0',rEscalaMax:'100.0'};
const fb={Condition:'TRUE',CmdAck:'FALSE',Enable:'TRUE',OnDelay:'T#0ms'};
run('FC syntax: separators and quoted symbol match executed harness',()=>{
 const x=generarLlamadaSCL('FC_Escalado',fc,{destinosSalida:{rEscalado:'"ScaledValue"'}});
 assert.ok(x.valido);
 const actual=x.codigo.split(');')[0];console.log('FC_CALL',actual.replaceAll('\n',' '));
 const harness=fs.readFileSync(new URL('../../../../bloques-de-funcion/fc-escalado/OB1_Arnes-ejecutado.scl',import.meta.url),'utf8');
 assert.ok(harness.includes('"FC_Escalado"('));
 assert.match(actual,/^"FC_Escalado"\(/);assert.equal((actual.match(/,\n/g)||[]).length,5);
});
run('FC must reject invalid literal rather than emit it',()=>assert.equal(generarLlamadaSCL('FC_Escalado',{...fc,iValorCrudo:'12abc'}).valido,false));
run('FC output destination must be assignable, not numeric literal',()=>assert.equal(generarLlamadaSCL('FC_Escalado',fc,{destinosSalida:{rEscalado:'123'}}).valido,false));
run('FC unknown output parameter rejected',()=>assert.equal(generarLlamadaSCL('FC_Escalado',fc,{destinosSalida:{Invented:'"x"'}}).valido,false));
run('FB instance and multiinstance match source contract',()=>{
 const x=generarLlamadaSCL('FB_AlarmLatch',fb,{nombreInstancia:'AlarmPump'});
 assert.ok(x.valido);assert.match(x.codigo,/^"AlarmPump"\(/);assert.equal((x.codigo.split(');')[0].match(/,\n/g)||[]).length,8);
 const y=generarLlamadaSCL('FB_AlarmLatch',fb,{nombreInstancia:'AlarmPump',multiinstancia:true});
 assert.ok(y.valido);assert.match(y.codigo,/^#AlarmPump\(/);
});

run('time converter accepts 1.5 s as exact 1500 ms',()=>{const r=T.convertirUnidades(1.5,'s','ms');assert.equal(r.valido,true);assert.equal(r.ms,1500n)});
run('time converter rejects fractional millisecond with structured error',()=>assert.equal(T.convertirUnidades(0.1,'ms','s').valido,false));
run('REAL validation rejects overflow of 32-bit type',()=>assert.equal(V.validarReal('1e100').valido,false));
run('FC integer value is emitted as normalized decimal',()=>{const r=generarLlamadaSCL('FC_Escalado',{...fc,iValorCrudo:'1e2'});assert.ok(r.valido);assert.match(r.codigo,/iValorCrudo := 100,/);});
