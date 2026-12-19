import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v27-shots');fs.mkdirSync(shots,{recursive:true});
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
 await sleep(850); /* animasi masuk kartu .34dtk selesai dulu (CPU headless lambat) */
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
check('internal >=210 tanpa FAIL',failN===0&&passN>=210);
check('cek v27 internal lulus',/PASS v27 peramal gacha/.test(internal)&&
 /PASS v27 peramal tembakan/.test(internal)&&/PASS v27 peta takdir/.test(internal));

for(const[w,h]of[[844,390],[740,360]]){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(base+'?v=27',{waitUntil:'load'});await sleep(1200);
 await page.evaluate(()=>{localStorage.clear();location.reload();});
 await sleep(2000);
 check(`title chip v27 ${w}`,await page.evaluate(()=>
   document.querySelector('.versionchip').textContent==='v27'));
 /* setup: 7 hero, peramal terkunci, scroll jelas */
 await page.click('#playBtn');await sleep(700);
 await auditScreen(`setup 7 hero ${w}x${h}`);await shot(`setup-7hero-${w}x${h}`);
 const setupState=await page.evaluate(()=>{
   const cards=[...document.querySelectorAll('#charOpts .opt')];
   const sc=document.querySelector('#setup .setupScroll');
   return {n:cards.length,lastLocked:cards[6].classList.contains('locked'),
     lastText:cards[6].textContent,scrollable:sc.scrollHeight>sc.clientHeight+4,
     fade:!sc.classList.contains('noScroll')};});
 check(`setup 7 hero peramal terkunci scroll ${w}`,
   setupState.n===7&&setupState.lastLocked&&setupState.scrollable,
   JSON.stringify(setupState));
 await page.evaluate(()=>{document.querySelectorAll('#charOpts .opt')[6]
   .scrollIntoView({block:'center'});});
 await sleep(600);await shot(`setup-scroll-peramal-${w}x${h}`);
 const cardVis=await page.evaluate(()=>{
   const b=document.querySelectorAll('#charOpts .opt')[6].getBoundingClientRect();
   return b.top>=0&&b.bottom<=innerHeight&&b.left>=0&&b.right<=innerWidth;});
 check(`kartu peramal terjangkau setelah scroll ${w}`,cardVis);
 /* gacha klik nyata (RNG dikontrol agar deterministik dapat Peramal) */
 await page.evaluate(()=>{hideScreens();showOnlyScreen('menu');
   Meta.stars=200;Meta.pity=0;saveMeta();syncMetaUI();
   window.__rnd=Math.random;Math.random=()=>0.25;});
 await page.click('#shopHubBtn');await sleep(700);
 await auditScreen(`toko gacha ${w}x${h}`);
 await page.click('#gacha1Btn');await sleep(800);
 await shot(`gacha-peramal-${w}x${h}`);
 const gacha=await page.evaluate(()=>{Math.random=window.__rnd;return {
   owned:!!Meta.collection.peramal,stars:Meta.stars,
   result:document.getElementById('gachaResult').textContent,
   portrait:document.getElementById('gachaResult').innerHTML.includes('hero-peramal')};});
 check(`gacha klik nyata dapat Peramal EPIC ${w}`,
   gacha.owned&&gacha.stars===190&&gacha.result.includes('Peramal Kabut')&&
   gacha.result.includes('EPIC')&&gacha.portrait,JSON.stringify(gacha));
 await page.evaluate(()=>{document.querySelector('#shop .closeX').click();});
 await sleep(500);
 /* equip klik nyata di setup */
 await page.click('#playBtn');await sleep(700);
 await page.evaluate(()=>{document.querySelectorAll('#charOpts .opt')[6]
   .scrollIntoView({block:'center'});});
 await sleep(500);
 const cardBox=await page.evaluate(()=>{
   const b=document.querySelectorAll('#charOpts .opt')[6].getBoundingClientRect();
   return {x:b.left+b.width/2,y:b.top+b.height/2};});
 await page.mouse.click(cardBox.x,cardBox.y);await sleep(700);
 await shot(`equip-peramal-${w}x${h}`);
 const equip=await page.evaluate(()=>({char:Meta.equipped.character,
   name:document.getElementById('previewName').textContent,
   portrait:document.getElementById('plyPreview').innerHTML.includes('portrait-peramal'),
   sprite:document.getElementById('plyPreview').innerHTML.includes('hero-peramal')}));
 check(`equip peramal klik nyata + portrait ${w}`,
   equip.char==='peramal'&&equip.name.includes('Peramal')&&equip.portrait&&equip.sprite,
   JSON.stringify(equip));
 /* gameplay: rasi orbit + dash kabut + ultimate Peta Takdir */
 await page.click('#toMapBtn');await sleep(600);
 await page.click('#startRunBtn');await sleep(1800);
 const tut=await page.evaluate(()=>document.getElementById('tutorial').style.display);
 if(tut==='flex'){await page.click('#tutSkip');await sleep(300);}
 await page.evaluate(()=>{
   const LB=window.LB;LB.xpNext=999999;LB.spawnT=999999;
   LB.enemies.slice().forEach(e=>LB.destroyEnemyFx(e));LB.enemies=[];
   window.__foes=[];
   for(let i=0;i<10;i++){const e=LB.spawnEnemy('shade',false,{noAffix:true});
     const a=i/10*Math.PI*2;
     e.spr.setPosition(LB.player.x+Math.cos(a)*280,LB.player.y+Math.sin(a)*210);
     e.hp=99999;e.maxHp=99999;e.speed=0;window.__foes.push(e);}
   LB.stats.rasi=3;LB.rebuildOrbiters();LB.rasiStars.forEach(o=>o.t=0.1);
   LB.adrenaline=100;LB.syncSpecialHud();});
 await sleep(1600);
 await auditScreen(`gameplay peramal ${w}x${h}`);await shot(`gameplay-peramal-${w}x${h}`);
 const game1=await page.evaluate(()=>({mode:window.LB.mode,
   kit:window.LB.stats.kit,stars:window.LB.rasiStars.length,
   homing:window.LB.bullets.some(b=>b.homing&&b.element==='fate'),
   tex:window.LB.player.texture.key}));
 check(`gameplay peramal rasi orbit + homing ${w}`,
   game1.mode==='playing'&&game1.kit==='peramal'&&game1.stars===3&&game1.homing,
   JSON.stringify(game1));
 await page.evaluate(()=>{const LB=window.LB;LB.dashReadyAt=0;LB.iframes=0;
   window.__foes.forEach((e,i)=>{e.slowT=0;const a=i/10*Math.PI*2;
     e.spr.setPosition(LB.player.x+Math.cos(a)*180,LB.player.y+Math.sin(a)*150);});});
 await page.click('#dashBtn');await sleep(500);
 const dash=await page.evaluate(()=>({ifr:window.LB.iframes,
   slowed:window.__foes.filter(e=>e.slowT>0).length}));
 check(`dash kabut klik nyata slow sekitar ${w}`,dash.slowed>=3,JSON.stringify(dash));
 await shot(`dash-kabut-${w}x${h}`);
 const hpBefore=await page.evaluate(()=>
   window.__foes.reduce((a,e)=>a+Math.max(0,e.hp),0));
 await page.click('#specialBtn');await sleep(450);
 await shot(`peta-takdir-tandai-${w}x${h}`);
 const mark=await page.evaluate(()=>({special:!!window.LB.special,
   points:window.LB.special?window.LB.special.points.length:0,
   label:document.getElementById('specialLabel').textContent}));
 check(`ultimate Peta Takdir tandai layar ${w}`,
   mark.special&&mark.points>=8&&mark.label.includes('TANDAI'),
   JSON.stringify(mark));
 await sleep(3400);
 await shot(`peta-takdir-ledakan-${w}x${h}`);
 const hpAfter=await page.evaluate(()=>
   window.__foes.reduce((a,e)=>a+Math.max(0,e.hp),0));
 check(`ledakan berurutan melukai tanda ${w}`,hpAfter<hpBefore-200,
   `hp ${Math.round(hpBefore)} -> ${Math.round(hpAfter)}`);
 /* Kisah Hero: Karakter + Koleksi */
 await page.evaluate(()=>{Meta.bond.peramal=350;saveMeta();
   hideScreens();window.LB.quitToMenu();});
 await sleep(600);
 await page.click('#charHubBtn');await sleep(700);
 await page.click('#sheetName');await sleep(500);
 await auditScreen(`kisah peramal ${w}x${h}`);await shot(`kisah-peramal-${w}x${h}`);
 check(`kisah peramal di Karakter ${w}`,await page.evaluate(()=>{
   const t=document.getElementById('sheetDesc').textContent;
   return t.includes('Peramal kabut pembaca peta bintang')&&
     t.includes('lentera yang tidak padam');}));
 await page.evaluate(()=>{document.querySelector('#character .closeX').click();});
 await sleep(500);
 await page.click('#collectionBtn');await sleep(700);
 await page.click('#collTabs .hubTab[data-tab="character"]');await sleep(600);
 const collCards=await page.evaluate(()=>
   document.querySelectorAll('#collGrid .collCard').length);
 await page.evaluate(()=>{document.querySelectorAll('#collGrid .collCard')[6].click();});
 await sleep(500);await shot(`kisah-koleksi-peramal-${w}x${h}`);
 check(`kisah peramal di Koleksi 7 kartu ${w}`,collCards===7&&await page.evaluate(()=>
   document.querySelectorAll('#collGrid .collCard')[6].classList.contains('open')&&
   document.getElementById('collGrid').textContent.includes('Rasi Penjaga')));
 await page.evaluate(()=>{document.querySelector('#collection .closeX').click();});
 await sleep(500);
}

