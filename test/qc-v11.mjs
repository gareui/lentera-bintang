import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v11-shots');fs.mkdirSync(shots,{recursive:true});
const server=http.createServer((req,res)=>{const clean=decodeURIComponent(req.url.split('?')[0]);const p=path.join(root,clean==='/'?'index.html':clean);
 fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end()}else{res.writeHead(200,{'Content-Type':p.endsWith('.js')?'text/javascript':p.endsWith('.jpg')?'image/jpeg':p.endsWith('.webp')?'image/webp':'text/html'});res.end(d)}})});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const exe=process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const browser=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu-sandbox','--use-gl=swiftshader']});
const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let all=true;
const check=(name,cond,extra='')=>{console.log(`${cond?'PASS':'FAIL'} ${name} ${extra}`);all&&=!!cond;};
async function shot(name){await page.screenshot({path:path.join(shots,name+'.png')});}
async function auditScreen(name){
 await sleep(280);
 const r=await page.evaluate(()=>{
  const vis=el=>{const s=getComputedStyle(el),b=el.getBoundingClientRect();
   return s.display!=='none'&&s.visibility!=='hidden'&&b.width>0&&b.height>0;};
  const bad=[];
  document.querySelectorAll('.screen').forEach(sc=>{
   if(!vis(sc))return;
   sc.querySelectorAll('button,h1,h2,h3,.card,.hubTab,.menuitem,.mapCard,.choice,.collCard,.shopitem,.gachaPanel,.rngBtn').forEach(el=>{
    if(!vis(el))return;const b=el.getBoundingClientRect();
    let scrollable=false;for(let p=el.parentElement;p&&p!==sc;p=p.parentElement){
      const o=getComputedStyle(p).overflowY;if(o==='auto'||o==='scroll')scrollable=true;}
    if(!scrollable&&(b.left<-1||b.right>innerWidth+1||b.top<-1||b.bottom>innerHeight+1))
      bad.push(`${sc.id}:${el.id||el.className}:${Math.round(b.left)},${Math.round(b.top)},${Math.round(b.right)},${Math.round(b.bottom)}`);
   });
  });
  return {bad:bad.slice(0,12)};
 });
 check(`overflow ${name}`,r.bad.length===0,JSON.stringify(r.bad));
 return r;
}

// tes internal
await page.setViewport({width:1280,height:720});
await page.goto(`http://127.0.0.1:${port}/?test=1`,{waitUntil:'domcontentloaded'});await sleep(7000);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
const passN=(internal.match(/PASS/g)||[]).length,failN=(internal.match(/FAIL/g)||[]).length;
console.log(`INTERNAL: ${passN} PASS ${failN} FAIL`);
if(failN)console.log(internal.split('|').filter(x=>x.includes('FAIL')).join('\n'));
check('internal >=129 tanpa FAIL',failN===0&&passN>=129);
check('cek v11 internal lulus',/PASS v11 reroll/.test(internal)&&/PASS v11 timeline/.test(internal)&&/PASS v11 results/.test(internal));

