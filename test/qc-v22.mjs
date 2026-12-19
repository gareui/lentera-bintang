import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v22-shots');fs.mkdirSync(shots,{recursive:true});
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
  return {bad:bad.slice(0,12)};
 });
 check(`overflow ${name}`,r.bad.length===0,JSON.stringify(r.bad));
}

// tes internal
await page.setViewport({width:1280,height:720});
await page.goto(`http://127.0.0.1:${port}/?test=1`,{waitUntil:'domcontentloaded'});await sleep(14000);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
const passN=(internal.match(/PASS/g)||[]).length,failN=(internal.match(/FAIL/g)||[]).length;
console.log(`INTERNAL: ${passN} PASS ${failN} FAIL`);
if(failN)console.log(internal.split('|').filter(x=>x.includes('FAIL')).join('\n'));
check('internal >=194 tanpa FAIL',failN===0&&passN>=194);
check('cek v22 internal lulus',/PASS v22 duri/.test(internal)&&
 /PASS v22 XP fraksional/.test(internal)&&/PASS v22 combine bahan/.test(internal)&&
 /PASS v22 depth VFX/.test(internal)&&/PASS v22 balance elite/.test(internal)&&
 /PASS v22 audio intensitas/.test(internal));

for(const[w,h]of[[844,390],[740,360]]){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(`http://127.0.0.1:${port}/?v=22`,{waitUntil:'domcontentloaded'});await sleep(1400);
 // save v21 sehat -> migrasi aditif ke v22
 await page.evaluate(()=>{
   localStorage.clear();
   localStorage.setItem('lentera-bintang-meta',JSON.stringify({
     stars:300,wins:4,runs:30,totalKills:2400,totalGems:2600,bestTime:340,bestKills:360,
     collection:{penjaga:true,ksatria:true,lentera:true,amber:true},
     equipped:{character:'ksatria',weapon:'pedang',skin:'amber'},
     setup:{skill:'orbit',map:'padang',mode:'pekat',challenge:'none',
       attrs:{vit:2,pow:1,agi:1,mag:1},
       risks:{rapat:false,cepat:false,slot:false,nyawa:false},companion:'kunang',
       bekal:'sup',support:'perisai'},
     companions:{kunang:true},bekal:{sup:2,roti:1,teh:1},forgePin:'cincin-gerhana',
     perks:{hp:3,dmg:3,magnet:3},
     counters:{maps:{padang:true},affixKills:5,arenaEvents:4,bossPhase2:2},
     tutorialDone:true,saveVersion:21}));
   location.reload();});
 await sleep(1800);
 await auditScreen(`title ${w}x${h}`);await shot(`title-${w}x${h}`);
 check(`chip v22 + migrasi v21 ${w}`,await page.evaluate(()=>
   document.querySelector('.versionchip').textContent==='v22'&&
   Meta.saveVersion===22&&Meta.wins===4&&Meta.stars>=300&&
   Meta.counters.affixKills===5&&Meta.equipped.character==='ksatria'));
 // Pengaturan: volume musik/SFX terpisah, klik/geser nyata, tersimpan
 await page.click('#settingsBtn');await sleep(650);
 await auditScreen(`settings ${w}x${h}`);await shot(`settings-${w}x${h}`);
 await page.evaluate(()=>{
   const m=document.getElementById('setMusic'),s=document.getElementById('setSfx');
   m.value=25;m.dispatchEvent(new Event('input',{bubbles:true}));
   s.value=70;s.dispatchEvent(new Event('input',{bubbles:true}));});
 await sleep(450);
 check(`volume musik/SFX terpisah tersimpan ${w}`,await page.evaluate(()=>{
   const saved=JSON.parse(localStorage.getItem('lentera-bintang-settings'));
   return Settings.music===25&&Settings.sfx===70&&saved.music===25&&saved.sfx===70;}));
 await page.reload({waitUntil:'domcontentloaded'});await sleep(1700);
 check(`volume persisten reload ${w}`,await page.evaluate(()=>
   Settings.music===25&&Settings.sfx===70));
 await page.evaluate(()=>{
   const m=document.getElementById('setMusic'),s=document.getElementById('setSfx');
   if(m){m.value=55;m.dispatchEvent(new Event('input',{bubbles:true}));}
   if(s){s.value=80;s.dispatchEvent(new Event('input',{bubbles:true}));}});
 // Gameplay Ksatria Pekat: dash klik nyata (dulu crash), duri, depth selatan
 await page.click('#playBtn');await sleep(600);
 await page.click('#toMapBtn');await sleep(600);
 await auditScreen(`map ${w}x${h}`);await shot(`map-${w}x${h}`);
 await page.click('#startRunBtn');await sleep(1500);
 check(`gameplay ksatria pekat ${w}`,await page.evaluate(()=>{
   const LB=window.LB;LB.xpNext=999999;LB.spawnT=999999;
   LB.stats.hp=9999;LB.stats.maxHp=9999;LB.stats.thorns=14;
   return LB.mode==='playing'&&LB.stats.kit==='ksatria'&&LB.runMode==='pekat';}));
 await page.click('#dashBtn');await sleep(600);
 await shot(`dash-ksatria-${w}x${h}`);
 check(`dash ksatria klik nyata tanpa crash ${w}`,await page.evaluate(()=>
   window.LB.mode==='playing'&&window.LB.hazards.some(x=>x.friendly)));
 // depth di selatan arena + telegraph charger
 await page.evaluate(()=>{
   const LB=window.LB;
   LB.player.setPosition(1800,1900);LB.syncDepths(true);
   LB.slashFx(1800,1900,0,0xffd166,1.6);
   LB.ringFx(1800,1900,0xffd166,150,900,.95);
   const e=LB.spawnEnemy('charger',false,{noAffix:true});
   e.spr.setPosition(1980,1900);e.hp=99999;e.maxHp=99999;
   LB.telegraphFx(e);window.__teleDepth=e.teleFx.depth;
   window.__sprDepth=LB.player.depth;});
 await sleep(350);await shot(`depth-selatan-${w}x${h}`);
 check(`depth telegraph di atas sprite selatan ${w}`,await page.evaluate(()=>
   window.__teleDepth>window.__sprDepth&&
   window.LB.textures.get('hero-ksatria').source[0].scaleMode===1&&
   window.LB.textures.get('tekstur-padang').source[0].scaleMode===0));
 // XP fraksional + combine bahan keluar pool + eclipse untung
 check(`XP fraksional + combine/eclipse ${w}`,await page.evaluate(()=>{
   const LB=window.LB;LB.xp=0;LB.xpNext=999999;
   for(let i=0;i<10;i++)LB.gainXp(1);
   const xpOk=Math.abs(LB.xp-10*1.15*1.15)<0.02; // pekat x sup, gabung sekali
   LB.upLevels.chain=4;LB.upLevels.frost=4;
   LB.chooseCombine(combineById('badai-aurora'));
   const pool=LB.levelPool().map(u=>u.id);
   const combOk=!pool.includes('chain')&&!pool.includes('frost');
   LB.combined['nova-petir']=true;LB.upLevels.dmg=5;
   for(let i=0;i<5;i++)upgradeById('dmg').apply(LB.stats);
   const dmg0=LB.stats.dmg;LB.chooseEclipse('nova-petir');
   return xpOk&&combOk&&LB.stats.dmg>dmg0&&!LB.levelPool().some(u=>u.id==='dmg');}));
 // boss Pekat lebih kuat + add tetesan tanpa XP
 await page.evaluate(()=>{const LB=window.LB;LB.spawnBoss();
   LB.boss.spr.setPosition(LB.player.x+380,LB.player.y);});
 await sleep(700);await shot(`boss-pekat-${w}x${h}`);
 check(`boss pekat HP+15% dmg29 ${w}`,await page.evaluate(()=>
   window.LB.boss.maxHp===Math.round(3100*1.15)&&window.LB.boss.dmg===29));
 await page.click('#bossIntro');await sleep(400);
 check(`add boss tetesan tanpa XP ${w}`,await page.evaluate(async()=>{
   const LB=window.LB;LB.boss.introT=0;
   const n0=LB.enemies.length;LB._bossAddT=0;LB.update(0,16.7);
   const add=LB.enemies[LB.enemies.length-1];
   return LB.enemies.length<=n0+1&&(LB.enemies.length===n0||add.xp===0);}));
 // cue rarity gacha + peti (tangkap panggilan Snd.rarity)
 check(`cue rarity gacha/peti ${w}`,await page.evaluate(()=>{
   const calls=[];const orig=Snd.rarity;Snd.rarity=r=>calls.push(r);
   Meta.stars=200;saveMeta();doGacha(1);
   const gachaOk=calls.length===1&&['LANGKA','EPIC','LEGENDARIS'].includes(calls[0]);
   window.LB.earnedStars=10;window.LB.openRewardChest();
   const chestOk=calls.length===2&&['LANGKA','EPIC','LEGENDARIS'].includes(calls[1]);
   Snd.rarity=orig;
   return gachaOk&&chestOk;}));
 await sleep(500);await auditScreen(`peti-boss ${w}x${h}`);await shot(`peti-boss-${w}x${h}`);
 await page.evaluate(()=>{hideScreens();window.LB.quitToMenu();
   Meta.setup.map='padang';Meta.setup.mode='normal';saveMeta();});
 await sleep(500);
}

