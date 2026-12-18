const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');const crypto=require('node:crypto');
const {chromium}=require('playwright');const {startServer,server,BASE}=require('../test-server.cjs');const axe=require('axe-core');
(async()=>{
 const port=await startServer(0),origin='http://127.0.0.1:'+port,base=origin+BASE.replace(/\/$/,'');
 const browser=await chromium.launch();
 const out=path.join(__dirname,'..','screenshots_rec','library');fs.mkdirSync(out,{recursive:true});
 let checks=0;const check=(condition,label)=>{assert.ok(condition,label);checks++;console.log('PASS',label)};
 try{
  const context=await browser.newContext({viewport:{width:1366,height:900},permissions:['clipboard-read','clipboard-write'],acceptDownloads:true});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const goto=async(p)=>{const res=await page.goto(base+p,{waitUntil:'networkidle'});check(res.status()===200,'HTTP '+p)};
  const index=await (await context.request.get(base+'/library-index.json')).json();
  const manifest=await (await context.request.get(base+'/downloads-manifest.json')).json();
  const resources=index.resources,byId=new Map(resources.map(r=>[r.id,r]));
  check(resources.length===26&&byId.size===26,'26 recursos únicos');
  check(resources.filter(r=>r.status==='verified').length===2&&resources.filter(r=>r.status==='imported').length===5&&resources.filter(r=>r.status==='documented').length===19,'Estados canónicos 2/5/19');
  check(resources.filter(r=>r.interface).length===7,'Siete interfaces');
  for(const r of resources){
   check(typeof r.repoPath==='string'&&/^(tipos-de-datos|bloques-de-funcion|bloques-de-organizacion|hmi|plantillas-de-proyecto)\/[^/]+\/README\.md$/.test(r.repoPath),'Ruta canónica '+r.id);
   const src=fs.readFileSync(path.join(__dirname,'..','..',r.repoPath),'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
   const front=src.match(/^---\n([\s\S]*?)\n---\n/);check(!!front,'Frontmatter '+r.id);
   const data=Object.fromEntries(front[1].split('\n').filter(l=>l.includes(':')&&!l.startsWith('#')).map(l=>{const i=l.indexOf(':');return [l.slice(0,i).trim(),l.slice(i+1).split('#',1)[0].trim()]}));
   check(r.name===data.name&&r.status===data.status&&(r.build??null)===(data.build??null)&&(r.run??null)===(data.run??null),'Metadatos coinciden con README '+r.id);
   if(r.sources.includes('xml-manual'))check(r.artifacts.filter(a=>a.type==='xml').every(a=>a.label==='XML escrito a mano'),'XML manual identificado '+r.id);
  }
  for(const r of resources){check(r.artifacts.length===(manifest[r.id]??[]).length,'Archivos reconciliados '+r.id);for(const a of r.artifacts){const m=manifest[r.id].find(x=>x.file===a.file);check(m.hash===a.hash&&m.size===a.size&&a.href===BASE.replace(/\/$/,'')+m.href,'Hash y URL '+a.file)}}
  await goto('/biblioteca/');await page.locator('#catalog[data-ready=true]').waitFor();
  const cards=page.locator('#cat-cards-view .resource-card:not([hidden])');
  check(await cards.count()===26,'Catálogo completo');
  await page.locator('.library-filters-advanced summary').click();await page.locator('#cat-format').selectOption('scl');await page.locator('#cat-status').selectOption('verified');
  check(await cards.count()===2,'Filtro formato+estado');
  await page.locator('#cat-search').fill('senal-no-existe');check(await cards.count()===0&&await page.locator('#cat-empty').isVisible(),'Estado vacío');
  await page.locator('#cat-reset').click();await page.locator('#cat-view-compact').click();check(await page.locator('#cat-cards-view').evaluate(e=>e.classList.contains('is-compact')),'Vista compacta');
  await page.locator('#cat-search').fill('fc_escalado');await page.locator('#cat-cards-view [data-select-resource="fc-escalado"]').check();
  await page.locator('#cat-search').fill('fb_alarmlatch');await page.locator('#cat-cards-view [data-select-resource="fb-alarmlatch"]').check();
  check(await page.locator('#cat-selection-count').innerText()==='2 seleccionados','Selección conserva elementos filtrados');
  await page.locator('#cat-view-table').click();check(await page.locator('#cat-table-view [data-select-resource="fb-alarmlatch"]').isChecked(),'Selección sincronizada en tabla');
  const download=page.waitForEvent('download');await page.locator('#cat-export').click();const file=await download;const content=JSON.parse(fs.readFileSync(await file.path(),'utf8'));
  check(content.resources.length===2&&content.resources.every(r=>r.artifacts.every(a=>manifest[r.id].some(m=>m.hash===a.hash&&m.file===a.file))),'Exportación de selección real con hashes');
  await page.locator('#cat-compare').click();await page.waitForURL('**/biblioteca/comparar/?ids=*');await page.locator('#resource-comparison[data-ready=true]').waitFor();
  check(await page.locator('#compare-table thead th').count()===3,'Comparación desde selección');
  check((await page.locator('#compare-table thead th').allTextContents()).slice(1).join(',')==='FC_Escalado,FB_AlarmLatch','Orden de columnas coincide con selección');
  check((await page.locator('#compare-table').innerText()).includes('rEscalado')&&(await page.locator('#compare-table').innerText()).includes('65/65'),'Interfaces y ejecución reales');
  await page.locator('#compare-2').selectOption('fc-escalado');check(!(await page.locator('#compare-output').isVisible()),'Duplicados rechazados');
  await page.locator('#compare-2').selectOption('udt-motor');await page.locator('#compare-3').selectOption('fb-motor');await page.locator('#compare-4').selectOption('fb-alarmlatch');
  check(await page.locator('#compare-table thead th').count()===5,'Cuatro recursos');
  await page.reload();await page.locator('#resource-comparison[data-ready=true]').waitFor();check(await page.locator('#compare-table thead th').count()===5,'Comparación compartible');
  await goto('/biblioteca/');await page.locator('#catalog[data-ready=true]').waitFor();
  await page.locator('#cat-cards-view [data-favorite="fc-escalado"]').click();await page.locator('#cat-favorite').check();check(await cards.count()===1,'Filtro de favoritos');
  await page.locator('#cat-cards-view [data-favorite="fc-escalado"]').click();check(await cards.count()===0,'Favorito eliminado actualiza filtro');
  await goto('/validacion/matriz/');check(await page.locator('[data-matrix-resource]').count()===26,'Matriz incluye todos los recursos');
  for(const row of await page.locator('[data-matrix-resource]').evaluateAll(nodes=>nodes.map(e=>({id:e.dataset.matrixResource,status:e.dataset.status,text:e.innerText})))){const r=byId.get(row.id);check(r&&r.status===row.status&&(!r.build||row.text.includes(r.build))&&(!r.run||row.text.includes(r.run)),'Matriz reconciliada '+row.id)}
  for(const r of resources){
   await goto(r.href.slice(BASE.length-1));check(await page.locator('#recurso-resumen').count()===1,'Ficha estructurada '+r.id);
   check(await page.locator('[data-artifact-file]').count()===r.artifacts.length,'Descargas en ficha '+r.id);
   if(r.interface)check(await page.locator('#recurso-interfaz img').count()===1,'Diagrama integrado '+r.id);
  }
  await goto('/biblioteca/ficha/fc-escalado/');await page.locator('.source-preview summary').first().click();
  const source=byId.get('fc-escalado').artifacts.find(a=>a.type==='scl');const raw=await context.request.get(origin+source.href);const bytes=await raw.body();
  check(crypto.createHash('sha256').update(bytes).digest('hex')===source.hash,'Fuente HTTP coincide con SHA-256');
  const normalized=s=>s.replace(/\r\n?/g,'\n').replace(/^\uFEFF/,'');
  check(normalized(await page.locator('#scl-text-0').textContent())===normalized(bytes.toString('utf8')),'Previsualización conserva texto SCL');
  await page.locator('[data-copy-source]').first().click();await page.waitForFunction(()=>document.querySelector('#source-copy-status').textContent.includes('copiada'));
  check(normalized(await page.evaluate(()=>navigator.clipboard.readText()))===normalized(bytes.toString('utf8')),'Copia de fuente');
  await page.locator('.dossier-file details summary').first().click();await page.locator('.dossier-file [data-copy-hash]').first().click();await page.waitForFunction(()=>document.querySelector('#hash-copy-status').textContent.includes('copiado'));
  check(await page.evaluate(()=>navigator.clipboard.readText())===await page.locator('.dossier-file [data-copy-hash]').first().getAttribute('data-copy-hash'),'Copia de hash');
  await page.locator('.resource-interface-details summary').click();check(await page.locator('[data-interface-member]').count()===6,'Interfaz FC completa');
  await page.addScriptTag({content:axe.source});const openAudit=await page.evaluate(()=>axe.run());check(openAudit.violations.length===0,'Axe ficha con código, hash e interfaz abiertos '+JSON.stringify(openAudit.violations.map(v=>v.id)));
  await page.locator('#recurso-archivos a[href*="/descargas/?recurso="]').click();await page.waitForFunction(()=>document.querySelector('#filtroRecurso')?.value==='fc-escalado');check(await page.locator('#tbodyDescargas tr').count()===byId.get('fc-escalado').artifacts.length,'Centro descargas filtrado desde ficha');
  for(const width of [320,768,1366])for(const theme of ['dark','light']){
   await page.setViewportSize({width,height:900});await page.evaluate(t=>localStorage.setItem('tia-portal-theme',t),theme);
   for(const [name,url] of [['catalogo','/biblioteca/?view=compact'],['comparador','/biblioteca/comparar/?ids=fc-escalado,fb-alarmlatch'],['matriz','/validacion/matriz/'],['ficha','/biblioteca/ficha/fc-escalado/']]){
    await goto(url);check(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'Sin overflow '+name+' '+width+' '+theme);
    await page.screenshot({path:path.join(out,name+'-'+width+'-'+theme+'.png'),fullPage:true});
    if(width!==768){await page.addScriptTag({content:axe.source});const result=await page.evaluate(()=>axe.run());check(result.violations.length===0,'Axe '+name+' '+width+' '+theme+' '+JSON.stringify(result.violations.map(v=>v.id)))}
   }
  }
  check(errors.length===0,'Sin errores JS: '+errors.join('; '));console.log('WEB-FIN 04/05: '+checks+' comprobaciones');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
