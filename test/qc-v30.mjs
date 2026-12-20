import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v30-shots');fs.mkdirSync(shots,{recursive:true});
const MIME={'.js':'text/javascript','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json','.html':'text/html','.json':'application/json'};
const server=http.createServer((req,res)=>{let clean=decodeURIComponent(req.url.split('?')[0]);
 if(clean.startsWith('/lentera-bintang/'))clean=clean.slice('/lentera-bintang'.length);
 else if(clean==='/lentera-bintang')clean='/';
 const p=path.join(root,clean==='/'?'index.html':clean);
 fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end()}else{res.writeHead(200,{'Content-Type':MIME[path.extname(p)]||'text/html'});res.end(d)}});});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const base=`http://127.0.0.1:${port}/lentera-bintang/`;
const exe=process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const browser=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu-sandbox','--use-gl=swiftshader']});
const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let all=true;
const check=(n,c,x='')=>{console.log(`${c?'PASS':'FAIL'} ${n} ${x}`);all&&=!!c;};
const shot=async n=>page.screenshot({path:path.join(shots,n+'.png')});
async function overflow(name){await sleep(600);const bad=await page.evaluate(()=>{
 const vis=el=>{const s=getComputedStyle(el),b=el.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&b.width>0&&b.height>0;};
 const out=[];document.querySelectorAll('.screen').forEach(sc=>{if(!vis(sc))return;
  sc.querySelectorAll('button,h1,h2,.card,.mapCard,.choice,.slotCell').forEach(el=>{if(!vis(el))return;
   let scr=false;for(let p=el.parentElement;p&&p!==sc;p=p.parentElement){const o=getComputedStyle(p).overflowY;if(o==='auto'||o==='scroll')scr=true;}
   const b=el.getBoundingClientRect();
   if(!scr&&(b.left<-1||b.right>innerWidth+1||b.top<-1||b.bottom>innerHeight+1))out.push(sc.id+':'+(el.id||el.className));});});
 return out.slice(0,8);});check('overflow '+name,bad.length===0,JSON.stringify(bad));}

/* internal */
await page.setViewport({width:1280,height:720});
await page.goto(base+'?test=1',{waitUntil:'load'});await sleep(18000);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
const passN=(internal.match(/PASS/g)||[]).length,failN=(internal.match(/FAIL/g)||[]).length;
console.log(`INTERNAL: ${passN} PASS ${failN} FAIL`);
if(failN)console.log(internal.split('|').filter(x=>x.includes('FAIL')).join('\n'));
check('internal >=224 tanpa FAIL',failN===0&&passN>=224);
check('cek v30 internal',/PASS v30 levelup 4/.test(internal)&&/PASS v30 gem merge/.test(internal)&&/PASS v30 pity magnet/.test(internal)&&/PASS v30 peti condong/.test(internal)&&/PASS v30 forge tinggalkan/.test(internal));
check('floor v29/v28 utuh',/PASS v29 diet teks/.test(internal)&&/PASS v29 slot hadiah/.test(internal)&&/PASS v28 jackpot/.test(internal)&&/PASS v28 stasiun/.test(internal)&&/PASS v28 loadout/.test(internal));

