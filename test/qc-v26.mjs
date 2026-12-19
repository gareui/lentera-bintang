import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v26-shots');fs.mkdirSync(shots,{recursive:true});
const MIME={'.js':'text/javascript','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png',
 '.webmanifest':'application/manifest+json','.html':'text/html','.json':'application/json'};
const server=http.createServer((req,res)=>{
 let clean=decodeURIComponent(req.url.split('?')[0]);
 if(clean.startsWith('/lentera-bintang/'))clean=clean.slice('/lentera-bintang'.length);
 else if(clean==='/lentera-bintang')clean='/';
 const p=path.join(root,clean==='/'?'index.html':clean);
 fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end()}else{
  res.writeHead(200,{'Content-Type':MIME[path.extname(p)]||'text/html'});res.end(d)}});});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const base=`http://127.0.0.1:${port}/lentera-bintang/`;
const exe=process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const browser=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu-sandbox','--use-gl=swiftshader']});
const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let all=true;
const check=(name,cond,extra='')=>{console.log(`${cond?'PASS':'FAIL'} ${name} ${extra}`);all&&=!!cond;};
async function shot(name){await page.screenshot({path:path.join(shots,name+'.png')});}
async function auditScreen(name){
 await sleep(300);
 const r=await page.evaluate(()=>{
  const vis=el=>{const s=getComputedStyle(el),b=el.getBoundingClientRect();
   return s.display!=='none'&&s.visibility!=='hidden'&&b.width>0&&b.height>0;};
  const bad=[];
  document.querySelectorAll('.screen').forEach(sc=>{
   if(!vis(sc))return;
   sc.querySelectorAll('button,h1,h2,h3,.card,.hubTab,.menuitem,.mapCard,.choice,.collCard,.rngBtn,.modeBtn,.achCard,.riskBtn,.poolChip,.prepChip,.chalChip,.pinBtn,#nextGoal,#metaBar,.titleFoot,#endBreakdown,#copyBuildBtn,#dailyChip,#saveCode').forEach(el=>{
    if(!vis(el))return;const b=el.getBoundingClientRect();
    let scrollable=false;for(let p=el.parentElement;p&&p!==sc;p=p.parentElement){
      const o=getComputedStyle(p).overflowY;if(o==='auto'||o==='scroll')scrollable=true;}
    if(el.classList.contains('card')&&['auto','scroll'].includes(getComputedStyle(el).overflowY))scrollable=true;
    if(!scrollable&&(b.left<-1||b.right>innerWidth+1||b.top<-1||b.bottom>innerHeight+1))
      bad.push(`${sc.id}:${el.id||el.className}:${Math.round(b.left)},${Math.round(b.top)},${Math.round(b.right)},${Math.round(b.bottom)}`);
   });
  });
  const hud=document.getElementById('hudLayer');
  if(hud&&hud.style.display!=='none'){
   hud.querySelectorAll('#hpwrap,#timerbox,#killbox,#pauseBtn,#fsBtn,#objective,#dashBtn,#specialBtn,#bossbar').forEach(el=>{
    if(!vis(el))return;const b=el.getBoundingClientRect();
    if(b.left<-1||b.right>innerWidth+1||b.top<-1||b.bottom>innerHeight+1)
      bad.push(`hud:${el.id}:${Math.round(b.left)},${Math.round(b.top)},${Math.round(b.right)},${Math.round(b.bottom)}`);
   });
  }
  return {bad:bad.slice(0,12)};
 });
 check(`overflow ${name}`,r.bad.length===0,JSON.stringify(r.bad));
}

/* tes internal */
await page.setViewport({width:1280,height:720});
await page.goto(base+'?test=1',{waitUntil:'load'});await sleep(15000);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
const passN=(internal.match(/PASS/g)||[]).length,failN=(internal.match(/FAIL/g)||[]).length;
console.log(`INTERNAL: ${passN} PASS ${failN} FAIL`);
if(failN)console.log(internal.split('|').filter(x=>x.includes('FAIL')).join('\n'));
check('internal >=207 tanpa FAIL',failN===0&&passN>=207);
check('cek v26 internal lulus',/PASS v26 map puncak/.test(internal)&&
 /PASS v26 kartu kisah/.test(internal)&&/PASS v26 pencapaian puncak/.test(internal));

