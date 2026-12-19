import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v6-shots');fs.mkdirSync(shots,{recursive:true});
const server=http.createServer((req,res)=>{const clean=req.url.split('?')[0];const p=path.join(root,clean==='/'?'index.html':clean);
 fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end()}else{res.writeHead(200,{'Content-Type':p.endsWith('.js')?'text/javascript':p.endsWith('.jpg')?'image/jpeg':'text/html'});res.end(d)}})});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const exe=process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const browser=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu-sandbox','--use-gl=swiftshader']});
const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let all=true;
const vis=()=>page.evaluate(()=>[...document.querySelectorAll('.screen')].filter(e=>e.style.display==='flex').map(e=>e.id));
const shot=async n=>{await page.screenshot({path:path.join(shots,n+'.png')});console.log('SHOT',n);};

await page.setViewport({width:1280,height:720});
await page.goto(`http://127.0.0.1:${port}/?test=1`,{waitUntil:'domcontentloaded'});await sleep(3600);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
console.log('INTERNAL:',internal);
const passN=(internal.match(/PASS/g)||[]).length,failN=(internal.match(/FAIL/g)||[]).length;
console.log(`INTERNAL COUNT: ${passN} PASS ${failN} FAIL`);
all&&=failN===0&&passN>=85;
const ply=await page.evaluate(()=>({ready:window.__plyReady===true,err:window.__plyError||null,
 audit:Object.values(window.__plyAudit||{}).filter(a=>a.margin<4).length}));
console.log('PLY2D:',JSON.stringify(ply));all&&=ply.ready&&ply.audit===0;

for(const[w,h]of[[844,390],[740,360],[1280,720]]){
 await page.setViewport({width:w,height:h,isMobile:w<1000,hasTouch:w<1000});
 await page.goto(`http://127.0.0.1:${port}/?v=6`,{waitUntil:'domcontentloaded'});await sleep(1200);
 const menu=await page.evaluate(()=>({items:document.querySelectorAll('#menu .menuitem').length,
  chip:document.body.textContent.includes('v6'),
  overflow:document.documentElement.scrollWidth-innerWidth,
  gate:getComputedStyle(document.getElementById('rotateGate')).display}));
 console.log(`MENU ${w}x${h}:`,JSON.stringify(menu));
 all&&=menu.items===5&&menu.chip&&menu.overflow<=1&&menu.gate==='none';
 if(w===844)await shot('01-title-hub-844x390');

 // Toko gacha
 await page.click('#shopHubBtn');await sleep(450);
 let v=await vis();console.log('SHOP',w,JSON.stringify(v));all&&=v.length===1&&v[0]==='shop';
 const gacha=await page.evaluate(()=>{Meta.stars=120;saveMeta();syncMetaUI();
  return{rates:document.getElementById('gachaPane').textContent.includes('LEGENDARIS'),
   pity:document.getElementById('pityInfo').textContent};});
 console.log('GACHA',w,JSON.stringify(gacha));all&&=gacha.rates;
 if(w===844)await shot('02-shop-gacha-844x390');
 await page.click('#gacha1Btn');await sleep(350);
 const pulled=await page.evaluate(()=>({stars:Meta.stars,
  result:document.getElementById('gachaResult').textContent}));
 console.log('PULL',w,JSON.stringify(pulled));all&&=pulled.stars===110;
 await page.click('#tabPerks');await sleep(250);
 if(w===844)await shot('03-shop-perks-844x390');
 await page.evaluate(()=>document.querySelector('#shop .closeX').click());await sleep(300);
 v=await vis();all&&=v[0]==='menu';

 // Koleksi
 await page.click('#collectionBtn');await sleep(400);
 v=await vis();console.log('COLLECTION',w,JSON.stringify(v));all&&=v[0]==='collection';
 if(w===844)await shot('04-collection-844x390');
 await page.evaluate(()=>{document.querySelector('[data-tab="combine"]').click();});await sleep(250);
 if(w===844)await shot('05-collection-combine-844x390');
 await page.evaluate(()=>document.querySelector('#collection .closeX').click());await sleep(300);

 // Karakter sheet
 await page.click('#charHubBtn');await sleep(450);
 v=await vis();console.log('CHARACTER',w,JSON.stringify(v));all&&=v[0]==='character';
 await page.evaluate(()=>document.querySelector('#character .closeX').click());await sleep(300);

 // Setup ringkas
 await page.click('#playBtn');await sleep(600);
 v=await vis();console.log('SETUP',w,JSON.stringify(v));all&&=v.length===1&&v[0]==='setup';
 const kit=await page.evaluate(()=>{const t=document.getElementById('previewDesc').textContent;
  const pv=document.getElementById('plyPreview').getBoundingClientRect();
  const box=document.querySelector('.previewBox').getBoundingClientRect();
  return{lines:document.querySelectorAll('#previewDesc .kitLines div').length,
   labels:['Serangan:','Special:','Dash:'].every(x=>t.includes(x)),
   previewVisible:pv.top>=box.top-2&&pv.bottom<=box.bottom+2&&pv.width>=64&&document.querySelector('#previewDesc .kitLines').getBoundingClientRect().bottom<=box.bottom+2,
   cards:document.getElementById('charOpts').children.length};});
 console.log('KIT SETUP',w,JSON.stringify(kit));
 all&&=kit.lines===3&&kit.labels&&kit.previewVisible&&kit.cards===6;
 if(w===844)await shot('06-setup-844x390');

 // Map -> gameplay
 await page.evaluate(()=>document.getElementById('toMapBtn').click());await sleep(450);
 v=await vis();console.log('MAP',w,JSON.stringify(v));all&&=v[0]==='mapselect';
 await page.evaluate(()=>document.querySelector('#mapGrid .mapCard').click());await sleep(300);
 await page.click('#startRunBtn');await sleep(900);
 const hud=await page.evaluate(()=>({mode:window.LB.mode,
  act:document.getElementById('buildActive').children.length,
  pas:document.getElementById('buildPassive').children.length,
  quest:!!document.getElementById('questbox'),
  objective:document.getElementById('objective').textContent,
  pointer:document.getElementById('shrinePointer').style.display}));
 console.log('HUD',w,JSON.stringify(hud));
 all&&=hud.mode==='playing'&&hud.act===5&&hud.pas===5&&!hud.quest&&
  !hud.objective.includes('Shrine')&&hud.pointer!=='block';
 // isi build untuk screenshot tray
 await page.evaluate(()=>{const LB=window.LB;
  LB.upLevels={orbit:3,chain:4,frost:4,dmg:2,rate:1,crit:2,magnet:1};
  LB.syncBuildTray();
  for(let i=0;i<14;i++)LB.spawnEnemy(['shade','sprinter','charger','cultist'][i%4],i===0);
  for(let i=0;i<16;i++)LB.dropGem(LB.player.x+(Math.random()-.5)*520,LB.player.y+(Math.random()-.5)*320,1);});
 await sleep(700);
 if(w===844)await shot('07-gameplay-tray-844x390');

 // Forge combine
 await page.evaluate(()=>{const LB=window.LB;LB.gems.forEach(g=>g.spr.destroy());LB.gems=[];LB.xp=0;LB.openForge();});await sleep(450);
 v=await vis();console.log('FORGE',w,JSON.stringify(v));all&&=v[0]==='forge';
 if(w===844)await shot('08-forge-844x390');
 await page.evaluate(()=>document.querySelector('#forgeChoices .choice').click());await sleep(400);
 const combined=await page.evaluate(()=>({mode:window.LB.mode,
  combined:Object.keys(window.LB.combined),act:window.LB.activeCount()}));
 console.log('COMBINED',w,JSON.stringify(combined));
 all&&=combined.mode==='playing'&&combined.combined.length===1;

 // Shrine slot
 await page.evaluate(()=>{window.LB.spawnShrine();window.LB.openRisk();});await sleep(450);
 v=await vis();console.log('SLOT',w,JSON.stringify(v));all&&=v[0]==='risk';
 await page.evaluate(()=>window.LB.spinSlot(['fire','fire','fire','frost','frost','frost','bolt','bolt','bolt']));
 await sleep(450);
 const slot=await page.evaluate(()=>({cells:document.getElementById('slotGrid').children.length,
  wins:document.querySelectorAll('#slotGrid .slotCell.win').length,
  result:document.getElementById('slotResult').textContent}));
 console.log('SLOT RESULT',w,JSON.stringify(slot));
 all&&=slot.cells===9&&slot.wins===9;
 if(w===844)await shot('09-shrine-slot-844x390');
 await page.click('#slotLeaveBtn');await sleep(350);
 const after=await page.evaluate(()=>({mode:window.LB.mode,shrine:!!window.LB.shrine,
  objective:document.getElementById('objective').textContent}));
 console.log('AFTER SLOT',w,JSON.stringify(after));
 all&&=after.mode==='playing'&&!after.shrine&&!after.objective.includes('Shrine');
 if(w===844)await shot('10-after-slot-844x390');
}


