import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v16-shots');fs.mkdirSync(shots,{recursive:true});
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
   sc.querySelectorAll('button,h1,h2,h3,.card,.hubTab,.menuitem,.mapCard,.choice,.collCard,.rngBtn,.modeBtn,.achCard,.riskBtn,#nextGoal,#endBreakdown,.bossChip').forEach(el=>{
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
await page.goto(`http://127.0.0.1:${port}/?test=1`,{waitUntil:'domcontentloaded'});await sleep(11000);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
const passN=(internal.match(/PASS/g)||[]).length,failN=(internal.match(/FAIL/g)||[]).length;
console.log(`INTERNAL: ${passN} PASS ${failN} FAIL`);
if(failN)console.log(internal.split('|').filter(x=>x.includes('FAIL')).join('\n'));
check('internal >=163 tanpa FAIL',failN===0&&passN>=163);
check('cek v16 internal lulus',/PASS v16 sanitize save korup/.test(internal)&&
 /PASS v16 sanitize save lama sehat/.test(internal)&&/PASS v16 crit overflow/.test(internal)&&
 /PASS v16 super pasif/.test(internal)&&/PASS v16 results breakdown/.test(internal)&&
 /PASS v16 UI label/.test(internal)&&/PASS v16 audio cue/.test(internal));

for(const[w,h]of[[844,390],[740,360]]){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(`http://127.0.0.1:${port}/?v=16`,{waitUntil:'domcontentloaded'});await sleep(1400);
 // varian korup A: JSON rusak total -> backup + default aman
 await page.evaluate(()=>{
   localStorage.clear();
   localStorage.setItem('lentera-bintang-meta','{rusak total');
   localStorage.setItem('lentera-bintang-settings','bukan json');
   location.reload();});
 await sleep(1700);
 check(`save korup JSON dibackup + default ${w}`,await page.evaluate(()=>
   localStorage.getItem('lentera-bintang-meta-backup')==='{rusak total'&&
   localStorage.getItem('lentera-bintang-settings-backup')==='bukan json'&&
   Meta.stars===0&&Meta.saveVersion===16&&
   document.querySelector('.versionchip').textContent==='v16'));
 // varian korup B: nilai invalid -> sanitize, progres sah dipertahankan, backup
 await page.evaluate(()=>{
   localStorage.clear();
   localStorage.setItem('lentera-bintang-meta',JSON.stringify({
     stars:-999,wins:3,runs:5,totalKills:700,pity:99,
     perks:{hp:99,dmg:-2},collection:{penjaga:true,lentera:true,amber:true,ksatria:true},
     equipped:{character:'pedang',weapon:'ksatria',skin:'nebula'},
     setup:{map:'mars',skill:'terbang',attrs:{vit:9,pow:9,agi:9,mag:9}},
     lastBuild:{level:3,upgrades:'bukan-array',evolutions:['Combine']}}));
   localStorage.setItem('lentera-bintang-settings',JSON.stringify(
     {music:999,sfx:-5,muted:true,particles:'aneh',sens:999}));
   location.reload();});
 await sleep(1700);
 check(`save invalid disanitize + backup + mute tersimpan ${w}`,await page.evaluate(()=>{
   const attrTotal=Object.values(Meta.setup.attrs).reduce((a,b)=>a+b,0);
   return Meta.stars>=0&&Meta.wins===3&&Meta.totalKills===700&&Meta.pity===9&&
     Meta.perks.hp===3&&Meta.perks.dmg===0&&Meta.equipped.character==='penjaga'&&
     Meta.setup.map==='padang'&&Meta.setup.skill==='orbit'&&attrTotal<=5&&
     Array.isArray(Meta.lastBuild.upgrades)&&Meta.lastBuild.upgrades.length===0&&
     (localStorage.getItem('lentera-bintang-meta-backup')||'').includes('-999')&&
     Settings.music===100&&Settings.sfx===0&&Settings.muted===true&&
     Settings.particles==='medium'&&Settings.sens===140&&Snd.muted===true;}));
 // save lama sehat v15 -> progres utuh
 await page.evaluate(()=>{
   localStorage.clear();
   localStorage.setItem('lentera-bintang-meta',JSON.stringify({
     stars:40,wins:2,runs:9,totalKills:640,totalGems:420,bestTime:300,bestKills:210,
     collection:{penjaga:true,lentera:true,amber:true,tabib:true},
     equipped:{character:'penjaga',weapon:'lentera',skin:'amber'},
     setup:{skill:'orbit',map:'padang',mode:'normal',attrs:{vit:2,pow:1,agi:1,mag:1},
       risks:{rapat:false,cepat:false,slot:false},companion:'kunang'},
     perks:{hp:1,dmg:1},companions:{kunang:true},
     fragments:{'frag-padang-1':true,'frag-padang-2':true,'frag-padang-3':true,'frag-padang-4':true},
     tutorialDone:true}));
   location.reload();});
 await sleep(1700);
 await auditScreen(`title ${w}x${h}`);await shot(`title-${w}x${h}`);
 check(`chip v16 + save sehat utuh + tujuan berikutnya ${w}`,await page.evaluate(()=>
   document.querySelector('.versionchip').textContent==='v16'&&
   Meta.stars>=40&&Object.keys(Meta.fragments).length===4&&Meta.saveVersion===16&&
   document.getElementById('nextGoal').textContent.includes('🎯')));
 // setup: preview tanpa ellipsis, bonus fragmen, hero acak, lantai font
 await page.click('#playBtn');await sleep(650);
 await auditScreen(`setup ${w}x${h}`);await shot(`setup-${w}x${h}`);
 check(`preview stats rapi + bonus fragmen + font >=11.5 ${w}`,await page.evaluate(()=>{
   const spans=[...document.querySelectorAll('#previewStats span')];
   const noEllipsis=spans.every(el=>el.scrollWidth<=el.clientWidth+1);
   const fontOk=parseFloat(getComputedStyle(spans[0]).fontSize)>=11.5&&
     parseFloat(getComputedStyle(document.querySelector('#charOpts .opt small')).fontSize)>=11.5;
   return noEllipsis&&fontOk&&
     document.getElementById('previewStats').textContent.includes('Bonus fragmen');}));
 await page.click('#randomHeroBtn');await sleep(500);
 check(`hero acak terpilih ${w}`,await page.evaluate(()=>
   Meta.equipped.character==='tabib'));
 await shot(`setup-acak-${w}x${h}`);
 // map: chip boss tidak terpotong + mode pekat + risiko rapat/slot
 await page.click('#toMapBtn');await sleep(600);
 await auditScreen(`map ${w}x${h}`);await shot(`map-${w}x${h}`);
 check(`chip boss kartu map utuh ${w}`,await page.evaluate(()=>
   [...document.querySelectorAll('#mapGrid .mapCard')].every(card=>{
     const chip=card.querySelector('.bossChip'),c=card.getBoundingClientRect(),
       b=chip.getBoundingClientRect();
     return chip.textContent.length>3&&b.left>=c.left-1&&b.right<=c.right+1&&
       b.top>=c.top-1&&b.bottom<=c.bottom+1;})));
 await page.click('#modeRow .modeBtn[data-mode="pekat"]');await sleep(350);
 await page.click('#riskRow .riskBtn[data-risk="rapat"]');await sleep(300);
 await page.click('#riskRow .riskBtn[data-risk="slot"]');await sleep(350);
 await page.click('#startRunBtn');await sleep(1500);
 check(`gameplay pekat+risiko ${w}`,await page.evaluate(()=>
   window.LB.mode==='playing'&&window.LB.runMode==='pekat'&&window.LB.passiveCap()===4));
 await page.keyboard.down('d');await sleep(600);await page.keyboard.up('d');
 await shot(`gameplay-${w}x${h}`);
 // banner sub tampil
 await page.evaluate(()=>window.LB.banner('TES BANNER','SUB BANNER TES'));
 await sleep(350);await shot(`banner-${w}x${h}`);
 check(`banner tampilkan sub ${w}`,await page.evaluate(()=>
   document.querySelector('#banner small')?.textContent==='SUB BANNER TES'));
 // level-up: label X skip+heal, klik nyata
 await page.evaluate(()=>{const LB=window.LB;
   LB.stats.hp=LB.stats.maxHp-50;LB.levelUp();});
 await sleep(800);
 await auditScreen(`levelup ${w}x${h}`);await shot(`levelup-${w}x${h}`);
 check(`label X level-up ${w}`,await page.evaluate(()=>
   document.querySelector('#levelup .closeX').textContent.includes('Lewati')&&
   document.querySelector('#levelup .closeX').textContent.includes('♥+15')));
 const hpBefore=await page.evaluate(()=>window.LB.stats.hp);
 await page.click('#levelup .closeX');await sleep(500);
 check(`skip level-up heal +15 ${w}`,await page.evaluate((hp0)=>
   window.LB.mode==='playing'&&window.LB.stats.hp>=hp0+14,hpBefore));
 // pause: tombol Lanjut primer + ducking, klik nyata
 await page.evaluate(()=>window.LB.pauseGame());await sleep(550);
 await auditScreen(`pause ${w}x${h}`);await shot(`pause-${w}x${h}`);
 check(`pause Lanjut primer + ducking ${w}`,await page.evaluate(()=>{
   const b=document.getElementById('resumeBtn').getBoundingClientRect();
   return b.top>=0&&b.bottom<=innerHeight&&Snd.ducked===true;}));
 await page.click('#resumeBtn');await sleep(450);
 check(`klik Lanjut resume ${w}`,await page.evaluate(()=>
   window.LB.mode==='playing'&&Snd.ducked===false));
 // crit overflow + super pasif + boss -> peti -> results breakdown
 await page.evaluate(()=>{
   const LB=window.LB;
   LB.stats.crit=1.2;LB.upLevels={crit:5};
   LB.runStars=7;LB.runElites=2;LB.runForges=1;LB.runStamps=3;
   LB.gemsCollected=44;LB.time=100;LB.kills=50;
   Meta.bestTime=112;Meta.bestKills=54;
   window.__origRandom=Math.random;Math.random=()=>0.01;
   LB.spawnBoss();LB.hurtEnemy(LB.boss,999999,0,0);});
 await sleep(1700);
 await page.evaluate(()=>{Math.random=window.__origRandom;});
 const rewardVis=await page.evaluate(()=>
   document.getElementById('reward').style.display==='flex');
 check(`peti boss terbuka ${w}`,rewardVis);
 if(rewardVis){
   await auditScreen(`reward ${w}x${h}`);await shot(`reward-${w}x${h}`);
   check(`peti tawarkan Super pasif mahkota + label X ${w}`,await page.evaluate(()=>
     document.getElementById('rewardChoices').textContent.includes('Super')&&
     document.getElementById('rewardChoices').textContent.includes('♛')&&
     document.querySelector('#reward .closeX').textContent.includes('★+6')));
   await page.evaluate(()=>{[...document.querySelectorAll('#rewardChoices .rewardcard')]
     .find(b=>b.textContent.includes('Super')).click();});
   await sleep(700);
 }
 await auditScreen(`results ${w}x${h}`);await shot(`results-${w}x${h}`);
 check(`results breakdown bond stat near-miss super ${w}`,await page.evaluate(()=>{
   const LB=window.LB,b=LB.starBreakdown;
   const bd=document.getElementById('endBreakdown').textContent;
   const extra=document.getElementById('endExtra').textContent;
   return document.getElementById('endscreen').style.display==='flex'&&
     b&&b.run+b.win+b.pekat+b.risiko===b.total&&bd.includes('Pekat')&&
     bd.includes('Risiko')&&bd.includes('★ +'+b.total)&&
     document.getElementById('endBond').innerHTML.includes('bondBar')&&
     extra.includes('Permata 44')&&extra.includes('Elite 2')&&
     extra.includes('Nyaris rekor')&&extra.includes('♛ Super:')&&
     Math.abs(critOverflowMul(1.2)-1.1)<1e-9;}));
 // tombol Toko dari results -> kembali ke results
 await page.click('#endShopBtn');await sleep(550);
 check(`toko dari results ${w}`,await page.evaluate(()=>
   document.getElementById('shop').style.display==='flex'));
 await page.click('#shop .closeX');await sleep(500);
 check(`tutup toko kembali results ${w}`,await page.evaluate(()=>
   document.getElementById('endscreen').style.display==='flex'));
 // ulang setup sama 1 ketuk
 await page.click('#retryBtn');await sleep(1500);
 check(`ulang setup sama 1 ketuk ${w}`,await page.evaluate(()=>
   window.LB.mode==='playing'&&window.LB.runMode==='pekat'&&
   window.LB.risks.rapat===true&&window.LB.risks.slot===true));
 // pencapaian belum selesai terdekat di atas
 await page.evaluate(()=>window.LB.quitToMenu());await sleep(500);
 await page.click('#shopHubBtn');await sleep(500);
 await page.click('#tabAch');await sleep(550);
 await auditScreen(`pencapaian ${w}x${h}`);await shot(`pencapaian-${w}x${h}`);
 check(`pencapaian belum selesai di atas ${w}`,await page.evaluate(()=>{
   const cards=[...document.querySelectorAll('#shopAchGrid .achCard')].slice(1);
   const firstDone=cards.findIndex(c=>c.classList.contains('done'));
   const lastOpen=cards.map((c,i)=>c.classList.contains('done')?-1:i)
     .reduce((a,b)=>Math.max(a,b),-1);
   return cards.length>5&&(firstDone===-1||lastOpen<firstDone);}));
 // audio cue + kompresor + visibility handler
 check(`audio cue kompresor visibility ${w}`,await page.evaluate(()=>{
   Snd.init();
   return !!Snd.comp&&['cardPick','uiClick','uiBack','achievement','ult',
     'eliteKill','critHit','denied','handleVisibility']
     .every(k=>typeof Snd[k]==='function');}));
}

// performa kerumunan: metode alokasi sama v15
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(`http://127.0.0.1:${port}/?v=16`,{waitUntil:'domcontentloaded'});await sleep(1600);
await page.evaluate(()=>{
 const LB=window.LB;
 Meta.companions={bintang:true};Meta.setup.companion='bintang';
 Meta.setup.risks={rapat:true,cepat:true,slot:false};Meta.setup.mode='pekat';saveMeta();
 LB.startGame();
 LB.spawnT=999999;LB.eventT=999999;LB.shrineT=999999;LB.bengkelIdx=99;
 Object.assign(LB.stats,{shots:3,pierce:2,chain:2,frost:2,nova:2,orbit:2,homing:2,hp:99999,maxHp:99999});
 LB.stamps=['bara','ledak','kembar'];LB.awakened=true;
 LB.combined={'cincin-gerhana':true};LB.eclipseForm='cincin-gerhana';LB.eclipseAuraT=0;
 LB.superPassives={crit:true};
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
   enemies:window.LB.enemies.length,comp:!!window.LB.compSpr})));}
const perf=await page.evaluate(()=>({img:window.__perf.img,tween:window.__perf.tween,frames:window.__perf.frames}));
const avg=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
const fr=perf.frames.slice(5).sort((a,b)=>a-b);
console.log('PERF v16:',JSON.stringify({img:perf.img,tween:perf.tween,
 frameAvg:+avg(fr).toFixed(1),frameP50:fr[Math.floor(fr.length/2)],
 childrenAvg:Math.round(avg(samples.map(s=>s.children))),
 musuhAkhir:samples[samples.length-1].enemies,comp:samples[0].comp}));
check('alokasi image <=50% v7 (2727)',perf.img<=1363,`img=${perf.img}`);
check('alokasi tween <=50% v7 (2912)',perf.tween<=1456,`tween=${perf.tween}`);
check('pendamping aktif di kerumunan',samples.every(s=>s.comp));
await shot('perf-ramai-844x390');
check('nol console error',errors.length===0,errors.slice(0,5).join(' | '));
await browser.close();server.close();
console.log(all?'QC v16 PASS':'QC v16 FAIL');
process.exit(all?0:1);
