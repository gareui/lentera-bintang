import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v25-shots');fs.mkdirSync(shots,{recursive:true});
/* Server meniru subpath GitHub Pages /lentera-bintang/ */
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
  /* HUD saat gameplay */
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
check('internal >=204 tanpa FAIL',failN===0&&passN>=204);
check('cek v25 internal lulus',/PASS v25 aksesibilitas/.test(internal)&&
 /PASS v25 PWA/.test(internal)&&/PASS v25 pool snapshot/.test(internal));

/* PWA: manifest + ikon + SW scope subpath + precache + offline reload */
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(base+'?v=25',{waitUntil:'load'});await sleep(2500);
const pwa=await page.evaluate(async()=>{
 const man=await (await fetch('manifest.webmanifest')).json();
 const dims={};
 for(const ic of man.icons){
   const img=new Image();img.src=ic.src;await img.decode();
   dims[ic.sizes]=[img.naturalWidth,img.naturalHeight];
 }
 const reg=await navigator.serviceWorker.getRegistration();
 const keys=await caches.keys();
 let cached=0;
 if(keys.includes('lentera-bintang-v25')){
   const c=await caches.open('lentera-bintang-v25');
   cached=(await c.keys()).length;
 }
 return {man,dims,scope:reg?reg.scope:null,active:!!(reg&&reg.active),keys,cached};
});
check('manifest PWA landscape fullscreen indigo',
 pwa.man.name==='Lentera Bintang'&&pwa.man.display==='fullscreen'&&
 pwa.man.orientation==='landscape'&&pwa.man.theme_color==='#17143a'&&
 pwa.man.start_url==='.'&&pwa.man.scope==='.',JSON.stringify(pwa.man));
check('ikon 192/512 ukuran benar',
 JSON.stringify(pwa.dims)==='{"192x192":[192,192],"512x512":[512,512]}',
 JSON.stringify(pwa.dims));
check('SW aktif scope subpath + precache v25',
 pwa.active&&pwa.scope.endsWith('/lentera-bintang/')&&
 pwa.keys.includes('lentera-bintang-v25')&&pwa.cached>=38,
 JSON.stringify({scope:pwa.scope,keys:pwa.keys,cached:pwa.cached}));
await page.setOfflineMode(true);
await page.reload({waitUntil:'load'}).catch(()=>{});
await sleep(2200);
const offline=await page.evaluate(()=>({
 chip:document.querySelector('.versionchip')?.textContent,
 menu:document.getElementById('menu').style.display,
 lb:!!window.LB,mode:window.LB?window.LB.mode:null}));
check('offline reload dari cache (title v25 + game siap)',
 offline.chip==='v25'&&offline.menu!=='none'&&offline.lb,JSON.stringify(offline));
await shot('offline-title-844x390');
await page.setOfflineMode(false);await sleep(600);

