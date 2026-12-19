import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v71-shots');fs.mkdirSync(shots,{recursive:true});
const server=http.createServer((req,res)=>{const clean=req.url.split('?')[0];const p=path.join(root,clean==='/'?'index.html':clean);
 fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end()}else{res.writeHead(200,{'Content-Type':p.endsWith('.js')?'text/javascript':p.endsWith('.jpg')?'image/jpeg':'text/html'});res.end(d)}})});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const exe=process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const browser=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu-sandbox','--use-gl=swiftshader']});
const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let all=true;
const check=(name,cond,extra='')=>{console.log(`${cond?'PASS':'FAIL'} ${name} ${extra}`);all&&=!!cond;};
async function shot(name){await page.screenshot({path:path.join(shots,name+'.png')});}
async function auditScreen(name){
 await sleep(280); // animasi masuk kartu selesai dulu
 const r=await page.evaluate(()=>{
  const vis=el=>{const s=getComputedStyle(el),b=el.getBoundingClientRect();
   return s.display!=='none'&&s.visibility!=='hidden'&&b.width>0&&b.height>0;};
  const bad=[];
  document.querySelectorAll('.screen').forEach(sc=>{
   if(!vis(sc))return;
   sc.querySelectorAll('button,h1,h2,h3,.card,.hubTab,.menuitem,.mapCard,.choice,.collCard,.shopitem,.gachaPanel').forEach(el=>{
    if(!vis(el))return;const b=el.getBoundingClientRect();
    let scrollable=false;for(let p=el.parentElement;p&&p!==sc;p=p.parentElement){
      const o=getComputedStyle(p).overflowY;if(o==='auto'||o==='scroll')scrollable=true;}
    if(!scrollable&&(b.left<-1||b.right>innerWidth+1||b.top<-1||b.bottom>innerHeight+1))
      bad.push(`${sc.id}:${el.id||el.className}:${Math.round(b.left)},${Math.round(b.top)},${Math.round(b.right)},${Math.round(b.bottom)}`);
   });
  });
  return {bad:bad.slice(0,12),text:document.body.innerText};
 });
 check(`overflow ${name}`,r.bad.length===0,JSON.stringify(r.bad));
 return r;
}

// internal tests
await page.setViewport({width:1280,height:720});
await page.goto(`http://127.0.0.1:${port}/?test=1`,{waitUntil:'domcontentloaded'});await sleep(5200);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
const passN=(internal.match(/PASS/g)||[]).length,failN=(internal.match(/FAIL/g)||[]).length;
console.log(`INTERNAL: ${passN} PASS ${failN} FAIL`);
if(failN)console.log(internal.split('|').filter(x=>x.includes('FAIL')).join('\n'));
check('internal >=110 tanpa FAIL',failN===0&&passN>=110);

// real click flow + overflow at phone landscape sizes
for(const[w,h]of[[844,390],[740,360]]){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(`http://127.0.0.1:${port}/?v=7.1`,{waitUntil:'domcontentloaded'});await sleep(1400);
 let r=await auditScreen(`title ${w}x${h}`);await shot(`title-${w}x${h}`);
 check(`chip v7.1 ${w}`,r.text.toLowerCase().includes('v7.1'));
 await page.click('#playBtn');await sleep(600);r=await auditScreen(`setup ${w}x${h}`);await shot(`setup-${w}x${h}`);
 await page.click('#toMapBtn');await sleep(550);r=await auditScreen(`map ${w}x${h}`);await shot(`map-${w}x${h}`);
 const cards=await page.$$('#mapGrid .mapCard');await cards[1].click();await sleep(350);
 await page.click('#startRunBtn');await sleep(1200);
 const hud=await page.evaluate(()=>({mode:window.LB.mode,map:window.LB.map.id}));
 check(`gameplay klik nyata ${w}`,hud.mode==='playing'&&hud.map==='rawa',JSON.stringify(hud));
 await shot(`gameplay-${w}x${h}`);
 // levelup cards deal animation + forge + slot
 await page.evaluate(()=>window.LB.levelUp());await sleep(750);
 r=await auditScreen(`levelup ${w}x${h}`);await shot(`levelup-${w}x${h}`);
 const delays=await page.evaluate(()=>[...document.querySelectorAll('#choices .choice')].map(c=>c.style.animationDelay));
 check(`kartu levelup stagger ${w}`,delays.join(',')==='0ms,85ms,170ms',delays.join(','));
 await page.evaluate(()=>{hideScreens();window.LB.mode='playing';window.LB.upLevels={chain:4,frost:4};window.LB.openForge();});
 await sleep(550);r=await auditScreen(`forge ${w}x${h}`);await shot(`forge-${w}x${h}`);
 await page.evaluate(()=>{window.LB.closeForge();window.LB.spawnShrine();window.LB.openRisk();});
 await sleep(500);r=await auditScreen(`slot ${w}x${h}`);await shot(`slot-${w}x${h}`);
 await page.click('#slotSpinBtn');await sleep(180);await shot(`slot-spin-${w}x${h}`);
 await sleep(500);await page.click('#slotLeaveBtn');await sleep(350);
 await page.click('#pauseBtn');await sleep(500);r=await auditScreen(`jeda ${w}x${h}`);await shot(`pause-${w}x${h}`);
 await page.click('#pause .closeX');await sleep(350);
 check(`resume ${w}`,await page.evaluate(()=>window.LB.mode)==='playing');
}

