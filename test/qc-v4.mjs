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
await page.setViewport({width:1280,height:720});
await page.goto(`http://127.0.0.1:${port}/?test=1`,{waitUntil:'networkidle0'});await sleep(800);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
console.log('INTERNAL:',internal);all&&=internal.includes('PASS')&&!internal.includes('FAIL');
for(const[w,h]of[[390,844],[844,390],[1280,720]]){
 await page.setViewport({width:w,height:h,isMobile:w<1000,hasTouch:w<1000});
 await page.goto(`http://127.0.0.1:${port}/?v=4`,{waitUntil:'networkidle0'});await sleep(800);
 await page.evaluate(()=>document.getElementById('characterBtn').scrollIntoView({block:'center'}));await sleep(150);
 if(w<1000)await page.tap('#characterBtn');else await page.click('#characterBtn');await sleep(400);
 const sheet=await page.evaluate(()=>({vis:[...document.querySelectorAll('.screen')].filter(e=>e.style.display==='flex').map(e=>e.id),
  cards:document.querySelectorAll('#collectionGrid .collect').length,
  overflow:document.documentElement.scrollWidth-innerWidth,
  text:document.getElementById('character').textContent.includes('CHARACTER SHEET')}));
 await page.screenshot({path:path.join(root,'test',`shot-v4-character-${w}x${h}.png`)});
 console.log(`CHARACTER ${w}x${h}:`,JSON.stringify(sheet));
 all&&=sheet.vis.length===1&&sheet.vis[0]==='character'&&sheet.cards>=10&&sheet.overflow<=1&&sheet.text;
 await page.evaluate(()=>document.getElementById('characterBack').scrollIntoView({block:'center'}));await sleep(150);
 if(w<1000)await page.tap('#characterBack');else await page.click('#characterBack');await sleep(300);
 // gameplay iso + reward flow via boss kill (input start asli)
 await page.evaluate(()=>document.getElementById('playBtn').scrollIntoView({block:'center'}));await sleep(150);
 if(w<1000)await page.tap('#playBtn');else await page.click('#playBtn');await sleep(700);
 await page.screenshot({path:path.join(root,'test',`shot-v4-iso-${w}x${h}.png`)});
 const reward=await page.evaluate(async()=>{
   const lb=window.LB;lb.spawnBoss();lb.hurtEnemy(lb.boss,999999,0,0);
   await new Promise(r=>setTimeout(r,1100));
   return{mode:lb.mode,vis:[...document.querySelectorAll('.screen')].filter(e=>e.style.display==='flex').map(e=>e.id),
     choices:document.querySelectorAll('#rewardChoices .rewardcard').length,
     overflow:document.documentElement.scrollWidth-innerWidth};
 });
 await page.screenshot({path:path.join(root,'test',`shot-v4-reward-${w}x${h}.png`)});
 console.log(`REWARD ${w}x${h}:`,JSON.stringify(reward));
 all&&=reward.mode==='reward'&&reward.vis.length===1&&reward.vis[0]==='reward'&&reward.choices===3&&reward.overflow<=1;
 await page.evaluate(()=>document.querySelector('#rewardChoices .rewardcard').scrollIntoView({block:'center'}));await sleep(150);
 if(w<1000)await page.tap('#rewardChoices .rewardcard');else await page.click('#rewardChoices .rewardcard');await sleep(400);
 const after=await page.evaluate(()=>({vis:[...document.querySelectorAll('.screen')].filter(e=>e.style.display==='flex').map(e=>e.id),
   meta:JSON.parse(localStorage.getItem('lentera-bintang-meta')||'{}')}));
 console.log(`AFTER REWARD ${w}x${h}:`,after.vis, 'chests',after.meta.chests,'collection',Object.keys(after.meta.collection||{}).length);
 all&&=after.vis.length===1&&after.vis[0]==='endscreen'&&(after.meta.chests||0)>=1;
}
console.log('ERRORS:',errors.length?errors.join(' | '):'none');
await browser.close();server.close();
console.log(all&&errors.length===0?'QC V4 PASS':'QC V4 FAIL');process.exit(all&&errors.length===0?0:1);