/* Walkthrough inti penuh: save segar, klik nyata, dua ukuran */
for(const[w,h]of[[844,390],[740,360]]){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(base+'?v=25',{waitUntil:'load'});await sleep(1200);
 await page.evaluate(()=>{localStorage.clear();location.reload();});
 await sleep(2000);
 await auditScreen(`title segar ${w}x${h}`);await shot(`title-${w}x${h}`);
 check(`title segar chip v25 ${w}`,await page.evaluate(()=>
   document.querySelector('.versionchip').textContent==='v25'&&Meta.runs===0));
 await page.click('#playBtn');await sleep(700);
 await auditScreen(`setup ${w}x${h}`);await shot(`setup-${w}x${h}`);
 check(`setup tampil ${w}`,await page.evaluate(()=>
   document.getElementById('setup').style.display!=='none'));
 await page.click('#toMapBtn');await sleep(700);
 await auditScreen(`map ${w}x${h}`);await shot(`map-${w}x${h}`);
 check(`pilih map tampil ${w}`,await page.evaluate(()=>
   document.getElementById('mapselect').style.display!=='none'&&
   !!document.querySelector('.mapCard')));
 await page.click('#startRunBtn');await sleep(1800);
 await auditScreen(`gameplay ${w}x${h}`);await shot(`gameplay-${w}x${h}`);
 check(`gameplay jalan ${w}`,await page.evaluate(()=>window.LB.mode==='playing'));
 const tut=await page.evaluate(()=>document.getElementById('tutorial').style.display);
 if(tut==='flex'){await page.click('#tutSkip');await sleep(400);}
 /* level-up nyata: XP dipicu, kartu diklik */
 await page.evaluate(()=>{const LB=window.LB;LB.gainXp(Math.max(1,LB.xpNext-LB.xp+1));});
 await sleep(1000);
 await auditScreen(`levelup ${w}x${h}`);await shot(`levelup-${w}x${h}`);
 check(`levelup 3 kartu ${w}`,await page.evaluate(()=>
   window.LB.mode==='levelup'&&document.querySelectorAll('#choices .choice').length===3));
 for(let i=0;i<6;i++){ /* XP besar bisa antre beberapa level-up */
   if(await page.evaluate(()=>window.LB.mode)!=='levelup')break;
   await page.click('#choices .choice');await sleep(800);
 }
 check(`pilih kartu kembali main ${w}`,await page.evaluate(()=>window.LB.mode==='playing'));
 /* pause -> pengaturan -> kembali -> lanjut */
 await page.click('#pauseBtn');await sleep(700);
 await auditScreen(`pause ${w}x${h}`);await shot(`pause-${w}x${h}`);
 check(`pause tampil ${w}`,await page.evaluate(()=>window.LB.mode==='paused'));
 await page.click('#pauseSettingsBtn');await sleep(700);
 await auditScreen(`settings dari pause ${w}x${h}`);
 await page.evaluate(()=>{document.querySelector('#settings .closeX').click();});
 await sleep(500);
 check(`kembali ke pause ${w}`,await page.evaluate(()=>
   document.getElementById('pause').style.display!=='none'));
 await page.click('#resumeBtn');await sleep(600);
 check(`resume main ${w}`,await page.evaluate(()=>window.LB.mode==='playing'));
 /* results: boss dikalahkan -> layar akhir -> toko -> main lagi */
 await page.evaluate(()=>{const LB=window.LB;LB.spawnBoss();
   LB.hurtEnemy(LB.boss,999999,0,0);});
 await sleep(1200);
 /* boss mati membuka Peti Gerhana dulu: klik kartu hadiah nyata */
 if(await page.evaluate(()=>document.getElementById('reward').style.display!=='none')){
   await auditScreen(`peti gerhana ${w}x${h}`);await shot(`peti-${w}x${h}`);
   await page.click('#reward .rewardcard');await sleep(1000);
 }
 await auditScreen(`results ${w}x${h}`);await shot(`results-${w}x${h}`);
 check(`results menang ${w}`,await page.evaluate(()=>
   window.LB.mode==='over'&&
   document.getElementById('endscreen').style.display!=='none'&&
   document.getElementById('endTitle').textContent.includes('Menang')));
 await page.click('#endShopBtn');await sleep(700);
 await auditScreen(`toko ${w}x${h}`);await shot(`toko-${w}x${h}`);
 check(`toko dari results ${w}`,await page.evaluate(()=>
   document.getElementById('shop').style.display!=='none'));
 await page.evaluate(()=>{document.querySelector('#shop .closeX').click();});
 await sleep(500);
 await page.click('#retryBtn');await sleep(1400);
 await auditScreen(`main lagi ${w}x${h}`);await shot(`main-lagi-${w}x${h}`);
 check(`main lagi dari results ${w}`,await page.evaluate(()=>window.LB.mode==='playing'));
 await page.evaluate(()=>{hideScreens();window.LB.quitToMenu();});
 await sleep(600);

 /* Aksesibilitas: nyalakan ketiganya lewat klik nyata, persisten, terbaca */
 await page.click('#settingsBtn');await sleep(700);
 await page.select('#setTextSize','large');await sleep(400);
 await page.click('#setContrast');await sleep(300);
 await page.click('#setReduceShake');await sleep(400);
 const acc=await page.evaluate(()=>({
   cls:document.body.className,
   stored:JSON.parse(localStorage.getItem('lentera-bintang-settings')),
   fontLabel:getComputedStyle(document.querySelector('.setrow label')).fontSize}));
 check(`aksesibilitas nyala+tersimpan ${w}`,
   acc.cls.includes('text-large')&&acc.cls.includes('high-contrast')&&
   acc.stored.textSize==='large'&&acc.stored.highContrast===true&&
   acc.stored.reduceShake===true&&parseFloat(acc.fontLabel)>=17,JSON.stringify(acc));
 await auditScreen(`settings teks besar+kontras ${w}x${h}`);
 await shot(`settings-akses-${w}x${h}`);
 await page.evaluate(()=>{document.querySelector('#settings .closeX').click();});
 await sleep(500);
 await auditScreen(`title teks besar+kontras ${w}x${h}`);
 await shot(`title-akses-${w}x${h}`);
 await page.click('#playBtn');await sleep(700);
 await auditScreen(`setup teks besar+kontras ${w}x${h}`);
 await shot(`setup-akses-${w}x${h}`);
 await page.click('#toMapBtn');await sleep(700);
 await auditScreen(`map teks besar+kontras ${w}x${h}`);
 await shot(`map-akses-${w}x${h}`);
 /* reload: setting aksesibilitas persisten */
 await page.reload({waitUntil:'load'});await sleep(2000);
 check(`aksesibilitas persisten reload ${w}`,await page.evaluate(()=>
   Settings.textSize==='large'&&Settings.highContrast===true&&
   Settings.reduceShake===true&&
   document.body.classList.contains('text-large')&&
   document.body.classList.contains('high-contrast')));
 /* matikan lagi agar migrasi/perf bersih */
 await page.evaluate(()=>{Object.assign(Settings,
   {textSize:'normal',highContrast:false,reduceShake:false});
   saveSettings();syncSettingsUI();});
 await sleep(300);
}