// gacha flip screenshot
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(`http://127.0.0.1:${port}/?v=7.1`,{waitUntil:'domcontentloaded'});await sleep(1400);
await page.evaluate(()=>{Meta.stars=200;saveMeta();syncMetaUI();});
await page.click('#shopHubBtn');await sleep(550);
await page.click('#gacha1Btn');await sleep(220);await shot('gacha-flip-844x390');
const gacha=await page.evaluate(()=>document.getElementById('gachaResult').className);
check('gacha flip + rarity glow',gacha.includes('flip')&&/rarity-/.test(gacha),gacha);
await page.click('#shop .closeX');await sleep(300);

// strip frames: serangan 6 karakter
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
const KITS=['penjaga','tabib','pemburu','arsitek','penyanyi','ksatria'];
for(const cid of KITS){
 await page.evaluate((cid)=>{
   Meta.equipped.character=cid;saveMeta();
   const LB=window.LB;LB.startGame();LB.fireT=999999;LB.spawnT=999999;
   LB.enemies.slice().forEach(e=>e.spr.destroy());LB.enemies=[];
   const R=cid==='ksatria'?165:250; // melee harus dalam jangkauan slash
   for(let i=0;i<7;i++){const e=LB.spawnEnemy(i%2?'brute':'shade',false);
     const a=(i-3)*.32;e.spr.setPosition(LB.player.x+Math.cos(a)*R,LB.player.y+Math.sin(a)*R*.76);
     e.hp=99999;e.maxHp=99999;e.speed=0;}
   LB.volley=5; // penjaga: tembakan keenam
   LB.fire();
 },cid);
 if(cid==='ksatria'){
   await shot('atk-ksatria-1');
   await sleep(130);await shot('atk-ksatria-slash-mid');
   await sleep(380);
   await page.evaluate(()=>{window.LB.fire();});
   await shot('atk-ksatria-2');await shot('atk-ksatria-slash2');
   await sleep(380);
   await page.evaluate(()=>{window.LB.fire();});
   await sleep(60);await shot('atk-ksatria-flamewave');
 } else {
   await sleep(35);await shot(`atk-${cid}-1`);
   await sleep(150);await shot(`atk-${cid}-2`);
 }
 const tex=await page.evaluate(()=>window.LB.bullets.map(b=>b.spr.texture.key+':'+b.kind));
 console.log(`ATK ${cid}:`,tex.join(' ')||'(melee)');
}
// strip frames: ultimate 6 karakter (fase 0/1/2)
for(const cid of KITS){
 await page.evaluate((cid)=>{
   Meta.equipped.character=cid;saveMeta();
   const LB=window.LB;LB.startGame();LB.fireT=999999;LB.spawnT=999999;
   LB.enemies.slice().forEach(e=>e.spr.destroy());LB.enemies=[];
   for(let i=0;i<8;i++){const e=LB.spawnEnemy(i%2?'brute':'shade',false);
     const a=i/8*Math.PI*2;e.spr.setPosition(LB.player.x+Math.cos(a)*260,LB.player.y+Math.sin(a)*190);
     e.hp=999999;e.maxHp=999999;e.speed=0;}
   LB.adrenaline=100;LB.triggerSpecial();
 },cid);
 await sleep(300);await shot(`ult-${cid}-fase0`);
 await page.evaluate(()=>window.LB.updateSpecial(1));
 await sleep(260);await shot(`ult-${cid}-fase1`);
 await page.evaluate(()=>window.LB.updateSpecial(1));
 await sleep(260);await shot(`ult-${cid}-fase2`);
 await page.evaluate(()=>window.LB.updateSpecial(1.2));
 const done=await page.evaluate(()=>!window.LB.special);
 check(`ultimate ${cid} selesai`,done);
}
// forge pity nyata di browser
const pity=await page.evaluate(()=>{
 const LB=window.LB;Meta.equipped.character='penjaga';LB.startGame();
 LB.upLevels={chain:4,frost:4};LB.time=100;LB.forgeLastAt=-999;LB.forgePityAt=null;
 LB.updateForgeCadence();const armed=LB.forgePityAt;
 LB.time=145;LB.updateForgeCadence();
 return {armed,forge:LB.gems.some(g=>g.forge),tex:(LB.gems.find(g=>g.forge)||{}).spr?.texture.key};
});
check('forge pity browser',pity.armed===145&&pity.forge&&pity.tex==='forgeDrop',JSON.stringify(pity));
await shot('forge-pity-844x390');