for(const[w,h]of[[844,390],[740,360]]){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(base+'?v=26',{waitUntil:'load'});await sleep(1200);
 await page.evaluate(()=>{localStorage.clear();location.reload();});
 await sleep(2000);
 check(`title chip v26 ${w}`,await page.evaluate(()=>
   document.querySelector('.versionchip').textContent==='v26'));
 await page.click('#playBtn');await sleep(700);
 await page.click('#toMapBtn');await sleep(700);
 await auditScreen(`map terkunci ${w}x${h}`);await shot(`map-terkunci-${w}x${h}`);
 const locked=await page.evaluate(()=>({
   cards:document.querySelectorAll('.mapCard').length,
   puncakLocked:document.querySelector('.mapCard[data-map="puncak"]').classList.contains('locked'),
   footerVisible:(()=>{const b=document.getElementById('startRunBtn').getBoundingClientRect();
     return b.bottom<=innerHeight+1&&b.top>=0;})(),
   cardWidths:[...document.querySelectorAll('.mapCard')].map(c=>Math.round(c.getBoundingClientRect().width))}));
 check(`4 kartu map, puncak terkunci, footer muat ${w}`,
   locked.cards===4&&locked.puncakLocked&&locked.footerVisible,JSON.stringify(locked));
 await page.click('.mapCard[data-map="puncak"]');await sleep(500);
 check(`klik terkunci ditolak + toast ${w}`,await page.evaluate(()=>
   Meta.setup.map!=='puncak'&&
   document.getElementById('toast').textContent.includes('Puncak Gerhana')));
 /* simulasikan sudah menang Reruntuhan -> terbuka */
 await page.evaluate(()=>{Meta.counters.maps.reruntuhan=true;Meta.wins=1;saveMeta();syncMapUI();});
 await sleep(400);
 await page.click('.mapCard[data-map="puncak"]');await sleep(500);
 await auditScreen(`map terbuka ${w}x${h}`);await shot(`map-terbuka-${w}x${h}`);
 check(`puncak terbuka+terpilih ${w}`,await page.evaluate(()=>
   Meta.setup.map==='puncak'&&
   document.getElementById('selectedMapLabel').textContent.includes('Puncak Gerhana')&&
   document.getElementById('startRunBtn').textContent.includes('PUNCAK GERHANA')));
 await page.click('#startRunBtn');await sleep(1800);
 await auditScreen(`gameplay puncak ${w}x${h}`);await shot(`gameplay-puncak-${w}x${h}`);
 check(`gameplay puncak 9 menit lantai obsidian ${w}`,await page.evaluate(()=>
   window.LB.mode==='playing'&&window.LB.map.id==='puncak'&&RUN_TIME===540&&
   window.LB.groundTex.texture.key==='tekstur-puncak'&&
   window.LB.eliteAt.length===6));
 const tut=await page.evaluate(()=>document.getElementById('tutorial').style.display);
 if(tut==='flex'){await page.click('#tutSkip');await sleep(300);}
 /* event Gerhana Total: telegraph -> aktif gelap */
 await page.evaluate(()=>{window.LB.xpNext=999999;window.LB.startArenaEvent(true);});
 await sleep(2800);
 await shot(`event-gerhana-total-${w}x${h}`);
 check(`event gerhana total aktif gelap+permata ${w}`,await page.evaluate(()=>
   window.LB.eclipseT>0&&window.LB.phaseOverlay.fillAlpha>0.4&&
   window.LB.arenaEvent&&window.LB.arenaEvent.id==='gerhanatotal'));
 /* boss Penjaga Puncak + fase 2 */
 await page.evaluate(()=>{const LB=window.LB;LB.eclipseT=0;LB.arenaEvent=null;
   LB.restorePhaseOverlay();LB.spawnBoss();});
 await sleep(900);await shot(`boss-puncak-${w}x${h}`);
 check(`boss penjaga puncak tampil ${w}`,await page.evaluate(()=>
   !!window.LB.boss&&window.LB.boss.spr.texture.key==='boss-puncak'&&
   document.getElementById('bossname').textContent.includes('PENJAGA PUNCAK')));
 await page.mouse.click(w/2,h/2);await sleep(400); /* lewati intro */
 await page.evaluate(()=>{const LB=window.LB;LB.boss.introT=0;
   LB.boss.hp=LB.boss.maxHp*0.5;LB.hurtEnemy(LB.boss,10,0,0);});
 await sleep(700);await shot(`boss-fase2-${w}x${h}`);
 check(`boss fase 2 ${w}`,await page.evaluate(()=>window.LB.boss.phase2===true&&
   document.getElementById('bossname').textContent.includes('FASE 2')));
 await page.evaluate(()=>window.LB.hurtEnemy(window.LB.boss,999999,0,0));
 await sleep(1200);
 if(await page.evaluate(()=>document.getElementById('reward').style.display!=='none')){
   await page.click('#reward .rewardcard');await sleep(1000);
 }
 await auditScreen(`results puncak ${w}x${h}`);await shot(`results-puncak-${w}x${h}`);
 const res=await page.evaluate(()=>({
   breakdown:document.getElementById('endBreakdown').textContent,
   ach:!!Meta.achievements.puncak1,pw:Meta.counters.puncakWins,
   maps:!!Meta.counters.maps.puncak}));
 check(`results menang puncak ★+4 pencapaian ${w}`,
   res.breakdown.includes('Puncak')&&res.ach&&res.pw>=1&&res.maps,JSON.stringify(res));
 /* Pekat puncak -> pencapaian kedua (sekali di 844) */
 if(w===844){
   await page.evaluate(()=>{Meta.setup.mode='pekat';Meta.setup.map='puncak';saveMeta();
     hideScreens();window.LB.startGame();window.LB.xpNext=999999;});
   await sleep(1400);
   await page.evaluate(()=>{window.LB.spawnBoss();
     window.LB.hurtEnemy(window.LB.boss,999999,0,0);});
   await sleep(1200);
   if(await page.evaluate(()=>document.getElementById('reward').style.display!=='none')){
     await page.click('#reward .rewardcard');await sleep(1000);
   }
   check('menang puncak pekat pencapaian kedua',await page.evaluate(()=>
     !!Meta.achievements.puncakpekat&&Meta.counters.puncakPekatWins>=1&&
     ACHIEVEMENTS.length===31));
   await page.evaluate(()=>{Meta.setup.mode='normal';saveMeta();});
 }
 await page.evaluate(()=>{hideScreens();window.LB.quitToMenu();});
 await sleep(600);
 /* Kartu Kisah Hero: Karakter (tap nama) + Koleksi (tap kartu) */
 await page.evaluate(()=>{Meta.equipped.character='penjaga';Meta.bond.penjaga=350;saveMeta();syncCharacterUI();});
 await page.click('#charHubBtn');await sleep(700);
 await page.click('#sheetName');await sleep(500);
 await auditScreen(`kisah karakter ${w}x${h}`);await shot(`kisah-karakter-${w}x${h}`);
 const kisahState=await page.evaluate(()=>{const t=document.getElementById('sheetDesc').textContent;
   return {open:document.getElementById('sheetDesc').classList.contains('open'),
   hero:Meta.equipped.character,bond:Meta.bond.penjaga,
   kekuatan:t.includes('Kekuatan:'),line3:t.includes('tidak pernah berhenti berjalan'),
   screen:document.getElementById('character').style.display};});
 check(`kisah hero di Karakter Lv5 terbuka ${w}`,
   kisahState.open&&kisahState.kekuatan&&kisahState.line3,
   JSON.stringify(kisahState));
 await page.evaluate(()=>{document.querySelector('#character .closeX').click();});
 await sleep(500);
 await page.click('#collectionBtn');await sleep(700);
 await page.click('#collTabs .hubTab[data-tab="character"]');await sleep(600);
 await page.click('#collGrid .collCard');await sleep(500);
 await auditScreen(`kisah koleksi ${w}x${h}`);await shot(`kisah-koleksi-${w}x${h}`);
 check(`kisah hero di Koleksi tap kartu ${w}`,await page.evaluate(()=>
   document.querySelector('#collGrid .collCard').classList.contains('open')&&
   document.getElementById('collGrid').textContent.includes('Penjaga lentera terakhir')));
 await page.evaluate(()=>{document.querySelector('#collection .closeX').click();});
 await sleep(500);
 /* kisah terkunci bertahap */
 const storyLock=await page.evaluate(()=>{
   Meta.bond.penjaga=0;saveMeta();
   const h=heroStoryHTML('penjaga');
   Meta.bond.penjaga=350;saveMeta();syncCharacterUI();
   return h.includes('Ikatan Lv3')&&h.includes('Ikatan Lv5');});
 check(`kisah terkunci Lv3/Lv5 ${w}`,storyLock);
}

