import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v61-shots');fs.mkdirSync(shots,{recursive:true});
const server=http.createServer((req,res)=>{const clean=req.url.split('?')[0];const p=path.join(root,clean==='/'?'index.html':clean);
 fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end()}else{res.writeHead(200,{'Content-Type':p.endsWith('.js')?'text/javascript':p.endsWith('.jpg')?'image/jpeg':'text/html'});res.end(d)}})});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const exe=process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const browser=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu-sandbox','--use-gl=swiftshader']});
const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let all=true;

// Tes internal penuh, termasuk regresi tombol map terlihat.
await page.setViewport({width:1280,height:720});
await page.goto(`http://127.0.0.1:${port}/?test=1`,{waitUntil:'domcontentloaded'});await sleep(3800);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
const passN=(internal.match(/PASS/g)||[]).length,failN=(internal.match(/FAIL/g)||[]).length;
console.log(`INTERNAL: ${passN} PASS ${failN} FAIL`);
if(failN)console.log(internal.split('|').filter(x=>x.includes('FAIL')).join('\n'));
all&&=failN===0&&passN>=96;

for(const[w,h]of[[844,390],[740,360],[1280,720]]){
 await page.setViewport({width:w,height:h,isMobile:w<1000,hasTouch:w<1000});
 await page.goto(`http://127.0.0.1:${port}/?v=6.1`,{waitUntil:'domcontentloaded'});await sleep(1300);
 await page.click('#playBtn');await sleep(550);
 const setupVisible=await page.evaluate(()=>document.getElementById('setup').style.display==='flex');
 await page.click('#toMapBtn');await sleep(500);
 const before=await page.evaluate(()=>{const b=document.getElementById('startRunBtn');const r=b.getBoundingClientRect();
  const cards=[...document.querySelectorAll('#mapGrid .mapCard')].map(c=>c.getBoundingClientRect());
  return{screen:document.getElementById('mapselect').style.display,
   label:document.getElementById('selectedMapLabel').textContent,
   button:b.textContent,rect:{top:r.top,bottom:r.bottom,left:r.left,right:r.right,width:r.width,height:r.height},
   visible:r.top>=0&&r.left>=0&&r.bottom<=innerHeight&&r.right<=innerWidth&&r.height>=44,
   cardsVisible:cards.length===3&&cards.every(c=>c.top>=0&&c.bottom<=innerHeight&&c.left>=0&&c.right<=innerWidth),
   chip:document.body.textContent.includes('v6.1')};});
 console.log(`MAP BEFORE ${w}x${h}:`,JSON.stringify(before));
 all&&=setupVisible&&before.screen==='flex'&&before.visible&&before.cardsVisible&&before.chip;
 await page.screenshot({path:path.join(shots,`map-${w}x${h}.png`)});

 // Klik nyata kartu kedua: hanya memilih, label + tombol berubah, belum mulai.
 const cards=await page.$$('#mapGrid .mapCard');
 await cards[1].click();await sleep(400);
 const afterSelect=await page.evaluate(()=>{const b=document.getElementById('startRunBtn');const r=b.getBoundingClientRect();
  return{screen:document.getElementById('mapselect').style.display,map:Meta.setup.map,
   label:document.getElementById('selectedMapLabel').textContent,button:b.textContent,
   visible:r.bottom<=innerHeight&&r.right<=innerWidth&&r.top>=0&&r.left>=0,
   selected:document.querySelectorAll('#mapGrid .mapCard.sel').length};});
 console.log(`MAP SELECT ${w}x${h}:`,JSON.stringify(afterSelect));
 all&&=afterSelect.screen==='flex'&&afterSelect.map==='rawa'&&afterSelect.selected===1&&
  afterSelect.label.includes('Rawa Kabut')&&afterSelect.button.includes('RAWA KABUT')&&afterSelect.visible;
 await page.screenshot({path:path.join(shots,`map-selected-${w}x${h}.png`)});

 // Klik nyata tombol footer masuk gameplay.
 await page.click('#startRunBtn');await sleep(1000);
 const hud=await page.evaluate(()=>({mode:window.LB.mode,map:window.LB.map.id,
  hud:document.getElementById('hudLayer').style.display}));
 console.log(`GAMEPLAY ${w}x${h}:`,JSON.stringify(hud));
 all&&=hud.mode==='playing'&&hud.map==='rawa'&&hud.hud!=='none';
 await page.screenshot({path:path.join(shots,`gameplay-${w}x${h}.png`)});
}
console.log('ERRORS:',JSON.stringify(errors));all&&=errors.length===0;
console.log(all?'QC V6.1 PASS':'QC V6.1 FAIL');
await browser.close();server.close();
process.exit(all?0:1);
