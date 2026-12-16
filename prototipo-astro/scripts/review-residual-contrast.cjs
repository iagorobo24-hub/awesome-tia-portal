// Supplemental evidence, not an automatic WCAG certification.
const fs=require('node:fs');
const {chromium}=require('playwright');
const {startServer,server,BASE}=require('../test-server.cjs');
const source=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const out=process.argv[3]||'reports/residual';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const port=await startServer();
 const browser=await chromium.launch();
 const report=[];
 try{
  for(const r of source.results.filter(r=>r.incomplete?.length)){
   const page=await browser.newPage({viewport:{width:r.width,height:r.width===320?900:768},colorScheme:r.theme});
   await page.addInitScript(theme=>localStorage.setItem('tia-portal-theme',theme),r.theme);
   await page.goto('http://127.0.0.1:'+port+BASE+r.route.replace(/^\//,''),{waitUntil:'load'});
   await page.evaluate(()=>document.fonts.ready);
   const name=(r.route.replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'')||'home')+'-'+r.width+'-'+r.theme;
   const targets=r.incomplete.flatMap(x=>x.nodes.map(n=>({target:n.target,reason:n.checks.map(c=>c.data?.messageKey).find(Boolean)||'unknown'})));
   const rows=[];
   for(const n of targets){
    const row=await page.evaluate(({target,reason})=>{
     if(target.length!==1)return {target,reason,missing:true};
     const e=document.querySelector(target[0]);if(!e)return {target,reason,missing:true};
     e.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
     const style=getComputedStyle(e);
     const canvas=document.createElement('canvas');canvas.width=canvas.height=1;
     const ctx=canvas.getContext('2d',{willReadFrequently:true});
     function color(s){ctx.clearRect(0,0,1,1);ctx.fillStyle='rgba(0,0,0,0)';ctx.fillStyle=s;ctx.fillRect(0,0,1,1);const c=[...ctx.getImageData(0,0,1,1).data];return [c[0]/255,c[1]/255,c[2]/255,c[3]/255]}
     function composite(a,b){return a.slice(0,3).map((x,i)=>x*a[3]+b[i]*(1-a[3])).concat(1)}
     function lum(c){return c.slice(0,3).reduce((s,x,i)=>s+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4),0)}
     const stack=[];let node=e,images=[],opacity=1;while(node){const st=getComputedStyle(node);stack.unshift(color(st.backgroundColor));if(st.backgroundImage!=='none')images.push({tag:node.tagName,background:st.backgroundImage});opacity*=Number(st.opacity);node=node.parentElement}
     let bg=[1,1,1,1];for(const c of stack)bg=composite(c,bg);
     const svg=e instanceof SVGElement;const fg=color(svg?style.fill:style.color);
     const effective=composite(fg,bg);const ratio=(Math.max(lum(effective),lum(bg))+.05)/(Math.min(lum(effective),lum(bg))+.05);
     const rect=e.getBoundingClientRect();const visible=rect.width>0&&rect.height>0&&rect.bottom>0&&rect.right>0&&rect.top<innerHeight&&rect.left<innerWidth;
     const pt=[Math.max(1,Math.min(innerWidth-1,(Math.max(rect.left,0)+Math.min(rect.right,innerWidth))/2)),Math.max(1,Math.min(innerHeight-1,(Math.max(rect.top,0)+Math.min(rect.bottom,innerHeight))/2))];
     const hit=document.elementFromPoint(...pt);const hitTarget=!!hit&&(hit===e||e.contains(hit)||hit.contains(e));
     const size=parseFloat(style.fontSize),weight=parseInt(style.fontWeight,10);
     return {target,reason,text:(e.textContent||'').trim().slice(0,120),fg:svg?style.fill:style.color,bg:bg.slice(0,3).map(v=>Math.round(v*255)),ratio,threshold:size>=24||size>=18.66&&weight>=700?3:4.5,images,svg,opacity,visible,hitTarget,rect:{w:rect.width,h:rect.height},fontSize:size};
    },n);
    rows.push(row);
   }
   await page.evaluate(()=>window.scrollTo(0,0));
   await page.screenshot({path:out+'/'+name+'.png',fullPage:true,animations:'disabled'});
   await page.close();
   report.push({route:r.route,width:r.width,theme:r.theme,rows});
   console.log(name,rows.length,'nodes');
  }
  fs.writeFileSync(out+'/review.json',JSON.stringify(report,null,2));
  const rows=report.flatMap(r=>r.rows);console.log(JSON.stringify({variants:report.length,nodes:rows.length,missing:rows.filter(r=>r.missing).length,solidBelow:rows.filter(r=>!r.missing&&!r.svg&&!r.images.length&&r.opacity===1&&r.ratio<r.threshold).length}));
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1});