/* Migrasi save lama v15 (844) + v20 (740): progres utuh, default akses aman */
const oldSaves=[
 [844,390,15,{stars:180,wins:2,runs:18,totalKills:1200,bestTime:300,bestKills:220,
   collection:{penjaga:true,tabib:true,lentera:true,amber:true},
   equipped:{character:'tabib',weapon:'lentera',skin:'amber'},
   setup:{skill:'nova',map:'rawa',mode:'normal',attrs:{vit:2,pow:1,agi:1,mag:1},
     risks:{rapat:true,cepat:false,slot:false,nyawa:false},companion:'kunang'},
   companions:{kunang:true},fragments:{'frag-padang-1':true},
   perks:{hp:2,dmg:2},tutorialDone:true,saveVersion:15}],
 [740,360,20,{stars:420,wins:6,runs:44,totalKills:3600,bestTime:350,bestKills:400,
   collection:{penjaga:true,tabib:true,pemburu:true,lentera:true,amber:true,aurora:true},
   equipped:{character:'pemburu',weapon:'lentera',skin:'aurora'},
   setup:{skill:'crit',map:'padang',mode:'normal',challenge:'gerombolan',
     attrs:{vit:1,pow:2,agi:1,mag:1},
     risks:{rapat:false,cepat:false,slot:false,nyawa:false},companion:'none',
     bekal:'sup',support:'perisai'},
   bekal:{sup:3,roti:1,teh:0},forgePin:'cincin-gerhana',
   perks:{hp:3,dmg:3,magnet:2},bond:{pemburu:200},
   counters:{maps:{padang:true},forges:4,elites:8,bestLevel:22},
   tutorialDone:true,saveVersion:20}],
];
for(const[w,h,ver,save]of oldSaves){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(base+'?v=25',{waitUntil:'load'});await sleep(1000);
 await page.evaluate(sv=>{localStorage.clear();
   localStorage.setItem('lentera-bintang-meta',JSON.stringify(sv));
   location.reload();},save);
 await sleep(2000);
 await auditScreen(`migrasi v${ver} title ${w}x${h}`);
 await shot(`migrasi-v${ver}-${w}x${h}`);
 const mig=await page.evaluate(()=>({stars:Meta.stars,wins:Meta.wins,
   saveVersion:Meta.saveVersion,hero:Meta.equipped.character,
   textSize:Settings.textSize,contrast:Settings.highContrast,
   reduceShake:Settings.reduceShake,chip:document.querySelector('.versionchip').textContent}));
 check(`migrasi save v${ver} -> v25 progres utuh`,
   mig.stars>=save.stars&&mig.wins===save.wins&&mig.saveVersion===25&&
   mig.hero===save.equipped.character&&mig.textSize==='normal'&&
   mig.contrast===false&&mig.reduceShake===false&&mig.chip==='v25',
   JSON.stringify(mig));
 await page.click('#playBtn');await sleep(600);
 await page.click('#toMapBtn');await sleep(600);
 await page.click('#startRunBtn');await sleep(1400);
 check(`save v${ver} bisa main`,await page.evaluate(()=>window.LB.mode==='playing'));
 await page.evaluate(()=>{hideScreens();window.LB.quitToMenu();});
 await sleep(500);
}

