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
await page.goto(`http://127.0.0.1:${port}/?test=1`,{waitUntil:'networkidle0'});await sleep(900);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
console.log('INTERNAL:',internal);all&&=internal.includes('PASS')&&!internal.includes('FAIL');

for(const[w,h]of[[390,844],[844,390],[740,360],[1280,720]]){
 await page.setViewport({width:w,height:h,isMobile:w<1000,hasTouch:w<1000});
 await page.goto(`http://127.0.0.1:${port}/?v=4.1`,{waitUntil:'networkidle0'});await sleep(850);
 const title=await page.evaluate(()=>({chip:document.body.textContent.includes('v4.2'),
   overflow:document.documentElement.scrollWidth-innerWidth,
   ambient:!!window.LB&&window.LB.fireflies.length>=16&&window.LB.mistLayers.length===2&&window.LB.auroraLayers.length===3&&window.LB.elevationZones===4,
   decor:window.LB?.decorCount}));
 await page.screenshot({path:path.join(root,'test',`shot-v42-title-${w}x${h}.png`)});
 console.log(`TITLE ${w}x${h}:`,JSON.stringify(title));
 all&&=title.chip&&title.overflow<=1&&title.ambient&&title.decor<=70;

 // character sheet ringkas
 await page.evaluate(()=>document.getElementById('characterBtn').scrollIntoView({block:'center'}));await sleep(150);
 if(w<1000)await page.tap('#characterBtn');else await page.click('#characterBtn');await sleep(400);
 const sheet=await page.evaluate(()=>({vis:[...document.querySelectorAll('.screen')].filter(e=>e.style.display==='flex').map(e=>e.id),
   overflow:document.documentElement.scrollWidth-innerWidth,
   portraitH:document.querySelector('.portraitbox').getBoundingClientRect().height}));
 await page.screenshot({path:path.join(root,'test',`shot-v42-character-${w}x${h}.png`)});
 console.log(`CHARACTER ${w}x${h}:`,JSON.stringify(sheet));
 all&&=sheet.vis.length===1&&sheet.vis[0]==='character'&&sheet.overflow<=1;
 if(w===390)all&&=sheet.portraitH<300;
 await page.evaluate(()=>document.getElementById('characterBack').scrollIntoView({block:'center'}));await sleep(150);
 if(w<1000)await page.tap('#characterBack');else await page.click('#characterBack');await sleep(300);

 // gameplay: input asli, tunggu banner lewat, ukur kepadatan HUD
 await page.evaluate(()=>document.getElementById('playBtn').scrollIntoView({block:'center'}));await sleep(150);
 if(w<1000)await page.tap('#playBtn');else await page.click('#playBtn');await sleep(2600);
 if(w>=1000){await page.keyboard.down('d');await sleep(650);await page.keyboard.up('d');}
 const hud=await page.evaluate(()=>{
   const r=id=>{const e=document.getElementById(id),b=e.getBoundingClientRect();
     return{left:b.left,right:b.right,top:b.top,bottom:b.bottom,width:b.width,height:b.height,
       display:getComputedStyle(e).display};};
   return{mode:window.LB.mode,overflow:document.documentElement.scrollWidth-innerWidth,
     hp:r('hpwrap'),timer:r('timerbox'),objective:r('objective'),quest:r('questbox'),dash:r('dashBtn'),
     settings:r('hudSettingsBtn'),pause:r('pauseBtn'),fs:r('fsBtn'),
     decor:window.LB.decorCount,fireflies:window.LB.fireflies.filter(f=>f.visible).length,
     mist:window.LB.mistLayers.filter(m=>m.visible).length,
     glowScale:window.LB.glow.scaleX,playerX:window.LB.player.x,aurora:window.LB.auroraLayers.filter(a=>a.visible).length,states:[...new Set(window.LB.enemies.map(e=>e.state))]};
 });
 await page.screenshot({path:path.join(root,'test',`shot-v42-game-${w}x${h}.png`)});
 console.log(`GAME ${w}x${h}:`,JSON.stringify(hud));
 const hudBottom=Math.max(hud.hp.bottom,hud.timer.bottom,hud.settings.bottom);
 all&&=hud.mode==='playing'&&hud.overflow<=1&&hud.decor<=70&&hud.fireflies>=8&&hud.mist>=1&&hud.aurora>=2&&hud.glowScale>1.2;
 all&&=!overlap(hud.hp,hud.timer)&&!overlap(hud.timer,hud.settings)&&!overlap(hud.settings,hud.pause)&&!overlap(hud.pause,hud.fs);
 all&&=!overlap(hud.objective,hud.quest)&&hud.objective.top>=hudBottom-2;
 if(w<1000){
   all&&=hud.objective.height<=58&&hud.quest.width<=240&&hud.dash.width<=76;
   all&&=hud.quest.bottom<h*0.48; // paruh bawah layar bebas untuk arena/joystick
 }
}
console.log('ERRORS:',errors.length?errors.join(' | '):'none');
await browser.close();server.close();
console.log(all&&errors.length===0?'QC V4.2 PASS':'QC V4.2 FAIL');process.exit(all&&errors.length===0?0:1);
