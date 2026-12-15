const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
const {chromium}=require('playwright');const {startServer,server,BASE}=require('../test-server.cjs');
const axe=require('axe-core');
(async()=>{
 const port=await startServer(0),origin='http://127.0.0.1:'+port,base=origin+BASE.replace(/\/$/,'');
 const browser=await chromium.launch();
 const out=path.join(__dirname,'..','screenshots_rec','experience');fs.mkdirSync(out,{recursive:true});
 let checks=0;
 const check=(condition,label)=>{assert.ok(condition,label);checks++;console.log('PASS',label)};
 try{
  const context=await browser.newContext({viewport:{width:1366,height:900},reducedMotion:'reduce'});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const goto=async(p)=>{const r=await page.goto(base+p,{waitUntil:'networkidle'});check(r.status()===200,'HTTP '+p)};
  await goto('/');
  check(await page.locator('.portal-hero h1').count()===1,'Hero único');
  check(await page.locator('.home-featured .resource-card p').count()===3,'Destacados con resumen canónico');
  const metrics=await page.locator('.home-metrics .metric-value').allTextContents();
  check(metrics.length>=4&&Number(metrics[0])===metrics.slice(1).map(Number).reduce((a,b)=>a+b,0),'Métricas coherentes con estados actuales');
  const allLinks=await page.locator('.desktop-nav a,.mobile-menu a,.portal-home a').evaluateAll(nodes=>[...new Set(nodes.map(n=>n.href))]);
  for(const href of allLinks){const u=new URL(href);if(u.origin!==origin)continue;const res=await context.request.get(href);check(res.ok(),'Destino '+u.pathname)}
  await page.locator('.nav-dropdown').first().locator('summary').click();
  check(await page.locator('.nav-dropdown[open]').count()===1,'Menú escritorio abierto');
  await page.keyboard.press('Escape');check(await page.locator('.nav-dropdown[open]').count()===0,'Escape cierra menú');
  await page.locator('.nav-dropdown').first().locator('summary').click();
  await page.locator('.nav-dropdown[open] .nav-panel a[href$="/biblioteca/udt/"]').click();
  await page.waitForURL('**/biblioteca/udt/');check(await page.locator('.nav-summary.is-active').count()===1,'Navegación por menú y grupo activo');
  await page.keyboard.press('Control+k');await page.waitForURL('**/buscar/?focus=1');await page.locator('#pagefind-query').waitFor();
  check(await page.locator('#pagefind-query').evaluate(e=>e===document.activeElement),'Ctrl+K enfoca buscador');
  await goto('/');await page.locator('#home-search').fill('FC_Escalado');await page.locator('.hero-search button').click();
  await page.waitForURL('**/buscar/?q=FC_Escalado');await page.locator('#pagefind-query').waitFor();
  await page.waitForFunction(()=>document.querySelector('#pagefind-query')?.value==='FC_Escalado');
  await page.locator('.pagefind-ui__result').first().waitFor();
  check(true,'Búsqueda compartible restaura consulta y devuelve resultados');
  await page.locator('.pagefind-ui__search-clear').click();
  check(!new URL(page.url()).searchParams.has('q'),'Limpiar consulta actualiza URL');
  await goto('/biblioteca/?status=verified');check(await page.locator('#cat-status').inputValue()==='verified','Filtro desde portada');
  await page.locator('#cat-reset').click();check(await page.locator('#cat-status').inputValue()==='','Limpiar filtros');
  await page.locator('#cat-view-table').click();check(await page.locator('#cat-view-table').getAttribute('aria-pressed')==='true','Vista accesible');
  await page.locator('#cat-view-cards').click();
  await page.locator('[data-favorite="fc-escalado"]').first().click();check(await page.locator('[data-favorite="fc-escalado"]').first().getAttribute('aria-pressed')==='true','Guardar favorito');
  await goto('/favoritos/');check(await page.locator('[data-favorite-item]:not([hidden])').count()===1,'Favorito persistente');
  await page.reload();check(await page.locator('[data-favorite-item]:not([hidden])').count()===1,'Favorito tras recarga');
  await page.locator('[data-favorite-item]:not([hidden]) button').click();check(await page.locator('#favorites-empty').isVisible(),'Eliminar favorito y estado vacío');
  await goto('/biblioteca/ficha/fc-escalado/');check(await page.locator('.ficha-toc a').count()>0,'Índice de ficha');
  for(const id of await page.locator('.ficha-toc a').evaluateAll(xs=>xs.map(a=>a.hash.slice(1))))check(await page.evaluate(id=>!!document.getElementById(decodeURIComponent(id)),id),'Ancla de ficha '+id);
  check(await page.locator('.ficha-pager a').count()>0,'Anterior/siguiente');
  check(await page.locator('.nav-summary.is-active').count()===1,'Sección activa en ficha');
  for(const p of ['/aprender/','/ia/','/biblioteca/plantillas/','/herramientas/snippets/']){await goto(p);check(await page.locator('main a[href="#"]').count()===0,'Sin tarjetas de destino vacío '+p)}
  for(const width of [320,480,768,1024,1366])for(const theme of ['dark','light']){
   await page.setViewportSize({width,height:900});await goto('/');
   await page.evaluate(t=>{localStorage.setItem('tia-portal-theme',t);document.documentElement.setAttribute('data-theme',t)},theme);
   check(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'Portada sin desbordamiento '+width+' '+theme);
   check(await page.locator('.console-flow>div').evaluateAll(nodes=>nodes.every(n=>n.scrollWidth<=n.clientWidth+1)),'Flujo sin texto recortado '+width+' '+theme);
   await page.screenshot({path:path.join(out,'home-'+width+'-'+theme+'.png'),fullPage:true});
   if(width===320||width===1366){
    await page.addScriptTag({content:axe.source});let result=await page.evaluate(()=>axe.run());check(result.violations.length===0,'Axe portada '+width+' '+theme+' '+JSON.stringify(result.violations.map(v=>v.id)));
    if(width===320){await page.locator('#mobile-menu-toggle').click();check(await page.locator('#mobile-menu').getAttribute('aria-hidden')==='false','Menú móvil abierto');result=await page.evaluate(()=>axe.run());check(result.violations.length===0,'Axe menú móvil '+theme+' '+JSON.stringify(result.violations.map(v=>v.id)));await page.keyboard.press('Escape');check(await page.locator('#mobile-menu').getAttribute('aria-hidden')==='true','Menú móvil cierra')}
   }
  }
  await page.setViewportSize({width:768,height:900});await goto('/');
  await page.locator('#mobile-menu-toggle').click();await page.setViewportSize({width:1366,height:900});
  await page.waitForFunction(()=>document.querySelector('#mobile-menu')?.getAttribute('aria-hidden')==='true');
  check(await page.locator('main').evaluate(e=>!e.inert),'Cambio móvil a escritorio libera contenido');
  check(errors.length===0,'Sin excepciones de navegador: '+errors.join('; '));console.log('Experiencia WEB-FIN 01–03: '+checks+' comprobaciones');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
