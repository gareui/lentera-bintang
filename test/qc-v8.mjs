import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v8-shots');fs.mkdirSync(shots,{recursive:true});
const server=http.createServer((req,res)=>{const clean=req.url.split('?')[0];const p=path.join(root,clean==='/'?'index.html':clean);
 fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end()}else{res.writeHead(200,{'Content-Type':p.endsWith('.js')?'text/javascript':p.endsWith('.jpg')?'image/jpeg':'text/html'});res.end(d)}})});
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
   sc.querySelectorAll('button,h1,h2,h3,.card,.hubTab,.menuitem,.mapCard,.choice,.collCard,.shopitem,.gachaPanel').forEach(el=>{
    if(!vis(el))return;const b=el.getBoundingClientRect();
    let scrollable=false;for(let p=el.parentElement;p&&p!==sc;p=p.parentElement){
      const o=getComputedStyle(p).overflowY;if(o==='auto'||o==='scroll')scrollable=true;}
    if(!scrollable&&(b.left<-1||b.right>innerWidth+1||b.top<-1||b.bottom>innerHeight+1))
      bad.push(`${sc.id}:${el.id||el.className}:${Math.round(b.left)},${Math.round(b.top)},${Math.round(b.right)},${Math.round(b.bottom)}`);
   });
  });
  return {bad:bad.slice(0,12),text:document.body.innerText};
 });
 check(`overflow ${name}`,r.bad.length===0,JSON.stringify(r.bad));
 return r;
}

// internal tests (termasuk matriks pool 200x/hero)
await page.setViewport({width:1280,height:720});
await page.goto(`http://127.0.0.1:${port}/?test=1`,{waitUntil:'domcontentloaded'});await sleep(6000);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
const passN=(internal.match(/PASS/g)||[]).length,failN=(internal.match(/FAIL/g)||[]).length;
console.log(`INTERNAL: ${passN} PASS ${failN} FAIL`);
if(failN)console.log(internal.split('|').filter(x=>x.includes('FAIL')).join('\n'));
check('internal >=118 tanpa FAIL',failN===0&&passN>=118);

// klik nyata dua ukuran ponsel
for(const[w,h]of[[844,390],[740,360]]){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(`http://127.0.0.1:${port}/?v=8`,{waitUntil:'domcontentloaded'});await sleep(1400);
 let r=await auditScreen(`title ${w}x${h}`);await shot(`title-${w}x${h}`);
 check(`chip v8 ${w}`,/(^|\s)v8(\s|$)/i.test(r.text));
 await page.click('#playBtn');await sleep(600);r=await auditScreen(`setup ${w}x${h}`);await shot(`setup-${w}x${h}`);
 await page.click('#toMapBtn');await sleep(550);r=await auditScreen(`map ${w}x${h}`);await shot(`map-${w}x${h}`);
 const cards=await page.$$('#mapGrid .mapCard');await cards[1].click();await sleep(350);
 await page.click('#startRunBtn');await sleep(1200);
 const hud=await page.evaluate(()=>({mode:window.LB.mode,map:window.LB.map.id,
   dash:(()=>{const b=document.getElementById('dashBtn').getBoundingClientRect();
     return {right:Math.round(b.right),bottom:Math.round(b.bottom),w:Math.round(b.width)};})(),
   special:(()=>{const b=document.getElementById('specialBtn').getBoundingClientRect();
     return {right:Math.round(b.right),bottom:Math.round(b.bottom)};})()}));
 check(`gameplay klik nyata ${w}`,hud.mode==='playing'&&hud.map==='rawa',JSON.stringify(hud));
 check(`dash/special di atas analog kanan ${w}`,hud.dash.bottom<h-90&&hud.special.bottom<h-90,JSON.stringify(hud));
 await shot(`gameplay-${w}x${h}`);
 await page.click('#pauseBtn');await sleep(500);r=await auditScreen(`jeda ${w}x${h}`);
 await page.click('#pause .closeX');await sleep(350);
 check(`resume ${w}`,await page.evaluate(()=>window.LB.mode)==='playing');
}

