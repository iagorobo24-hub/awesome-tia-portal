// Smoke on independent browser engines plus actual keyboard and empty/populated states.
// Scope: representative routes, not exhaustive WCAG or native PLC validation.
const {firefox,webkit}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const axe=require('axe-core');
const {startServer,server,BASE}=require('../test-server.cjs');
const routes=['','buscar/?q=FC_Escalado','biblioteca/','biblioteca/ficha/fc-escalado/','aprender/guias/','biblioteca/plantillas/','404.html','herramientas/calculadora-analogica/','herramientas/tabla-variables/','herramientas/maquina-estados/','herramientas/generador-udt/','herramientas/asistente-alarmas/'];
const results=[];
async function checkAxe(page){
 await page.addScriptTag({content:axe.source});
 const a=await page.evaluate(()=>axe.run(document));
 assert.deepEqual(a.violations.map(r=>({id:r.id,targets:r.nodes.map(n=>n.target)})),[]);
 return a.incomplete.map(r=>r.id);
}
(async()=>{
 const port=await startServer(),base='http://127.0.0.1:'+port+BASE;
 try{
  for(const [engine,browserType] of [['firefox',firefox],['webkit',webkit]]){
   const browser=await browserType.launch();
   try{
    for(const width of [320,1366])for(const theme of ['dark','light']){
     const context=await browser.newContext({viewport:{width,height:900},colorScheme:theme,acceptDownloads:true});
     await context.addInitScript(t=>localStorage.setItem('tia-portal-theme',t),theme);
     try{
      for(const route of routes){
       const result={engine,width,theme,route},errors=[],bad=[];
       const page=await context.newPage();
       page.on('pageerror',e=>errors.push(String(e)));
       page.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url());});
       try{
        const res=await page.goto(base+route,{waitUntil:'load',timeout:30000});assert.equal(res.status(),200);
        const dom=await page.evaluate(()=>({h1:document.querySelectorAll('h1').length,main:document.querySelectorAll('main').length,theme:document.documentElement.dataset.theme,width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
        result.dom=dom;assert.equal(dom.h1,1);assert.equal(dom.main,1);assert.equal(dom.theme,theme);assert.ok(dom.scroll<=dom.width+1,'horizontal overflow');
        if(route==='buscar/?q=FC_Escalado'){
         await page.locator('.pagefind-ui__result a[href*="fc-escalado"]').first().waitFor({timeout:15000});
         assert.equal(await page.locator('#pagefind-query').inputValue(),'FC_Escalado');
        }
        if(route===''){
         const palette=await page.evaluate(()=>{
          const style=getComputedStyle(document.documentElement);
          return Object.fromEntries(['--sl-color-danger-text','--sl-color-darkest','--sl-color-dark','--sl-color-medium','--sl-color-accent','--sl-color-light','--sl-color-lightest'].map(k=>[k,style.getPropertyValue(k).trim()]));
         });
         const rgb=h=>{assert.match(h,/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i);if(h.length===4)h='#'+[...h.slice(1)].map(c=>c+c).join('');return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)};
         const lum=v=>v.reduce((n,x,i)=>n+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4),0);
         const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
         const danger=rgb(palette['--sl-color-danger-text']);
         result.dangerContrast=['--sl-color-darkest','--sl-color-dark','--sl-color-medium'].map(k=>contrast(danger,rgb(palette[k])));
         assert.ok(result.dangerContrast.every(x=>x>=4.5),'danger text contrast');
         const surface=rgb(palette['--sl-color-dark']),accent=rgb(palette['--sl-color-accent']);
         const gradient=surface.map((x,i)=>.91*x+.09*accent[i]);
         result.heroContrast=['--sl-color-accent','--sl-color-light','--sl-color-lightest'].map(k=>Math.min(contrast(rgb(palette[k]),surface),contrast(rgb(palette[k]),gradient)));
         assert.ok(result.heroContrast.every(x=>x>=4.5),'hero text palette contrast');
        }
        if(route===''&&width===320){
         const toggle=page.locator('#mobile-menu-toggle');await toggle.focus();await page.keyboard.press('Enter');
         assert.equal(await toggle.getAttribute('aria-expanded'),'true');
         assert.equal(await page.locator('#mobile-menu-close').evaluate(e=>e===document.activeElement),true);
         await page.keyboard.press('Shift+Tab');
         assert.equal(await page.locator('#mobile-menu').evaluate(e=>e.contains(document.activeElement)),true);
         await page.keyboard.press('Escape');
         assert.equal(await toggle.getAttribute('aria-expanded'),'false');assert.equal(await toggle.evaluate(e=>e===document.activeElement),true);
        }
        if(route.includes('calculadora-analogica')){
         await page.locator('#raw').fill('2');await page.locator('#rawMin').fill('0');await page.locator('#rawMax').fill('1');await page.locator('#escalaMax').fill('3e38');assert.ok(await page.locator('#copiarResultado').isDisabled());
         await page.locator('#escalaMax').fill('10');assert.ok(!(await page.locator('#copiarResultado').isDisabled()));
        }
        if(route.includes('tabla-variables')){
         assert.ok(await page.locator('#signalsTable').isHidden());await page.locator('#varExample').click();assert.ok(await page.locator('#signalsTable').isVisible());
         await page.locator('#varFilter').fill('no-existe-123');assert.ok(await page.locator('#signalsTable').isHidden());await page.locator('#varFilter').fill('');
        }
        if(route.includes('maquina-estados')){
         assert.ok(await page.locator('#statesTable').isHidden());assert.ok(await page.locator('#transitionsTable').isHidden());
         await page.locator('#stateExample').click();assert.ok(await page.locator('#statesTable').isVisible());assert.ok(await page.locator('#transitionsTable').isVisible());
        }
        if(route.includes('generador-udt')){
         await page.locator('.eliminar-campo').first().click();assert.equal(await page.locator('#btnAgregarCampo').evaluate(e=>e===document.activeElement),true);
         await page.locator('#btnAgregarCampo').click();assert.equal(await page.locator('.eliminar-campo').count(),1);
        }
        if(route.includes('asistente-alarmas'))assert.ok(await page.locator('#alarmTable').isHidden());
        // Axe on both engines is useful, but can include engine-specific incomplete checks.
        result.incomplete=await checkAxe(page);
        assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
       }catch(e){result.failure=e.message;console.error('FAIL',JSON.stringify(result));}
       finally{results.push(result);await page.close();}
      }
     }finally{await context.close();}
    }
   }finally{await browser.close();}
  }
 }finally{
  await new Promise(r=>server.close(r));fs.mkdirSync('reports',{recursive:true});fs.writeFileSync('reports/crossbrowser.json',JSON.stringify({results},null,2));
 }
 assert.equal(results.length,2*2*2*routes.length);
 assert.equal(results.filter(r=>r.failure).length,0);
 console.log('Crossbrowser:',results.length,'variants, zero failures');
})().catch(e=>{console.error(e);process.exitCode=1;});
