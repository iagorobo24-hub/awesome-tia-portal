import test from 'node:test';
import assert from 'node:assert/strict';
import {escapeCSV} from '../export.js';
test('CSV boundary 0',()=>assert.equal(escapeCSV("=1+1,prueba"),"\"'=1+1,prueba\""));
test('CSV boundary 1',()=>assert.equal(escapeCSV("+1,\"texto\""),"\"'+1,\"\"texto\"\"\""));
test('CSV boundary 2',()=>assert.equal(escapeCSV("normal,con coma"),"\"normal,con coma\""));
