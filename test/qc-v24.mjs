import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v24-shots');fs.mkdirSync(shots,{recursive:true});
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
   sc.querySelectorAll('button,h1,h2,h3,.card,.hubTab,.menuitem,.mapCard,.choice,.collCard,.rngBtn,.modeBtn,.achCard,.riskBtn,.poolChip,.prepChip,.chalChip,.pinBtn,#nextGoal,#endBreakdown,#copyBuildBtn,#dailyChip,#saveCode').forEach(el=>{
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
await page.goto(`http://127.0.0.1:${port}/?test=1`,{waitUntil:'domcontentloaded'});await sleep(15000);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
const passN=(internal.match(/PASS/g)||[]).length,failN=(internal.match(/FAIL/g)||[]).length;
console.log(`INTERNAL: ${passN} PASS ${failN} FAIL`);
if(failN)console.log(internal.split('|').filter(x=>x.includes('FAIL')).join('\n'));
check('internal >=201 tanpa FAIL',failN===0&&passN>=201);
check('cek v24 internal lulus',/PASS v24 misi harian/.test(internal)&&
 /PASS v24 onboarding/.test(internal)&&/PASS v24 profil/.test(internal)&&
 /PASS v24 ekspor impor/.test(internal)&&/PASS v24 sanitize daily/.test(internal));

for(const[w,h]of[[844,390],[740,360]]){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(`http://127.0.0.1:${port}/?v=24`,{waitUntil:'domcontentloaded'});await sleep(1400);
 // save v23 sehat -> migrasi aditif ke v24
 await page.evaluate(()=>{
   localStorage.clear();
   localStorage.setItem('lentera-bintang-meta',JSON.stringify({
     stars:300,wins:4,runs:30,totalKills:2400,totalGems:2600,totalTime:7200,
     bestTime:340,bestKills:360,chests:4,
     collection:{penjaga:true,tabib:true,pemburu:true,arsitek:true,penyanyi:true,ksatria:true,lentera:true,amber:true},
     equipped:{character:'penjaga',weapon:'lentera',skin:'amber'},
     setup:{skill:'orbit',map:'padang',mode:'normal',challenge:'none',
       attrs:{vit:2,pow:1,agi:1,mag:1},
       risks:{rapat:false,cepat:false,slot:false,nyawa:false},companion:'kunang',
       bekal:'sup',support:'perisai'},
     companions:{kunang:true},bekal:{sup:2,roti:1,teh:1},forgePin:'cincin-gerhana',
     perks:{hp:3,dmg:3,magnet:3},bond:{penjaga:300,tabib:80},
     counters:{maps:{padang:true},forges:6,elites:11,bestLevel:24,affixKills:5,arenaEvents:4,bossPhase2:2},
     tutorialDone:true,saveVersion:23}));
   location.reload();});
 await sleep(1800);
 await auditScreen(`title ${w}x${h}`);await shot(`title-${w}x${h}`);
 check(`chip v24 + migrasi v23 + chip misi ${w}`,await page.evaluate(()=>
   document.querySelector('.versionchip').textContent==='v24'&&
   Meta.saveVersion===24&&Meta.wins===4&&Meta.stars>=300&&
   Meta.daily&&Meta.daily.date===dailyDateStr()&&
   document.getElementById('dailyChip').textContent.includes('Misi 0/3')));
 // klik nyata chip misi -> Koleksi Pencapaian + panel misi harian 3 kartu
 await page.click('#dailyChip');await sleep(700);
 await auditScreen(`misi ${w}x${h}`);await shot(`misi-harian-${w}x${h}`);
 check(`panel misi harian 3 kartu ${w}`,await page.evaluate(()=>
   document.getElementById('collection').style.display!=='none'&&
   document.querySelectorAll('#collGrid .dailyCard').length===3&&
   !!document.querySelector('#collGrid .dailyHead')));
 // selesaikan 1 misi lewat jalur progres asli -> toast + chip 1/3
 const dailyDone=await page.evaluate(()=>{
   const m=dailyMissionsFor(Meta.daily.date)[0];
   const match=m.type==='winmap'?{k:'map',v:m.map}:m.type==='hero'?{k:'hero',v:m.hero}:null;
   const stars0=Meta.stars;
   const ok=dailyProgress(m.type,m.target,m.type==='level'?'max':'add',match);
   return {ok,stars0,stars:Meta.stars,
     toast:document.getElementById('toast').textContent,
     chip:document.getElementById('dailyChip').textContent};
 });
 check(`misi selesai toast+chip ${w}`,dailyDone.ok&&dailyDone.toast.includes('Misi Harian selesai')&&
   dailyDone.chip.includes('1/3'),JSON.stringify(dailyDone));
 await sleep(400);await shot(`misi-selesai-${w}x${h}`);
 // reset: tanggal dimajukan -> progres kosong, chip 0/3
 const reset=await page.evaluate(()=>{
   const d=new Date();d.setDate(d.getDate()+1);
   const s=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
   window.__lbSetDailyDate(s);ensureDaily();syncMetaUI();
   const r={date:Meta.daily.date,prog:Object.keys(Meta.daily.prog).length,
     chip:document.getElementById('dailyChip').textContent};
   window.__lbSetDailyDate(null);ensureDaily();syncMetaUI();
   return r;
 });
 check(`reset tengah malam (tanggal dimajukan) ${w}`,reset.prog===0&&reset.chip.includes('0/3'),
   JSON.stringify(reset));
 // tab Profil klik nyata
 await page.evaluate(()=>{openCollection();});
 await sleep(400);
 await page.click('[data-tab="profil"]');await sleep(600);
 await auditScreen(`profil ${w}x${h}`);await shot(`profil-${w}x${h}`);
 check(`profil statistik tampil ${w}`,await page.evaluate(()=>
   document.querySelectorAll('.profileCard').length===12&&
   document.getElementById('collGrid').textContent.includes('Hero favorit')&&
   document.getElementById('collGrid').textContent.includes('Penjaga Lentera')));
 // tutup koleksi -> menu -> Pengaturan: ekspor/impor + petunjuk
 await page.evaluate(()=>{document.querySelector('#collection .closeX').click();});
 await sleep(400);
 await page.click('#settingsBtn');await sleep(700);
 await auditScreen(`settings ${w}x${h}`);await shot(`settings-${w}x${h}`);
 await page.click('#exportSaveBtn');await sleep(600);
 const exported=await page.evaluate(()=>document.getElementById('saveCode').value);
 check(`ekspor kode LB24 ${w}`,exported.startsWith('LB24.')&&exported.length>200,
   'len='+exported.length);
 // ubah bintang, impor 2 ketuk (arm+konfirmasi) -> kembali + backup ada
 await page.evaluate(()=>{Meta.stars+=777;saveMeta();syncMetaUI();});
 await page.click('#importSaveBtn');await sleep(400);
 const armed=await page.evaluate(()=>document.getElementById('importSaveBtn').textContent);
 await page.click('#importSaveBtn');await sleep(700);
 const imported=await page.evaluate(()=>({stars:Meta.stars,
   backup:!!localStorage.getItem('lentera-bintang-meta-backup'),
   toast:document.getElementById('toast').textContent}));
 check(`impor konfirmasi+backup ${w}`,armed.includes('Yakin')&&imported.backup&&
   imported.stars<1000&&(imported.toast.includes('terimpor')||imported.toast.length>0),JSON.stringify(imported));
 // kode rusak ditolak aman
 await page.evaluate(()=>{document.getElementById('saveCode').value='LB24.rusaksekali';});
 const starsBefore=await page.evaluate(()=>Meta.stars);
 await page.click('#importSaveBtn');await sleep(500);
 const corrupt=await page.evaluate(()=>({stars:Meta.stars,
   toast:document.getElementById('toast').textContent,
   armed:!!document.getElementById('importSaveBtn').dataset.armed}));
 check(`kode rusak ditolak ${w}`,corrupt.stars===starsBefore&&!corrupt.armed,
   JSON.stringify(corrupt));
 await shot(`settings-save-${w}x${h}`);
 // petunjuk awal: toggle tampil lagi
 const tutBefore=await page.evaluate(()=>Meta.tutorialDone);
 await page.click('#setTutorial');await sleep(400);
 const tutAfter=await page.evaluate(()=>({done:Meta.tutorialDone,
   label:document.getElementById('setTutorial').textContent}));
 check(`setting petunjuk tampil lagi ${w}`,tutBefore===true&&tutAfter.done===false&&
   tutAfter.label.includes('AKAN MUNCUL'),JSON.stringify(tutAfter));
 await page.evaluate(()=>{document.querySelector('#settings .closeX').click();});
 await sleep(500);
 // onboarding run pertama: petunjuk muncul, skip klik nyata -> selesai tersimpan
 await page.click('#playBtn');await sleep(600);
 await page.click('#toMapBtn');await sleep(600);
 await page.click('#startRunBtn');await sleep(1600);
 const tutShown=await page.evaluate(()=>({mode:window.LB.mode,
   tut:window.LB.tutorial,
   disp:document.getElementById('tutorial').style.display,
   text:document.getElementById('tutText').textContent}));
 check(`onboarding muncul run pertama ${w}`,tutShown.mode==='playing'&&tutShown.tut&&
   tutShown.disp==='flex',JSON.stringify(tutShown));
 await shot(`onboarding-${w}x${h}`);
 await page.click('#tutSkip');await sleep(500);
 check(`onboarding skip tersimpan ${w}`,await page.evaluate(()=>
   !window.LB.tutorial&&Meta.tutorialDone===true&&
   document.getElementById('tutorial').style.display==='none'));
 // pemain lama (sudah menang) tidak diganggu walau tutorialDone false di save
 await page.evaluate(()=>{
   const m=JSON.parse(localStorage.getItem('lentera-bintang-meta'));
   m.tutorialDone=false;m.wins=4;m.runs=30;
   localStorage.setItem('lentera-bintang-meta',JSON.stringify(m));
   location.reload();});
 await sleep(1800);
 await page.evaluate(()=>{window.LB.startGame();});
 await sleep(900);
 check(`pemain lama bebas petunjuk ${w}`,await page.evaluate(()=>
   Meta.tutorialDone===true&&!window.LB.tutorial&&window.LB.mode==='playing'));
 await page.evaluate(()=>{hideScreens();window.LB.quitToMenu();});
 await sleep(500);
}

// performa kerumunan: 55 musuh + 2 elite afiks + pendamping (floor v21-v23)
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(`http://127.0.0.1:${port}/?v=24`,{waitUntil:'domcontentloaded'});await sleep(1600);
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
const fr=perf.frames.slice(5).sort((a,b)=>a-b);
console.log('PERF v24:',JSON.stringify({img:perf.img,tween:perf.tween,
 frameAvg:+(fr.reduce((x,y)=>x+y,0)/Math.max(1,fr.length)).toFixed(1),
 frameP50:fr[Math.floor(fr.length/2)],
 childrenAvg:Math.round(samples.reduce((x,y)=>x+y.children,0)/samples.length),
 musuhAkhir:samples[samples.length-1].enemies,comp:samples[0].comp,
 affix:samples[samples.length-1].affix}));
check('alokasi image <=50% v7 (2727)',perf.img<=1363,`img=${perf.img}`);
check('alokasi tween <=50% v7 (2912)',perf.tween<=1456,`tween=${perf.tween}`);
check('pendamping + afiks maks2 di kerumunan',samples.every(s=>s.comp&&s.affix<=2));
await shot('perf-ramai-844x390');
check('nol console error',errors.length===0,errors.slice(0,5).join(' | '));
await browser.close();server.close();
console.log(all?'QC v24 PASS':'QC v24 FAIL');
process.exit(all?0:1);
