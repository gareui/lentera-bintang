import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v29-shots');fs.mkdirSync(shots,{recursive:true});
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
/* v29: kata terlihat di viewport (sebelum v29 @844x390: title 18,
   loadout 54, map 69, HUD 28, levelup 75, slot 71, toko 22, koleksi 37) */
const BEFORE={title:18,loadout:54,map:69,hud:28,levelup:75,slot:71,toko:22,koleksi:37};
async function words(name){
 const n=await page.evaluate(()=>{let c=0;const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t;
  while(t=w.nextNode()){const s=t.textContent.trim();if(!s)continue;const el=t.parentElement;if(!el)continue;
   const cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity===0)continue;
   const r=document.createRange();r.selectNodeContents(t);const b=r.getBoundingClientRect();
   if(b.width===0||b.height===0)continue;
   if(b.bottom<0||b.top>innerHeight||b.right<0||b.left>innerWidth)continue;
   c+=s.split(/\s+/).filter(x=>/[A-Za-z0-9★%+]/.test(x)).length;}return c;});
 console.log(`WORDS ${name} ${BEFORE[name]} -> ${n}`);
 check(`kata ${name} turun`,name==='toko'?n<=BEFORE[name]:n<BEFORE[name],`${BEFORE[name]}->${n}`);
 return n;}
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
await page.goto(base+'?test=1',{waitUntil:'load'});await sleep(16000);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
const passN=(internal.match(/PASS/g)||[]).length,failN=(internal.match(/FAIL/g)||[]).length;
console.log(`INTERNAL: ${passN} PASS ${failN} FAIL`);
if(failN)console.log(internal.split('|').filter(x=>x.includes('FAIL')).join('\n'));
check('internal >=219 tanpa FAIL',failN===0&&passN>=219);
check('cek v29 internal',/PASS v29 diet teks/.test(internal)&&/PASS v29 detail tap/.test(internal)&&/PASS v29 slot hadiah/.test(internal)&&/PASS v29 kartu levelup/.test(internal));
check('floor v28 utuh',/PASS v28 jackpot/.test(internal)&&/PASS v28 proyektil sapu/.test(internal)&&/PASS v28 loadout/.test(internal)&&/PASS v28 kebun/.test(internal)&&/PASS v28 banner/.test(internal)&&/PASS v28 ultimate/.test(internal)&&/PASS v28 stasiun/.test(internal));

