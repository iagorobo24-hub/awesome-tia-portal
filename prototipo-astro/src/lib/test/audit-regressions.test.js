import test from 'node:test';
import assert from 'node:assert/strict';
import {escalar, escalarInverso, generarPuntosGrafica} from '../math/scaling.js';
import {validarReal} from '../validation.js';
import {escapeCSV,exportarCSV} from '../export.js';
import {generarDir,parseDir} from '../math/addressing.js';

test('AUD11-01: rejects overflow, underflow to zero and collapsed float32 range',()=>{
 for(const args of [[2,0,1,0,3e38],[1,0,2,-3e38,3e38],[1,0,1,0,1e-50],[0,0,0,1e-50,1],[1,0,2,1,1+1e-10],[1,0,2,0,1e-45]]) {
   const r=escalar(...args);
   // Last case: mathematical product may round to zero depending on the exact value.
   assert.equal(r.estado,'error',JSON.stringify(args));
   assert.equal(r.valor,null);
 }
 assert.equal(validarReal(1e-50).valido,false);
 assert.equal(validarReal(3.4028234663852886e38).valido,true);
 assert.equal(escalar(1,0,1,0,3e38).valor,3e38);
 assert.equal(escalar(1,2,0,10,0).valor,5);
 assert.equal(escalar(2,1,1,7,9).valor,7);
 assert.equal(escalarInverso(0,0,2,-3e38,3e38).estado,'error');
 assert.equal(escalarInverso(1e-50,0,1,0,1).estado,'error');
 assert.equal(generarPuntosGrafica(2,0,1,0,3e38).puntoActual,null);
});
test('AUD11-02: finite numeric cells retain sign; strings retain formula protection',()=>{
 assert.equal(exportarCSV(['value'],[[-1],[0],[-1.25],[1e-20],['-1'],['=1+1']]),"value\r\n-1\r\n0\r\n-1.25\r\n1e-20\r\n'-1\r\n'=1+1");
 for(const v of ['=1+1','+1','-1','@A','  =2','\t=2'])assert.ok(escapeCSV(v).startsWith("'"));
 assert.equal(escapeCSV(-2147483648n),'-2147483648');
 assert.equal(escapeCSV('a,"b"'),'"a,""b"""');
 assert.equal(escapeCSV('a\r\nb'),'"a\r\nb"');
});
test('AUD11-05: closed area/type maps and component validity',()=>{
 for(const key of ['constructor','__proto__','toString','unknown']) {
   assert.equal(generarDir(key,'B',1),null);
   assert.equal(generarDir('M',key,1),null);
 }
 assert.equal(generarDir('M','W',1,3),null);
 assert.equal(generarDir('E','X',1,8),null);
 for(const a of ['E','A','M']) for(const t of ['X','B','W','D']) {
   const d=parseDir(generarDir(a,t,12));
   assert.equal(d.area,a);assert.equal(d.tipo,t);assert.equal(d.numero,12);
 }
});