// alur nyata ponsel dua ukuran
for(const[w,h]of[[844,390],[740,360]]){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(`http://127.0.0.1:${port}/?v=11`,{waitUntil:'domcontentloaded'});await sleep(1500);
 await page.evaluate(()=>{localStorage.clear();location.reload();});await sleep(1500);
 await auditScreen(`title ${w}x${h}`);await shot(`title-${w}x${h}`);
 const title=await page.evaluate(()=>({
   chip:document.querySelector('.versionchip').textContent,
   poster:document.querySelector('.keyart').src,
   cardBorder:getComputedStyle(document.querySelector('#menu .titleLeft')||document.body).borderImageSource,
   btnBg:getComputedStyle(document.querySelector('.menuitem.primary')).backgroundImage,
   menuBorder:getComputedStyle(document.querySelector('.menuitem')).borderTopWidth}));
 check(`chip v11 + poster sendiri ${w}`,title.chip==='v11'&&title.poster.includes('assets-own/title-poster'),JSON.stringify(title));
 check(`seamless tombol tanpa UI kit ${w}`,!title.btnBg.includes('ui-btn')&&title.menuBorder==='0px',JSON.stringify(title));
 if(w===844){
   await page.click('#shopHubBtn');await sleep(650);
   await auditScreen(`shop ${w}x${h}`);await shot(`shop-${w}x${h}`);
   check('shop seamless ikon sendiri',await page.evaluate(()=>
     getComputedStyle(document.querySelector('#shop .card')).borderTopWidth==='0px'));
   await page.click('#shop .closeX');await sleep(450);
   await page.click('#collectionBtn');await sleep(650);
   await auditScreen(`koleksi ${w}x${h}`);await shot(`koleksi-${w}x${h}`);
   check('koleksi ikon sendiri',await page.evaluate(()=>
     document.getElementById('collGrid').innerHTML.includes('assets-own/')));
   await page.click('#collection .closeX');await sleep(450);
 }
 await page.click('#playBtn');await sleep(700);
 await auditScreen(`setup ${w}x${h}`);await shot(`setup-${w}x${h}`);
 check(`portrait sendiri setup ${w}`,await page.evaluate(()=>
   document.getElementById('plyPreview').innerHTML.includes('assets-own/portrait-6-hero')));
 await page.click('#toMapBtn');await sleep(550);
 await auditScreen(`map ${w}x${h}`);await shot(`map-${w}x${h}`);
 check(`map art lantai sendiri ${w}`,await page.evaluate(()=>
   document.querySelector('.mapArt').style.backgroundImage.includes('assets-own/tekstur-')));
 await page.click('#startRunBtn');await sleep(1300);
 const game=await page.evaluate(()=>({mode:window.LB.mode,art:window.__artReady,
   tex:window.LB.player.texture.key,ground:window.LB.groundTex.texture.key,
   eliteAt:window.LB.eliteAt,mid:window.LB.midBossAt,heal:window.LB.healAt,
   rerolls:window.LB.rerolls,elims:window.LB.eliminates}));
 console.log(`GAME ${w}:`,JSON.stringify(game));
 check(`gameplay + aset sendiri ${w}`,game.mode==='playing'&&game.art===true&&
   game.tex.startsWith('hero-')&&game.ground.startsWith('tekstur-'));
 check(`timeline jadwal ${w}`,game.eliteAt.length>=3&&game.mid>0&&game.heal>game.mid&&game.rerolls===2&&game.elims===2);
 await shot(`gameplay-${w}x${h}`);
 // level-up: reroll, eliminate, hold lewat klik nyata
 await page.evaluate(()=>window.LB.levelUp());await sleep(900);
 await auditScreen(`levelup ${w}x${h}`);await shot(`levelup-${w}x${h}`);
 check(`ikon sendiri + tools RNG ${w}`,await page.evaluate(()=>
   document.getElementById('choices').innerHTML.includes('assets-own/icons-')&&
   document.getElementById('rerollN').textContent==='2'&&
   document.getElementById('elimN').textContent==='2'));
 await page.click('#rerollBtn');await sleep(400);
 check(`reroll klik ${w}`,await page.evaluate(()=>
   window.LB.rerolls===1&&document.querySelectorAll('#choices .choice').length===3&&
   document.getElementById('rerollN').textContent==='1'));
 await page.click('#elimBtn');await sleep(250);
 await page.click('#choices .choice');await sleep(400);
 const elim=await page.evaluate(()=>({e:window.LB.eliminates,n:window.LB.eliminated.size,
   cards:document.querySelectorAll('#choices .choice').length,mode:window.LB.mode}));
 check(`eliminate klik ${w}`,elim.e===1&&elim.n===1&&elim.cards===3&&elim.mode==='levelup',JSON.stringify(elim));
 await page.click('#holdBtn');await sleep(250);
 await page.click('#choices .choice');await sleep(400);
 const hold=await page.evaluate(()=>({held:window.LB.heldCard?.id||null,
   cards:document.querySelectorAll('#choices .choice').length}));
 check(`hold klik ${w}`,!!hold.held&&hold.cards===3,JSON.stringify(hold));
 await shot(`levelup-rng-${w}x${h}`);
 await page.click('#choices .choice');await sleep(500);
 check(`pilih kartu lanjut main ${w}`,await page.evaluate(()=>window.LB.mode)==='playing');
 await page.evaluate(()=>window.LB.levelUp());await sleep(900);
 const heldBack=await page.evaluate(()=>[...document.querySelectorAll('#choices .choice')]
   .some(b=>b.textContent.includes('HOLD')));
 check(`kartu hold kembali ${w}`,heldBack);
 await page.click('#choices .choice.held');await sleep(500);
 // mini-boss + penanda arah
 await page.evaluate(()=>{const LB=window.LB;LB.time=LB.midBossAt;LB.update(0,16.7);});
 await sleep(600);await shot(`midboss-${w}x${h}`);
 const mid=await page.evaluate(()=>({mid:!!window.LB.midBoss,ptr:window.LB.dirPointerCount,
   ptrHtml:document.getElementById('dirPointers').innerHTML}));
 check(`mini-boss + penanda ${w}`,mid.mid&&mid.ptr>=1&&mid.ptrHtml.includes('MINI-BOSS'),JSON.stringify(mid).slice(0,200));
 // results kaya
 await page.evaluate(()=>{const LB=window.LB;Meta.bestTime=10;Meta.bestKills=1;saveMeta();
   LB.time=200;LB.kills=88;LB.level=10;LB.upLevels={orbit:2,dmg:1,crit:1};LB.runStars=5;
   LB.endGame(false);});
 await sleep(1200);
 await auditScreen(`results ${w}x${h}`);await shot(`results-${w}x${h}`);
 const res=await page.evaluate(()=>({t:document.getElementById('stTime').textContent,
   k:document.getElementById('stKills').textContent,l:document.getElementById('stLevel').textContent,
   s:document.getElementById('stStars').textContent,build:document.getElementById('endBuild').children.length,
   rec:document.querySelectorAll('#endStats .newRec').length,
   again:document.getElementById('againBtn').textContent,
   vis:document.getElementById('endscreen').style.display}));
 check(`results kaya ${w}`,res.t==='3:20'&&res.k==='88'&&res.l==='10'&&res.s.includes('★')&&
   res.build===3&&res.rec===2&&res.again.includes('Main Lagi')&&res.vis==='flex',JSON.stringify(res));
 await page.click('#againBtn');await sleep(600);
 check(`Main Lagi ke setup ${w}`,await page.evaluate(()=>
   document.getElementById('setup').style.display)==='flex');
}

