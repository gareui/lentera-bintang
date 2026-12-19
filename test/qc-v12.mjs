import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v12-shots');fs.mkdirSync(shots,{recursive:true});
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
   sc.querySelectorAll('button,h1,h2,h3,.card,.hubTab,.menuitem,.mapCard,.choice,.collCard,.rngBtn,.stampSlotBtn,.bengkelBtn').forEach(el=>{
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
}

// tes internal
await page.setViewport({width:1280,height:720});
await page.goto(`http://127.0.0.1:${port}/?test=1`,{waitUntil:'domcontentloaded'});await sleep(8000);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
const passN=(internal.match(/PASS/g)||[]).length,failN=(internal.match(/FAIL/g)||[]).length;
console.log(`INTERNAL: ${passN} PASS ${failN} FAIL`);
if(failN)console.log(internal.split('|').filter(x=>x.includes('FAIL')).join('\n'));
check('internal >=136 tanpa FAIL',failN===0&&passN>=136);
check('cek v12 internal lulus',/PASS v12 segel drop/.test(internal)&&/PASS v12 terbangun/.test(internal)&&/PASS v12 bentuk gerhana/.test(internal)&&/PASS v12 bengkel/.test(internal)&&/PASS v12 forge terbaca/.test(internal));

for(const[w,h]of[[844,390],[740,360]]){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(`http://127.0.0.1:${port}/?v=12`,{waitUntil:'domcontentloaded'});await sleep(1500);
 await page.evaluate(()=>{localStorage.clear();location.reload();});await sleep(1500);
 await auditScreen(`title ${w}x${h}`);await shot(`title-${w}x${h}`);
 check(`chip v12 ${w}`,await page.evaluate(()=>document.querySelector('.versionchip').textContent)==='v12');
 if(w===844){
   await page.click('#collectionBtn');await sleep(650);
   await page.evaluate(()=>{document.querySelector('[data-tab="combine"]').click();});await sleep(450);
   await auditScreen(`koleksi-resep ${w}x${h}`);await shot(`koleksi-resep-${w}x${h}`);
   check('koleksi resep progres bahan + bentuk gerhana',await page.evaluate(()=>
     document.getElementById('collGrid').textContent.includes('Bahan:')&&
     document.getElementById('collGrid').textContent.includes('Cincin Matahari Padam')));
   await page.click('#collection .closeX');await sleep(450);
 }
 await page.click('#playBtn');await sleep(700);
 await page.click('#toMapBtn');await sleep(550);
 await page.click('#startRunBtn');await sleep(1300);
 const game=await page.evaluate(()=>({mode:window.LB.mode,chip:document.getElementById('awakenChip').textContent,
   bengkelAt:window.LB.bengkelAt,stampSlots:document.getElementById('buildStamp').children.length}));
 console.log(`GAME ${w}:`,JSON.stringify(game));
 check(`gameplay + chip terbangun + jadwal bengkel ${w}`,game.mode==='playing'&&
   game.chip.includes('Terbangun Lv')&&game.bengkelAt.length===2&&game.stampSlots===3);
 await shot(`gameplay-${w}x${h}`);
 // kartu level-up penanda resep Forge (klik nyata)
 await page.evaluate(()=>{const LB=window.LB;LB.upLevels.nova=4;LB.levelUp();
   LB.levelPicks=[upgradeById('orbit'),upgradeById('dmg'),upgradeById('crit')];
   LB.renderLevelChoices();});
 await sleep(900);
 await auditScreen(`levelup ${w}x${h}`);await shot(`levelup-forge-${w}x${h}`);
 check(`penanda rantai forge di kartu ${w}`,await page.evaluate(()=>
   document.querySelector('#choices .chainTag')?.textContent.includes('Cincin Gerhana')));
 await page.click('#choices .choice');await sleep(500);
 check(`pilih kartu lanjut ${w}`,await page.evaluate(()=>window.LB.mode)==='playing');
 // segel: drop di kaki pemain -> UI pasang klik nyata
 await page.evaluate(()=>{const LB=window.LB;LB.spawnT=999999;LB.eventT=999999;LB.shrineT=999999;
   LB.dropStamp(LB.player.x,LB.player.y,'bara');
   const g=LB.gems.find(x=>x.stamp);g.pickupAt=0;});
 await sleep(800);
 await auditScreen(`segel ${w}x${h}`);await shot(`segel-${w}x${h}`);
 check(`UI segel terbuka ${w}`,await page.evaluate(()=>window.LB.mode)==='stamp');
 await page.click('#stampSlots .stampSlotBtn');await sleep(500);
 const segel=await page.evaluate(()=>({stamps:window.LB.stamps,mode:window.LB.mode,
   tray:document.getElementById('buildStamp').innerHTML.includes('stampSlot')}));
 check(`segel terpasang + HUD ${w}`,segel.stamps[0]==='bara'&&segel.mode==='playing'&&segel.tray,JSON.stringify(segel));
 // bengkel: enchant klik nyata
 await page.evaluate(()=>{const LB=window.LB;LB.runStars=9;LB.upLevels.orbit=2;LB.spawnBengkel();
   LB.bengkel.x=LB.player.x;LB.bengkel.y=LB.player.y;LB.bengkel.spr.setPosition(LB.player.x,LB.player.y);});
 await sleep(800);
 await auditScreen(`bengkel ${w}x${h}`);await shot(`bengkel-${w}x${h}`);
 check(`UI bengkel terbuka ${w}`,await page.evaluate(()=>window.LB.mode)==='bengkel');
 await page.click('#bengkelEnchant .bengkelBtn');await sleep(500);
 const ench=await page.evaluate(()=>({ench:window.LB.enchants,stars:window.LB.runStars,mode:window.LB.mode}));
 check(`enchant bengkel terlabel + biaya bintang ${w}`,
   Object.values(ench.ench).some(v=>v.length===1)&&ench.stars===7&&ench.mode==='playing',JSON.stringify(ench));
 // bengkel kedua: upgrade terarah klik nyata
 await page.evaluate(()=>{const LB=window.LB;LB.spawnBengkel();LB.openBengkel();});
 await sleep(600);
 await page.click('#bengkelUp .bengkelBtn');await sleep(500);
 check(`upgrade terarah bengkel ${w}`,await page.evaluate(()=>window.LB.mode)==='playing');
 // forge: bentuk gerhana klik nyata
 await page.evaluate(()=>{const LB=window.LB;LB.combined={'cincin-gerhana':true};
   LB.upLevels.hp=5;LB.openForge();});
 await sleep(700);
 await auditScreen(`forge ${w}x${h}`);await shot(`forge-${w}x${h}`);
 check(`kartu bentuk gerhana di forge ${w}`,await page.evaluate(()=>
   !!document.querySelector("[data-eclipse-id='cincin-gerhana']")));
 await page.click("[data-eclipse-id='cincin-gerhana']");await sleep(600);
 const ecl=await page.evaluate(()=>({form:window.LB.eclipseForm,mode:window.LB.mode,
   chip:document.getElementById('awakenChip').textContent}));
 check(`bentuk gerhana aktif ${w}`,ecl.form==='cincin-gerhana'&&ecl.mode==='playing'&&
   ecl.chip.includes('BENTUK GERHANA'),JSON.stringify(ecl));
 // terbangun + pause build
 await page.evaluate(()=>{const LB=window.LB;LB.level=7;LB.upLevels.homing=3;LB.checkAwakened();});
 await sleep(500);await shot(`terbangun-${w}x${h}`);
 check(`terbangun banner/chip ${w}`,await page.evaluate(()=>
   window.LB.awakened&&document.getElementById('awakenChip').textContent.includes('BENTUK GERHANA')));
 await page.click('#pauseBtn');await sleep(600);
 await auditScreen(`pause ${w}x${h}`);await shot(`pause-${w}x${h}`);
 check(`pause tampil segel+terbangun ${w}`,await page.evaluate(()=>
   document.getElementById('pauseBuild').textContent.includes('Segel Bara')&&
   document.getElementById('pauseBuild').textContent.includes('Terbangun')));
 await page.click('#pause .closeX');await sleep(500);
 check(`resume dari pause ${w}`,await page.evaluate(()=>window.LB.mode)==='playing');
 // results
 await page.evaluate(()=>{const LB=window.LB;Meta.bestTime=10;Meta.bestKills=1;saveMeta();
   LB.time=200;LB.kills=88;LB.level=10;LB.runStars=5;LB.endGame(false);});
 await sleep(1200);
 await auditScreen(`results ${w}x${h}`);await shot(`results-${w}x${h}`);
 const res=await page.evaluate(()=>({build:document.getElementById('endBuild').children.length,
   stamp:document.getElementById('endBuild').innerHTML.includes('stampSlot'),
   vis:document.getElementById('endscreen').style.display}));
 check(`results segel+terbangun+gerhana ${w}`,res.build>=4&&res.stamp&&res.vis==='flex',JSON.stringify(res));
 await page.click('#againBtn');await sleep(600);
 check(`Main Lagi ke setup ${w}`,await page.evaluate(()=>
   document.getElementById('setup').style.display)==='flex');
}

// analog OFF/ON + slot + jubah floor
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(`http://127.0.0.1:${port}/?v=12`,{waitUntil:'domcontentloaded'});await sleep(1400);
await page.evaluate(()=>{Settings.aimStick=false;saveSettings();syncSettingsUI();
  const LB=window.LB;LB.startGame();LB.spawnT=999999;LB.eventT=999999;LB.shrineT=999999;
  LB.enemies.slice().forEach(e=>e.spr.destroy());LB.enemies=[];});
await sleep(400);
check('analog OFF floor',await page.evaluate(()=>
  document.body.classList.contains('aim-off')&&!window.LB.aimActive()));
await page.evaluate(()=>{Settings.aimStick=true;saveSettings();syncSettingsUI();});
await sleep(200);
check('analog ON floor',await page.evaluate(()=>!document.body.classList.contains('aim-off')));

// performa kerumunan (termasuk segel ledak + aura gerhana)
await page.evaluate(()=>{
 const LB=window.LB;Meta.equipped.character='penjaga';LB.startGame();
 LB.spawnT=999999;LB.eventT=999999;LB.shrineT=999999;LB.bengkelIdx=99;
 Object.assign(LB.stats,{shots:3,pierce:2,chain:2,frost:2,nova:2,orbit:2,homing:2,hp:99999,maxHp:99999});
 LB.stamps=['bara','ledak','kembar'];LB.awakened=true;
 LB.combined={'cincin-gerhana':true};LB.eclipseForm='cincin-gerhana';LB.eclipseAuraT=0;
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
console.log('PERF v12:',JSON.stringify({img:perf.img,tween:perf.tween,
 frameAvg:+avg(fr).toFixed(1),frameP50:fr[Math.floor(fr.length/2)],
 childrenAvg:Math.round(avg(samples.map(s=>s.children))),
 musuhAkhir:samples[samples.length-1].enemies}));
check('alokasi image <=50% v7 (2727)',perf.img<=1363,`img=${perf.img}`);
check('alokasi tween <=50% v7 (2912)',perf.tween<=1456,`tween=${perf.tween}`);
await shot('perf-ramai-844x390');

await page.evaluate(()=>{Meta.collection.nebula=true;Meta.equipped.skin='nebula';saveMeta();
 const LB=window.LB;LB.applySkin();updateArtPreview();LB.openRisk();LB.spinSlot();});
await sleep(700);
await auditScreen('slot 844x390');await shot('slot-844x390');
check('slot ikon sendiri + jubah nebula',await page.evaluate(()=>
  document.getElementById('slotGrid').innerHTML.includes('assets-own/icons-slot')&&
  window.LB.player.texture.key.endsWith('-nebula')));
await page.evaluate(()=>{window.LB.leaveSlot();Meta.equipped.skin='amber';saveMeta();window.LB.applySkin();});
console.log('ERRORS:',JSON.stringify(errors));all&&=errors.length===0;
console.log(all?'QC V12 PASS':'QC V12 FAIL');
await browser.close();server.close();
process.exit(all?0:1);
