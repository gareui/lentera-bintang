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
await page.goto(`http://127.0.0.1:${port}/?test=1`,{waitUntil:'domcontentloaded'});await sleep(2600);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
console.log('INTERNAL:',internal);all&&=internal.includes('PASS')&&!internal.includes('FAIL');
const ply=await page.evaluate(()=>({ready:window.__plyReady===true,err:window.__plyError||null}));
console.log('PLY2D:',JSON.stringify(ply));all&&=ply.ready;

for(const[w,h]of[[844,390],[740,360],[1280,720]]){
 await page.setViewport({width:w,height:h,isMobile:w<1000,hasTouch:w<1000});
 await page.goto(`http://127.0.0.1:${port}/?v=5.1`,{waitUntil:'domcontentloaded'});await sleep(1000);
 const menu=await page.evaluate(()=>({items:document.querySelectorAll('#menu .menuitem').length,
   chip:document.body.textContent.includes('v5.2'),poster:getComputedStyle(document.getElementById('menu')).backgroundImage.includes('title-poster'),overflow:document.documentElement.scrollWidth-innerWidth,
   gate:getComputedStyle(document.getElementById('rotateGate')).display}));
 await page.screenshot({path:path.join(root,'test',`shot-v52-menu-${w}x${h}.png`)});
 console.log(`MENU ${w}x${h}:`,JSON.stringify(menu));
 all&&=menu.items===2&&menu.chip&&menu.poster&&menu.overflow<=1&&menu.gate==='none';
 // Mulai -> setup
 await page.click('#playBtn');await sleep(500);
 let v=await vis();console.log('SETUP',w,JSON.stringify(v));all&&=v.length===1&&v[0]==='setup';
 const acc=await page.evaluate(()=>{const secs=[...document.querySelectorAll('#setup .setupSection')];
   secs[3].querySelector('.accHead').click();
   const r={secs:secs.length,open:secs.filter(x=>x.classList.contains('open')).length,
     weaponOpen:secs[3].classList.contains('open'),
     sticky:getComputedStyle(document.querySelector('.previewBox')).position,
     sums:[...document.querySelectorAll('#setup .accSum')].map(x=>x.textContent)};
   secs[0].querySelector('.accHead').click();return r;});
 console.log('ACCORDION',w,JSON.stringify(acc));
 all&&=acc.secs===5&&acc.open===1&&acc.weaponOpen&&acc.sticky==='sticky'&&acc.sums.every(x=>x.length>0);
 const setup=await page.evaluate(()=>({chars:document.getElementById('charOpts').children.length,
   skills:document.getElementById('skillOpts').children.length,
   weapons:document.getElementById('weaponOpts').children.length,
   attrs:document.getElementById('attrGrid').children.length,
   x:!!document.querySelector('#setup .closeX'),ply:window.__plyReady===true}));
 console.log('SETUPUI',w,JSON.stringify(setup));
 all&&=setup.chars===6&&setup.skills===3&&setup.weapons===6&&setup.attrs===4&&setup.x&&setup.ply;
 await page.screenshot({path:path.join(root,'test',`shot-v52-setup-${w}x${h}.png`)});
 await page.evaluate(()=>document.getElementById('setupCharacterBtn').scrollIntoView({block:'center'}));await sleep(150);
 await page.click('#setupCharacterBtn');await sleep(700);
 const sheet=await page.evaluate(()=>({variants:document.getElementById('variantGrid').children.length,
   poses:document.querySelectorAll('#poseRow .poseBtn').length,
   tags:document.getElementById('sheetEquipTags').children.length,
   ply:window.__plySprites?.count||0,ms:window.__plySprites?.staticMs||0}));
 console.log('SHEET',w,JSON.stringify(sheet));all&&=sheet.variants===6&&sheet.poses===4&&sheet.tags>=4&&sheet.ply>=18;
 await page.evaluate(()=>document.querySelectorAll('.variantCard')[2].click());await sleep(250);
 await page.evaluate(()=>document.querySelector('[data-pose="siaga"]').click());await sleep(350);
 await page.screenshot({path:path.join(root,'test',`shot-v52-sheet-${w}x${h}.png`)});
 await page.evaluate(()=>document.getElementById('variantGrid').scrollIntoView({block:'center'}));await sleep(350);
 await page.screenshot({path:path.join(root,'test',`shot-v52-variants-${w}x${h}.png`)});
 await page.click('#character .closeX');await sleep(350);
 // X kembali ke menu, lalu masuk lagi
 await page.click('#setup .closeX');await sleep(300);v=await vis();
 console.log('X->MENU',w,JSON.stringify(v));all&&=v[0]==='menu';
 await page.click('#playBtn');await sleep(400);
 await page.evaluate(()=>document.getElementById('toMapBtn').scrollIntoView({block:'center'}));await sleep(150);
 await page.click('#toMapBtn');await sleep(500);v=await vis();
 const maps=await page.evaluate(()=>document.getElementById('mapGrid').children.length);
 console.log('MAP',w,JSON.stringify(v),'maps',maps);all&&=v[0]==='mapselect'&&maps===3;
 await page.screenshot({path:path.join(root,'test',`shot-v52-map-${w}x${h}.png`)});
 // pilih map rawa lalu mulai
 await page.evaluate(()=>document.querySelectorAll('.mapCard')[1].click());await sleep(200);
 await page.click('#startRunBtn');await sleep(1600);
 const game=await page.evaluate(()=>({mode:window.LB?.mode,map:window.LB?.map?.id,
   dur:window.LB?.map?.dur,overflow:document.documentElement.scrollWidth-innerWidth,
   visual:window.LB?.visualLoadout}));
 console.log('GAME',w,JSON.stringify(game));
 all&&=game.mode==='playing'&&game.map==='rawa'&&game.dur===420&&game.overflow<=1;
 const crowd=await page.evaluate(()=>{const LB=window.LB;
   const types=['shade','sprinter','brute','charger','splitter','cultist','leech','warden','summoner','spitter'];
   types.forEach((t,i)=>{const m=LB.spawnEnemy(t,false);
     m.spr.setPosition(LB.player.x+(i%5-2)*150,LB.player.y+(Math.floor(i/5)-0.5)*190);});
   for(let i=0;i<34;i++){const m=LB.spawnEnemy(i%4?'shade':'sprinter',false);
     m.spr.setPosition(LB.player.x+((i%11)-5)*62,LB.player.y+260+(Math.floor(i/11)-1)*60);}
   for(let i=0;i<14;i++)LB.dropGem(LB.player.x+(i%7-3)*54,LB.player.y+150+Math.floor(i/7)*44,i%5?1:5);
   LB.spawnShrine(); if(LB.shrine)LB.shrine.setPosition(LB.player.x+330,LB.player.y-170);
   LB.upLevels.dmg=2;LB.upLevels.chain=1;LB.upLevels.nova=1;LB.syncBuildTray();
   return {enemies:LB.enemies.length,world:[3600,2250],build:document.getElementById('buildIcons').children.length,
     attachmentsVisible:Object.values(LB.attachments).some(a=>a.visible),
     plyKeys:LB.plyTextureKeys?.length||0};});
 console.log('CROWD',w,JSON.stringify(crowd));
 all&&=crowd.enemies>=40&&crowd.build>=3&&!crowd.attachmentsVisible&&crowd.plyKeys>=18;
 await page.screenshot({path:path.join(root,'test',`shot-v52-game-${w}x${h}.png`)});
 const audit=await page.evaluate(()=>window.__plyAudit||{});
 const clipped=Object.entries(audit).filter(([k,v])=>v.clipped).map(([k])=>k);
 console.log('PLY AUDIT',w,'keys',Object.keys(audit).length,'clipped',JSON.stringify(clipped));
 all&&=Object.keys(audit).length>=20&&clipped.length===0;
 for(let i=0;i<4;i++){await page.evaluate(()=>{if(window.LB?.mode==='levelup')document.querySelector('#choices .choice')?.click();});
   await sleep(300); if(await page.evaluate(()=>window.LB?.mode)==='playing')break;}
 await page.evaluate(()=>{window.LB.spawnBoss();window.LB.boss.spr.setPosition(window.LB.player.x-330,window.LB.player.y-40);
   document.getElementById('banner').style.opacity='0';});
 await sleep(450);await page.evaluate(()=>{document.getElementById('banner').style.display='none';});
 await page.screenshot({path:path.join(root,'test',`shot-v52-boss-${w}x${h}.png`)});
 await page.evaluate(()=>{document.getElementById('banner').style.display='';});
 // pause -> settings -> X -> pause -> resume
 for(let i=0;i<4;i++){await page.evaluate(()=>{if(window.LB?.mode==='levelup')document.querySelector('#choices .choice')?.click();});
   await sleep(350); if(await page.evaluate(()=>window.LB?.mode)==='playing')break;}
 for(let i=0;i<6;i++){await page.evaluate(()=>{if(window.LB?.mode==='levelup')document.querySelector('#choices .choice')?.click();});
   await sleep(300); if(await page.evaluate(()=>window.LB?.mode)==='playing')break;}
 await page.evaluate(()=>document.getElementById('pauseBtn').click());await sleep(300);
 await page.click('#pauseSettingsBtn');await sleep(350);v=await vis();
 const disp=await page.evaluate(()=>document.getElementById('setDisplay').value);
 console.log('SETTINGS',w,JSON.stringify(v),'display',disp);all&&=v[0]==='settings'&&!!disp;
 await page.screenshot({path:path.join(root,'test',`shot-v52-settings-${w}x${h}.png`)});
 await page.click('#settings .closeX');await sleep(300);v=await vis();
 console.log('X->PAUSE',w,JSON.stringify(v));all&&=v[0]==='pause';
 await page.click('#pause .closeX');await sleep(300);
 const mode=await page.evaluate(()=>window.LB?.mode);
 console.log('X->RESUME',w,mode);all&&=(mode==='playing'||mode==='levelup');
}
// portrait gate
await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await page.goto(`http://127.0.0.1:${port}/?v=5.1`,{waitUntil:'domcontentloaded'});await sleep(900);
const gate=await page.evaluate(()=>getComputedStyle(document.getElementById('rotateGate')).display);
await page.screenshot({path:path.join(root,'test','shot-v52-gate-390x844.png')});
console.log('PORTRAIT GATE:',gate);all&&=gate==='flex';
console.log('ERRORS:',errors.length?errors.join(' | '):'none');
await browser.close();server.close();
console.log(all&&errors.length===0?'QC V5.2 PASS':'QC V5.2 FAIL');process.exit(all&&errors.length===0?0:1);