/* Performa kerumunan (floor v21-v24) + pool v25 */
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(base+'?v=25',{waitUntil:'load'});await sleep(1600);
await page.evaluate(()=>{
 const LB=window.LB;
 Meta.companions={bintang:true};Meta.setup.companion='bintang';Meta.compLv={bintang:3};
 Meta.setup.bekal='none';Meta.setup.support='perisai';Meta.wins=Math.max(Meta.wins,1);
 Meta.setup.challenge='gerombolan';Meta.setup.map='padang';
 Meta.setup.risks={rapat:true,cepat:true,slot:false,nyawa:false};Meta.setup.mode='pekat';saveMeta();
 Settings.reduceFx=false;Settings.reduceShake=false;saveSettings();syncSettingsUI();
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
const perf=await page.evaluate(()=>({img:window.__perf.img,tween:window.__perf.tween,
 frames:window.__perf.frames,
 snapPool:(window.LB._snapPool||[]).length,hitPool:(window.LB._hitSetPool||[]).length,
 bullets:window.LB.bullets.length}));
const fr=perf.frames.slice(5).sort((a,b)=>a-b);
console.log('PERF v25:',JSON.stringify({img:perf.img,tween:perf.tween,
 frameAvg:+(fr.reduce((x,y)=>x+y,0)/Math.max(1,fr.length)).toFixed(1),
 frameP50:fr[Math.floor(fr.length/2)],
 childrenAvg:Math.round(samples.reduce((x,y)=>x+y.children,0)/samples.length),
 musuhAkhir:samples[samples.length-1].enemies,comp:samples[0].comp,
 affix:samples[samples.length-1].affix,
 snapPool:perf.snapPool,hitPool:perf.hitPool,bullets:perf.bullets}));
check('alokasi image <=50% v7 (2727)',perf.img<=1363,`img=${perf.img}`);
check('alokasi tween <=50% v7 (2912)',perf.tween<=1456,`tween=${perf.tween}`);
check('pendamping + afiks maks2 di kerumunan',samples.every(s=>s.comp&&s.affix<=2));
check('pool snapshot/hitSet hidup dan terbatas',
 perf.snapPool>=1&&perf.snapPool<=8&&perf.hitPool>=1&&perf.hitPool<=40,
 JSON.stringify({snapPool:perf.snapPool,hitPool:perf.hitPool}));
await shot('perf-ramai-844x390');
check('nol console error',errors.length===0,errors.slice(0,5).join(' | '));
await browser.close();server.close();
console.log(all?'QC v25 PASS':'QC v25 FAIL');
process.exit(all?0:1);
