import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v13-shots');fs.mkdirSync(shots,{recursive:true});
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
await page.goto(`http://127.0.0.1:${port}/?test=1`,{waitUntil:'domcontentloaded'});await sleep(9000);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
const passN=(internal.match(/PASS/g)||[]).length,failN=(internal.match(/FAIL/g)||[]).length;
console.log(`INTERNAL: ${passN} PASS ${failN} FAIL`);
if(failN)console.log(internal.split('|').filter(x=>x.includes('FAIL')).join('\n'));
check('internal >=143 tanpa FAIL',failN===0&&passN>=143);
check('cek v13 internal lulus',/PASS v13 pencapaian/.test(internal)&&/PASS v13 ikatan/.test(internal)&&
 /PASS v13 mode gerhana pekat/.test(internal)&&/PASS v13 mode tanpa akhir/.test(internal)&&
 /PASS v13 toko peningkatan/.test(internal)&&/PASS v13 character select/.test(internal)&&
 /PASS v13 save migrasi/.test(internal));

for(const[w,h]of[[844,390],[740,360]]){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(`http://127.0.0.1:${port}/?v=13`,{waitUntil:'domcontentloaded'});await sleep(1400);
 // save lama v12: tanpa field v13, progres nyata -> migrasi + pencapaian retroaktif
 await page.evaluate(()=>{localStorage.clear();
   localStorage.setItem('lentera-bintang-meta',JSON.stringify({stars:40,wins:1,runs:3,
     totalKills:620,totalGems:300,totalTime:1200,bestTime:330,bestKills:200,
     perks:{hp:1,magnet:0,dmg:1},collection:{penjaga:true,lentera:true,amber:true,tabib:true},
     equipped:{character:'penjaga',weapon:'lentera',skin:'amber'},
     setup:{skill:'orbit',map:'padang',attrs:{vit:2,pow:1,agi:1,mag:1}},ranks:{}}));
   location.reload();});await sleep(1600);
 await auditScreen(`title ${w}x${h}`);await shot(`title-${w}x${h}`);
 const mig=await page.evaluate(()=>({chip:document.querySelector('.versionchip').textContent,
   stars:Meta.stars,tombak:!!Meta.collection.tombak,perak:!!Meta.collection.perak,
   ach:Object.keys(Meta.achievements).length,mode:Meta.setup.mode,
   toast:document.getElementById('toast').textContent}));
 console.log(`MIGRASI ${w}:`,JSON.stringify(mig));
 check(`chip v13 + migrasi save v12 + retroaktif ${w}`,mig.chip==='v13'&&mig.tombak&&mig.perak&&
   mig.ach>=4&&mig.stars>40&&mig.mode==='normal');
 // koleksi pencapaian klik nyata
 await page.click('#collectionBtn');await sleep(600);
 await page.click('[data-tab="ach"]');await sleep(500);
 await auditScreen(`koleksi-pencapaian ${w}x${h}`);await shot(`koleksi-pencapaian-${w}x${h}`);
 check(`koleksi pencapaian progres terbaca ${w}`,await page.evaluate(()=>
   document.getElementById('collGrid').textContent.includes('pencapaian')&&
   document.getElementById('collGrid').textContent.includes('Pemburu Bayangan')&&
   document.getElementById('collGrid').textContent.includes('500/500')));
 await page.click('#collection .closeX');await sleep(450);
 // toko: peningkatan sebelum->sesudah, beli klik nyata, tab pencapaian
 await page.click('#shopHubBtn');await sleep(600);
 await page.click('#tabPerks');await sleep(550);
 await auditScreen(`toko-peningkatan ${w}x${h}`);await shot(`toko-peningkatan-${w}x${h}`);
 const shop0=await page.evaluate(()=>({cards:document.getElementById('shopGrid').children.length,
   arrow:document.getElementById('shopGrid').textContent.includes('→'),
   refund:document.getElementById('refundBtn').textContent,stars:Meta.stars,hp:Meta.perks.hp}));
 check(`toko peningkatan 10 kartu + panah + refund ${w}`,shop0.cards===10&&shop0.arrow&&
   shop0.refund.includes('kembali'),JSON.stringify(shop0));
 await page.evaluate(()=>{document.querySelector('#shopGrid .shopitem button').scrollIntoView();});
 await sleep(300);
 await page.click('#shopGrid .shopitem button');await sleep(500);
 const shop1=await page.evaluate(()=>({stars:Meta.stars,hp:Meta.perks.hp}));
 check(`beli peningkatan klik nyata ${w}`,shop1.hp===shop0.hp+1&&shop1.stars<shop0.stars,JSON.stringify(shop1));
 await page.click('#tabAch');await sleep(500);
 await auditScreen(`toko-pencapaian ${w}x${h}`);await shot(`toko-pencapaian-${w}x${h}`);
 check(`toko tab pencapaian ${w}`,await page.evaluate(()=>
   document.getElementById('shopAchGrid').textContent.includes('Lentera Pertama')));
 await page.click('#shop .closeX');await sleep(450);
 // setup: character select siluet + stat final + ikatan
 await page.click('#playBtn');await sleep(700);
 await auditScreen(`setup ${w}x${h}`);await shot(`setup-${w}x${h}`);
 const setup=await page.evaluate(()=>({cards:document.getElementById('charOpts').children.length,
   locked:[...document.querySelectorAll('#charOpts .opt.locked')].length,
   req:document.querySelector('#charOpts .lockReq')?.textContent||'',
   stats:document.getElementById('previewStats').textContent}));
 console.log(`SETUP ${w}:`,JSON.stringify(setup));
 check(`character select siluet+syarat+stat final ${w}`,setup.cards===6&&setup.locked>=3&&
   setup.req.includes('Gacha')&&setup.stats.includes('Ikatan')&&setup.stats.includes('♥'));
 // pilih map + mode pekat klik nyata, ingat pilihan
 await page.click('#toMapBtn');await sleep(550);
 await auditScreen(`map-mode ${w}x${h}`);await shot(`map-mode-${w}x${h}`);
 await page.click('[data-mode="pekat"]');await sleep(450);
 const modeSel=await page.evaluate(()=>({mode:Meta.setup.mode,
   desc:document.getElementById('modeDesc').textContent,
   btn:document.getElementById('startRunBtn').textContent,
   saved:JSON.parse(localStorage.getItem('lentera-bintang-meta')).setup.mode}));
 check(`mode pekat terpilih + tersimpan ${w}`,modeSel.mode==='pekat'&&modeSel.saved==='pekat'&&
   modeSel.desc.includes('×1,5')&&modeSel.btn.includes('GERHANA PEKAT'),JSON.stringify(modeSel));
 await shot(`map-pekat-${w}x${h}`);
 await page.click('#startRunBtn');await sleep(1400);
 const game=await page.evaluate(()=>({mode:window.LB.mode,runMode:window.LB.runMode,
   elites:window.LB.eliteAt.length,rerolls:window.LB.rerolls,stampCap:window.LB.stampCap}));
 console.log(`GAME ${w}:`,JSON.stringify(game));
 check(`gameplay pekat elite lebih sering ${w}`,game.mode==='playing'&&game.runMode==='pekat'&&game.elites===6);
 await shot(`gameplay-pekat-${w}x${h}`);
 // pencapaian toast saat tercapai di run (elite tumbang ke-10)
 await page.evaluate(()=>{const LB=window.LB;Meta.counters.elites=9;saveMeta();
   const e=LB.spawnEnemy('brute',true);e.spr.setPosition(LB.player.x+200,LB.player.y);
   LB.hurtEnemy(e,999999,0,0);});
 await sleep(700);await shot(`toast-pencapaian-${w}x${h}`);
 check(`toast pencapaian elite ${w}`,await page.evaluate(()=>
   Meta.achievements.elite10===true&&
   document.getElementById('toast').textContent.includes('Elite Tumbang')));
 // tanpa akhir: ganti mode, boss tumbang -> lanjut, results skor+ikatan
 await page.evaluate(()=>{Meta.setup.mode='endless';saveMeta();window.LB.startGame();});
 await sleep(700);
 await page.evaluate(()=>{const LB=window.LB;LB.spawnBoss();LB.hurtEnemy(LB.boss,999999,0,0);});
 await sleep(800);await shot(`tanpa-akhir-${w}x${h}`);
 const endless=await page.evaluate(()=>({endless:window.LB.endless,mode:window.LB.mode,
   timer:document.getElementById('timer').textContent}));
 check(`tanpa akhir lanjut setelah boss ${w}`,endless.endless&&endless.mode==='playing',JSON.stringify(endless));
 await page.evaluate(()=>{const LB=window.LB;LB.time=LB.endlessAt+95;LB.kills=140;LB.endGame(false);});
 await sleep(1200);
 await auditScreen(`results ${w}x${h}`);await shot(`results-${w}x${h}`);
 const res=await page.evaluate(()=>({title:document.getElementById('endTitle').textContent,
   extra:document.getElementById('endExtra').textContent,
   vis:document.getElementById('endscreen').style.display}));
 console.log(`RESULTS ${w}:`,JSON.stringify(res));
 check(`results tanpa akhir + ikatan ${w}`,res.title.includes('Tanpa Akhir')&&
   res.extra.includes('Ikatan')&&res.vis==='flex');
 await page.click('#againBtn');await sleep(600);
 check(`Main Lagi ke setup ${w}`,await page.evaluate(()=>
   document.getElementById('setup').style.display)==='flex');
 // sheet ikatan
 await page.evaluate(()=>{Meta.bond.penjaga=260;saveMeta();syncCharacterUI();});
 await page.click('#setupCharacterBtn');await sleep(650);
 await auditScreen(`sheet-ikatan ${w}x${h}`);await shot(`sheet-ikatan-${w}x${h}`);
 check(`sheet ikatan Lv4 + bonus ${w}`,await page.evaluate(()=>
   document.getElementById('sheetBond').textContent.includes('Ikatan')&&
   document.getElementById('sheetBond').textContent.includes('Lv4')&&
   document.getElementById('sheetBond').textContent.includes('Reroll')));
 await page.click('#character .closeX');await sleep(450);
}