for(const[w,h]of[[844,390],[740,360]]){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(base+'?v=30',{waitUntil:'load'});await sleep(1000);
 await page.evaluate(()=>{localStorage.clear();location.reload();});await sleep(1800);
 check(`chip v30 ${w}`,await page.evaluate(()=>document.querySelector('.versionchip').textContent==='v30'));
 await shot(`title-${w}x${h}`);
 await page.click('#playBtn');await sleep(700);await overflow(`loadout ${w}`);
 await shot(`loadout-${w}x${h}`);
 await page.click('#toMapBtn');await sleep(600);await overflow(`map ${w}`);
 const mapCols=await page.evaluate(()=>{const cs=[...document.querySelectorAll('#mapGrid .mapCard')];
  return{n:cs.length,tops:[...new Set(cs.map(c=>Math.round(c.getBoundingClientRect().top)))]};});
 check(`map kartu sebaris ${w}`,mapCols.n===4&&mapCols.tops.length===1,JSON.stringify(mapCols));
 await shot(`map-${w}x${h}`);
 await page.click('#startRunBtn');await sleep(1400);
 /* HUD placement v30 */
 const hud=await page.evaluate(()=>{const r=id=>{const b=document.getElementById(id).getBoundingClientRect();
   return{x:Math.round(b.left),y:Math.round(b.top),r:Math.round(b.right),b:Math.round(b.bottom),w:Math.round(b.width),h:Math.round(b.height)};};
  return{xp:r('xpbar'),lv:r('xplabel'),hp:r('hpwrap'),tray:r('buildTray'),timer:r('timerbox'),
   coin:r('coinbox'),kill:r('killbox'),special:r('specialBtn'),dash:r('dashBtn'),W:innerWidth,H:innerHeight};});
 console.log('HUD',w,JSON.stringify(hud));
 check(`HUD XP penuh+LEVEL kiri atas ${w}`,hud.xp.w>=w-2&&hud.xp.y<=2&&hud.lv.x<w*0.25&&hud.lv.y<40);
 check(`HUD HP bawah XP + tray kiri bawah HP ${w}`,hud.hp.y>=hud.lv.y&&hud.tray.x<w*0.3&&hud.tray.y>hud.hp.b-4&&hud.tray.b<h*0.75);
 check(`HUD timer tengah koin/kill kanan ${w}`,Math.abs((hud.timer.x+hud.timer.r)/2-w/2)<w*0.18&&hud.coin.x>w*0.55&&hud.kill.x>hud.coin.x);
 check(`HUD special/dash kanan bawah besar ${w}`,hud.special.r>w*0.7&&hud.dash.r>w*0.8&&hud.special.h>=56&&hud.dash.h>=56);
 await shot(`gameplay-${w}x${h}`);
 /* level-up 4 kartu sejajar + peran */
 await page.evaluate(()=>{const LB=window.LB;LB.upLevels={orbit:5,nova:3};
  LB.levelPicks=null;LB.gainXp(9999);});await sleep(1200);
 await overflow(`levelup ${w}`);
 const lv=await page.evaluate(()=>{const cs=[...document.querySelectorAll('#choices .choice')];
  return{n:cs.length,tops:[...new Set(cs.map(c=>Math.round(c.getBoundingClientRect().top)))],
   roles:cs.filter(c=>c.querySelector('.roleTag')).length,
   rng:['rerollBtn','elimBtn','holdBtn'].every(id=>!!document.getElementById(id))};});
 check(`levelup 4 kartu sejajar ${w}`,lv.n===4&&lv.tops.length===1&&lv.rng,JSON.stringify(lv));
 await shot(`levelup-${w}x${h}`);
 await page.evaluate(()=>{window.LB.xp=0;});
 await page.click('#choices .choice');await sleep(600);
 check(`pilih kartu jalan ${w}`,await page.evaluate(()=>window.LB.mode==='playing'));
 /* pause build kiri stat kanan */
 await page.click('#pauseBtn');await sleep(700);await overflow(`pause ${w}`);
 const pause=await page.evaluate(()=>{const L=document.querySelector('#pauseBuild .pbLeft');
  const R=document.querySelector('#pauseBuild .pbRight');
  if(!L||!R)return{ok:false};
  const a=L.getBoundingClientRect(),b=R.getBoundingClientRect();
  return{ok:a.left<b.left,role:!!document.querySelector('#pauseBuild .roleTag')};});
 check(`pause build kiri stat kanan ${w}`,pause.ok,JSON.stringify(pause));
 await shot(`pause-${w}x${h}`);
 await page.click('#resumeBtn');await sleep(500);
 /* segel lebur klik nyata */
 await page.evaluate(()=>{const LB=window.LB;LB.stamps=['bara','luas'];LB.openStamp('mata');});
 await sleep(500);await overflow(`segel ${w}`);await shot(`segel-${w}x${h}`);
 const stars0=await page.evaluate(()=>window.LB.runStars);
 await page.click('[data-melt-slot="0"]');await sleep(500);
 const melt=await page.evaluate(()=>({stamps:window.LB.stamps,ban:window.LB.stampBan.has('bara'),
  stars:window.LB.runStars,mode:window.LB.mode}));
 check(`lebur segel klik ${w}`,!melt.stamps.includes('bara')&&melt.ban&&melt.stars===stars0+3,JSON.stringify(melt));
 await page.click('#stampLeaveBtn');await sleep(500);
 /* slot */
 await page.evaluate(()=>{window.LB.spawnShrine();window.LB.openRisk();
  window.LB.spinSlot(['fire','fire','fire','frost','frost','frost','bolt','bolt','bolt']);});
 await sleep(600);await overflow(`slot ${w}`);await shot(`slot-${w}x${h}`);
 check(`slot jackpot klaim ${w}`,await page.evaluate(()=>
  document.getElementById('slotClaimBtn').classList.contains('show')));
 await page.click('#slotClaimBtn');await sleep(400);
 await page.click('#slotLeaveBtn');await sleep(500);
 /* results ringkas */
 await page.evaluate(()=>{const LB=window.LB;LB.spawnBoss();LB.hurtEnemy(LB.boss,9999999,0,0);});
 await sleep(1600);
 const res=await page.evaluate(()=>({mode:window.LB.mode,
  reward:document.getElementById('reward').style.display,
  cards:document.querySelectorAll('#rewardChoices .rewardcard').length,
  elim:!!document.querySelector('#reward #elimBtn')}));
 check(`peti boss tanpa eliminate ${w}`,res.cards===3&&!res.elim,JSON.stringify(res));
 await shot(`peti-boss-${w}x${h}`);
 await page.click('#rewardChoices .rewardcard');await sleep(700);
 await overflow(`results ${w}`);await shot(`results-${w}x${h}`);
 check(`results tampil ${w}`,await page.evaluate(()=>
  document.getElementById('endscreen').style.display==='flex'));
}
/* save lama aman: save v15-ish minimal + field tak dikenal */
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(base+'?v=30',{waitUntil:'load'});await sleep(1200);
await page.evaluate(()=>{localStorage.clear();
 const old={stars:123,wins:2,equipped:{character:'penjaga',weapon:'lentera',skin:'amber'},
  collection:{penjaga:true,lentera:true,amber:true},perks:{hp:1},saveVersion:15,
  fieldMasaDepan:{x:1}};
 localStorage.setItem('lentera-bintang-meta',JSON.stringify(old));location.reload();});
