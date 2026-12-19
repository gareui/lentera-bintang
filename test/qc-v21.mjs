import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v21-shots');fs.mkdirSync(shots,{recursive:true});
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
   sc.querySelectorAll('button,h1,h2,h3,.card,.hubTab,.menuitem,.mapCard,.choice,.collCard,.rngBtn,.modeBtn,.achCard,.riskBtn,.poolChip,.prepChip,.chalChip,.pinBtn,#nextGoal,#endBreakdown,#copyBuildBtn').forEach(el=>{
    if(!vis(el))return;const b=el.getBoundingClientRect();
    let scrollable=false;for(let p=el.parentElement;p&&p!==sc;p=p.parentElement){
      const o=getComputedStyle(p).overflowY;if(o==='auto'||o==='scroll')scrollable=true;}
    if(!scrollable&&(b.left<-1||b.right>innerWidth+1||b.top<-1||b.bottom>innerHeight+1))
      bad.push(`${sc.id}:${el.id||el.className}:${Math.round(b.left)},${Math.round(b.top)},${Math.round(b.right)},${Math.round(b.bottom)}`);
   });
  });
  for(const id of ['miniBanner','bossIntroName']){
    const el=document.getElementById(id);
    if(el&&vis(el)){const b=el.getBoundingClientRect();
      if(b.left<-1||b.right>innerWidth+1||b.top<-1||b.bottom>innerHeight+1)
        bad.push(`${id} keluar layar`);}
  }
  return {bad:bad.slice(0,12)};
 });
 check(`overflow ${name}`,r.bad.length===0,JSON.stringify(r.bad));
}

// tes internal
await page.setViewport({width:1280,height:720});
await page.goto(`http://127.0.0.1:${port}/?test=1`,{waitUntil:'domcontentloaded'});await sleep(12000);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
const passN=(internal.match(/PASS/g)||[]).length,failN=(internal.match(/FAIL/g)||[]).length;
console.log(`INTERNAL: ${passN} PASS ${failN} FAIL`);
if(failN)console.log(internal.split('|').filter(x=>x.includes('FAIL')).join('\n'));
check('internal >=188 tanpa FAIL',failN===0&&passN>=188);
check('cek v21 internal lulus',/PASS v21 elite afiks/.test(internal)&&
 /PASS v21 afiks perisai/.test(internal)&&/PASS v21 event arena/.test(internal)&&
 /PASS v21 boss intro/.test(internal)&&/PASS v21 animasi dissolve/.test(internal)&&
 /PASS v21 kurangi efek/.test(internal));