// performa kerumunan: 55 musuh + 2 elite afiks + pendamping (floor v21)
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(`http://127.0.0.1:${port}/?v=22`,{waitUntil:'domcontentloaded'});await sleep(1600);
await page.evaluate(()=>{
 const LB=window.LB;
 Meta.companions={bintang:true};Meta.setup.companion='bintang';Meta.compLv={bintang:3};
 Meta.setup.bekal='none';Meta.setup.support='perisai';Meta.wins=Math.max(Meta.wins,1);
 Meta.setup.challenge='gerombolan';Meta.setup.map='padang';
 Meta.setup.risks={rapat:true,cepat:true,slot:false,nyawa:false};Meta.setup.mode='pekat';saveMeta();
 Settings.reduceFx=false;saveSettings();
 LB.startGame();
 LB.spawnT=999999;LB.eventT=999999;LB.shrineT=999999;LB.bengkelIdx=99;LB.arenaEventT=999999;
 Object.assign(LB.stats,{shots:3,pierce:2,chain:2,frost:2,nova:2,orbit:2,homing:2,sabitFajar:2,hp:99999,maxHp:99999,thorns:70});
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
   affix:window.LB.enemies.filter(e=>e.affix).length})));}
const perf=await page.evaluate(()=>({img:window.__perf.img,tween:window.__perf.tween,frames:window.__perf.frames}));
const avg=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
const fr=perf.frames.slice(5).sort((a,b)=>a-b);
console.log('PERF v22:',JSON.stringify({img:perf.img,tween:perf.tween,
 frameAvg:+avg(fr).toFixed(1),frameP50:fr[Math.floor(fr.length/2)],
 childrenAvg:Math.round(avg(samples.map(s=>s.children))),
 musuhAkhir:samples[samples.length-1].enemies,comp:samples[0].comp,
 affix:samples[samples.length-1].affix}));
check('alokasi image <=50% v7 (2727)',perf.img<=1363,`img=${perf.img}`);
check('alokasi tween <=50% v7 (2912)',perf.tween<=1456,`tween=${perf.tween}`);
check('pendamping + afiks maks2 di kerumunan',samples.every(s=>s.comp&&s.affix<=2));
await shot('perf-ramai-844x390');
check('nol console error',errors.length===0,errors.slice(0,5).join(' | '));
await browser.close();server.close();
console.log(all?'QC v22 PASS':'QC v22 FAIL');
process.exit(all?0:1);