await sleep(2000);
const oldSave=await page.evaluate(()=>({stars:window.Meta.stars,
 chip:document.querySelector('.versionchip').textContent}));
console.log('OLD SAVE',JSON.stringify(oldSave));
check('save lama aman',oldSave.stars>=123&&oldSave.chip==='v30');
/* performa kerumunan + gem cap */
const perf=await page.evaluate(async()=>{const LB=window.LB;LB.startGame();LB.xpNext=999999;
 for(let i=0;i<55;i++)LB.spawnEnemy(['shade','sprinter','charger','splitter'][i%4],i%11===0,{noAffix:true});
 for(let i=0;i<300;i++)LB.dropGem(LB.player.x+300+i*2,LB.player.y+200,1);
 const gems=LB.gems.filter(g=>g.val>0).length;
 const a0=LB._vfxAlloc||0,t0=performance.now();
 await new Promise(r=>setTimeout(r,3000));
 return{enemies:LB.enemies.length,gems,alloc:(LB._vfxAlloc||0)-a0,ms:Math.round(performance.now()-t0)};});
console.log('PERF',JSON.stringify(perf));
check('kerumunan 55 musuh + gem cap 220',perf.enemies>=40&&perf.gems<=220);
await shot('perf-ramai-844x390');
check('nol console error',errors.length===0,errors.slice(0,3).join(' | '));
await browser.close();server.close();
console.log(all?'QC v30 PASS':'QC v30 FAIL');process.exit(all?0:1);