/* Migrasi save v26: equipped lama utuh, peramal terkunci default */
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(base+'?v=27',{waitUntil:'load'});await sleep(1000);
await page.evaluate(()=>{localStorage.clear();
 localStorage.setItem('lentera-bintang-meta',JSON.stringify({
  stars:500,wins:4,runs:40,totalKills:4000,tutorialDone:true,saveVersion:26,
  collection:{penjaga:true,lentera:true,amber:true,ksatria:true,pedang:true},
  equipped:{character:'ksatria',weapon:'pedang',skin:'amber'},
  setup:{skill:'orbit',map:'padang',mode:'normal',attrs:{vit:2,pow:1,agi:1,mag:1}},
  counters:{maps:{padang:true},forges:3},bond:{ksatria:400},ranks:{ksatria:2}}));
 location.reload();});
await sleep(2000);
const mig=await page.evaluate(()=>({stars:Meta.stars,saveVersion:Meta.saveVersion,
 char:Meta.equipped.character,weapon:Meta.equipped.weapon,
 peramal:!!Meta.collection.peramal,rank:Meta.ranks.ksatria,
 chip:document.querySelector('.versionchip').textContent}));
check('migrasi save v26 -> v27 equipped utuh peramal terkunci',
 mig.stars>=500&&mig.saveVersion===27&&mig.char==='ksatria'&&
 mig.weapon==='pedang'&&!mig.peramal&&mig.rank===2&&mig.chip==='v27',
 JSON.stringify(mig));
