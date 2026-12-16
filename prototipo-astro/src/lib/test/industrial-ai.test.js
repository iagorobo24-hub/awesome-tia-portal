import test from 'node:test';
import assert from 'node:assert/strict';
import {tools,kinds,tasks,buildEngineeringBrief} from '../industrial-ai.js';
test('documentary catalog has distinct tools and explicit evidence/source',()=>{
 assert.equal(tools.length,5);assert.equal(new Set(tools.map(t=>t.id)).size,tools.length);
 for(const t of tools){assert.ok(Object.hasOwn(kinds,t.kind));assert.ok(t.evidence&&t.limit&&t.version&&t.license);assert.match(t.sourceUrl,/blob\/[0-9a-f]{40}\/ia-tia-portal\//);assert.match(t.upstream,/^https:\/\//);}
});
test('all tasks have explicit read-only limits and independent verification',()=>{
 for(const id of Object.keys(tasks)){const out=buildEngineeringBrief(id,'Proyecto de laboratorio V20','Informe con hashes');assert.match(out,/Solo lectura y planificación/);assert.match(out,/No escribir, importar, descargar, forzar/);assert.match(out,/No hacer commit, push/);assert.match(out,/Informe con hashes/);assert.match(out,/Proyecto de laboratorio V20/);}
});
test('rejects invalid task and oversize or blank context',()=>{
 for(const args of [['constructor','contexto válido',''],['inventory',' ',''],['inventory','a'.repeat(1501),''],['inventory','contexto válido','a'.repeat(1001)]])assert.throws(()=>buildEngineeringBrief(...args));
});
