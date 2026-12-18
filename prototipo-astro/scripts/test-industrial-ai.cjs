const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
const {chromium}=require('playwright');const {startServer,server,BASE}=require('../test-server.cjs');const axe=require('axe-core');
(async()=>{
 const {tools,tasks,buildEngineeringBrief}=await import('../src/lib/industrial-ai.js');
 const port=await startServer(0),origin='http://127.0.0.1:'+port,base=origin+BASE.replace(/\/$/,'');
 let browser,n=0;const check=(v,label)=>{assert.ok(v,label);n++;console.log('PASS',label)};
 const out=path.join(__dirname,'..','screenshots_rec','industrial-ai');fs.mkdirSync(out,{recursive:true});
 try{
 browser=await chromium.launch();
 const context=await browser.newContext({viewport:{width:1366,height:900},permissions:['clipboard-read','clipboard-write']});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const go=async p=>{const response=await page.goto(base+p,{waitUntil:'networkidle'});check(response.ok(),'HTTP '+p)};
 await go('/ia/catalogo/');
 check(await page.locator('[data-ai-kind]:visible').count()===tools.length,'All catalog entries');
 for(const kind of new Set(tools.map(t=>t.kind))){await page.selectOption('#ai-kind',kind);check(await page.locator('[data-ai-kind]:visible').count()===tools.filter(t=>t.kind===kind).length,'Filter '+kind)}
 await page.selectOption('#ai-kind','');check(await page.locator('[data-ai-kind]:visible').count()===tools.length,'Restore catalog');
 for(const t of tools){const card=page.locator('[data-ai-kind]').filter({has:page.getByRole('heading',{name:t.name,exact:true})});check(await card.locator('a').first().getAttribute('href')===t.sourceUrl,'Pinned evidence '+t.id)}
 await go('/ia/comparador/');check(await page.locator('[data-ai-row]:visible').count()===tools.length,'Compare all');
 for(const t of tools)await page.locator('[data-ai-select="'+t.id+'"]').uncheck();
 check(await page.locator('[data-ai-row]:visible').count()===0,'Empty selection');check((await page.locator('#ai-compare-count').textContent()).includes('No hay'),'Empty message');
 for(const t of tools)await page.locator('[data-ai-select="'+t.id+'"]').check();
 check(await page.locator('[data-ai-row]:visible').count()===tools.length,'Restore selection');
 await go('/ia/');await page.locator('#ai-build').waitFor();
 const requests=[];page.on('request',r=>requests.push(r.url()));
 const data='Proyecto de laboratorio V20; fuente pública';const acceptance='Registrar resultados y SHA-256';
 for(const task of Object.keys(tasks)){
  await page.selectOption('#ai-task',task);await page.fill('#ai-context',data);await page.fill('#ai-acceptance',acceptance);await page.click('#ai-build');
  check(await page.inputValue('#ai-output')===buildEngineeringBrief(task,data,acceptance),'Template '+task);
 }
 await page.click('#ai-copy');await page.waitForFunction(()=>document.querySelector('#ai-status').textContent.includes('copiado'));
 const normClip=s=>s.replace(/\r\n?/g,'\n');check(normClip(await page.evaluate(()=>navigator.clipboard.readText()))===normClip(await page.inputValue('#ai-output')),'Clipboard exact');
 await page.fill('#ai-context','Otro contexto de laboratorio');check(await page.inputValue('#ai-output')===''&&await page.locator('#ai-copy').isDisabled(),'Invalidate stale output');
 await page.click('#ai-clear');check(await page.inputValue('#ai-context')===''&&await page.inputValue('#ai-acceptance')==='','Clear fields');
 check(requests.length===0,'No network requests during preparation');
 await page.reload();check(await page.inputValue('#ai-context')==='','No persisted context');
 await go('/ia/tutoriales/');for(const href of ['/tutoriales/conectar-openness/','/tutoriales/lectura-proyecto/','/tutoriales/escritura-controlada/']){check(await page.locator('main a[href$="'+href+'"]').count()>=1,'Procedure link '+href);check((await context.request.get(base+href)).ok(),'Procedure HTTP '+href)}
 check(errors.length===0,'No browser exceptions: '+errors.join(';'));
 await context.close();
 for(const width of [320,768,1366])for(const theme of ['dark','light']){
  const ctx=await browser.newContext({viewport:{width,height:900},colorScheme:theme});await ctx.addInitScript(t=>localStorage.setItem('tia-portal-theme',t),theme);const p=await ctx.newPage();
  for(const [name,route] of [['hub','/ia/'],['catalog','/ia/catalogo/'],['compare','/ia/comparador/'],['connect','/ia/conexion-v20/'],['tutorials','/ia/tutoriales/']]){
   const response=await p.goto(base+route,{waitUntil:'networkidle'});check(response.ok(),'HTTP '+name+' '+width+' '+theme);
   check(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'No horizontal overflow '+name+' '+width+' '+theme);
   check(await p.locator('html').getAttribute('data-theme')===theme,'Theme '+theme);
   await p.addScriptTag({content:axe.source});const violations=await p.evaluate(async()=>(await axe.run(document)).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})));
   check(violations.length===0,'axe '+name+' '+width+' '+theme+' '+JSON.stringify(violations));
   await p.screenshot({path:path.join(out,name+'-'+width+'-'+theme+'.png'),fullPage:true});
  }
  await ctx.close();
 }
 console.log('WEB-FIN 09: '+n+' comprobaciones');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
