import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v20-shots');fs.mkdirSync(shots,{recursive:true});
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
  const hud=document.getElementById('hudLayer');
  if(hud&&hud.style.display!=='none'){
    for(const id of ['supportBtn','bengkelTokenBtn']){
      const sb=document.getElementById(id);
      if(sb&&sb.style.display!=='none'){
        const a=sb.getBoundingClientRect();
        for(const oid of ['dashBtn','specialBtn','adrenWrap','buildTray']){
          if(oid===id)continue;
          const o=document.getElementById(oid).getBoundingClientRect();
          const overlap=a.left<o.right-2&&a.right>o.left+2&&a.top<o.bottom-2&&a.bottom>o.top+2;
          if(overlap)bad.push(`hud:${id} x ${oid}`);
        }
        if(a.left<-1||a.right>innerWidth+1||a.top<-1||a.bottom>innerHeight+1)
          bad.push(`hud:${id} keluar layar`);
      }
    }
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
check('internal >=182 tanpa FAIL',failN===0&&passN>=182);
check('cek v20 internal lulus',/PASS v20 rencana forge/.test(internal)&&
 /PASS v20 bengkel simpan/.test(internal)&&/PASS v20 kartu build/.test(internal)&&
 /PASS v20 tantangan preset/.test(internal)&&/PASS v20 sanitize/.test(internal));

for(const[w,h]of[[844,390],[740,360]]){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(`http://127.0.0.1:${port}/?v=20`,{waitUntil:'domcontentloaded'});await sleep(1400);
 // save v19 sehat tanpa field v20 -> migrasi aditif
 await page.evaluate(()=>{
   localStorage.clear();
   localStorage.setItem('lentera-bintang-meta',JSON.stringify({
     stars:200,wins:2,runs:20,totalKills:1500,totalGems:2000,bestTime:320,bestKills:300,
     collection:{penjaga:true,lentera:true,amber:true},
     equipped:{character:'penjaga',weapon:'lentera',skin:'amber'},
     setup:{skill:'orbit',map:'padang',mode:'normal',attrs:{vit:2,pow:1,agi:1,mag:1},
       risks:{rapat:false,cepat:false,slot:false,nyawa:false},companion:'kunang',
       bekal:'sup',support:'perisai'},
     companions:{kunang:true},bekal:{sup:2,roti:1,teh:1},
     perks:{hp:3,dmg:3,magnet:3},counters:{maps:{padang:true}},
     tutorialDone:true,saveVersion:19}));
   location.reload();});
 await sleep(1800);
 await auditScreen(`title ${w}x${h}`);await shot(`title-${w}x${h}`);
 check(`chip v20 + migrasi v19 ${w}`,await page.evaluate(()=>
   document.querySelector('.versionchip').textContent==='v20'&&
   Meta.saveVersion===20&&Meta.wins===2&&Meta.forgePin===null&&
   Meta.setup.challenge==='none'&&Meta.bekal.sup===2));
 // Koleksi Combine: pin resep klik nyata
 await page.click('#collectionBtn');await sleep(650);
 await page.click('[data-tab="combine"]');await sleep(650);
 await auditScreen(`koleksi-resep ${w}x${h}`);await shot(`koleksi-resep-${w}x${h}`);
 check(`daftar resep ikon pasangan-hasil ${w}`,await page.evaluate(()=>
   document.querySelectorAll('#collGrid [data-recipe]').length===13&&
   document.querySelector('[data-recipe="cincin-gerhana"] .recipeRow').children.length>=5));
 await page.evaluate(()=>document.querySelector('[data-pin-recipe="cincin-gerhana"]')
   .scrollIntoView({block:'center'}));await sleep(350);
 await page.click('[data-pin-recipe="cincin-gerhana"]');await sleep(550);
 await shot(`koleksi-pin-${w}x${h}`);
 check(`pin resep tersimpan ${w}`,await page.evaluate(()=>
   Meta.forgePin==='cincin-gerhana'&&
   document.querySelector('[data-pin-recipe="cincin-gerhana"]').textContent.includes('Terpin')&&
   JSON.parse(localStorage.getItem('lentera-bintang-meta')).forgePin==='cincin-gerhana'));
 await page.click('#collection .closeX');await sleep(500);
 // Pilih Map: tantangan chip klik nyata (Gerombolan)
 await page.click('#playBtn');await sleep(650);
 await page.click('#toMapBtn');await sleep(650);
 await auditScreen(`map-tantangan ${w}x${h}`);await shot(`map-tantangan-${w}x${h}`);
 check(`chip tantangan 4 ${w}`,await page.evaluate(()=>
   document.querySelectorAll('#chalRow .chalChip').length===4));
 await page.click('[data-challenge="gerombolan"]');await sleep(500);
 await auditScreen(`map-gerombolan ${w}x${h}`);await shot(`map-gerombolan-${w}x${h}`);
 check(`footer tantangan gerombolan ${w}`,await page.evaluate(()=>
   Meta.setup.challenge==='gerombolan'&&
   document.getElementById('selectedMapLabel').textContent.includes('Gerombolan Fajar')));
 // Gameplay: penanda kartu level-up (bahan terpin + pasangan dimiliki)
 await page.click('#startRunBtn');await sleep(1600);
 check(`gameplay tantangan aktif ${w}`,await page.evaluate(()=>{
   const LB=window.LB;LB.xpNext=999999;
   return LB.mode==='playing'&&LB.challenge==='gerombolan'&&LB.runBekal==='sup';}));
 await page.evaluate(()=>{
   const LB=window.LB;
   LB.upLevels={orbit:2,frost:2,dmg:1};
   LB.levelPicks=[upgradeById('orbit'),upgradeById('chain'),upgradeById('nova')];
   LB.mode='levelup';LB.renderLevelChoices();LB.levelReadyAt=0;
   showOnlyScreen('levelup');});
 await sleep(650);
 await auditScreen(`levelup-penanda ${w}x${h}`);await shot(`levelup-penanda-${w}x${h}`);
 check(`penanda Forge kartu terpin+pasangan ${w}`,await page.evaluate(()=>
   !!document.querySelector('[data-forge-mark="cincin-gerhana"]')&&
   !!document.querySelector('[data-forge-mark="badai-aurora"]')&&
   document.querySelector('[data-forge-mark="cincin-gerhana"]').textContent.includes('Forge')));
 await page.click('#choices .choice[data-upgrade-id="orbit"]');await sleep(600);
 check(`klik kartu berpenanda jalan ${w}`,await page.evaluate(()=>
   window.LB.mode==='playing'&&window.LB.upLevels.orbit===3));
 // Bengkel: Simpan -> token HUD -> level-up tidak hilang -> buka token -> pakai
 await page.evaluate(()=>{const LB=window.LB;LB.spawnBengkel();LB.openBengkel();});
 await sleep(650);
 await auditScreen(`bengkel-simpan ${w}x${h}`);await shot(`bengkel-simpan-${w}x${h}`);
 check(`tombol Simpan bengkel ${w}`,await page.evaluate(()=>
   window.LB.mode==='bengkel'&&!document.getElementById('bengkelSaveBtn').disabled));
 await page.click('#bengkelSaveBtn');await sleep(600);
 await auditScreen(`token-hud ${w}x${h}`);await shot(`token-hud-${w}x${h}`);
 check(`token bengkel di HUD ${w}`,await page.evaluate(()=>
   window.LB.bengkelToken===true&&window.LB.mode==='playing'&&
   document.getElementById('bengkelTokenBtn').style.display==='flex'));
 await page.evaluate(()=>{const LB=window.LB;LB.xpNext=1;LB.xp=5;LB.gainXp(1);});
 await sleep(1100);
 check(`level-up tampil token tetap ${w}`,await page.evaluate(()=>
   window.LB.mode==='levelup'&&window.LB.bengkelToken===true));
 await page.evaluate(()=>{const LB=window.LB;LB.levelReadyAt=0;LB.xp=0;LB.xpNext=999999;});
 await page.click('#choices .choice');await sleep(650);
 check(`token selamat level-up ${w}`,await page.evaluate(()=>
   window.LB.mode==='playing'&&window.LB.bengkelToken===true&&
   document.getElementById('bengkelTokenBtn').style.display==='flex'));
 await page.click('#bengkelTokenBtn');await sleep(650);
 await shot(`bengkel-dari-token-${w}x${h}`);
 check(`buka bengkel dari token HUD ${w}`,await page.evaluate(()=>
   window.LB.mode==='bengkel'&&document.getElementById('bengkelSaveBtn').disabled));
 await page.click('#bengkelUp .bengkelBtn');await sleep(650);
 check(`token terpakai setelah upgrade ${w}`,await page.evaluate(()=>
   window.LB.bengkelToken===false&&window.LB.mode==='playing'&&
   document.getElementById('bengkelTokenBtn').style.display==='none'));
 // Pause: progres pin + daftar resep + tantangan; pin dari pause klik nyata
 await page.evaluate(()=>{window.LB.upLevels={orbit:5,nova:3};});
 await page.click('#pauseBtn');await sleep(650);
 await auditScreen(`pause-rencana ${w}x${h}`);await shot(`pause-rencana-${w}x${h}`);
 check(`pause progres pin + resep + tantangan ${w}`,await page.evaluate(()=>{
   const t=document.getElementById('pauseBuild').textContent;
   return t.includes('RENCANA FORGE')&&t.includes('Cincin Gerhana')&&
     t.includes('Lv 5/5')&&t.includes('Lv 3/4')&&t.includes('Gerombolan Fajar')&&
     document.querySelectorAll('#pauseBuild [data-pause-pin]').length>=6;}));
 await page.evaluate(()=>document.querySelector('[data-pause-pin="nova-petir"]')
   .scrollIntoView({block:'center'}));await sleep(350);
 await page.click('[data-pause-pin="nova-petir"]');await sleep(550);
 check(`pin dari pause ${w}`,await page.evaluate(()=>
   Meta.forgePin==='nova-petir'&&
   document.getElementById('pauseBuild').textContent.includes('Nova Petir')));
 await page.evaluate(()=>{toggleForgePin('cincin-gerhana');window.LB.syncPauseBuild();});
 await page.click('#resumeBtn');await sleep(500);
 // Results: kartu build lengkap + salin build klik nyata
 await page.evaluate(()=>{
   const LB=window.LB;
   LB.upLevels={orbit:3,nova:2,dmg:4,crit:2};
   LB.combined={'cincin-gerhana':true};LB.stamps=['bara','mata'];
   LB.companionId='kunang';LB.time=300;LB.kills=500;LB.level=20;LB.runStars=10;
   LB.endGame(true);});
 await sleep(1400);
 await page.click('#reward .closeX');await sleep(700);
 await auditScreen(`results-build ${w}x${h}`);await shot(`results-build-${w}x${h}`);
 check(`results kartu build + tantangan + breakdown ${w}`,await page.evaluate(()=>{
   const t=document.getElementById('endExtra').textContent;
   return document.getElementById('endscreen').style.display==='flex'&&
     document.querySelectorAll('#endBuild .buildSlot').length>=8&&
     document.getElementById('endBuild').textContent.includes('Kunang')&&
     document.getElementById('endBuild').textContent.includes('Sup Bintang')&&
     t.includes('Tantangan: Gerombolan Fajar')&&
     document.getElementById('endBreakdown').textContent.includes('Tantangan')&&
     Meta.lastBuild.challenge==='gerombolan'&&Meta.counters.chalGerombolan>=1;}));
 await page.click('#copyBuildBtn');await sleep(700);
 await shot(`results-salin-${w}x${h}`);
 check(`salin build clipboard/fallback ${w}`,await page.evaluate(()=>{
   const fb=document.getElementById('buildTextFallback');
   const btn=document.getElementById('copyBuildBtn').textContent;
   return (window.__lastBuildText||'').includes('Forge: Cincin Gerhana')&&
     (btn.includes('Tersalin')||(fb.style.display==='block'&&fb.value.includes('Aktif:')));}));
 await page.click('#endscreen .closeX');await sleep(550);
 // Koleksi Build Terakhir
 await page.click('#collectionBtn');await sleep(600);
 await page.click('[data-tab="build"]');await sleep(600);
 await auditScreen(`koleksi-build ${w}x${h}`);await shot(`koleksi-build-${w}x${h}`);
 check(`build terakhir di koleksi ${w}`,await page.evaluate(()=>
   document.getElementById('collGrid').textContent.includes('Build Terakhir')&&
   document.getElementById('collGrid').textContent.includes('Cincin Gerhana')&&
   !!document.getElementById('copyLastBuildBtn')));
 await page.click('#copyLastBuildBtn');await sleep(600);
 check(`salin build dari koleksi ${w}`,await page.evaluate(()=>
   (window.__lastBuildText||'').includes('Gerombolan Fajar')));
 await page.click('#collection .closeX');await sleep(450);
 // Tantangan Utama Saja + Tanpa Bekal lewat chip nyata
 await page.click('#playBtn');await sleep(600);
 await page.click('#toMapBtn');await sleep(600);
 await page.click('[data-challenge="utama"]');await sleep(450);
 await page.click('#startRunBtn');await sleep(1500);
 check(`utama saja pool aktif non-khas mati ${w}`,await page.evaluate(()=>{
   const LB=window.LB;LB.xpNext=999999;
   const sig=SIGNATURE_SKILL[LB.stats.kit];
   return LB.challenge==='utama'&&
     LB.levelPool().filter(u=>u.kind==='active').every(u=>u.id===sig);}));
 await page.evaluate(()=>{window.LB.quitToMenu();});
 await sleep(600);
 await page.click('#playBtn');await sleep(600);
 await page.click('#toMapBtn');await sleep(600);
 await page.click('[data-challenge="tanpabekal"]');await sleep(500);
 await auditScreen(`map-tanpabekal ${w}x${h}`);await shot(`map-tanpabekal-${w}x${h}`);
 const stockBefore=await page.evaluate(()=>Meta.bekal.sup);
 await page.click('#startRunBtn');await sleep(1500);
 check(`tanpa bekal stok utuh ${w}`,await page.evaluate(sb=>
   window.LB.challenge==='tanpabekal'&&window.LB.runBekal===null&&
   Meta.bekal.sup===sb,stockBefore));
 await page.evaluate(()=>{window.LB.quitToMenu();
   Meta.setup.challenge='none';saveMeta();});
 await sleep(500);
}

// performa kerumunan: metode alokasi sama v15-v19 + token bengkel tampil
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(`http://127.0.0.1:${port}/?v=20`,{waitUntil:'domcontentloaded'});await sleep(1600);
await page.evaluate(()=>{
 const LB=window.LB;
 Meta.companions={bintang:true};Meta.setup.companion='bintang';Meta.compLv={bintang:3};
 Meta.setup.bekal='none';Meta.setup.support='perisai';Meta.wins=Math.max(Meta.wins,1);
 Meta.setup.challenge='gerombolan';
 Meta.setup.risks={rapat:true,cepat:true,slot:false,nyawa:false};Meta.setup.mode='pekat';saveMeta();
 LB.startGame();
 LB.bengkelToken=true;LB.syncBengkelTokenHud();
 LB.spawnT=999999;LB.eventT=999999;LB.shrineT=999999;LB.bengkelIdx=99;
 Object.assign(LB.stats,{shots:3,pierce:2,chain:2,frost:2,nova:2,orbit:2,homing:2,sabitFajar:2,hp:99999,maxHp:99999});
 LB.stamps=['bara','ledak','kembar'];LB.awakened=true;
 LB.combined={'cincin-gerhana':true};LB.eclipseForm='cincin-gerhana';LB.eclipseAuraT=0;
 LB.superPassives={crit:true};
 LB.rebuildOrbiters();
 LB.enemies.slice().forEach(e=>{e.spr.destroy();if(e.shadow)e.shadow.destroy();if(e.marker)e.marker.destroy();});
 LB.enemies=[];
 for(let i=0;i<55;i++){const e=LB.spawnEnemy(i%3?'shade':'brute',i%17===0);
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
   enemies:window.LB.enemies.length,comp:!!window.LB.compSpr,
   token:document.getElementById('bengkelTokenBtn').style.display})));}
const perf=await page.evaluate(()=>({img:window.__perf.img,tween:window.__perf.tween,frames:window.__perf.frames}));
const avg=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
const fr=perf.frames.slice(5).sort((a,b)=>a-b);
console.log('PERF v20:',JSON.stringify({img:perf.img,tween:perf.tween,
 frameAvg:+avg(fr).toFixed(1),frameP50:fr[Math.floor(fr.length/2)],
 childrenAvg:Math.round(avg(samples.map(s=>s.children))),
 musuhAkhir:samples[samples.length-1].enemies,comp:samples[0].comp}));
check('alokasi image <=50% v7 (2727)',perf.img<=1363,`img=${perf.img}`);
check('alokasi tween <=50% v7 (2912)',perf.tween<=1456,`tween=${perf.tween}`);
check('pendamping + token bengkel di kerumunan',samples.every(s=>s.comp&&s.token==='flex'));
await shot('perf-ramai-844x390');
check('nol console error',errors.length===0,errors.slice(0,5).join(' | '));
await browser.close();server.close();
console.log(all?'QC v20 PASS':'QC v20 FAIL');
process.exit(all?0:1);