for(const[w,h]of[[844,390],[740,360]]){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(`http://127.0.0.1:${port}/?v=21`,{waitUntil:'domcontentloaded'});await sleep(1400);
 // save v20 sehat tanpa field v21 -> migrasi aditif
 await page.evaluate(()=>{
   localStorage.clear();
   localStorage.setItem('lentera-bintang-meta',JSON.stringify({
     stars:220,wins:3,runs:24,totalKills:1800,totalGems:2200,bestTime:330,bestKills:320,
     collection:{penjaga:true,lentera:true,amber:true},
     equipped:{character:'penjaga',weapon:'lentera',skin:'amber'},
     setup:{skill:'orbit',map:'padang',mode:'normal',challenge:'none',
       attrs:{vit:2,pow:1,agi:1,mag:1},
       risks:{rapat:false,cepat:false,slot:false,nyawa:false},companion:'kunang',
       bekal:'sup',support:'perisai'},
     companions:{kunang:true},bekal:{sup:2,roti:1,teh:1},forgePin:'cincin-gerhana',
     perks:{hp:3,dmg:3,magnet:3},counters:{maps:{padang:true},chalUtama:1},
     tutorialDone:true,saveVersion:20}));
   location.reload();});
 await sleep(1800);
 await auditScreen(`title ${w}x${h}`);await shot(`title-${w}x${h}`);
 check(`chip v21 + migrasi v20 ${w}`,await page.evaluate(()=>
   document.querySelector('.versionchip').textContent==='v21'&&
   Meta.saveVersion===21&&Meta.wins===3&&Meta.forgePin==='cincin-gerhana'&&
   Meta.counters.affixKills===0&&Meta.counters.arenaEvents===0&&
   Settings.reduceFx===false));
 // Pengaturan: Kurangi Efek klik nyata + tersimpan setelah reload
 await page.click('#settingsBtn');await sleep(650);
 await auditScreen(`settings ${w}x${h}`);await shot(`settings-${w}x${h}`);
 check(`baris Kurangi Efek tampil ${w}`,await page.evaluate(()=>
   document.getElementById('settings').textContent.includes('Kurangi Efek')&&
   document.getElementById('setReduceFx').textContent==='MATI'));
 await page.click('#setReduceFx');await sleep(500);
 await shot(`settings-kurangi-efek-${w}x${h}`);
 check(`kurangi efek nyala + tersimpan ${w}`,await page.evaluate(()=>
   Settings.reduceFx===true&&
   document.getElementById('setReduceFx').textContent==='NYALA'&&
   JSON.parse(localStorage.getItem('lentera-bintang-settings')).reduceFx===true&&
   window.LB.vfxScale()<=.3&&window.LB.vfxBudget()<=38&&
   window.LB.fireflies.filter(f=>f.visible).length<=4));
 await page.reload({waitUntil:'domcontentloaded'});await sleep(1700);
 check(`kurangi efek persisten reload ${w}`,await page.evaluate(()=>
   Settings.reduceFx===true));
 await page.click('#settingsBtn');await sleep(600);
 await page.click('#setReduceFx');await sleep(450);
 check(`kurangi efek dimatikan lagi ${w}`,await page.evaluate(()=>
   Settings.reduceFx===false&&window.LB.vfxBudget()>38));
 await page.click('#settings .closeX');await sleep(500);
 // Gameplay padang: elite afiks + event meteor
 await page.click('#playBtn');await sleep(600);
 await page.click('#toMapBtn');await sleep(600);
 await auditScreen(`map ${w}x${h}`);await shot(`map-${w}x${h}`);
 await page.click('#startRunBtn');await sleep(1500);
 check(`gameplay + jadwal event ~90 ${w}`,await page.evaluate(()=>{
   const LB=window.LB;LB.xpNext=999999;LB.spawnT=999999;LB.stats.hp=9999;LB.stats.maxHp=9999;
   return LB.mode==='playing'&&LB.arenaEventT>70&&LB.arenaEventT<=90&&
     LB.mapAmbience==='padang';}));
 await page.evaluate(()=>{
   const LB=window.LB;
   const e=LB.spawnEnemy('brute',true,{affix:'perisai'});
   e.spr.setPosition(LB.player.x+300,LB.player.y-40);e.hp=99999;e.maxHp=99999;
   e.shieldMax=3000;e.shieldHp=3000;
   const e2=LB.spawnEnemy('charger',true,{affix:'ledak'});
   e2.spr.setPosition(LB.player.x-320,LB.player.y+60);e2.hp=99999;e2.maxHp=99999;
   const e3=LB.spawnEnemy('warden',true,{quiet:true});
   window.__affixCap=LB.enemies.filter(o=>o.affix).length;
   window.__affixThird=e3.affix||null;});
 await sleep(700);
 await auditScreen(`elite-afiks ${w}x${h}`);await shot(`elite-afiks-${w}x${h}`);
 check(`elite afiks aura ikon banner cap2 ${w}`,await page.evaluate(()=>
   window.__affixCap===2&&window.__affixThird===null&&
   document.getElementById('miniBanner').textContent.includes('ELITE')&&
   window.LB.enemies.filter(e=>e.affix).every(e=>e.affixAura&&e.affixIcon)));
 // event arena padang: telegraph -> aktif
 await page.evaluate(()=>{window.LB.startArenaEvent(true);});
 await sleep(350);await shot(`event-meteor-warn-${w}x${h}`);
 check(`event meteor telegraph banner 1 baris ${w}`,await page.evaluate(()=>
   window.LB.arenaEvent&&window.LB.arenaEvent.id==='meteor'&&
   window.LB.arenaEvent.phase==='warn'&&window.LB.meteors.length>=1&&
   document.getElementById('banner').textContent.includes('HUJAN METEOR')&&
   !document.getElementById('banner').querySelector('small')));
 await auditScreen(`event-meteor-warn ${w}x${h}`);
 await sleep(2100);
 await shot(`event-meteor-aktif-${w}x${h}`);
 check(`event meteor aktif ${w}`,await page.evaluate(()=>
   window.LB.arenaEvent&&window.LB.arenaEvent.phase==='active'));
 // pause: baris event + afiks
 await page.click('#pauseBtn');await sleep(650);
 await auditScreen(`pause-arena ${w}x${h}`);await shot(`pause-arena-${w}x${h}`);
 check(`pause event arena + afiks ${w}`,await page.evaluate(()=>{
   const t=document.getElementById('pauseBuild').textContent;
   return t.includes('Event arena')&&t.includes('HUJAN METEOR')&&
     t.includes('Berduri')&&t.includes('Ledak');}));
 await page.click('#resumeBtn');await sleep(500);
 // boss intro: nama besar, ketuk untuk lewati (klik nyata overlay)
 await page.evaluate(()=>{const LB=window.LB;LB.arenaEvent=null;LB.meteors=[];
   LB.spawnBoss();LB.boss.spr.setPosition(LB.player.x+380,LB.player.y);});
 await sleep(800);
 await auditScreen(`boss-intro ${w}x${h}`);await shot(`boss-intro-${w}x${h}`);
 check(`boss intro nama besar ${w}`,await page.evaluate(()=>
   window.LB.bossIntroT>0&&
   document.getElementById('bossIntro').classList.contains('show')&&
   document.getElementById('bossIntroName').textContent.includes('PENJAGA GERHANA')));
 await page.click('#bossIntro');await sleep(600);
 check(`boss intro skip tap ${w}`,await page.evaluate(()=>
   window.LB.bossIntroT===0&&
   !document.getElementById('bossIntro').classList.contains('show')));
 // boss fase 2 di 50%
 await page.evaluate(()=>{const LB=window.LB,b=LB.boss;b.introT=0;
   b.hp=b.maxHp*.51;LB.hurtEnemy(b,b.maxHp*.03,0,0);});
 await sleep(700);
 await auditScreen(`boss-fase2 ${w}x${h}`);await shot(`boss-fase2-${w}x${h}`);
 check(`boss fase2 aura banner bar ${w}`,await page.evaluate(()=>
   window.LB.boss.phase2===true&&!!window.LB.boss.bossAura&&
   document.getElementById('bossname').textContent.includes('FASE 2')&&
   document.getElementById('banner').textContent.includes('FASE 2')));
 await page.evaluate(()=>{window.LB.quitToMenu();});
 await sleep(600);
 // map rawa: kabut + ambience; reruntuhan: zona api + peti (bergantian per viewport)
 const mapId=w===844?'rawa':'reruntuhan';
 await page.evaluate(id=>{Meta.setup.map=id;saveMeta();syncMapUI();},mapId);
 await page.click('#playBtn');await sleep(600);
 await page.click('#toMapBtn');await sleep(600);
 await page.click('#startRunBtn');await sleep(1500);
 await page.evaluate(()=>{const LB=window.LB;LB.xpNext=999999;LB.spawnT=999999;
   LB.startArenaEvent(true);});
 await sleep(700);
 await shot(`event-${mapId}-warn-${w}x${h}`);
 check(`event ${mapId} telegraph ${w}`,await page.evaluate(id=>
   window.LB.arenaEvent&&window.LB.mapAmbience===id&&
   (id==='rawa'?window.LB.arenaEvent.id==='kabut'
              :window.LB.hazards.filter(h=>h.both&&h.arena).length===3),mapId));
 await sleep(2400);
 await shot(`event-${mapId}-aktif-${w}x${h}`);
 check(`event ${mapId} aktif ${w}`,await page.evaluate(id=>
   window.LB.arenaEvent&&window.LB.arenaEvent.phase==='active'&&
   (id==='rawa'?window.LB.arenaFogT>0
              :window.LB.gems.some(g=>g.chest)),mapId));
 await page.evaluate(()=>{window.LB.quitToMenu();
   Meta.setup.map='padang';saveMeta();});
 await sleep(500);
}

