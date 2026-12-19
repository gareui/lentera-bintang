import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v17-shots');fs.mkdirSync(shots,{recursive:true});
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
   sc.querySelectorAll('button,h1,h2,h3,.card,.hubTab,.menuitem,.mapCard,.choice,.collCard,.rngBtn,.modeBtn,.achCard,.riskBtn,.poolChip,.poolInfo,#nextGoal,#endBreakdown,.bossChip').forEach(el=>{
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
check('internal >=167 tanpa FAIL',failN===0&&passN>=167);
check('cek v17 internal lulus',/PASS v17 balance boss/.test(internal)&&
 /PASS v17 customize pool/.test(internal)&&/PASS v17 feel/.test(internal)&&
 /PASS v17 telegraph bentuk/.test(internal));

const SEEN=['orbit','nova','chain','frost','multi','pierce','dmg','rate','speed','magnet','hp','dash','crit','regen','thorns','leech','exec','homing','swamp','clone','tower','echo','twin','firechain'];
for(const[w,h]of[[844,390],[740,360]]){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(`http://127.0.0.1:${port}/?v=17`,{waitUntil:'domcontentloaded'});await sleep(1400);
 // save v16 sehat (tanpa poolBan/haptic) -> migrasi aditif v17
 await page.evaluate((seen)=>{
   localStorage.clear();
   const seenSkills={};seen.forEach(id=>seenSkills[id]=true);
   localStorage.setItem('lentera-bintang-meta',JSON.stringify({
     stars:60,wins:2,runs:9,totalKills:640,totalGems:420,bestTime:300,bestKills:210,
     collection:{penjaga:true,lentera:true,amber:true,tabib:true},
     equipped:{character:'penjaga',weapon:'lentera',skin:'amber'},
     setup:{skill:'orbit',map:'padang',mode:'normal',attrs:{vit:2,pow:1,agi:1,mag:1},
       risks:{rapat:false,cepat:false,slot:false},companion:'none'},
     perks:{hp:1,dmg:1},seenSkills,tutorialDone:true,saveVersion:16}));
   location.reload();},SEEN);
 await sleep(1700);
 await auditScreen(`title ${w}x${h}`);await shot(`title-${w}x${h}`);
 check(`chip v17 + migrasi save v16 aditif ${w}`,await page.evaluate(()=>
   document.querySelector('.versionchip').textContent==='v17'&&
   Meta.stars>=60&&Meta.saveVersion===17&&
   Meta.poolBan&&Object.keys(Meta.poolBan).length===0&&
   Settings.haptic===true&&Meta.equipped.character==='penjaga'));
 // Koleksi: customize pool klik nyata maks 4 + signature terkunci
 await page.click('#collectionBtn');await sleep(650);
 await auditScreen(`koleksi-pool ${w}x${h}`);await shot(`koleksi-pool-${w}x${h}`);
 check(`poolInfo + toggle sentuh>=44 + signature terkunci ${w}`,await page.evaluate(()=>{
   const info=document.getElementById('poolInfo');
   const tog=document.querySelector('[data-pool-toggle="orbit"]');
   const sig=document.querySelector('[data-pool-toggle="homing"]');
   const tab=document.querySelector('#collTabs .hubTab');
   return info.style.display!=='none'&&info.textContent.includes('0/4')&&
     tog.getBoundingClientRect().height>=44&&tab.getBoundingClientRect().height>=44&&
     sig.disabled&&sig.textContent.includes('jalur Terbangun');}));
 for(const id of['orbit','nova','chain','frost']){
   await page.click(`[data-pool-toggle="${id}"]`);await sleep(320);
 }
 check(`ban 4 skill dari Koleksi tersimpan ${w}`,await page.evaluate(()=>
   Object.keys(Meta.poolBan).length===4&&Meta.poolBan.orbit===true&&
   document.getElementById('poolInfo').textContent.includes('4/4')&&
   document.querySelector('[data-pool-card="orbit"]').classList.contains('banned')&&
   JSON.parse(localStorage.getItem('lentera-bintang-meta')).poolBan.frost===true));
 await shot(`koleksi-pool-ban-${w}x${h}`);
 await page.click('[data-pool-toggle="pierce"]');await sleep(400);
 check(`ban ke-5 ditolak ${w}`,await page.evaluate(()=>
   Object.keys(Meta.poolBan).length===4&&!Meta.poolBan.pierce));
 await page.click('#collTabs .hubTab[data-tab="passive"]');await sleep(450);
 await shot(`koleksi-pasif-${w}x${h}`);
 await page.click('#collection .closeX');await sleep(500);
 // Setup: accordion Pool, unban 1 klik nyata, attr button >=44
 await page.click('#playBtn');await sleep(650);
 await page.evaluate(()=>{
   const head=[...document.querySelectorAll('#setup .accHead')]
     .find(b=>b.textContent.includes('Pool Level-Up'));
   head.scrollIntoView({block:'center'});head.click();});
 await sleep(650);
 await auditScreen(`setup-pool ${w}x${h}`);await shot(`setup-pool-${w}x${h}`);
 check(`setup pool summary + chip banned + hint ${w}`,await page.evaluate(()=>
   document.getElementById('sumPool').textContent.includes('4/4')&&
   document.querySelector('[data-pool-id="orbit"]').classList.contains('banned')&&
   document.querySelector('[data-pool-id="homing"]').disabled&&
   document.getElementById('poolHintSetup').textContent.includes('maks 4')));
 await page.evaluate(()=>document.querySelector('[data-pool-id="orbit"]')
   .scrollIntoView({block:'center'}));
 await sleep(250);
 await page.click('[data-pool-id="orbit"]');await sleep(450);
 check(`unban dari Setup ${w}`,await page.evaluate(()=>
   Object.keys(Meta.poolBan).length===3&&!Meta.poolBan.orbit&&
   document.getElementById('sumPool').textContent.includes('3/4')));
 await page.evaluate(()=>{
   const head=[...document.querySelectorAll('#setup .accHead')]
     .find(b=>b.textContent.includes('Atribut'));
   head.scrollIntoView({block:'center'});head.click();});
 await sleep(550);
 check(`tombol atribut >=44px ${w}`,await page.evaluate(()=>{
   const cs=getComputedStyle(document.querySelector('.attrBtns button'));
   return parseFloat(cs.width)>=44&&parseFloat(cs.height)>=44;}));
 await page.click('#setup .closeX');await sleep(500);
 // Pengaturan: haptic toggle klik nyata + tersimpan
 await page.click('#settingsBtn');await sleep(600);
 await auditScreen(`settings ${w}x${h}`);await shot(`settings-${w}x${h}`);
 await page.click('#setHaptic');await sleep(350);
 check(`haptic mati tersimpan ${w}`,await page.evaluate(()=>
   Settings.haptic===false&&
   JSON.parse(localStorage.getItem('lentera-bintang-settings')).haptic===false&&
   document.getElementById('setHaptic').getBoundingClientRect().height>=44));
 await page.click('#setHaptic');await sleep(350);
 check(`haptic nyala lagi ${w}`,await page.evaluate(()=>Settings.haptic===true));
 await page.click('#settings .closeX');await sleep(500);
 // gameplay: pool banned tidak ditawarkan + delay kartu 250ms
 await page.click('#playBtn');await sleep(600);
 await page.click('#toMapBtn');await sleep(550);
 await page.click('#startRunBtn');await sleep(1500);
 check(`gameplay + pool saring banned ${w}`,await page.evaluate(()=>{
   const LB=window.LB,pool=LB.levelPool().map(u=>u.id);
   return LB.mode==='playing'&&!pool.includes('nova')&&!pool.includes('chain')&&
     !pool.includes('frost')&&pool.includes('orbit')&&pool.includes('homing')&&
     LB.stats.magnet>=213;}));
 await page.keyboard.down('d');await sleep(600);await page.keyboard.up('d');
 await shot(`gameplay-${w}x${h}`);
 // klik tepat 450ms setelah levelUp (layar tampil 420ms, arming s.d. 670ms):
 // timer in-page agar tidak kalah oleh overhead puppeteer di SwiftShader
 await page.evaluate(()=>{window.LB.levelUp();
   setTimeout(()=>document.querySelector('#choices .choice')?.click(),450);});
 await sleep(750);
 check(`klik kartu <250ms diabaikan ${w}`,await page.evaluate(()=>
   window.LB.mode==='levelup'));
 await shot(`levelup-${w}x${h}`);
 await sleep(500);
 await page.click('#choices .choice');await sleep(500);
 check(`klik kartu setelah delay dipilih ${w}`,await page.evaluate(()=>
   window.LB.mode==='playing'));
 // telegraph bentuk: charger garis, boss cincin, spitter lingkaran
 const tele=await page.evaluate(()=>{
   const LB=window.LB;LB.stats.hp=9999;LB.stats.maxHp=9999;
   const ch=LB.spawnEnemy('charger',false);
   ch.spr.setPosition(LB.player.x+230,LB.player.y);ch.speed=0;LB.telegraphFx(ch);
   LB.spawnBoss();LB.boss.spr.setPosition(LB.player.x-260,LB.player.y-60);
   LB.boss.speed=0;LB.telegraphFx(LB.boss);
   const sp=LB.spawnEnemy('spitter',false);
   sp.spr.setPosition(LB.player.x+150,LB.player.y+90);sp.spitT=0;sp.speed=0;
   return {charger:!!ch.teleFx,boss:!!LB.boss.teleFx};
 });
 await sleep(700);
 await shot(`telegraph-${w}x${h}`);
 check(`telegraph charger+boss+spitter warn ${w}`,tele.charger&&tele.boss&&
   await page.evaluate(()=>window.LB.hazards.some(h=>h.warn!==undefined)));
 // boss soft-cap terukur di browser
 check(`boss soft-cap + crit diminishing ${w}`,await page.evaluate(()=>{
   const LB=window.LB;LB.time=30.5;
   const hp0=LB.boss.hp;LB.hurtEnemy(LB.boss,10000,0,0);
   const drop=hp0-LB.boss.hp;
   return drop>1500&&drop<2000&&Math.abs(critOverflowMul(2)-1.255)<1e-9&&
     Math.abs(critOverflowMul(3)-1.30)<1e-9;}));
 // pause: baris pool + perisai
 await page.evaluate(()=>{window.LB.boss=null;window.LB.mode='playing';window.LB.pauseGame();});
 await sleep(550);
 await auditScreen(`pause ${w}x${h}`);await shot(`pause-${w}x${h}`);
 check(`pause pool + perisai terbaca ${w}`,await page.evaluate(()=>{
   const t=document.getElementById('pauseBuild').textContent;
   return t.includes('Pool:')&&t.includes('Perisai Gerhana');}));
 await page.click('#resumeBtn');await sleep(400);
 await page.evaluate(()=>window.LB.quitToMenu());await sleep(500);
}

// performa kerumunan: metode alokasi sama v15/v16
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(`http://127.0.0.1:${port}/?v=17`,{waitUntil:'domcontentloaded'});await sleep(1600);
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
console.log('PERF v17:',JSON.stringify({img:perf.img,tween:perf.tween,
 frameAvg:+avg(fr).toFixed(1),frameP50:fr[Math.floor(fr.length/2)],
 childrenAvg:Math.round(avg(samples.map(s=>s.children))),
 musuhAkhir:samples[samples.length-1].enemies,comp:samples[0].comp}));
check('alokasi image <=50% v7 (2727)',perf.img<=1363,`img=${perf.img}`);
check('alokasi tween <=50% v7 (2912)',perf.tween<=1456,`tween=${perf.tween}`);
check('pendamping aktif di kerumunan',samples.every(s=>s.comp));
await shot('perf-ramai-844x390');
check('nol console error',errors.length===0,errors.slice(0,5).join(' | '));
await browser.close();server.close();
console.log(all?'QC v17 PASS':'QC v17 FAIL');
process.exit(all?0:1);
