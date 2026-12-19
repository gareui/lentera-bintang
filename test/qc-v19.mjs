import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v19-shots');fs.mkdirSync(shots,{recursive:true});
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
   sc.querySelectorAll('button,h1,h2,h3,.card,.hubTab,.menuitem,.mapCard,.choice,.collCard,.rngBtn,.modeBtn,.achCard,.riskBtn,.poolChip,.prepChip,.plotBtn,.compUpBtn,#nextGoal,#endBreakdown').forEach(el=>{
    if(!vis(el))return;const b=el.getBoundingClientRect();
    let scrollable=false;for(let p=el.parentElement;p&&p!==sc;p=p.parentElement){
      const o=getComputedStyle(p).overflowY;if(o==='auto'||o==='scroll')scrollable=true;}
    if(!scrollable&&(b.left<-1||b.right>innerWidth+1||b.top<-1||b.bottom>innerHeight+1))
      bad.push(`${sc.id}:${el.id||el.className}:${Math.round(b.left)},${Math.round(b.top)},${Math.round(b.right)},${Math.round(b.bottom)}`);
   });
  });
  // HUD: tombol alat bantu tidak menabrak dash/special/adrenalin
  const hud=document.getElementById('hudLayer');
  if(hud&&hud.style.display!=='none'){
    const sb=document.getElementById('supportBtn');
    if(sb&&sb.style.display!=='none'){
      const a=sb.getBoundingClientRect();
      for(const id of ['dashBtn','specialBtn','adrenWrap']){
        const o=document.getElementById(id).getBoundingClientRect();
        const overlap=a.left<o.right-2&&a.right>o.left+2&&a.top<o.bottom-2&&a.bottom>o.top+2;
        if(overlap)bad.push(`hud:supportBtn x ${id}`);
      }
      if(a.left<-1||a.right>innerWidth+1||a.top<-1||a.bottom>innerHeight+1)
        bad.push('hud:supportBtn keluar layar');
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
check('internal >=177 tanpa FAIL',failN===0&&passN>=177);
check('cek v19 internal lulus',/PASS v19 bekal/.test(internal)&&
 /PASS v19 alat bantu/.test(internal)&&/PASS v19 upgrade pendamping/.test(internal)&&
 /PASS v19 kebun/.test(internal)&&/PASS v19 perk sink/.test(internal));

for(const[w,h]of[[844,390],[740,360]]){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(`http://127.0.0.1:${port}/?v=19`,{waitUntil:'domcontentloaded'});await sleep(1400);
 // save v18 sehat tanpa field v19 -> migrasi aditif
 await page.evaluate(()=>{
   localStorage.clear();
   localStorage.setItem('lentera-bintang-meta',JSON.stringify({
     stars:160,wins:2,runs:12,totalKills:900,totalGems:1500,bestTime:300,bestKills:210,
     collection:{penjaga:true,lentera:true,amber:true},
     equipped:{character:'penjaga',weapon:'lentera',skin:'amber'},
     setup:{skill:'orbit',map:'padang',mode:'normal',attrs:{vit:2,pow:1,agi:1,mag:1},
       risks:{rapat:false,cepat:false,slot:false,nyawa:false},companion:'kunang'},
     companions:{kunang:true},perks:{hp:3,dmg:3,magnet:3},
     counters:{maps:{padang:true}},tutorialDone:true,saveVersion:18}));
   location.reload();});
 await sleep(1800);
 await auditScreen(`title ${w}x${h}`);await shot(`title-${w}x${h}`);
 check(`chip v19 + migrasi v18 + menu kebun ${w}`,await page.evaluate(()=>
   document.querySelector('.versionchip').textContent==='v19'&&
   Meta.saveVersion===19&&Meta.wins===2&&Meta.perks.hp===3&&
   Meta.bekal&&Meta.garden.length===4&&!!document.getElementById('gardenBtn')));
 // Kebun: tanam klik nyata, waktu dimajukan, panen klik nyata
 await page.click('#gardenBtn');await sleep(650);
 await auditScreen(`kebun ${w}x${h}`);await shot(`kebun-${w}x${h}`);
 check(`kebun 4 petak kosong ${w}`,await page.evaluate(()=>
   document.querySelectorAll('#gardenGrid .plotBtn').length===4&&
   document.getElementById('garden').style.display==='flex'));
 const starsBeforePlant=await page.evaluate(()=>Meta.stars);
 await page.click('[data-plot="0"]');await sleep(450);
 check(`tanam benih -2 bintang ${w}`,await page.evaluate(s=>
   Meta.stars===s-2&&gardenState(0).state==='growing',starsBeforePlant));
 await shot(`kebun-tumbuh-${w}x${h}`);
 await page.evaluate(()=>{Meta.garden[0]={at:Date.now()-11*60*1000};
   saveMeta();syncGardenUI();syncMetaUI();});
 await sleep(400);await shot(`kebun-siap-${w}x${h}`);
 const beforeHarvest=await page.evaluate(()=>({stars:Meta.stars,
   bekal:bekalStock('sup')+bekalStock('roti')+bekalStock('teh')}));
 check(`kebun siap panen offline cap ${w}`,await page.evaluate(()=>
   gardenState(0).state==='ready'&&
   document.querySelector('[data-plot="0"]').textContent.includes('Siap panen')));
 await page.click('[data-plot="0"]');await sleep(500);
 check(`panen kebun bekal/bintang ${w}`,await page.evaluate(b=>
   Meta.garden[0]===null&&(Meta.stars>b.stars||
   bekalStock('sup')+bekalStock('roti')+bekalStock('teh')>b.bekal),beforeHarvest));
 await page.click('#garden .closeX');await sleep(500);
 // stok bekal deterministik untuk persiapan
 await page.evaluate(()=>{Meta.bekal={sup:2,roti:1,teh:1};saveMeta();});
 // Setup: upgrade pendamping klik nyata
 await page.click('#playBtn');await sleep(650);
 await page.evaluate(()=>{const secs=[...document.querySelectorAll('#setup .setupSection')];
   const sec=secs.find(x=>x.querySelector('.accHead').textContent.includes('Pendamping'));
   sec.querySelector('.accHead').click();});
 await sleep(650);
 await page.evaluate(()=>document.querySelector('[data-comp-up="kunang"]')
   .scrollIntoView({block:'center'}));await sleep(350);
 await auditScreen(`setup-pendamping ${w}x${h}`);await shot(`setup-pendamping-${w}x${h}`);
 const starsBeforeUp=await page.evaluate(()=>Meta.stars);
 await page.click('[data-comp-up="kunang"]');await sleep(550);
 check(`upgrade pendamping Lv2 ${w}`,await page.evaluate(s=>
   compLv('kunang')===2&&Meta.stars===s-15&&
   document.getElementById('sumComp').textContent.includes('Lv2'),starsBeforeUp));
 await shot(`setup-pendamping-lv2-${w}x${h}`);
 // Pilih Map: persiapan bekal + alat klik nyata
 await page.click('#toMapBtn');await sleep(650);
 await auditScreen(`map-persiapan ${w}x${h}`);await shot(`map-persiapan-${w}x${h}`);
 check(`chip persiapan 4+4 stok terbaca ${w}`,await page.evaluate(()=>
   document.querySelectorAll('#bekalChips .prepChip').length===4&&
   document.querySelectorAll('#supportChips .prepChip').length===4&&
   document.querySelector('[data-bekal="sup"]').textContent.includes('×2')));
 await page.click('[data-bekal="sup"]');await sleep(400);
 await page.click('[data-support="perisai"]');await sleep(450);
 await auditScreen(`map-persiapan-dipilih ${w}x${h}`);await shot(`map-persiapan-dipilih-${w}x${h}`);
 check(`footer persiapan bekal+alat ${w}`,await page.evaluate(()=>{
   const foot=document.getElementById('selectedMapLabel').textContent;
   return Meta.setup.bekal==='sup'&&Meta.setup.support==='perisai'&&
     foot.includes('Sup Bintang')&&foot.includes('Perisai Proyektil');}));
 // Gameplay: bekal terkonsumsi, alat bantu tombol + Q
 await page.click('#startRunBtn');await sleep(1600);
 check(`gameplay bekal terkonsumsi + tombol alat ${w}`,await page.evaluate(()=>{
   const LB=window.LB;LB.xpNext=999999;
   const sb=document.getElementById('supportBtn');
   return LB.mode==='playing'&&LB.runBekal==='sup'&&Meta.bekal.sup===1&&
     LB.supportId==='perisai'&&sb.style.display==='flex'&&
     document.getElementById('supportCd').textContent==='Q';}));
 await auditScreen(`gameplay-alat ${w}x${h}`);
 await page.click('#supportBtn');await sleep(500);
 check(`perisai aktif via tombol HUD + cooldown ${w}`,await page.evaluate(()=>{
   const LB=window.LB;
   return LB.shieldUntil>LB.time+2&&LB.supportReadyAt>LB.time+20&&
     /s$/.test(document.getElementById('supportCd').textContent);}));
 await shot(`gameplay-perisai-${w}x${h}`);
 await page.evaluate(()=>{const LB=window.LB;LB.supportReadyAt=0;LB.shieldUntil=0;
   LB._supHudKey='';LB.syncSupportHud();});
 await page.keyboard.press('q');await sleep(500);
 check(`perisai aktif via keyboard Q ${w}`,await page.evaluate(()=>
   window.LB.shieldUntil>window.LB.time+2));
 await page.keyboard.down('d');await sleep(450);await page.keyboard.up('d');
 // pause: pendamping Lv + bekal + alat
 await page.click('#pauseBtn');await sleep(600);
 await auditScreen(`pause ${w}x${h}`);await shot(`pause-${w}x${h}`);
 check(`pause pendamping lv bekal alat ${w}`,await page.evaluate(()=>{
   const t=document.getElementById('pauseBuild').textContent;
   return t.includes('Kunang Penyembuh Lv2')&&t.includes('Sup Bintang')&&
     t.includes('Perisai Proyektil');}));
 await page.click('#resumeBtn');await sleep(450);
 // menang -> results + bekal terjamin
 await page.evaluate(()=>{const LB=window.LB;LB.time=240;LB.endGame(true);});
 await sleep(1400);
 await page.click('#reward .closeX');await sleep(700); // lewati peti -> results
 await auditScreen(`results ${w}x${h}`);await shot(`results-${w}x${h}`);
 check(`results bekal alat pendamping + bekal menang ${w}`,await page.evaluate(()=>{
   const t=document.getElementById('endExtra').textContent;
   return document.getElementById('endscreen').style.display==='flex'&&
     t.includes('Pendamping: Kunang Penyembuh Lv2')&&t.includes('Bekal: Sup Bintang')&&
     t.includes('Alat Bantu: Perisai Proyektil')&&t.includes('Bekal didapat:');}));
 await page.click('#endscreen .closeX');await sleep(550);
 // Toko: perk Lv4-8 sink + refund penuh
 await page.click('#shopHubBtn');await sleep(600);
 await page.click('#tabPerks');await sleep(600);
 await auditScreen(`toko-perk ${w}x${h}`);await shot(`toko-perk-${w}x${h}`);
 check(`perk hp Lv3/8 harga lanjutan ${w}`,await page.evaluate(()=>{
   const cards=[...document.querySelectorAll('#shopGrid .shopitem')];
   const hp=cards.find(c=>c.textContent.includes('Jantung Abadi'));
   return !!hp&&hp.textContent.includes('Lv 3/8')&&hp.textContent.includes('★ 18');}));
 const starsBeforePerk=await page.evaluate(()=>Meta.stars);
 await page.evaluate(()=>{const cards=[...document.querySelectorAll('#shopGrid .shopitem')];
   cards.find(c=>c.textContent.includes('Jantung Abadi')).querySelector('button').click();});
 await sleep(500);
 check(`beli perk Lv4 diminishing ${w}`,await page.evaluate(s=>
   Meta.perks.hp===4&&Meta.stars===s-18&&perkHpBonus(4)===42,starsBeforePerk));
 const refundInfo=await page.evaluate(()=>({stars:Meta.stars,spent:perkSpent()}));
 await page.evaluate(()=>document.getElementById('refundBtn').scrollIntoView({block:'center'}));
 await sleep(300);
 await page.click('#refundBtn');await sleep(400);
 await page.click('#refundBtn');await sleep(550);
 check(`refund perk penuh ${w}`,await page.evaluate(r=>
   Meta.perks.hp===0&&Meta.perks.dmg===0&&Meta.stars===r.stars+r.spent,refundInfo));
 await page.click('#shop .closeX');await sleep(450);
}

// performa kerumunan: metode alokasi sama v15-v18
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(`http://127.0.0.1:${port}/?v=19`,{waitUntil:'domcontentloaded'});await sleep(1600);
await page.evaluate(()=>{
 const LB=window.LB;
 Meta.companions={bintang:true};Meta.setup.companion='bintang';Meta.compLv={bintang:3};
 Meta.setup.bekal='none';Meta.setup.support='perisai';Meta.wins=Math.max(Meta.wins,1);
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
   enemies:window.LB.enemies.length,comp:!!window.LB.compSpr,
   sup:document.getElementById('supportBtn').style.display})));}
const perf=await page.evaluate(()=>({img:window.__perf.img,tween:window.__perf.tween,frames:window.__perf.frames}));
const avg=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
const fr=perf.frames.slice(5).sort((a,b)=>a-b);
console.log('PERF v19:',JSON.stringify({img:perf.img,tween:perf.tween,
 frameAvg:+avg(fr).toFixed(1),frameP50:fr[Math.floor(fr.length/2)],
 childrenAvg:Math.round(avg(samples.map(s=>s.children))),
 musuhAkhir:samples[samples.length-1].enemies,comp:samples[0].comp}));
check('alokasi image <=50% v7 (2727)',perf.img<=1363,`img=${perf.img}`);
check('alokasi tween <=50% v7 (2912)',perf.tween<=1456,`tween=${perf.tween}`);
check('pendamping Lv3 + tombol alat di kerumunan',samples.every(s=>s.comp&&s.sup==='flex'));
await shot('perf-ramai-844x390');
check('nol console error',errors.length===0,errors.slice(0,5).join(' | '));
await browser.close();server.close();
console.log(all?'QC v19 PASS':'QC v19 FAIL');
process.exit(all?0:1);