// Special tiga fase: screenshot telegraph + aksi untuk enam karakter (844x390)
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(`http://127.0.0.1:${port}/?v=6`,{waitUntil:'domcontentloaded'});await sleep(1200);
for(const cid of['penjaga','tabib','pemburu','arsitek','penyanyi','ksatria']){
 await page.evaluate((cid)=>{Meta.equipped.character=cid;Meta.collection[cid]=true;saveMeta();
  syncSetupUI();showOnlyScreen('setup');},cid);await sleep(650);
 await shot('setup-'+cid);
 await page.evaluate(()=>{window.LB.startGame();const LB=window.LB;
  LB.enemies.forEach(e=>{e.spr.destroy()});LB.enemies=[];
  for(let i=0;i<6;i++){const e=LB.spawnEnemy(['shade','brute','charger'][i%3],i===0);
   e.spr.setPosition(LB.player.x+140+i*70,LB.player.y-90+(i%3)*80);e.hp=9999;e.maxHp=9999;}
  LB.adrenaline=100;LB.syncSpecialHud();LB.triggerSpecial();},cid);await sleep(500);
 const ph0=await page.evaluate(()=>({phase:window.LB.special?.phase,
  label:document.getElementById('specialLabel').textContent}));
 console.log('SPECIAL',cid,JSON.stringify(ph0));all&&=ph0.phase===0&&ph0.label.length>3;
 await shot('special-'+cid+'-fase1');
 await page.evaluate(()=>window.LB.updateSpecial(1));await sleep(650);
 await shot('special-'+cid+'-fase2');
 await page.evaluate(()=>{window.LB.updateSpecial(1);window.LB.updateSpecial(1.2);});await sleep(300);
 const done=await page.evaluate(()=>window.LB.special===null);
 console.log('SPECIAL DONE',cid,done);all&&=done;
}

// portrait gate
await page.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
await page.goto(`http://127.0.0.1:${port}/?v=6`,{waitUntil:'domcontentloaded'});await sleep(900);
const gate=await page.evaluate(()=>getComputedStyle(document.getElementById('rotateGate')).display);
console.log('PORTRAIT GATE:',gate);all&&=gate==='flex';
await shot('11-portrait-gate');

console.log('ERRORS:',JSON.stringify(errors));all&&=errors.length===0;
console.log(all?'QC V6 PASS':'QC V6 FAIL');
await browser.close();server.close();
process.exit(all?0:1);
