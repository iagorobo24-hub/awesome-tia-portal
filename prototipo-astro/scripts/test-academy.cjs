const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const crypto=require('node:crypto');
const {chromium}=require('playwright');const {startServer,server,BASE}=require('../test-server.cjs');const axe=require('axe-core');
(async()=>{
 const {tracks,lessons,guides}=await import('../src/lib/academy-data.js');
 const {procedures}=await import('../src/lib/procedure-data.js');
 const docs=JSON.parse(fs.readFileSync(path.join(__dirname,'../src/assets/documentary-media.json'),'utf8'));
 const port=await startServer(0),origin='http://127.0.0.1:'+port,base=origin+BASE.replace(/\/$/,'');
 const browser=await chromium.launch();let n=0;const check=(v,label)=>{assert.ok(v,label);n++;console.log('PASS',label)};
 const out=path.join(__dirname,'..','screenshots_rec','academy');fs.mkdirSync(out,{recursive:true});
 try{
 const context=await browser.newContext({viewport:{width:1366,height:900},acceptDownloads:true});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 const go=async p=>{const response=await page.goto(base+p,{waitUntil:'networkidle'});check(response.ok(),'HTTP '+p)};
 const allLinks=new Set([...tracks.map(t=>t.href),...lessons.flatMap(l=>[l.href,...l.links.map(x=>x.href)]),...guides.map(g=>g.href),...procedures.flatMap(p=>['/tutoriales/'+p.id+'/',...p.links.map(x=>x[1])])]);
 for(const href of allLinks){const [p,hash]=href.split('#');const response=await context.request.get(base+p);check(response.ok(),'Resource '+href);if(hash){const text=await response.text();check(text.includes('id="'+hash+'"'),'Anchor '+href)}}
 await go('/aprender/');check(await page.locator('.academy-track-grid article').count()===4,'Four routes');check(await page.locator('[data-progress-track=all] progress').getAttribute('max')==='16','Total lessons');
 for(const t of tracks){await go(t.href);check(await page.locator('.academy-lessons li').count()===t.lessons.length,'Route lessons '+t.id)}
 for(const l of lessons){await go(l.href);check(await page.locator('[data-academy-quiz]').count()===1,'Exercise '+l.id);await page.locator('input[name=answer]').nth((l.correct+1)%l.choices.length).check();await page.locator('form[data-academy-quiz] button').click();check(await page.locator('[data-quiz-result]').getAttribute('data-correct')==='false','Wrong answer feedback '+l.id);await page.locator('input[name=answer]').nth(l.correct).check();await page.locator('form[data-academy-quiz] button').click();check(await page.locator('[data-quiz-result]').getAttribute('data-correct')==='true','Correct answer feedback '+l.id)}
 await go(lessons[0].href);await page.locator('[data-complete]').click();await page.reload();check(await page.locator('[data-complete]').getAttribute('aria-pressed')==='true','Persisted lesson completion');
 await go('/aprender/');check(await page.locator('[data-progress-track=all] progress').evaluate(e=>e.value)===1,'Total progress');check(await page.locator('[data-progress-track=principiante] progress').evaluate(e=>e.value)===1,'Route progress');
 await page.locator('[data-reset-progress]').click();check(await page.locator('[data-progress-track=all] progress').evaluate(e=>e.value)===0,'Reset progress');
 await go('/demostraciones/');check(await page.locator('[data-documentary]').count()===2,'Two historical documentaries');check(await page.locator('video[autoplay]').count()===0,'No autoplay');
 for(const clip of docs){const card=page.locator('[data-documentary="'+clip.slug+'"]');check(await card.locator('[data-seek]').count()===5,'Five chapters '+clip.slug);check(await card.locator('track[kind=captions]').count()===1,'VTT track '+clip.slug);
 const response=await context.request.get(base+'/media/transcripciones/'+clip.slug+'.txt');const bytes=await response.body();const meta=clip.files.find(f=>f.file==='transcript.txt');check(response.ok()&&bytes.length===meta.size&&crypto.createHash('sha256').update(bytes).digest('hex')===meta.sha256,'Transcript identity '+clip.slug);
 const v=card.locator('video');await card.locator('[data-seek]').nth(1).click();await v.evaluate(e=>new Promise((resolve,reject)=>{if(e.readyState>=1&&Math.abs(e.currentTime-6)<.2)return resolve();const timer=setTimeout(()=>reject(Error('Seek timeout')),15000);e.addEventListener('seeked',()=>{clearTimeout(timer);resolve()},{once:true})}));check(Math.abs(await v.evaluate(e=>e.currentTime)-6)<.2&&await v.evaluate(e=>e.paused),'Chapter seek without autoplay '+clip.slug)}
 check(await page.locator('#captura-plcsim svg image').count()===1,'Historical annotated capture');check(await page.locator('#udt-demostracion a[data-kind]').count()===5,'Five UDT source links');
 const pages=[['academy','/aprender/'],['route',tracks[0].href],['lesson',lessons[1].href],['tutorials','/tutoriales/'],['procedure','/tutoriales/lectura-proyecto/'],['media','/demostraciones/']];
 for(const width of [320,768,1366])for(const theme of ['dark','light']){
 await page.setViewportSize({width,height:900});await page.evaluate(t=>localStorage.setItem('tia-portal-theme',t),theme);
 for(const [name,url] of pages){await go(url);if(name==='lesson'){await page.locator('input[name=answer]').last().check();await page.locator('form[data-academy-quiz] button').click()}check(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'No overflow '+name+' '+width+' '+theme);await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:path.join(out,name+'-'+width+'-'+theme+'.png'),fullPage:true});if(width!==768){await page.addScriptTag({content:axe.source});const result=await page.evaluate(()=>axe.run());check(result.violations.length===0,'Axe '+name+' '+width+' '+theme+' '+JSON.stringify(result.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))))}}
 }
 check(errors.length===0,'No browser exceptions: '+errors.join('; '));console.log('WEB-FIN 07/08: '+n+' comprobaciones');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
