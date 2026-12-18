import puppeteer from 'puppeteer-core';
import http from 'http'; import fs from 'fs'; import path from 'path';
import { fileURLToPath } from 'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const mime={'.html':'text/html','.js':'text/javascript','.md':'text/plain'};
const server=http.createServer((req,res)=>{const clean=req.url.split('?')[0];
 const p=path.join(root,clean==='/'?'index.html':clean);
 fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end();}
 else{res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});res.end(d);}});});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const port=server.address().port;
const exe=process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const browser=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu-sandbox','--use-gl=swiftshader']});
const page=await browser.newPage(); const errors=[];
page.on('pageerror',e=>errors.push('PAGEERROR '+e.message));
page.on('console',m=>{if(m.type()==='error')errors.push('CONSOLE '+m.text());});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const views=[[390,844],[360,800],[844,390],[740,360]];
let all=true;
for(const [w,h] of views){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(`http://127.0.0.1:${port}/?v=3.1`,{waitUntil:'networkidle0'}); await sleep(700);
 const title=await page.evaluate(()=>{
   const ids=['playBtn','shopBtn','settingsBtn','titleFsBtn'];
   const info=ids.map(id=>{const el=document.getElementById(id),r=el.getBoundingClientRect();
     return {id,left:r.left,right:r.right,top:r.top,bottom:r.bottom,w:r.width,h:r.height};});
   const prompt=document.getElementById('rotatePrompt');
   return {info,promptDisplay:getComputedStyle(prompt).display,
     promptRect:(()=>{const r=prompt.getBoundingClientRect();return{left:r.left,right:r.right,top:r.top,bottom:r.bottom}})(),
     version:document.body.textContent.includes('v3.1'),
     docOverflow:document.documentElement.scrollWidth-innerWidth,
     menuScroll:{sh:document.getElementById('menu').scrollHeight,ch:document.getElementById('menu').clientHeight}};
 });
 await page.screenshot({path:path.join(root,'test',`shot-v31-title-${w}x${h}.png`)});
 // tombol pengaturan harus bisa diklik (scroll bila perlu)
 await page.evaluate(()=>document.getElementById('settingsBtn').scrollIntoView({block:'center'}));
 await sleep(150); await page.tap('#settingsBtn'); await sleep(350);
 const settings=await page.evaluate(()=>{
   const vis=[...document.querySelectorAll('.screen')].filter(e=>e.style.display==='flex').map(e=>e.id);
   const back=document.getElementById('settingsBack'); back.scrollIntoView({block:'center'});
   const r=back.getBoundingClientRect();
   return {vis,back:{left:r.left,right:r.right,top:r.top,bottom:r.bottom},
     overflow:document.documentElement.scrollWidth-innerWidth,
     bg:getComputedStyle(document.getElementById('settings')).backgroundColor};
 });
 await sleep(150);
 await page.screenshot({path:path.join(root,'test',`shot-v31-settings-${w}x${h}.png`)});
 await page.tap('#settingsBack'); await sleep(300);
 const backToMenu=await page.evaluate(()=>document.getElementById('menu').style.display);
 const portrait=h>w;
 const ok=title.version&&title.docOverflow<=1&&settings.overflow<=1&&
   title.info.every(r=>r.left>=-1&&r.right<=w+1&&r.w>=44&&r.h>=44)&&
   (portrait?title.promptDisplay==='flex'&&title.promptRect.left>=-1&&title.promptRect.right<=w+1:title.promptDisplay==='none')&&
   settings.vis.length===1&&settings.vis[0]==='settings'&&backToMenu==='flex';
 all&&=ok;
 console.log(`QC ${w}x${h}:`,ok?'PASS':'FAIL',JSON.stringify({title,settings,backToMenu}));
}
// single-modal pause->settings->pause pada landscape
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(`http://127.0.0.1:${port}/?v=3.1`,{waitUntil:'networkidle0'});await sleep(700);
await page.tap('#playBtn');await sleep(600);await page.tap('#pauseBtn');await sleep(300);
await page.tap('#pauseSettingsBtn');await sleep(300);
const modal=await page.evaluate(()=>({vis:[...document.querySelectorAll('.screen')].filter(e=>e.style.display==='flex').map(e=>e.id),
 bg:getComputedStyle(document.getElementById('settings')).backgroundColor}));
await page.screenshot({path:path.join(root,'test','shot-v31-settings-from-pause-844x390.png')});
await page.tap('#settingsBack');await sleep(300);
const returned=await page.evaluate(()=>({vis:[...document.querySelectorAll('.screen')].filter(e=>e.style.display==='flex').map(e=>e.id),mode:window.LB?.mode}));
const modalOk=modal.vis.length===1&&modal.vis[0]==='settings'&&returned.vis.length===1&&returned.vis[0]==='pause';
all&&=modalOk;console.log('QC single-modal:',modalOk?'PASS':'FAIL',JSON.stringify({modal,returned}));
console.log('ERRORS:',errors.length?errors.join(' | '):'none');
await browser.close();server.close();
console.log(all&&errors.length===0?'QC V3.1 PASS':'QC V3.1 FAIL');
process.exit(all&&errors.length===0?0:1);
