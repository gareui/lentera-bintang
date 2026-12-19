import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v14-shots');fs.mkdirSync(shots,{recursive:true});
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
   sc.querySelectorAll('button,h1,h2,h3,.card,.hubTab,.menuitem,.mapCard,.choice,.collCard,.rngBtn,.modeBtn,.achCard').forEach(el=>{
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
await page.goto(`http://127.0.0.1:${port}/?test=1`,{waitUntil:'domcontentloaded'});await sleep(10000);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
const passN=(internal.match(/PASS/g)||[]).length,failN=(internal.match(/FAIL/g)||[]).length;
console.log(`INTERNAL: ${passN} PASS ${failN} FAIL`);
if(failN)console.log(internal.split('|').filter(x=>x.includes('FAIL')).join('\n'));
check('internal >=150 tanpa FAIL',failN===0&&passN>=150);
check('cek v14 internal lulus',/PASS v14 angka damage/.test(internal)&&/PASS v14 hit-flash/.test(internal)&&
 /PASS v14 HP rendah/.test(internal)&&/PASS v14 pause build/.test(internal)&&
 /PASS v14 tutorial/.test(internal)&&/PASS v14 balance/.test(internal)&&/PASS v14 shake/.test(internal));

for(const[w,h]of[[844,390],[740,360]]){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(`http://127.0.0.1:${port}/?v=14`,{waitUntil:'domcontentloaded'});await sleep(1400);
 // FRESH SAVE: tutorial muncul di run pertama
 await page.evaluate(()=>{localStorage.clear();location.reload();});await sleep(1600);
 await auditScreen(`title-fresh ${w}x${h}`);await shot(`title-${w}x${h}`);
 check(`chip v14 fresh ${w}`,await page.evaluate(()=>
   document.querySelector('.versionchip').textContent==='v14'));
 await page.click('#playBtn');await sleep(650);
 await auditScreen(`setup ${w}x${h}`);await shot(`setup-${w}x${h}`);
 await page.click('#toMapBtn');await sleep(550);
 await auditScreen(`map ${w}x${h}`);
 await page.click('#startRunBtn');await sleep(1300);
 const tut=await page.evaluate(()=>({mode:window.LB.mode,tutorial:window.LB.tutorial,
   vis:document.getElementById('tutorial').style.display,
   text:document.getElementById('tutText').textContent}));
 console.log(`TUTORIAL ${w}:`,JSON.stringify(tut));
 check(`tutorial run pertama ${w}`,tut.mode==='playing'&&tut.tutorial&&tut.vis==='flex'&&tut.text.includes('Gerak'));
 await shot(`gameplay-tutorial-${w}x${h}`);
 // gerak keyboard -> langkah kristal; ambil kristal -> langkah level
 await page.keyboard.down('d');await sleep(650);await page.keyboard.up('d');
 check(`tutorial gerak->kristal ${w}`,await page.evaluate(()=>
   document.getElementById('tutText').textContent.includes('kristal')));
 await page.evaluate(()=>{const LB=window.LB;LB.dropGem(LB.player.x,LB.player.y,3);});
 await sleep(700);
 // level-up paksa: hint tutorial + pilih kartu klik nyata
 await page.evaluate(()=>{const LB=window.LB;LB.xp=LB.xpNext;LB.gainXp(1);});
 await sleep(900);
 await auditScreen(`levelup ${w}x${h}`);await shot(`levelup-${w}x${h}`);
 check(`levelup hint tutorial ${w}`,await page.evaluate(()=>
   document.getElementById('levelup').style.display==='flex'&&
   document.getElementById('levelHint').style.display==='block'));
 await page.click('#choices .choice');await sleep(600);
 check(`pilih kartu -> langkah dash ${w}`,await page.evaluate(()=>
   window.LB.mode==='playing'&&document.getElementById('tutText').textContent.includes('Dash')));
 await page.keyboard.press(' ');await sleep(500);
 check(`dash -> tutorial selesai tersimpan ${w}`,await page.evaluate(()=>
   !window.LB.tutorial&&Meta.tutorialDone===true&&
   JSON.parse(localStorage.getItem('lentera-bintang-meta')).tutorialDone===true));
 // pause build lengkap + pengaturan angka damage dari pause
 await page.evaluate(()=>{const LB=window.LB;LB.upLevels={orbit:2,multi:3,dmg:2,crit:1};
   LB.stamps=['bara'];LB.enchants={multi:['dmg']};LB.pauseGame();});
 await sleep(600);
 await auditScreen(`pause ${w}x${h}`);await shot(`pause-${w}x${h}`);
 check(`pause build lengkap ${w}`,await page.evaluate(()=>{
   const t=document.getElementById('pauseBuild').textContent;
   return t.includes('AKTIF')&&t.includes('PASIF')&&t.includes('SEGEL')&&t.includes('STAT');}));
 check(`tombol pause terlihat tanpa scroll ${w}`,await page.evaluate(()=>{
   const b=document.getElementById('pauseSettingsBtn').getBoundingClientRect();
   return b.top>=0&&b.bottom<=innerHeight;}));
 await page.click('#pauseSettingsBtn');await sleep(550);
 await auditScreen(`settings ${w}x${h}`);await shot(`settings-${w}x${h}`);
 check(`pengaturan angka damage + efek ${w}`,await page.evaluate(()=>
   document.getElementById('setDmgNum').textContent==='NYALA'&&
   document.getElementById('settings').textContent.includes('Efek (VFX)')));
 await page.click('#setDmgNum');await sleep(350);
 check(`toggle angka damage mati tersimpan ${w}`,await page.evaluate(()=>
   Settings.dmgNumbers===false&&
   JSON.parse(localStorage.getItem('lentera-bintang-settings')).dmgNumbers===false));
 await page.click('#setDmgNum');await sleep(350);
 await page.click('#settings .closeX');await sleep(450);
 check(`tutup pengaturan kembali jeda ${w}`,await page.evaluate(()=>
   document.getElementById('pause').style.display==='flex'));
 await page.evaluate(()=>window.LB.resumeGame());await sleep(400);
 // segel -> bengkel -> forge -> slot (klik nyata di tiap modal)
 await page.evaluate(()=>{const LB=window.LB;LB.openStamp('bara');});await sleep(550);
 await auditScreen(`segel ${w}x${h}`);await shot(`segel-${w}x${h}`);
 await page.click('#stampSlots .stampSlotBtn');await sleep(500);
 check(`segel terpasang ${w}`,await page.evaluate(()=>
   window.LB.mode==='playing'&&window.LB.stamps.includes('bara')));
 await page.evaluate(()=>{const LB=window.LB;LB.spawnBengkel();LB.openBengkel();});await sleep(550);
 await auditScreen(`bengkel ${w}x${h}`);await shot(`bengkel-${w}x${h}`);
 await page.click('#bengkelUp .bengkelBtn');await sleep(500);
 check(`bengkel upgrade ${w}`,await page.evaluate(()=>window.LB.mode==='playing'));
 await page.evaluate(()=>{const LB=window.LB;LB.upLevels.orbit=5;LB.upLevels.nova=4;LB.openForge();});
 await sleep(550);
 await auditScreen(`forge ${w}x${h}`);await shot(`forge-${w}x${h}`);
 await page.click('#forgeChoices .choice');await sleep(550);
 check(`forge combine ${w}`,await page.evaluate(()=>
   window.LB.mode==='playing'&&!!window.LB.combined['cincin-gerhana']));
 await page.evaluate(()=>{window.LB.openRisk();});await sleep(550);
 await auditScreen(`slot ${w}x${h}`);await shot(`slot-${w}x${h}`);
 await page.click('#slotSpinBtn');await sleep(650);
 await page.click('#slotLeaveBtn');await sleep(500);
 check(`slot keluar ke gameplay ${w}`,await page.evaluate(()=>window.LB.mode==='playing'));
 // HP rendah vignette + telegraph boss di atas efek + boss tumbang -> results
 await page.evaluate(()=>{const LB=window.LB;LB.stats.hp=LB.stats.maxHp*0.18;
   LB._hudCache={};LB.syncHud();LB.spawnBoss();
   LB.boss.telegraph=2;LB.boss.chargeT=99;LB.telegraphFx(LB.boss);});
 await sleep(600);await shot(`boss-lowhp-${w}x${h}`);
 check(`vignette HP rendah + telegraph depth ${w}`,await page.evaluate(()=>
   parseFloat(document.getElementById('lowHp').style.opacity)>0&&
   window.LB.boss.teleFx.depth>=58&&Snd.intensity>=0));
 await page.evaluate(()=>{const LB=window.LB;LB.stats.hp=LB.stats.maxHp;LB.hurtEnemy(LB.boss,999999,0,0);});
 await sleep(1400);
 // peti reward dulu bila menang
 const rewardVis=await page.evaluate(()=>document.getElementById('reward').style.display);
 if(rewardVis==='flex'){await shot(`reward-${w}x${h}`);await page.click('#rewardChoices .rewardcard');await sleep(600);}
 await auditScreen(`results ${w}x${h}`);await shot(`results-${w}x${h}`);
 check(`results menang ${w}`,await page.evaluate(()=>
   document.getElementById('endscreen').style.display==='flex'&&
   document.getElementById('endTitle').textContent.includes('Menang')));
 await page.click('#againBtn');await sleep(600);
 check(`Main Lagi ke setup ${w}`,await page.evaluate(()=>
   document.getElementById('setup').style.display==='flex'));
 // SAVE LAMA v13: progres utuh, tutorial tidak muncul lagi
 await page.evaluate(()=>{localStorage.clear();
   localStorage.setItem('lentera-bintang-meta',JSON.stringify({stars:77,wins:2,runs:9,
     totalKills:900,bestTime:360,bestKills:300,perks:{hp:1,dmg:1},
     collection:{penjaga:true,lentera:true,amber:true,tabib:true},
     equipped:{character:'tabib',weapon:'lentera',skin:'amber'},
     setup:{skill:'orbit',map:'rawa',mode:'pekat',attrs:{vit:2,pow:1,agi:1,mag:1}},
     achievements:{run1:true},bond:{tabib:200},counters:{elites:12,maps:{padang:true}}}));
   localStorage.setItem('lentera-bintang-settings',JSON.stringify({music:40,sfx:70,shake:false,aimStick:false}));
   location.reload();});await sleep(1700);
 const old=await page.evaluate(()=>({stars:Meta.stars,runs:Meta.runs,mode:Meta.setup.mode,
   map:Meta.setup.map,char:Meta.equipped.character,tut:Meta.tutorialDone,
   dmg:Settings.dmgNumbers,aim:Settings.aimStick}));
 console.log(`SAVE LAMA ${w}:`,JSON.stringify(old));
 check(`save lama v13 aman ${w}`,old.stars>=77&&old.runs===9&&old.mode==='pekat'&&
   old.map==='rawa'&&old.char==='tabib'&&old.tut===true&&old.dmg===true&&old.aim===false);
 await page.click('#playBtn');await sleep(600);
 await page.click('#toMapBtn');await sleep(500);
 await page.click('#startRunBtn');await sleep(1200);
 check(`save lama tanpa tutorial ${w}`,await page.evaluate(()=>
   window.LB.mode==='playing'&&!window.LB.tutorial&&
   document.getElementById('tutorial').style.display==='none'));
 await shot(`gameplay-savelama-${w}x${h}`);
}

// analog OFF/ON floor
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(`http://127.0.0.1:${port}/?v=14`,{waitUntil:'domcontentloaded'});await sleep(1400);
await page.evaluate(()=>{Settings.aimStick=false;saveSettings();syncSettingsUI();
  const LB=window.LB;Meta.setup.mode='normal';LB.startGame();LB.spawnT=999999;LB.eventT=999999;LB.shrineT=999999;
  LB.enemies.slice().forEach(e=>e.spr.destroy());LB.enemies=[];});
await sleep(400);
check('analog OFF floor',await page.evaluate(()=>
  document.body.classList.contains('aim-off')&&!window.LB.aimActive()));
await page.evaluate(()=>{Settings.aimStick=true;saveSettings();syncSettingsUI();});
await sleep(200);
check('analog ON floor',await page.evaluate(()=>!document.body.classList.contains('aim-off')));

// performa kerumunan (floor v13)
await page.evaluate(()=>{
 const LB=window.LB;Meta.equipped.character='penjaga';Meta.setup.mode='pekat';LB.startGame();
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
console.log('PERF v14:',JSON.stringify({img:perf.img,tween:perf.tween,
 frameAvg:+avg(fr).toFixed(1),frameP50:fr[Math.floor(fr.length/2)],
 childrenAvg:Math.round(avg(samples.map(s=>s.children))),
 musuhAkhir:samples[samples.length-1].enemies}));
check('alokasi image <=50% v7 (2727)',perf.img<=1363,`img=${perf.img}`);
check('alokasi tween <=50% v7 (2912)',perf.tween<=1456,`tween=${perf.tween}`);
await shot('perf-ramai-844x390');
console.log('ERRORS:',JSON.stringify(errors));all&&=errors.length===0;
console.log(all?'QC V14 PASS':'QC V14 FAIL');
await browser.close();server.close();
process.exit(all?0:1);
