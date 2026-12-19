import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v15-shots');fs.mkdirSync(shots,{recursive:true});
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
   sc.querySelectorAll('button,h1,h2,h3,.card,.hubTab,.menuitem,.mapCard,.choice,.collCard,.rngBtn,.modeBtn,.achCard,.riskBtn').forEach(el=>{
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
check('internal >=156 tanpa FAIL',failN===0&&passN>=156);
check('cek v15 internal lulus',/PASS v15 fragmen pertama/.test(internal)&&/PASS v15 fragmen boss/.test(internal)&&
 /PASS v15 modifier risiko/.test(internal)&&/PASS v15 pendamping unlock/.test(internal)&&
 /PASS v15 pendamping mengikuti/.test(internal)&&/PASS v15 results/.test(internal));

for(const[w,h]of[[844,390],[740,360]]){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(`http://127.0.0.1:${port}/?v=15`,{waitUntil:'domcontentloaded'});await sleep(1400);
 // save lama v14 (tanpa field v15) -> migrasi aman
 await page.evaluate(()=>{
   localStorage.clear();
   localStorage.setItem('lentera-bintang-meta',JSON.stringify({
     stars:40,wins:2,runs:9,totalKills:640,totalGems:420,bestTime:300,bestKills:210,
     collection:{penjaga:true,lentera:true,amber:true,tabib:true},
     equipped:{character:'penjaga',weapon:'lentera',skin:'amber'},
     setup:{skill:'orbit',map:'padang',mode:'normal',attrs:{vit:2,pow:1,agi:1,mag:1}},
     perks:{hp:1,dmg:1},tutorialDone:true}));
   location.reload();});
 await sleep(1700);
 await auditScreen(`title ${w}x${h}`);await shot(`title-${w}x${h}`);
 check(`chip v15 + migrasi save lama ${w}`,await page.evaluate(()=>
   document.querySelector('.versionchip').textContent==='v15'&&
   Meta.stars>=40&&Meta.fragments&&Object.keys(Meta.fragments).length===0&&Meta.setup.risks.rapat===false&&
   Meta.setup.companion==='none'));
 // koleksi fragmen: siluet + sumber
 await page.click('#collectionBtn');await sleep(600);
 await page.click('#collTabs .hubTab[data-tab="frag"]');await sleep(550);
 await auditScreen(`koleksi-fragmen ${w}x${h}`);await shot(`koleksi-${w}x${h}`);
 check(`koleksi fragmen siluet+sumber ${w}`,await page.evaluate(()=>{
   const t=document.getElementById('collGrid').textContent;
   return t.includes('Fragmen Lentera 0/12')&&t.includes('???')&&
     t.includes('Mini-boss / boss Padang Gerhana');}));
 await page.click('#collection .closeX');await sleep(450);
 // setup: pendamping (kunang auto dari menang, bintang auto 500 kill)
 await page.click('#playBtn');await sleep(650);
 await auditScreen(`setup ${w}x${h}`);await shot(`setup-${w}x${h}`);
 // buka accordion Pendamping klik nyata
 await page.evaluate(()=>{[...document.querySelectorAll('#setup .accHead')]
   .find(b=>b.textContent.includes('Pendamping')).click();});
 await sleep(550);await shot(`setup-pendamping-${w}x${h}`);
 check(`pendamping tampil + syarat ${w}`,await page.evaluate(()=>
   document.getElementById('compOpts').textContent.includes('Kunang Penyembuh')&&
   document.getElementById('compOpts').textContent.includes('Penembak Bintang')));
 // pilih Penembak Bintang (auto-unlock 640 kill)
 await page.evaluate(()=>{[...document.querySelectorAll('#compOpts .opt')]
   .find(b=>b.textContent.includes('Penembak Bintang')).click();});
 await sleep(450);
 check(`pendamping terpilih tersimpan ${w}`,await page.evaluate(()=>
   Meta.setup.companion==='bintang'&&
   JSON.parse(localStorage.getItem('lentera-bintang-meta')).setup.companion==='bintang'));
 // pilih map + 3 modifier risiko klik nyata
 await page.click('#toMapBtn');await sleep(600);
 await auditScreen(`map ${w}x${h}`);await shot(`map-${w}x${h}`);
 for(const r of['rapat','cepat','slot']){
   await page.click(`#riskRow .riskBtn[data-risk="${r}"]`);await sleep(320);
 }
 await shot(`map-risiko-${w}x${h}`);
 check(`3 risiko aktif tersimpan + tombol mulai terlihat ${w}`,await page.evaluate(()=>{
   const b=document.getElementById('startRunBtn').getBoundingClientRect();
   return document.querySelectorAll('#riskRow .riskBtn.sel').length===3&&
     JSON.parse(localStorage.getItem('lentera-bintang-meta')).setup.risks.slot===true&&
     b.top>=0&&b.bottom<=innerHeight;}));
 await page.click('#startRunBtn');await sleep(1500);
 check(`gameplay + pendamping sprite ${w}`,await page.evaluate(()=>
   window.LB.mode==='playing'&&!!window.LB.compSpr&&
   window.LB.compSpr.texture.key==='comp-bintang'&&window.LB.passiveCap()===4));
 await page.keyboard.down('d');await sleep(700);await page.keyboard.up('d');
 // mini-boss -> fragmen pertama terjamin jatuh -> ambil
 await page.evaluate(()=>{const LB=window.LB;LB.spawnMidBoss();
   LB.midBoss.spr.setPosition(LB.player.x+160,LB.player.y);});
 await sleep(500);await shot(`gameplay-${w}x${h}`);
 await page.evaluate(()=>{const LB=window.LB;LB.hurtEnemy(LB.midBoss,999999,0,0);});
 await sleep(600);
 check(`fragmen pertama jatuh dari mini-boss ${w}`,await page.evaluate(()=>
   window.LB.gems.some(g=>g.fragment&&g.fragment!=='dup')||
   window.LB.runFragments.length===1));
 await page.evaluate(()=>{const LB=window.LB;
   const g=LB.gems.find(g=>g.fragment);
   if(g)g.spr.setPosition(LB.player.x,LB.player.y);});
 await sleep(800);
 check(`fragmen terambil tersimpan ${w}`,await page.evaluate(()=>
   Object.keys(Meta.fragments).length===1&&window.LB.runFragments.length===1));
 // pause: pendamping + risiko terbaca (tutup level-up dulu bila terbuka)
 for(let i=0;i<16;i++){
   const lvlVis=await page.evaluate(()=>
     document.getElementById('levelup').style.display==='flex');
   if(!lvlVis)break;
   await page.click('#choices .choice');await sleep(650);
 }
 await page.evaluate(()=>window.LB.pauseGame());await sleep(550);
 await auditScreen(`pause ${w}x${h}`);await shot(`pause-${w}x${h}`);
 await page.evaluate(()=>window.LB.resumeGame());await sleep(400);
 // boss mati -> results pendamping/risiko/fragmen
 await page.evaluate(()=>{const LB=window.LB;LB.spawnBoss();
   LB.hurtEnemy(LB.boss,999999,0,0);});
 await sleep(1600);
 // peti reward dulu bila menang
 const rewardVis=await page.evaluate(()=>
   document.getElementById('reward').style.display==='flex');
 if(rewardVis){await shot(`reward-${w}x${h}`);
   await page.click('#rewardChoices .rewardcard');await sleep(700);}
 await auditScreen(`results ${w}x${h}`);await shot(`results-${w}x${h}`);
 check(`results pendamping risiko fragmen ${w}`,await page.evaluate(()=>{
   const t=document.getElementById('endExtra').textContent;
   return document.getElementById('endscreen').style.display==='flex'&&
     t.includes('Pendamping: Penembak Bintang')&&t.includes('Risiko:')&&
     t.includes('Fragmen baru:');}));
 // Main Lagi -> setup lagi (floor tidak regresi)
 await page.click('#againBtn');await sleep(650);
 check(`main lagi ke setup ${w}`,await page.evaluate(()=>
   document.getElementById('setup').style.display==='flex'));
}

// performa kerumunan: metode alokasi sama v14 + pendamping penembak
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(`http://127.0.0.1:${port}/?v=15`,{waitUntil:'domcontentloaded'});await sleep(1600);
await page.evaluate(()=>{
 const LB=window.LB;
 Meta.companions={bintang:true};Meta.setup.companion='bintang';
 Meta.setup.risks={rapat:true,cepat:true,slot:false};Meta.setup.mode='pekat';saveMeta();
 LB.startGame();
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
   enemies:window.LB.enemies.length,comp:!!window.LB.compSpr})));}
const perf=await page.evaluate(()=>({img:window.__perf.img,tween:window.__perf.tween,frames:window.__perf.frames}));
const avg=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
const fr=perf.frames.slice(5).sort((a,b)=>a-b);
console.log('PERF v15:',JSON.stringify({img:perf.img,tween:perf.tween,
 frameAvg:+avg(fr).toFixed(1),frameP50:fr[Math.floor(fr.length/2)],
 childrenAvg:Math.round(avg(samples.map(s=>s.children))),
 musuhAkhir:samples[samples.length-1].enemies,comp:samples[0].comp}));
check('alokasi image <=50% v7 (2727)',perf.img<=1363,`img=${perf.img}`);
check('alokasi tween <=50% v7 (2912)',perf.tween<=1456,`tween=${perf.tween}`);
check('pendamping aktif di kerumunan',samples.every(s=>s.comp));
await shot('perf-ramai-844x390');
check('nol console error',errors.length===0,errors.slice(0,5).join(' | '));
await browser.close();server.close();
console.log(all?'QC v15 PASS':'QC v15 FAIL');
process.exit(all?0:1);