await shot('migrasi-v26-844x390');

/* SW precache v27 */
const sw=await page.evaluate(async()=>{
 const reg=await navigator.serviceWorker.getRegistration();
 const keys=await caches.keys();let cached=0;
 if(keys.includes('lentera-bintang-v27')){
   const c=await caches.open('lentera-bintang-v27');cached=(await c.keys()).length;}
 return {scope:reg?reg.scope:null,keys,cached};});
check('SW cache v27 precache >=42',sw.keys.includes('lentera-bintang-v27')&&sw.cached>=42,
 JSON.stringify(sw));

/* Performa kerumunan Peramal: homing + rasi + ultimate marks */
await page.evaluate(()=>{
 const LB=window.LB;
 Meta.collection.peramal=true;Meta.equipped.character='peramal';
 Meta.companions={bintang:true};Meta.setup.companion='bintang';Meta.compLv={bintang:3};
 Meta.setup.map='puncak';Meta.setup.mode='pekat';Meta.setup.challenge='gerombolan';
 Meta.counters.maps.reruntuhan=true;
 Meta.setup.risks={rapat:true,cepat:true,slot:false,nyawa:false};saveMeta();
 Settings.reduceFx=false;saveSettings();syncSettingsUI();
 LB.startGame();
 LB.spawnT=999999;LB.eventT=999999;LB.shrineT=999999;LB.bengkelIdx=99;LB.arenaEventT=999999;
 Object.assign(LB.stats,{shots:3,pierce:2,chain:2,frost:2,nova:2,orbit:2,rasi:3,
   sabitFajar:2,hp:99999,maxHp:99999,thorns:70});
 LB.rebuildOrbiters();LB.adrenaline=100;
 LB.enemies.slice().forEach(e=>LB.destroyEnemyFx(e));LB.enemies=[];
 const types=['shade','warden','summoner','spitter','brute','cultist'];
 for(let i=0;i<55;i++){const e=LB.spawnEnemy(types[i%types.length],i%17===0,{quiet:true});
   const a=i/55*Math.PI*2,r=190+(i%5)*46;
   e.spr.setPosition(LB.player.x+Math.cos(a)*r,LB.player.y+Math.sin(a)*r*.78);
   e.hp=999999;e.maxHp=999999;}
 LB.triggerSpecial(); /* tanda 40 musuh layar di tengah kerumunan */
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
   rasi:window.LB.rasiStars.length,bullets:window.LB.bullets.length,
   affix:window.LB.enemies.filter(e=>e.affix).length})));}
const perf=await page.evaluate(()=>({img:window.__perf.img,tween:window.__perf.tween,
 frames:window.__perf.frames,bullets:window.LB.bullets.length}));
const fr=perf.frames.slice(5).sort((a,b)=>a-b);
console.log('PERF v27:',JSON.stringify({img:perf.img,tween:perf.tween,
 frameAvg:+(fr.reduce((x,y)=>x+y,0)/Math.max(1,fr.length)).toFixed(1),
 frameP50:fr[Math.floor(fr.length/2)],
 childrenAvg:Math.round(samples.reduce((x,y)=>x+y.children,0)/samples.length),
 musuhAkhir:samples[samples.length-1].enemies,comp:samples[0].comp,
 rasi:samples[0].rasi,bulletsMax:Math.max(...samples.map(s=>s.bullets)),
 affix:samples[samples.length-1].affix}));
check('alokasi image <=50% v7 (2727)',perf.img<=1363,`img=${perf.img}`);
check('alokasi tween <=50% v7 (2912)',perf.tween<=1456,`tween=${perf.tween}`);
check('pendamping + rasi 3 + afiks maks2 di kerumunan peramal',
 samples.every(s=>s.comp&&s.rasi===3&&s.affix<=2));
await shot('perf-ramai-peramal-844x390');
check('nol console error',errors.length===0,errors.slice(0,5).join(' | '));
await browser.close();server.close();
console.log(all?'QC v27 PASS':'QC v27 FAIL');
process.exit(all?0:1);
