import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const server=http.createServer((req,res)=>{const clean=req.url.split('?')[0];const p=path.join(root,clean==='/'?'index.html':clean);
 fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end()}else{res.writeHead(200,{'Content-Type':p.endsWith('.js')?'text/javascript':p.endsWith('.jpg')?'image/jpeg':'text/html'});res.end(d)}})});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const exe=process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const browser=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu-sandbox','--use-gl=swiftshader']});
const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let all=true;
const vis=()=>page.evaluate(()=>[...document.querySelectorAll('.screen')].filter(e=>e.style.display==='flex').map(e=>e.id));

await page.setViewport({width:1280,height:720});
await page.goto(`http://127.0.0.1:${port}/?test=1`,{waitUntil:'domcontentloaded'});await sleep(3400);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
console.log('INTERNAL:',internal);
const passN=(internal.match(/PASS/g)||[]).length, failN=(internal.match(/FAIL/g)||[]).length;
console.log(`INTERNAL COUNT: ${passN} PASS ${failN} FAIL`);
all&&=failN===0&&passN>=78;
const ply=await page.evaluate(()=>({ready:window.__plyReady===true,err:window.__plyError||null}));
console.log('PLY2D:',JSON.stringify(ply));all&&=ply.ready;

for(const[w,h]of[[844,390],[740,360],[1280,720]]){
 await page.setViewport({width:w,height:h,isMobile:w<1000,hasTouch:w<1000});
 await page.goto(`http://127.0.0.1:${port}/?v=5.3`,{waitUntil:'domcontentloaded'});await sleep(1100);
 const menu=await page.evaluate(()=>({items:document.querySelectorAll('#menu .menuitem').length,
   chip:document.body.textContent.includes('v5.3'),
   overflow:document.documentElement.scrollWidth-innerWidth,
   gate:getComputedStyle(document.getElementById('rotateGate')).display}));
 console.log(`MENU ${w}x${h}:`,JSON.stringify(menu));
 all&&=menu.items===2&&menu.chip&&menu.overflow<=1&&menu.gate==='none';
 await page.click('#playBtn');await sleep(550);
 let v=await vis();console.log('SETUP',w,JSON.stringify(v));all&&=v.length===1&&v[0]==='setup';
 const kit=await page.evaluate(()=>{const t=document.getElementById('previewDesc').textContent;
   return {labels:['Cara serang','Skill khas','Pasif','Dash','Kelebihan','Kelemahan'].every(x=>t.includes(x)),
     cards:document.getElementById('charOpts').children.length,
     cardWeak:document.getElementById('charOpts').textContent.includes('Kelemahan'),
     sticky:getComputedStyle(document.querySelector('.previewBox')).position};});
 console.log('KIT SETUP',w,JSON.stringify(kit));
 all&&=kit.labels&&kit.cards===6&&kit.cardWeak&&kit.sticky==='sticky';
 await page.screenshot({path:path.join(root,'test',`shot-v53-setup-${w}x${h}.png`)});
 await page.evaluate(()=>document.getElementById('setupCharacterBtn').scrollIntoView({block:'center'}));await sleep(150);
 await page.click('#setupCharacterBtn');await sleep(650);
 const sheet=await page.evaluate(()=>{const t=document.getElementById('sheetDesc').textContent;
   return {labels:['Cara serang','Skill khas','Pasif','Dash','Kelebihan','Kelemahan'].every(x=>t.includes(x)),
     variants:document.getElementById('variantGrid').children.length};});
 console.log('KIT SHEET',w,JSON.stringify(sheet));all&&=sheet.labels&&sheet.variants===6;
 await page.screenshot({path:path.join(root,'test',`shot-v53-sheet-${w}x${h}.png`)});
 await page.click('#character .closeX');await sleep(300);
 await page.evaluate(()=>document.getElementById('toMapBtn').scrollIntoView({block:'center'}));await sleep(150);
 await page.click('#toMapBtn');await sleep(450);
 await page.click('#startRunBtn');await sleep(1400);
 const game=await page.evaluate(()=>({mode:window.LB?.mode,overflow:document.documentElement.scrollWidth-innerWidth}));
 console.log('GAME',w,JSON.stringify(game));all&&=game.mode==='playing'&&game.overflow<=1;
 // Shrine jauh di luar layar + kerumunan + ratusan kristal + kristal pelangi
 const scene=await page.evaluate(()=>{const LB=window.LB;
   LB.spawnShrine();
   if(LB.shrine){LB.shrine.setPosition(Math.min(LB.player.x+1550,3510),LB.player.y-120);
     LB.makeShrineFx(LB.shrine.x,LB.shrine.y);}
   LB.updateShrinePointer();
   const types=['shade','sprinter','brute','charger','splitter','cultist','leech','warden','summoner','spitter'];
   types.forEach((t,i)=>{const m=LB.spawnEnemy(t,false);
     m.spr.setPosition(LB.player.x+(i%5-2)*170,LB.player.y+(Math.floor(i/5)-0.5)*210);});
   for(let i=0;i<30;i++){const m=LB.spawnEnemy(i%4?'shade':'sprinter',false);
     m.spr.setPosition(LB.player.x+((i%10)-5)*66,LB.player.y+270+(Math.floor(i/10)-1)*58);}
   for(let i=0;i<220;i++)LB.dropGem(
     Math.max(60,Math.min(3540,LB.player.x+((i%22)-11)*150)),
     Math.max(60,Math.min(2190,LB.player.y+(Math.floor(i/22)-5)*160)),i%7===0?5:1);
   LB.dropRainbow(LB.player.x+150,LB.player.y-110);
   document.getElementById('banner').style.display='none';
   const ptr=document.getElementById('shrinePointer');
   return {enemies:LB.enemies.length,gems:LB.gems.length,shrine:!!LB.shrine,
     beam:LB.shrineFx?.length||0,ptr:ptr.style.display,ptrText:ptr.textContent,
     info:LB.shrinePointerInfo};});
 console.log('SHRINE+RAINBOW SCENE',w,JSON.stringify(scene));
 all&&=scene.enemies>=40&&scene.gems>=220&&scene.shrine&&scene.beam===3&&
   scene.ptr==='block'&&/Altar Kabut · \d+m/.test(scene.ptrText)&&scene.info.dist>=20;
 await sleep(350);
 await page.screenshot({path:path.join(root,'test',`shot-v53-shrine-${w}x${h}.png`)});
 // Ambil kristal pelangi: vacuum jalur melengkung ratusan kristal
 const vac=await page.evaluate(()=>{const LB=window.LB;
   const before=LB.gems.filter(g=>!g.heart&&!g.rainbow).length;
   const xp0=LB.xpGainedTotal||0;
   const rb=LB.gems.find(g=>g.rainbow);
   if(rb)rb.spr.setPosition(LB.player.x+8,LB.player.y);
   return {before,xp0};});
 await sleep(650);
 await page.evaluate(()=>{if(window.LB?.mode==='levelup'){window.LB.xp=0;
   document.querySelectorAll('.screen').forEach(e=>e.style.display='none');window.LB.mode='playing';}});
 await page.screenshot({path:path.join(root,'test',`shot-v53-vacuum-${w}x${h}.png`)});
 await sleep(2600);
 const vac2=await page.evaluate(()=>{const LB=window.LB;
   if(LB.mode==='levelup'){LB.xp=0;document.querySelectorAll('.screen').forEach(e=>e.style.display='none');LB.mode='playing';}
   return {left:LB.gems.filter(g=>!g.heart&&!g.rainbow).length,
     gained:(LB.xpGainedTotal||0),mode:LB.mode};});
 console.log('VACUUM',w,JSON.stringify({...vac,...vac2}));
 all&&=vac.before>=200&&vac2.left<vac.before*0.25&&vac2.gained>vac.xp0;
 // VFX elemental montage
 await page.evaluate(()=>{const LB=window.LB;const p=LB.player;
   if(LB.mode==='levelup'){LB.xp=0;document.querySelectorAll('.screen').forEach(e=>e.style.display='none');LB.mode='playing';}
   ['frost','fire','poison','shadow','magnet','light'].forEach((el,i)=>
     LB.elementalFx(el,p.x+(i%3-1)*230,p.y+(Math.floor(i/3)-0.5)*260,true));
   LB.lightningFx(p.x-320,p.y-180,p.x+300,p.y+90);
   LB.lightningFx(p.x+300,p.y+90,p.x+430,p.y-140);
   LB.rainbowFx(p.x,p.y);LB.novaFx(190);});
 await sleep(70);
 await page.screenshot({path:path.join(root,'test',`shot-v53-vfx-${w}x${h}.png`)});
 const audit=await page.evaluate(()=>window.__plyAudit||{});
 const clipped=Object.entries(audit).filter(([k,v])=>v.clipped).map(([k])=>k);
 console.log('PLY AUDIT',w,'keys',Object.keys(audit).length,'clipped',JSON.stringify(clipped));
 all&&=Object.keys(audit).length>=20&&clipped.length===0;
 await page.evaluate(()=>{document.getElementById('banner').style.display='';});
}
await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await page.goto(`http://127.0.0.1:${port}/?v=5.3`,{waitUntil:'domcontentloaded'});await sleep(900);
const gate=await page.evaluate(()=>getComputedStyle(document.getElementById('rotateGate')).display);
await page.screenshot({path:path.join(root,'test','shot-v53-gate-390x844.png')});
console.log('PORTRAIT GATE:',gate);all&&=gate==='flex';
console.log('ERRORS:',errors.length?errors.join(' | '):'none');
await browser.close();server.close();
console.log(all&&errors.length===0?'QC V5.3 PASS':'QC V5.3 FAIL');process.exit(all&&errors.length===0?0:1);