// ===== performa skenario ramai: alokasi image/tween vs baseline v7 audit =====
// baseline audit v7 (55+ musuh, 3 tembakan+pierce+chain+frost+nova+orbiter,
// 844x390, +-9,5 dtk): 2727 image, 2912 tween, children ~472, tween aktif ~164
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(`http://127.0.0.1:${port}/?v=7.1`,{waitUntil:'domcontentloaded'});await sleep(1400);
await page.evaluate(()=>{
 const LB=window.LB;Meta.equipped.character='penjaga';LB.startGame();
 LB.spawnT=999999;LB.eventT=999999;LB.shrineT=999999;
 Object.assign(LB.stats,{shots:3,pierce:2,chain:2,frost:2,nova:2,orbit:2,hp:99999,maxHp:99999});
 LB.rebuildOrbiters();
 LB.enemies.slice().forEach(e=>e.spr.destroy());LB.enemies=[];
 for(let i=0;i<55;i++){const e=LB.spawnEnemy(i%3?'shade':'brute',false);
   const a=i/55*Math.PI*2,r=190+(i%5)*46;
   e.spr.setPosition(LB.player.x+Math.cos(a)*r,LB.player.y+Math.sin(a)*r*.78);
   e.hp=999999;e.maxHp=999999;}
 window.__perf={img:0,tween:0,frames:[]};
 const ai=LB.add.image.bind(LB.add), ta=LB.tweens.add.bind(LB.tweens);
 LB.add.image=(...a)=>{window.__perf.img++;return ai(...a);};
 LB.tweens.add=(...a)=>{window.__perf.tween++;return ta(...a);};
 let last=performance.now();
 const loop=t=>{window.__perf.frames.push(t-last);last=t;requestAnimationFrame(loop);};
 requestAnimationFrame(loop);
});
await sleep(2000); // pemanasan pool
await page.evaluate(()=>{window.__perf.img=0;window.__perf.tween=0;window.__perf.frames=[];
 window.__perf.vfxAlloc0=window.LB._vfxAlloc||0;});
let samples=[];
for(let i=0;i<19;i++){await sleep(500);
 samples.push(await page.evaluate(()=>({children:window.LB.children.list.length,
   tweens:window.LB.tweens.getTweens().length,vfx:window.LB.vfxActiveCount(),
   budget:window.LB.vfxBudget(),tier:window.LB._vfxTier||0,
   enemies:window.LB.enemies.length})));}
const perf=await page.evaluate(()=>({img:window.__perf.img,tween:window.__perf.tween,
 frames:window.__perf.frames,vfxAlloc:(window.LB._vfxAlloc||0)-window.__perf.vfxAlloc0,
 pool:(window.LB._vfxPool||[]).length}));
const avg=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
const fr=perf.frames.slice(5).sort((a,b)=>a-b);
console.log('PERF v7.1:',JSON.stringify({img:perf.img,tween:perf.tween,
 vfxAllocBaru:perf.vfxAlloc,pool:perf.pool,
 frameAvg:+avg(fr).toFixed(1),frameP50:fr[Math.floor(fr.length/2)],
 childrenAvg:Math.round(avg(samples.map(s=>s.children))),
 tweenAktifAvg:Math.round(avg(samples.map(s=>s.tweens))),
 vfxAvg:+avg(samples.map(s=>s.vfx)).toFixed(1),
 budgetAkhir:samples[samples.length-1].budget,tierAkhir:samples[samples.length-1].tier,
 musuhAkhir:samples[samples.length-1].enemies}));
check('alokasi image turun >=50% vs v7 (2727)',perf.img<=1363,`img=${perf.img}`);
check('alokasi tween turun >=50% vs v7 (2912)',perf.tween<=1456,`tween=${perf.tween}`);
await shot('perf-ramai-844x390');

console.log('ERRORS:',JSON.stringify(errors));all&&=errors.length===0;
console.log(all?'QC V7.1 PASS':'QC V7.1 FAIL');
await browser.close();server.close();
process.exit(all?0:1);