// dua analog bersamaan: kiri gerak ke kiri, kanan bidik ke atas
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(`http://127.0.0.1:${port}/?v=8`,{waitUntil:'domcontentloaded'});await sleep(1400);
await page.evaluate(()=>{Meta.equipped.character='penjaga';Meta.equipped.weapon='lentera';saveMeta();
  const LB=window.LB;LB.startGame();LB.spawnT=999999;LB.eventT=999999;LB.shrineT=999999;
  LB.enemies.slice().forEach(e=>e.spr.destroy());LB.enemies=[];});
await sleep(400);
const x0=await page.evaluate(()=>window.LB.player.x);
const cdp=await page.createCDPSession();
const touch=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,
  touchPoints:pts.map((p,i)=>({x:p[0],y:p[1],id:i+1}))});
await touch('touchStart',[[170,300],[680,300]]);
await sleep(120);
await touch('touchMove',[[120,300],[680,215]]);
await sleep(1600);
const dual=await page.evaluate(()=>{const LB=window.LB;return {
  joy:LB.joy.active,joyX:+LB.joy.x.toFixed(2),aim:LB.aim.active,src:LB.aim.source,
  ang:+LB.aim.ang.toFixed(2),aimFx:LB.aimFx.visible,
  bullets:LB.bullets.map(b=>({vx:Math.round(b.vx),vy:Math.round(b.vy)})),
  aimBase:document.getElementById('aimBase').style.display,
  joyBase:document.getElementById('joyBase').style.display};});
const x1=await page.evaluate(()=>window.LB.player.x);
console.log('DUAL:',JSON.stringify(dual),'x',Math.round(x0),'->',Math.round(x1));
check('dua analog bersamaan aktif',dual.joy&&dual.aim&&dual.src==='touch'&&
  dual.aimBase==='block'&&dual.joyBase==='block');
check('gerak kiri + bidik atas',x1<x0-25&&Math.abs(dual.ang+Math.PI/2)<0.35&&dual.aimFx);
check('serangan dasar mengikuti bidik (ke atas)',
  dual.bullets.length>0&&dual.bullets.every(b=>b.vy<0),JSON.stringify(dual.bullets));
await shot('dual-analog-844x390');
await touch('touchEnd',[]);
await sleep(300);
const released=await page.evaluate(()=>({aim:window.LB.aim.active,joy:window.LB.joy.active,
  aimFx:window.LB.aimFx.visible}));
check('lepas analog kembali auto',!released.aim&&!released.joy&&!released.aimFx,JSON.stringify(released));

// kartu level-up Ksatria: tanpa skill proyektil, ada KHAS
await page.evaluate(()=>{Meta.equipped.character='ksatria';saveMeta();
  const LB=window.LB;LB.startGame();LB.upLevels={};LB.levelUp();});
await sleep(800);
const kcards=await page.evaluate(()=>[...document.querySelectorAll('#choices .choice')]
  .map(c=>c.innerText.replace(/\n/g,' ')));
console.log('KARTU KSATRIA:',kcards.join(' | '));
check('kartu ksatria tanpa proyektil',
  !kcards.some(t=>/Tembakan Ganda|Panah Tembus|Petir Konstelasi/.test(t)));
await shot('levelup-ksatria-844x390');
// paksa eksklusif muncul untuk screenshot KHAS
await page.evaluate(()=>{const LB=window.LB;hideScreens();LB.mode='playing';
  LB.upLevels={orbit:5,nova:4,frost:4,dmg:5,rate:5,speed:5,magnet:5,hp:5};LB.levelUp();});
await sleep(800);
const khas=await page.evaluate(()=>[...document.querySelectorAll('#choices .choice')]
  .map(c=>c.innerText.replace(/\n/g,' ')));
console.log('KARTU KHAS:',khas.join(' | '));
check('kartu KHAS eksklusif ksatria tampil',
  khas.some(t=>/KHAS/.test(t)&&/Tebasan Kembar|Rantai Api Korona/.test(t)));
