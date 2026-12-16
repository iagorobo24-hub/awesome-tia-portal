// Explicit stable source order; do not rely on directory enumeration in Pagefind.
// Pagefind 1.6.0 is already present in the locked dependency tree.
import {readdir,readFile,rm,writeFile,mkdir} from 'node:fs/promises';
import {resolve,relative,sep} from 'node:path';
import {createIndex,close} from 'pagefind';
import {createHash} from 'node:crypto';

export async function htmlPaths(dir) {
  const files=[];
  async function visit(root) {
    for(const entry of await readdir(root,{withFileTypes:true})) {
      if(entry.name==='pagefind' && root===dir) continue;
      const path=resolve(root,entry.name);
      if(entry.isDirectory()) await visit(path);
      else if(entry.isFile() && entry.name.endsWith('.html')) files.push(relative(dir,path).split(sep).join('/'));
    }
  }
  await visit(dir);
  return files.sort();
}
function checked(result,stage) {
  if(result.errors.length) throw Error(stage+': '+result.errors.join('; '));
  return result;
}
const dir=resolve('dist');
const paths=await htmlPaths(dir);
if(!paths.length) throw Error('No HTML to index');
const outputPath=resolve(dir,'pagefind');
try {
  const {index}=checked(await createIndex(),'create index');
  if(!index) throw Error('Missing Pagefind index');
  let indexed=0;
  for(const sourcePath of paths) {
    const content=await readFile(resolve(dir,sourcePath),'utf8');
    // Match canonical public policy; do not index utility/noindex pages.
    if(!/data-pagefind-body(?:[\s=>])/.test(content)) continue;
    checked(await index.addHTMLFile({sourcePath,content}),'index '+sourcePath);
    indexed++;
  }
  if(!indexed) throw Error('No indexable pages');
  await rm(outputPath,{recursive:true,force:true});
  checked(await index.writeFiles({outputPath}),'write index');
  await mkdir('reports',{recursive:true});
  await writeFile('reports/pagefind-inputs.json',JSON.stringify({indexed,paths,orderHash:createHash('sha256').update(paths.join('\n')).digest('hex')},null,2)+'\n');
  console.log('Pagefind: '+indexed+' documents in stable order');
} finally { await close(); }