for(const[w,h]of[[844,390],[740,360]]){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(base+'?v=29',{waitUntil:'load'});await sleep(1000);
 await page.evaluate(()=>{localStorage.clear();location.reload();});await sleep(1800);
 check(`chip v29 ${w}`,await page.evaluate(()=>document.querySelector('.versionchip').textContent==='v29'));
 await words('title');await shot(`title-${w}x${h}`);
 await page.click('#playBtn');await sleep(700);await overflow(`loadout ${w}`);
 await words('loadout');await shot(`loadout-${w}x${h}`);
 /* tap-detail ⓘ nyata: detail terbuka, pilihan tidak berubah */
 const heroBefore=await page.evaluate(()=>window.Meta.equipped.character);
 await page.click('#charOpts .opt .infoDot');await sleep(400);
 const det=await page.evaluate(()=>({show:document.getElementById('detailPop').classList.contains('show'),
  body:document.getElementById('detailBody').textContent,hero:window.Meta.equipped.character}));
 check(`detail tap loadout ${w}`,det.show&&det.body.length>3&&det.hero===heroBefore,det.body.slice(0,40));
 await shot(`detail-${w}x${h}`);
 await page.click('#detailClose');await sleep(300);
 check(`detail tutup ${w}`,await page.evaluate(()=>!document.getElementById('detailPop').classList.contains('show')));
 await page.click('#toMapBtn');await sleep(600);await overflow(`map ${w}`);
 await words('map');await shot(`map-${w}x${h}`);
 await page.click('#startRunBtn');await sleep(1200);
 const banner=await page.evaluate(()=>{const b=document.getElementById('banner'),r=b.getBoundingClientRect();
  return{cy:r.top+r.height/2,text:b.textContent};});
 check(`banner singkat di atas ${w}`,banner.cy<h*0.32,JSON.stringify(banner));
 await words('hud');await shot(`gameplay-${w}x${h}`);
 await sleep(2600);
 const gone=await page.evaluate(()=>({b:document.getElementById('banner').style.opacity,
  o:document.getElementById('objective').style.display}));
 check(`banner+objective hilang ${w}`,gone.b==='0'&&gone.o==='none',JSON.stringify(gone));
 /* level-up: kartu angka + ⓘ tidak memilih, klik kartu memilih */
 await page.evaluate(()=>window.LB.gainXp(9999));await sleep(1100);
 await overflow(`levelup ${w}`);await words('levelup');await shot(`levelup-${w}x${h}`);
 await page.click('#choices .choice .infoDot');await sleep(400);
 const lvDet=await page.evaluate(()=>({show:document.getElementById('detailPop').classList.contains('show'),
  mode:window.LB.mode}));
 check(`detail tap levelup tidak memilih ${w}`,lvDet.show&&lvDet.mode==='levelup',JSON.stringify(lvDet));
 await page.click('#detailClose');await sleep(300);
 await page.evaluate(()=>{window.LB.xp=0;});
 await page.click('#choices .choice');await sleep(600);
 check(`pilih kartu jalan ${w}`,await page.evaluate(()=>window.LB.mode==='playing'));
 /* stasiun fisik + slot jackpot klaim */
 const st=await page.evaluate(()=>{const LB=window.LB;LB.forgeLastAt=-999;
  LB.dropForge(LB.player.x+190,LB.player.y-120);LB.spawnBengkel();LB.spawnShrine();
  return{forge:LB.gems.some(g=>g.forge&&g.noMagnet),bengkel:!!LB.bengkel,shrine:!!LB.shrine&&!!LB.shrineLabel};});
 check(`stasiun fisik ${w}`,st.forge&&st.bengkel&&st.shrine,JSON.stringify(st));
 await page.evaluate(()=>{window.LB.openRisk();window.LB.spinSlot(['fire','fire','fire','frost','frost','frost','bolt','bolt','bolt']);});
 await sleep(500);await overflow(`slot jackpot ${w}`);
 await words('slot');await shot(`slot-jackpot-${w}x${h}`);
 const slot=await page.evaluate(()=>({claim:document.getElementById('slotClaimBtn').classList.contains('show'),
  reward:document.getElementById('slotReward').textContent,win:document.querySelectorAll('#slotGrid .slotCell.win').length}));
 const claimRect=await page.evaluate(()=>{const r=document.getElementById('slotClaimBtn').getBoundingClientRect();return{top:r.top,bottom:r.bottom,h:innerHeight};});
 check(`jackpot ikon angka menunggu klaim ${w}`,slot.claim&&slot.reward.includes('JACKPOT')&&slot.reward.includes('🔥 +12%')&&!slot.reward.includes('Damage')&&slot.win===9&&claimRect.bottom<=claimRect.h&&claimRect.top>=0,slot.reward.replace(/\n/g,' '));
 await page.click('#slotClaimBtn');await sleep(400);
 const claimed=await page.evaluate(()=>document.getElementById('slotResult').textContent);
 check(`klaim berhasil ${w}`,claimed.includes('Diklaim'),claimed);
 await page.click('#slotLeaveBtn');await sleep(500);
 const ult=await page.evaluate(()=>{const LB=window.LB;LB.adrenaline=100;LB.syncSpecialHud();
  return{hint:document.getElementById('specialHint').textContent,ready:document.getElementById('specialBtn').classList.contains('ready')};});
 check(`ultimate siap terbaca ${w}`,ult.ready&&ult.hint.includes('SIAP'),JSON.stringify(ult));
 await page.tap('#specialBtn');await sleep(400);
 check(`ultimate jalan sekali tap ${w}`,await page.evaluate(()=>!!window.LB.special));
 /* toko + koleksi */
 await page.evaluate(()=>window.LB.quitToMenu());await sleep(800);
 await page.click('#shopHubBtn');await sleep(700);await overflow(`toko ${w}`);
 await words('toko');await shot(`toko-${w}x${h}`);
 await page.click('#tabPerks');await sleep(500);await shot(`toko-perk-${w}x${h}`);
 await page.click('#tabAch');await sleep(500);await shot(`toko-ach-${w}x${h}`);
 await page.click('#shop .closeX');await sleep(500);
 await page.click('#collectionBtn');await sleep(700);await overflow(`koleksi ${w}`);
 await words('koleksi');await shot(`koleksi-${w}x${h}`);
 await page.click('#collection .closeX');await sleep(400);
}
/* performa kerumunan */
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(base+'?v=29',{waitUntil:'load'});await sleep(1500);
const perf=await page.evaluate(async()=>{const LB=window.LB;LB.startGame();
 for(let i=0;i<55;i++)LB.spawnEnemy(['shade','sprinter','charger','splitter'][i%4],i%11===0,{noAffix:true});
 const a0=LB._vfxAlloc||0,t0=performance.now();
 await new Promise(r=>setTimeout(r,3000));
 return{enemies:LB.enemies.length,alloc:(LB._vfxAlloc||0)-a0,ms:Math.round(performance.now()-t0)};});
console.log('PERF',JSON.stringify(perf));
check('kerumunan 55 musuh jalan',perf.enemies>=40);
await shot('perf-ramai-844x390');
check('nol console error',errors.length===0,errors.slice(0,3).join(' | '));
await browser.close();server.close();
console.log(all?'QC v29 PASS':'QC v29 FAIL');process.exit(all?0:1);
