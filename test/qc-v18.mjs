import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v18-shots');fs.mkdirSync(shots,{recursive:true});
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
   sc.querySelectorAll('button,h1,h2,h3,.card,.hubTab,.menuitem,.mapCard,.choice,.collCard,.rngBtn,.modeBtn,.achCard,.riskBtn,.poolChip,.poolInfo,#nextGoal,#endBreakdown,.bossChip,.recordChip').forEach(el=>{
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
await page.goto(`http://127.0.0.1:${port}/?test=1`,{waitUntil:'domcontentloaded'});await sleep(12000);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
const passN=(internal.match(/PASS/g)||[]).length,failN=(internal.match(/FAIL/g)||[]).length;
console.log(`INTERNAL: ${passN} PASS ${failN} FAIL`);
if(failN)console.log(internal.split('|').filter(x=>x.includes('FAIL')).join('\n'));
check('internal >=172 tanpa FAIL',failN===0&&passN>=172);
check('cek v18 internal lulus',/PASS v18 lomba fajar/.test(internal)&&
 /PASS v18 nyawa satu/.test(internal)&&/PASS v18 tanpa akhir dinding/.test(internal)&&
 /PASS v18 pencapaian baru pool/.test(internal)&&/PASS v18 sanitize records/.test(internal));

const SEEN=['orbit','nova','chain','frost','multi','pierce','dmg','rate','speed','magnet','hp','dash','crit','regen','thorns','leech','exec','homing','swamp','clone','tower','echo','twin','firechain'];
for(const[w,h]of[[844,390],[740,360]]){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(`http://127.0.0.1:${port}/?v=18`,{waitUntil:'domcontentloaded'});await sleep(1400);
 // save v17 sehat: sudah menang (fajar terbuka), endlessBest+bestLevel
 // memenuhi pencapaian pool baru -> retroaktif saat load v18
 await page.evaluate((seen)=>{
   localStorage.clear();
   const seenSkills={};seen.forEach(id=>seenSkills[id]=true);
   localStorage.setItem('lentera-bintang-meta',JSON.stringify({
     stars:80,wins:2,runs:12,totalKills:900,totalGems:600,bestTime:300,bestKills:210,
     collection:{penjaga:true,lentera:true,amber:true,tabib:true},
     equipped:{character:'penjaga',weapon:'lentera',skin:'amber'},
     setup:{skill:'orbit',map:'padang',mode:'normal',attrs:{vit:2,pow:1,agi:1,mag:1},
       risks:{rapat:false,cepat:false,slot:false},companion:'none'},
     perks:{hp:2,dmg:2,reroll:1},ranks:{penjaga:3},bond:{penjaga:800},
     counters:{endlessBest:200,bestLevel:31,maps:{padang:true}},
     seenSkills,tutorialDone:true,saveVersion:17}));
   location.reload();},SEEN);
 await sleep(1800);
 await auditScreen(`title ${w}x${h}`);await shot(`title-${w}x${h}`);
 check(`chip v18 + migrasi v17 + pool retroaktif ${w}`,await page.evaluate(()=>
   document.querySelector('.versionchip').textContent==='v18'&&
   Meta.saveVersion===18&&Meta.wins===2&&Meta.bestTime===300&&
   Meta.achievements.endless180===true&&Meta.achievements.level30===true&&
   Meta.records&&typeof Meta.records==='object'));
 // Koleksi: skill pool baru terbaca + customize pool klik nyata
 await page.click('#collectionBtn');await sleep(650);
 await auditScreen(`koleksi-aktif ${w}x${h}`);await shot(`koleksi-aktif-${w}x${h}`);
 check(`sabit fajar di koleksi aktif ${w}`,await page.evaluate(()=>{
   const card=document.querySelector('[data-pool-card="sabitfajar"]');
   return !!card&&card.textContent.includes('Sabit Fajar')&&
     card.textContent.includes('Pool pencapaian');}));
 await page.evaluate(()=>document.querySelector('[data-pool-toggle="sabitfajar"]')
   .scrollIntoView({block:'center'}));await sleep(300);
 await page.click('[data-pool-toggle="sabitfajar"]');await sleep(400);
 check(`ban sabit fajar dari koleksi ${w}`,await page.evaluate(()=>
   Meta.poolBan.sabitfajar===true));
 await page.click('[data-pool-toggle="sabitfajar"]');await sleep(400);
 check(`unban sabit fajar ${w}`,await page.evaluate(()=>
   !Meta.poolBan.sabitfajar));
 await page.click('#collTabs .hubTab[data-tab="passive"]');await sleep(500);
 await shot(`koleksi-pasif-${w}x${h}`);
 check(`langkah fajar di koleksi pasif ${w}`,await page.evaluate(()=>{
   const card=document.querySelector('[data-pool-card="langkahfajar"]');
   return !!card&&card.textContent.includes('Langkah Fajar');}));
 await page.click('#collTabs .hubTab[data-tab="ach"]');await sleep(550);
 await auditScreen(`pencapaian ${w}x${h}`);await shot(`pencapaian-${w}x${h}`);
 check(`26 pencapaian + 6 baru terbaca ${w}`,await page.evaluate(()=>{
   const t=document.getElementById('collGrid').textContent;
   return t.includes('/26 pencapaian')&&t.includes('Fajar Terkejar')&&
     t.includes('Satu Nyawa')&&t.includes('Gerhana Kilat');}));
 await page.click('#collection .closeX');await sleep(500);
 // Pilih Map: Lomba Fajar + Nyawa Satu klik nyata
 await page.click('#playBtn');await sleep(600);
 await page.click('#toMapBtn');await sleep(600);
 await auditScreen(`map ${w}x${h}`);await shot(`map-${w}x${h}`);
 check(`4 mode + 4 risiko + rekor kartu ${w}`,await page.evaluate(()=>
   document.querySelectorAll('#modeRow .modeBtn').length===4&&
   document.querySelectorAll('#riskRow .riskBtn').length===4&&
   document.querySelectorAll('#mapGrid .recordChip').length===3&&
   document.getElementById('selectedMapLabel').textContent.includes('lama ◷')));
 await page.click('[data-mode="fajar"]');await sleep(450);
 await page.click('[data-risk="nyawa"]');await sleep(450);
 await auditScreen(`map-fajar-nyawa ${w}x${h}`);await shot(`map-fajar-nyawa-${w}x${h}`);
 check(`footer fajar + nyawa satu + rekor ${w}`,await page.evaluate(()=>{
   const foot=document.getElementById('selectedMapLabel').textContent;
   return Meta.setup.mode==='fajar'&&Meta.setup.risks.nyawa===true&&
     foot.includes('Lomba Fajar')&&foot.includes('Nyawa Satu')&&foot.includes('🏆')&&
     document.getElementById('modeDesc').textContent.includes('1.000');}));
 await page.click('#startRunBtn');await sleep(1600);
 check(`gameplay fajar hp1 meta netral hud 1000 ${w}`,await page.evaluate(()=>{
   const LB=window.LB;LB.xpNext=999999;
   return LB.mode==='playing'&&LB.fajar===true&&LB.stats.hp===1&&
     LB.stats.maxHp===1&&LB.rerolls===2&&LB.stampCap===3&&
     document.getElementById('kills').textContent.includes('/1.000')&&
     document.getElementById('hptext').textContent==='1/1';}));
 await page.keyboard.down('d');await sleep(500);await page.keyboard.up('d');
 await shot(`gameplay-fajar-${w}x${h}`);
 // heal jadi bintang kecil (hati nyata di tanah)
 const healOk=await page.evaluate(async()=>{
   const LB=window.LB,rs0=LB.runStars;
   LB.dropHeart(LB.player.x,LB.player.y);
   await new Promise(r=>setTimeout(r,700));
   return LB.stats.hp===1&&LB.runStars>=rs0+2;});
 check(`hati jadi bintang kecil ${w}`,healOk);
 // pause klik nyata
 await page.click('#pauseBtn');await sleep(600);
 await auditScreen(`pause-fajar ${w}x${h}`);await shot(`pause-fajar-${w}x${h}`);
 check(`pause fajar + nyawa satu jelas ${w}`,await page.evaluate(()=>{
   const t=document.getElementById('pauseBuild').textContent;
   return t.includes('Lomba Fajar')&&t.includes('Nyawa Satu')&&t.includes('meta netral');}));
 await page.click('#resumeBtn');await sleep(450);
 // menang 1000 kill -> results rekor + bintang
 await page.evaluate(()=>{const LB=window.LB;LB.kills=999;LB.time=321.4;
   const e=LB.spawnEnemy('shade',false);
   e.spr.setPosition(LB.player.x+320,LB.player.y);LB.killEnemy(e);});
 await sleep(1300);
 await auditScreen(`results-fajar ${w}x${h}`);await shot(`results-fajar-${w}x${h}`);
 check(`results fajar rekor per map + breakdown ${w}`,await page.evaluate(()=>
   document.getElementById('endscreen').style.display==='flex'&&
   document.getElementById('endTag').textContent.includes('1.000 kill')&&
   document.getElementById('endExtra').textContent.includes('Nyawa Satu')&&
   Meta.records.fajar.padang.time===321.4&&
   document.getElementById('endBreakdown').textContent.includes('★')));
 await page.click('#endscreen .closeX');await sleep(600);
 // Tanpa Akhir: dinding Penjaga Gerhana + skor breakdown
 await page.click('#playBtn');await sleep(550);
 await page.click('#toMapBtn');await sleep(550);
 await page.click('[data-mode="endless"]');await sleep(400);
 await page.click('[data-risk="nyawa"]');await sleep(400); // matikan nyawa
 await page.click('#startRunBtn');await sleep(1400);
 await page.evaluate(()=>{const LB=window.LB;LB.xpNext=999999;
   LB.stats.hp=99999;LB.stats.maxHp=99999;LB.startEndless();
   LB.time=LB.endlessAt+181;LB.nextWallAt=LB.time;});
 await sleep(1100);
 await shot(`endless-wall-${w}x${h}`);
 check(`dinding penjaga gerhana elite ${w}`,await page.evaluate(()=>{
   const LB=window.LB,wall=LB.enemies.filter(e=>e.wall);
   return LB.endless===true&&wall.length>=2&&wall.every(e=>e.elite)&&LB.wallTier===1;}));
 await page.evaluate(()=>{const LB=window.LB;LB.endlessKills=40;LB.wallKills=3;
   LB.time=LB.endlessAt+200;LB.endGame(false);});
 await sleep(1300);
 await auditScreen(`results-endless ${w}x${h}`);await shot(`results-endless-${w}x${h}`);
 check(`results endless skor breakdown + rekor ${w}`,await page.evaluate(()=>{
   const t=document.getElementById('endExtra').textContent;
   return t.includes('Skor: waktu 200')&&t.includes('Penjaga Gerhana 3×50=150')&&
     Meta.records.endless.padang.score===750&&Meta.records.endless.padang.sec===200;}));
 await page.click('#endscreen .closeX');await sleep(550);
 // Lomba Fajar terkunci bila belum menang: klik ditolak
 await page.evaluate(()=>{Meta.wins=0;Meta.setup.mode='normal';saveMeta();
   openMapSelect();});
 await sleep(550);
 await page.click('[data-mode="fajar"]');await sleep(450);
 await shot(`map-fajar-terkunci-${w}x${h}`);
 check(`fajar terkunci sebelum menang ${w}`,await page.evaluate(()=>
   Meta.setup.mode==='normal'&&
   document.querySelector('[data-mode="fajar"]').classList.contains('locked')));
 await page.evaluate(()=>{Meta.wins=2;saveMeta();syncMapUI();});
}

// performa kerumunan: metode alokasi sama v15-v17
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(`http://127.0.0.1:${port}/?v=18`,{waitUntil:'domcontentloaded'});await sleep(1600);
await page.evaluate(()=>{
 const LB=window.LB;
 Meta.companions={bintang:true};Meta.setup.companion='bintang';
 Meta.setup.risks={rapat:true,cepat:true,slot:false,nyawa:false};Meta.setup.mode='pekat';saveMeta();
 LB.startGame();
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
   enemies:window.LB.enemies.length,comp:!!window.LB.compSpr})));}
const perf=await page.evaluate(()=>({img:window.__perf.img,tween:window.__perf.tween,frames:window.__perf.frames}));
const avg=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
const fr=perf.frames.slice(5).sort((a,b)=>a-b);
console.log('PERF v18:',JSON.stringify({img:perf.img,tween:perf.tween,
 frameAvg:+avg(fr).toFixed(1),frameP50:fr[Math.floor(fr.length/2)],
 childrenAvg:Math.round(avg(samples.map(s=>s.children))),
 musuhAkhir:samples[samples.length-1].enemies,comp:samples[0].comp}));
check('alokasi image <=50% v7 (2727)',perf.img<=1363,`img=${perf.img}`);
check('alokasi tween <=50% v7 (2912)',perf.tween<=1456,`tween=${perf.tween}`);
check('pendamping aktif di kerumunan',samples.every(s=>s.comp));
await shot('perf-ramai-844x390');
check('nol console error',errors.length===0,errors.slice(0,5).join(' | '));
await browser.close();server.close();
console.log(all?'QC v18 PASS':'QC v18 FAIL');
process.exit(all?0:1);