// analog OFF/ON floor
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(`http://127.0.0.1:${port}/?v=13`,{waitUntil:'domcontentloaded'});await sleep(1400);
await page.evaluate(()=>{Settings.aimStick=false;saveSettings();syncSettingsUI();
  const LB=window.LB;Meta.setup.mode='normal';LB.startGame();LB.spawnT=999999;LB.eventT=999999;LB.shrineT=999999;
  LB.enemies.slice().forEach(e=>e.spr.destroy());LB.enemies=[];});
await sleep(400);
check('analog OFF floor',await page.evaluate(()=>
  document.body.classList.contains('aim-off')&&!window.LB.aimActive()));
await page.evaluate(()=>{Settings.aimStick=true;saveSettings();syncSettingsUI();});
await sleep(200);
check('analog ON floor',await page.evaluate(()=>!document.body.classList.contains('aim-off')));

// performa kerumunan mode pekat (floor v12)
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
console.log('PERF v13:',JSON.stringify({img:perf.img,tween:perf.tween,
 frameAvg:+avg(fr).toFixed(1),frameP50:fr[Math.floor(fr.length/2)],
 childrenAvg:Math.round(avg(samples.map(s=>s.children))),
 musuhAkhir:samples[samples.length-1].enemies}));
check('alokasi image <=50% v7 (2727)',perf.img<=1363,`img=${perf.img}`);
check('alokasi tween <=50% v7 (2912)',perf.tween<=1456,`tween=${perf.tween}`);
await shot('perf-ramai-844x390');
console.log('ERRORS:',JSON.stringify(errors));all&&=errors.length===0;
console.log(all?'QC V13 PASS':'QC V13 FAIL');
await browser.close();server.close();
process.exit(all?0:1);
