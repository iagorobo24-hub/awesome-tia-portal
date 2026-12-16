// Full static-route matrix; keep existing representative and interaction gates.
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const axe=require('axe-core');
const {startServer,server,BASE,DIST_DIR}=require('../test-server.cjs');
const files=fs.readdirSync(DIST_DIR,{recursive:true,withFileTypes:true})
 .filter(f=>f.isFile() && f.name.endsWith('.html'))
 .map(f=>path.relative(DIST_DIR,path.join(f.parentPath,f.name)).split(path.sep).join('/'))
 .filter(p=>!p.startsWith('pagefind/')).sort();
const routes=files.map(f=>f==='index.html'?'':f.replace(/\/index\.html$/,'/'));
const variants=[{width:320,height:900,theme:'dark'},{width:320,height:900,theme:'light'},{width:1366,height:768,theme:'dark'},{width:1366,height:768,theme:'light'}];
const results=[];
(async()=>{
 const port=await startServer();
 const origin='http://127.0.0.1:'+port,base=origin+BASE;
 const browser=await chromium.launch();
 try {
  for(const v of variants) {
   const context=await browser.newContext({viewport:{width:v.width,height:v.height},colorScheme:v.theme});
   await context.addInitScript(theme=>localStorage.setItem('tia-portal-theme',theme),v.theme);
   try {
    for(const route of routes) {
     const page=await context.newPage(),errors=[],external=[],bad=[];
     page.on('pageerror',e=>errors.push(String(e)));
     page.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url());});
     await page.route('**/*',r=>{const url=r.request().url();if(!url.startsWith(origin+'/') && /^https?:/.test(url)){external.push(url);return r.abort()}return r.continue()});
     const result={route:'/'+route,width:v.width,theme:v.theme};
     try {
      const response=await page.goto(base+route,{waitUntil:'load',timeout:30000});
      assert.equal(response.status(),200);
      await page.evaluate(()=>document.fonts.ready);
      const dom=await page.evaluate(()=>({h1:document.querySelectorAll('h1').length,main:document.querySelectorAll('main').length,width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,theme:document.documentElement.dataset.theme,scheme:getComputedStyle(document.documentElement).colorScheme}));
      result.dom=dom;
      assert.equal(dom.h1,1);assert.equal(dom.main,1);assert.equal(dom.theme,v.theme);assert.equal(dom.scheme,v.theme);
      assert.ok(dom.scrollWidth<=dom.width+1,'horizontal overflow');
      await page.addScriptTag({content:axe.source});
      const a=await page.evaluate(()=>axe.run(document));
      result.violations=a.violations.map(r=>({id:r.id,impact:r.impact,targets:r.nodes.map(n=>n.target)}));
      result.incomplete=a.incomplete.map(r=>({id:r.id,help:r.help,targets:r.nodes.map(n=>n.target),nodes:r.nodes.map(n=>({target:n.target,summary:n.failureSummary,checks:[...n.any,...n.all,...n.none].map(c=>({id:c.id,data:c.data,message:c.message}))}))}));
      result.errors=errors;result.external=external;result.badResponses=bad;
      assert.equal(result.violations.length,0,'axe violations');
      assert.deepEqual(errors,[]);assert.deepEqual(external,[]);assert.deepEqual(bad,[]);
     }catch(e){result.failure=e.message;console.error('FAIL',JSON.stringify(result));}
     finally{results.push(result);await page.close();}
    }
   }finally{await context.close();}
  }
  // Specific regression through the real UI, not only the pure module.
  const page=await browser.newPage();
  try {
   await page.goto(base+'herramientas/calculadora-analogica/');
   await page.locator('#raw').fill('2');
   await page.locator('#rawMin').fill('0');
   await page.locator('#rawMax').fill('1');
   await page.locator('#escalaMin').fill('0');
   await page.locator('#escalaMax').fill('3e38');
   assert.equal(await page.locator('#resultadoValor').textContent(),'—');
   assert.ok(await page.locator('#alertaError').isVisible());
   assert.ok(await page.locator('#copiarResultado').isDisabled());
   assert.ok(await page.locator('#copiarSCL').isDisabled());
   await page.locator('#escalaMax').fill('10');
   assert.ok(!(await page.locator('#copiarResultado').isDisabled()));
   await page.locator('#raw').fill('1abc');
   assert.equal(await page.locator('#resultadoValor').textContent(),'—');
  }catch(e){results.push({route:'analog-regression',failure:e.message});}
  finally{await page.close();}
 }finally{
  await browser.close();await new Promise(r=>server.close(r));
  fs.mkdirSync('reports',{recursive:true});
  fs.writeFileSync('reports/expanded-audit.json',JSON.stringify({routes:routes.length,expected:routes.length*variants.length,results},null,2));
 }
 const failures=results.filter(r=>r.failure);
 console.log('Expanded audit:',routes.length,'routes;',results.length,'results;',failures.length,'failures');
 assert.equal(results.length,routes.length*variants.length);
 assert.equal(failures.length,0);
})().catch(e=>{console.error(e);process.exitCode=1;});