// performa kerumunan: 55 musuh + 2 elite afiks + meteor aktif + pendamping
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(`http://127.0.0.1:${port}/?v=21`,{waitUntil:'domcontentloaded'});await sleep(1600);
await page.evaluate(()=>{
 const LB=window.LB;
 Meta.companions={bintang:true};Meta.setup.companion='bintang';Meta.compLv={bintang:3};
 Meta.setup.bekal='none';Meta.setup.support='perisai';Meta.wins=Math.max(Meta.wins,1);
 Meta.setup.challenge='gerombolan';Meta.setup.map='padang';
 Meta.setup.risks={rapat:true,cepat:true,slot:false,nyawa:false};Meta.setup.mode='pekat';saveMeta();
 Settings.reduceFx=false;saveSettings();
 LB.startGame();
 LB.spawnT=999999;LB.eventT=999999;LB.shrineT=999999;LB.bengkelIdx=99;LB.arenaEventT=999999;
 Object.assign(LB.stats,{shots:3,pierce:2,chain:2,frost:2,nova:2,orbit:2,homing:2,sabitFajar:2,hp:99999,maxHp:99999});
 LB.stamps=['bara','ledak','kembar'];LB.awakened=true;
 LB.combined={'cincin-gerhana':true};LB.eclipseForm='cincin-gerhana';LB.eclipseAuraT=0;
 LB.superPassives={crit:true};
 LB.rebuildOrbiters();
 LB.enemies.slice().forEach(e=>LB.destroyEnemyFx(e));
 LB.enemies=[];
 for(let i=0;i<55;i++){const e=LB.spawnEnemy(i%3?'shade':'brute',i%17===0,{quiet:true});
   const a=i/55*Math.PI*2,r=190+(i%5)*46;
   e.spr.setPosition(LB.player.x+Math.cos(a)*r,LB.player.y+Math.sin(a)*r*.78);
   e.hp=999999;e.maxHp=999999;}
 LB.startArenaEvent(true);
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
   enemies:window.LB.enemies.length,comp:!!window.LB.compSpr,
   affix:window.LB.enemies.filter(e=>e.affix).length,
   event:window.LB.arenaEvent?window.LB.arenaEvent.phase:null})));}
const perf=await page.evaluate(()=>({img:window.__perf.img,tween:window.__perf.tween,frames:window.__perf.frames}));
const avg=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
const fr=perf.frames.slice(5).sort((a,b)=>a-b);
console.log('PERF v21:',JSON.stringify({img:perf.img,tween:perf.tween,
 frameAvg:+avg(fr).toFixed(1),frameP50:fr[Math.floor(fr.length/2)],
 childrenAvg:Math.round(avg(samples.map(s=>s.children))),
 musuhAkhir:samples[samples.length-1].enemies,comp:samples[0].comp,
 affix:samples[samples.length-1].affix,event:samples[samples.length-1].event}));
check('alokasi image <=50% v7 (2727)',perf.img<=1363,`img=${perf.img}`);
check('alokasi tween <=50% v7 (2912)',perf.tween<=1456,`tween=${perf.tween}`);
check('pendamping + afiks maks2 di kerumunan',samples.every(s=>s.comp&&s.affix<=2));
await shot('perf-ramai-844x390');
check('nol console error',errors.length===0,errors.slice(0,5).join(' | '));
await browser.close();server.close();
console.log(all?'QC v21 PASS':'QC v21 FAIL');
process.exit(all?0:1);
