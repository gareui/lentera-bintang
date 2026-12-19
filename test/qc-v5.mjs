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
const vis=()=>page.evaluate(()=>[...document.querySelectorAll('.screen')].filter(e=>e.style.display==='flex').map(e=>e.id));

await page.setViewport({width:1280,height:720});
await page.goto(`http://127.0.0.1:${port}/?test=1`,{waitUntil:'domcontentloaded'});await sleep(1400);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
console.log('INTERNAL:',internal);all&&=internal.includes('PASS')&&!internal.includes('FAIL');
const ply=await page.evaluate(()=>({ready:window.__plyReady===true,err:window.__plyError||null}));
console.log('PLY2D:',JSON.stringify(ply));all&&=ply.ready;

for(const[w,h]of[[844,390],[740,360],[1280,720]]){
 await page.setViewport({width:w,height:h,isMobile:w<1000,hasTouch:w<1000});
 await page.goto(`http://127.0.0.1:${port}/?v=5`,{waitUntil:'domcontentloaded'});await sleep(1000);
 const menu=await page.evaluate(()=>({items:document.querySelectorAll('#menu .menuitem').length,
   chip:document.body.textContent.includes('v5'),overflow:document.documentElement.scrollWidth-innerWidth,
   gate:getComputedStyle(document.getElementById('rotateGate')).display}));
 await page.screenshot({path:path.join(root,'test',`shot-v5-menu-${w}x${h}.png`)});
 console.log(`MENU ${w}x${h}:`,JSON.stringify(menu));
 all&&=menu.items===2&&menu.chip&&menu.overflow<=1&&menu.gate==='none';
 // Mulai -> setup
 await page.click('#playBtn');await sleep(500);
 let v=await vis();console.log('SETUP',w,JSON.stringify(v));all&&=v.length===1&&v[0]==='setup';
 const setup=await page.evaluate(()=>({chars:document.getElementById('charOpts').children.length,
   skills:document.getElementById('skillOpts').children.length,
   weapons:document.getElementById('weaponOpts').children.length,
   attrs:document.getElementById('attrGrid').children.length,
   x:!!document.querySelector('#setup .closeX'),ply:window.__plyReady===true}));
 console.log('SETUPUI',w,JSON.stringify(setup));
 all&&=setup.chars===3&&setup.skills===3&&setup.weapons===3&&setup.attrs===4&&setup.x&&setup.ply;
 await page.screenshot({path:path.join(root,'test',`shot-v5-setup-${w}x${h}.png`)});
 // X kembali ke menu, lalu masuk lagi
 await page.click('#setup .closeX');await sleep(300);v=await vis();
 console.log('X->MENU',w,JSON.stringify(v));all&&=v[0]==='menu';
 await page.click('#playBtn');await sleep(400);
 await page.evaluate(()=>document.getElementById('toMapBtn').scrollIntoView({block:'center'}));await sleep(150);
 await page.click('#toMapBtn');await sleep(500);v=await vis();
 const maps=await page.evaluate(()=>document.getElementById('mapGrid').children.length);
 console.log('MAP',w,JSON.stringify(v),'maps',maps);all&&=v[0]==='mapselect'&&maps===3;
 await page.screenshot({path:path.join(root,'test',`shot-v5-map-${w}x${h}.png`)});
 // pilih map rawa lalu mulai
 await page.evaluate(()=>document.querySelectorAll('.mapCard')[1].click());await sleep(200);
 await page.click('#startRunBtn');await sleep(1600);
 const game=await page.evaluate(()=>({mode:window.LB?.mode,map:window.LB?.map?.id,
   dur:window.LB?.map?.dur,overflow:document.documentElement.scrollWidth-innerWidth,
   visual:window.LB?.visualLoadout}));
 console.log('GAME',w,JSON.stringify(game));
 all&&=game.mode==='playing'&&game.map==='rawa'&&game.dur===420&&game.overflow<=1;
 await page.keyboard.down('d');await sleep(500);await page.keyboard.up('d');
 await page.screenshot({path:path.join(root,'test',`shot-v5-game-${w}x${h}.png`)});
 // pause -> settings -> X -> pause -> resume
 await page.click('#pauseBtn');await sleep(300);
 await page.click('#pauseSettingsBtn');await sleep(350);v=await vis();
 const disp=await page.evaluate(()=>document.getElementById('setDisplay').value);
 console.log('SETTINGS',w,JSON.stringify(v),'display',disp);all&&=v[0]==='settings'&&!!disp;
 await page.screenshot({path:path.join(root,'test',`shot-v5-settings-${w}x${h}.png`)});
 await page.click('#settings .closeX');await sleep(300);v=await vis();
 console.log('X->PAUSE',w,JSON.stringify(v));all&&=v[0]==='pause';
 await page.click('#pause .closeX');await sleep(300);
 const mode=await page.evaluate(()=>window.LB?.mode);
 console.log('X->RESUME',w,mode);all&&=mode==='playing';
}
// portrait gate
await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await page.goto(`http://127.0.0.1:${port}/?v=5`,{waitUntil:'domcontentloaded'});await sleep(900);
const gate=await page.evaluate(()=>getComputedStyle(document.getElementById('rotateGate')).display);
await page.screenshot({path:path.join(root,'test','shot-v5-gate-390x844.png')});
console.log('PORTRAIT GATE:',gate);all&&=gate==='flex';
console.log('ERRORS:',errors.length?errors.join(' | '):'none');
await browser.close();server.close();
console.log(all&&errors.length===0?'QC V5 PASS':'QC V5 FAIL');process.exit(all&&errors.length===0?0:1);
