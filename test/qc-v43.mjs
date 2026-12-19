import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const server=http.createServer((req,res)=>{const clean=req.url.split('?')[0];const p=path.join(root,clean==='/'?'index.html':clean);
 fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end()}else{res.writeHead(200,{'Content-Type':p.endsWith('.js')?'text/javascript':'text/html'});res.end(d)}})});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const exe=process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const browser=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu-sandbox','--use-gl=swiftshader']});
const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let all=true;
const overlap=(a,b)=>a&&b&&a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom;

await page.setViewport({width:1280,height:720});
await page.goto(`http://127.0.0.1:${port}/?test=1`,{waitUntil:'domcontentloaded'});await sleep(1000);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
console.log('INTERNAL:',internal);all&&=internal.includes('PASS')&&!internal.includes('FAIL');

for(const[w,h]of[[390,844],[844,390],[740,360],[1280,720]]){
 await page.setViewport({width:w,height:h,isMobile:w<1000,hasTouch:w<1000});
 await page.goto(`http://127.0.0.1:${port}/?v=4.3`,{waitUntil:'domcontentloaded'});await sleep(900);
 const title=await page.evaluate(()=>{
   const r=s=>{const e=document.querySelector(s),b=e.getBoundingClientRect();
     return{left:b.left,right:b.right,top:b.top,bottom:b.bottom,width:b.width,height:b.height};};
   const items=[...document.querySelectorAll('#menu .menuitem')].map(e=>{const b=e.getBoundingClientRect();
     return{left:b.left,right:b.right,top:b.top,bottom:b.bottom,height:b.height,text:e.textContent.trim()};});
   return{chip:document.body.textContent.includes('v4.3'),overflow:document.documentElement.scrollWidth-innerWidth,
     logo:r('#menu .logo'),art:r('#menu .titleArt'),items,
     menuVisible:getComputedStyle(document.getElementById('menu')).display,
     rotate:getComputedStyle(document.getElementById('rotatePrompt')).display,
     meta:document.getElementById('metaBar').textContent};
 });
 await page.screenshot({path:path.join(root,'test',`shot-v43-title-${w}x${h}.png`)});
 console.log(`TITLE ${w}x${h}:`,JSON.stringify(title));
 all&&=title.chip&&title.overflow<=1&&title.items.length===5&&title.items.every(i=>i.height>=36&&i.left>=-1&&i.right<=w+1);
 all&&=title.logo.width>180&&title.art.width>120;
 if(w>h) all&&=!overlap(title.logo,title.art);
 if(w<h) all&&=title.rotate!=='none';

 // navigasi keyboard highlight (desktop & landscape)
 if(w>=740){
   await page.keyboard.press('ArrowDown');await sleep(120);
   const sel=await page.evaluate(()=>document.querySelector('#menu .menuitem.selected')?.id);
   console.log(`KEYNAV ${w}x${h}:`,sel);all&&=sel==='characterBtn';
   await page.keyboard.press('ArrowUp');await sleep(80);
 }
 // pengaturan dari menu, lalu kembali
 await page.evaluate(()=>document.getElementById('settingsBtn').scrollIntoView({block:'center'}));await sleep(120);
 if(w<1000)await page.tap('#settingsBtn');else await page.click('#settingsBtn');await sleep(350);
 const set=await page.evaluate(()=>[...document.querySelectorAll('.screen')].filter(e=>e.style.display==='flex').map(e=>e.id));
 await page.screenshot({path:path.join(root,'test',`shot-v43-settings-${w}x${h}.png`)});
 console.log(`SETTINGS ${w}x${h}:`,JSON.stringify(set));all&&=set.length===1&&set[0]==='settings';
 await page.evaluate(()=>document.getElementById('settingsBack').scrollIntoView({block:'center'}));await sleep(120);
 if(w<1000)await page.tap('#settingsBack');else await page.click('#settingsBack');await sleep(300);
 // mulai game
 await page.evaluate(()=>document.getElementById('playBtn').scrollIntoView({block:'center'}));await sleep(120);
 await page.evaluate(()=>{const e=document.getElementById('playBtn');e.scrollIntoView({block:'center'});});await sleep(350);
 const pb=await page.evaluate(()=>{const b=document.getElementById('playBtn').getBoundingClientRect();return{x:b.left+b.width/2,y:b.top+b.height/2,top:document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)?.id||document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)?.className};});
 console.log('PLAYPOINT',w,JSON.stringify(pb));if(w<1000)await page.touchscreen.tap(pb.x,pb.y);else await page.mouse.click(pb.x,pb.y);await sleep(1800);
 const game=await page.evaluate(()=>({mode:window.LB?.mode,overflow:document.documentElement.scrollWidth-innerWidth}));
 await page.screenshot({path:path.join(root,'test',`shot-v43-game-${w}x${h}.png`)});
 console.log(`GAME ${w}x${h}:`,JSON.stringify(game));all&&=game.mode==='playing'&&game.overflow<=1;
}
console.log('ERRORS:',errors.length?errors.join(' | '):'none');
await browser.close();server.close();
console.log(all&&errors.length===0?'QC V4.3 PASS':'QC V4.3 FAIL');process.exit(all&&errors.length===0?0:1);