// analog OFF/ON spot-check (floor v10.1)
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(`http://127.0.0.1:${port}/?v=11`,{waitUntil:'domcontentloaded'});await sleep(1400);
await page.evaluate(()=>{Settings.aimStick=false;saveSettings();syncSettingsUI();
  const LB=window.LB;LB.startGame();LB.spawnT=999999;LB.eventT=999999;LB.shrineT=999999;
  LB.enemies.slice().forEach(e=>e.spr.destroy());LB.enemies=[];});
await sleep(400);
check('analog OFF floor',await page.evaluate(()=>
  document.body.classList.contains('aim-off')&&!window.LB.aimActive()));
await page.evaluate(()=>{Settings.aimStick=true;saveSettings();syncSettingsUI();});
await sleep(200);
check('analog ON floor',await page.evaluate(()=>!document.body.classList.contains('aim-off')));

// performa kerumunan
await page.evaluate(()=>{
 const LB=window.LB;Meta.equipped.character='penjaga';LB.startGame();
 LB.spawnT=999999;LB.eventT=999999;LB.shrineT=999999;
 Object.assign(LB.stats,{shots:3,pierce:2,chain:2,frost:2,nova:2,orbit:2,homing:2,hp:99999,maxHp:99999});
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
await sleep(2000);
await page.evaluate(()=>{window.__perf.img=0;window.__perf.tween=0;window.__perf.frames=[];});
let samples=[];
for(let i=0;i<16;i++){await sleep(500);
 samples.push(await page.evaluate(()=>({children:window.LB.children.list.length,
   enemies:window.LB.enemies.length})));}
const perf=await page.evaluate(()=>({img:window.__perf.img,tween:window.__perf.tween,frames:window.__perf.frames}));
const avg=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
const fr=perf.frames.slice(5).sort((a,b)=>a-b);
console.log('PERF v11:',JSON.stringify({img:perf.img,tween:perf.tween,
 frameAvg:+avg(fr).toFixed(1),frameP50:fr[Math.floor(fr.length/2)],
 childrenAvg:Math.round(avg(samples.map(s=>s.children))),
 musuhAkhir:samples[samples.length-1].enemies}));
check('alokasi image <=50% v7 (2727)',perf.img<=1363,`img=${perf.img}`);
check('alokasi tween <=50% v7 (2912)',perf.tween<=1456,`tween=${perf.tween}`);
await shot('perf-ramai-844x390');

// slot + jubah floor
await page.evaluate(()=>{Meta.collection.nebula=true;Meta.equipped.skin='nebula';saveMeta();
 const LB=window.LB;LB.applySkin();updateArtPreview();LB.openRisk();LB.spinSlot();});
await sleep(700);
await auditScreen('slot 844x390');await shot('slot-844x390');
check('slot ikon sendiri + jubah nebula',await page.evaluate(()=>
  document.getElementById('slotGrid').innerHTML.includes('assets-own/icons-slot')&&
  window.LB.player.texture.key.endsWith('-nebula')));
await page.evaluate(()=>{window.LB.leaveSlot();Meta.equipped.skin='amber';saveMeta();window.LB.applySkin();});
console.log('ERRORS:',JSON.stringify(errors));all&&=errors.length===0;
console.log(all?'QC V11 PASS':'QC V11 FAIL');
await browser.close();server.close();
process.exit(all?0:1);