/* Migrasi save v25: menang reruntuhan + puncak terpilih tetap utuh */
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(base+'?v=26',{waitUntil:'load'});await sleep(1000);
await page.evaluate(()=>{localStorage.clear();
 localStorage.setItem('lentera-bintang-meta',JSON.stringify({
  stars:500,wins:4,runs:40,totalKills:4000,tutorialDone:true,saveVersion:25,
  collection:{penjaga:true,lentera:true,amber:true},
  equipped:{character:'penjaga',weapon:'lentera',skin:'amber'},
  setup:{skill:'orbit',map:'puncak',mode:'normal',attrs:{vit:2,pow:1,agi:1,mag:1}},
  counters:{maps:{padang:true,rawa:true,reruntuhan:true},forges:3},
  bond:{penjaga:400}}));
 location.reload();});
await sleep(2000);
const mig=await page.evaluate(()=>({stars:Meta.stars,saveVersion:Meta.saveVersion,
 map:Meta.setup.map,chip:document.querySelector('.versionchip').textContent,
 ach:ACHIEVEMENTS.length}));
check('migrasi save v25 -> v26 puncak utuh',
 mig.stars>=500&&mig.saveVersion===26&&mig.map==='puncak'&&mig.chip==='v26'&&mig.ach===31,
 JSON.stringify(mig));