await shot('levelup-khas-844x390');
// setup ksatria: senjata proyektil terkunci
await page.evaluate(()=>{hideScreens();Meta.equipped.character='ksatria';
  Meta.collection.panah=true;Meta.collection.tombak=true;saveMeta();openSetup();});
await sleep(600);
const wopts=await page.evaluate(()=>[...document.querySelectorAll('#weaponOpts .opt')]
  .map(b=>({t:b.innerText.replace(/\n/g,' '),locked:b.classList.contains('locked'),title:b.title})));
console.log('SENJATA KSATRIA:',JSON.stringify(wopts));
check('senjata proyektil terkunci di setup ksatria',
  wopts.filter(o=>o.locked&&/Tidak cocok/.test(o.title)).length===2);
await shot('setup-ksatria-844x390');
// koleksi eksklusif berlabel KHAS
await page.evaluate(()=>{Meta.seenSkills.homing=true;Meta.seenSkills.twin=true;saveMeta();openCollection();});
await sleep(600);
const coll=await page.evaluate(()=>document.getElementById('collGrid').textContent);
check('koleksi label KHAS hero',/KHAS Penjaga Lentera/.test(coll)&&/KHAS Ksatria Korona/.test(coll));
await shot('koleksi-844x390');

// performa skenario ramai (baseline v7 audit: 2727 image, 2912 tween)
await page.goto(`http://127.0.0.1:${port}/?v=8`,{waitUntil:'domcontentloaded'});await sleep(1400);
await page.evaluate(()=>{
 const LB=window.LB;Meta.equipped.character='penjaga';LB.startGame();
 LB.spawnT=999999;LB.eventT=999999;LB.shrineT=999999;
 Object.assign(LB.stats,{shots:3,pierce:2,chain:2,frost:2,nova:2,orbit:2,homing:2,hp:99999,maxHp:99999});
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
await page.evaluate(()=>{window.__perf.img=0;window.__perf.tween=0;window.__perf.frames=[];
 window.__perf.vfxAlloc0=window.LB._vfxAlloc||0;});
let samples=[];
for(let i=0;i<19;i++){await sleep(500);
 samples.push(await page.evaluate(()=>({children:window.LB.children.list.length,
   tweens:window.LB.tweens.getTweens().length,vfx:window.LB.vfxActiveCount(),
   budget:window.LB.vfxBudget(),tier:window.LB._vfxTier||0,
   enemies:window.LB.enemies.length})));}
const perf=await page.evaluate(()=>({img:window.__perf.img,tween:window.__perf.tween,
 frames:window.__perf.frames,vfxAlloc:(window.LB._vfxAlloc||0)-window.__perf.vfxAlloc0,
 pool:(window.LB._vfxPool||[]).length}));
const avg=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
const fr=perf.frames.slice(5).sort((a,b)=>a-b);
console.log('PERF v8:',JSON.stringify({img:perf.img,tween:perf.tween,
 vfxAllocBaru:perf.vfxAlloc,pool:perf.pool,
 frameAvg:+avg(fr).toFixed(1),frameP50:fr[Math.floor(fr.length/2)],
 childrenAvg:Math.round(avg(samples.map(s=>s.children))),
 tweenAktifAvg:Math.round(avg(samples.map(s=>s.tweens))),
 vfxAvg:+avg(samples.map(s=>s.vfx)).toFixed(1),
 budgetAkhir:samples[samples.length-1].budget,tierAkhir:samples[samples.length-1].tier,
 musuhAkhir:samples[samples.length-1].enemies}));
check('alokasi image turun >=50% vs v7 (2727)',perf.img<=1363,`img=${perf.img}`);
check('alokasi tween turun >=50% vs v7 (2912)',perf.tween<=1456,`tween=${perf.tween}`);
await shot('perf-ramai-844x390');

console.log('ERRORS:',JSON.stringify(errors));all&&=errors.length===0;
console.log(all?'QC V8 PASS':'QC V8 FAIL');
await browser.close();server.close();
process.exit(all?0:1);