await shot('migrasi-v25-844x390');

/* SW precache v26 */
const sw=await page.evaluate(async()=>{
 const reg=await navigator.serviceWorker.getRegistration();
 const keys=await caches.keys();let cached=0;
 if(keys.includes('lentera-bintang-v26')){
   const c=await caches.open('lentera-bintang-v26');cached=(await c.keys()).length;}
 return {scope:reg?reg.scope:null,keys,cached};});
check('SW cache v26 precache >=40',sw.keys.includes('lentera-bintang-v26')&&sw.cached>=40,
 JSON.stringify(sw));

/* Performa kerumunan puncak + Gerhana Total aktif */
await page.evaluate(()=>{
 const LB=window.LB;
 Meta.companions={bintang:true};Meta.setup.companion='bintang';Meta.compLv={bintang:3};
 Meta.setup.map='puncak';Meta.setup.mode='pekat';Meta.setup.challenge='gerombolan';
 Meta.setup.risks={rapat:true,cepat:true,slot:false,nyawa:false};saveMeta();
 Settings.reduceFx=false;saveSettings();syncSettingsUI();
 LB.startGame();
 LB.spawnT=999999;LB.eventT=999999;LB.shrineT=999999;LB.bengkelIdx=99;LB.arenaEventT=999999;
 Object.assign(LB.stats,{shots:3,pierce:2,chain:2,frost:2,nova:2,orbit:2,homing:2,sabitFajar:2,hp:99999,maxHp:99999,thorns:70});
 LB.eclipseT=9999;LB.phaseOverlay.setFillStyle(0x05030f,0.46);
 LB.enemies.slice().forEach(e=>LB.destroyEnemyFx(e));LB.enemies=[];
 const types=['shade','warden','summoner','spitter','brute','cultist'];
 for(let i=0;i<55;i++){const e=LB.spawnEnemy(types[i%types.length],i%17===0,{quiet:true});
   const a=i/55*Math.PI*2,r=190+(i%5)*46;
   e.spr.setPosition(LB.player.x+Math.cos(a)*r,LB.player.y+Math.sin(a)*r*.78);
   e.hp=999999;e.maxHp=999999;}
 window.__perf={img:0,tween:0,frames:[]};
 const ai=LB.add.image.bind(LB.add),ta=LB.tweens.add.bind(LB.tweens);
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
   affix:window.LB.enemies.filter(e=>e.affix).length})));}
const perf=await page.evaluate(()=>({img:window.__perf.img,tween:window.__perf.tween,
 frames:window.__perf.frames,bullets:window.LB.bullets.length}));
const fr=perf.frames.slice(5).sort((a,b)=>a-b);
console.log('PERF v26:',JSON.stringify({img:perf.img,tween:perf.tween,
 frameAvg:+(fr.reduce((x,y)=>x+y,0)/Math.max(1,fr.length)).toFixed(1),
 frameP50:fr[Math.floor(fr.length/2)],
 childrenAvg:Math.round(samples.reduce((x,y)=>x+y.children,0)/samples.length),
 musuhAkhir:samples[samples.length-1].enemies,comp:samples[0].comp,
 affix:samples[samples.length-1].affix,bullets:perf.bullets}));
check('alokasi image <=50% v7 (2727)',perf.img<=1363,`img=${perf.img}`);
check('alokasi tween <=50% v7 (2912)',perf.tween<=1456,`tween=${perf.tween}`);
check('pendamping + afiks maks2 di kerumunan puncak',samples.every(s=>s.comp&&s.affix<=2));
await shot('perf-ramai-puncak-844x390');
check('nol console error',errors.length===0,errors.slice(0,5).join(' | '));
await browser.close();server.close();
console.log(all?'QC v26 PASS':'QC v26 FAIL');
process.exit(all?0:1);
