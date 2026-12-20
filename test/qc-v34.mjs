// QC v34 Lentera Bintang: hub rapi + Growth/penalti/revive/Kunang Emas.
// Klik nyata 844x390 + 740x360: title/karakter/toko 3 tab/koleksi/
// settings/pause/gameplay/results. Screenshot test/qc-v34-shots/.
import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v34-shots');fs.mkdirSync(shots,{recursive:true});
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
async function overflow(name){await sleep(500);const bad=await page.evaluate(()=>{
 const vis=el=>{const s=getComputedStyle(el),b=el.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&b.width>0&&b.height>0;};
 const out=[];document.querySelectorAll('.screen').forEach(sc=>{if(!vis(sc))return;
  sc.querySelectorAll('button,h1,h2,.card,.mapCard,.choice,.slotCell').forEach(el=>{if(!vis(el))return;
   let scr=false;for(let p=el.parentElement;p&&p!==sc;p=p.parentElement){const o=getComputedStyle(p).overflowY;if(o==='auto'||o==='scroll')scr=true;}
   const b=el.getBoundingClientRect();
   if(!scr&&(b.left<-1||b.right>innerWidth+1||b.top<-1||b.bottom>innerHeight+1))out.push(sc.id+':'+(el.id||el.className));});});
 return out.slice(0,8);});check('overflow '+name,bad.length===0,JSON.stringify(bad));}

/* internal */
await page.setViewport({width:1280,height:720});
await page.goto(base+'?test=1',{waitUntil:'load'});await sleep(20000);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
const passN=(internal.match(/PASS/g)||[]).length,failN=(internal.match(/FAIL/g)||[]).length;
console.log(`INTERNAL: ${passN} PASS ${failN} FAIL`);
if(failN)console.log(internal.split('|').filter(x=>x.includes('FAIL')).join('\n'));
check('internal tanpa FAIL',failN===0&&passN>=239,`pass=${passN}`);
check('cek v34 internal',/PASS v34 visual senja/.test(internal)&&/PASS v33 levelup hero/.test(internal)&&/PASS v33 boss pointer/.test(internal));
check('floor v32 utuh',/PASS v32 drop elite/.test(internal)&&/PASS v32 balance/.test(internal)&&/PASS v32 ui tab/.test(internal));
check('floor v31 utuh',/PASS v31 hub/.test(internal)&&/PASS v31 growth/.test(internal)&&/PASS v31 kunang/.test(internal));
check('floor v30 utuh',/PASS v30 levelup 4/.test(internal)&&/PASS v30 gem merge/.test(internal)&&
 /PASS v30 pity magnet/.test(internal)&&/PASS v30 peti condong/.test(internal)&&
 /PASS v30 forge tinggalkan/.test(internal));

for(const[w,h]of[[844,390],[740,360]]){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(base+'?v=34',{waitUntil:'load'});await sleep(1000);
 await page.evaluate(()=>{localStorage.clear();location.reload();});await sleep(1800);
 check(`chip v34 ${w}`,await page.evaluate(()=>document.querySelector('.versionchip').textContent==='v34'));
 const title=await page.evaluate(()=>{
  const items=[...document.querySelectorAll('#menu .menuitem')];
  const r=el=>el.getBoundingClientRect();
  const tops=items.map(b=>Math.round(r(b).bottom));
  const coin=r(document.getElementById('titleCoin'));
  const ver=r(document.querySelector('#menu .titleMeta .versionchip'));
  return{order:items.map(b=>b.id),sameRow:Math.max(...tops)-Math.min(...tops)<26,
   navBottom:Math.max(...tops),H:innerHeight,W:innerWidth,
   coin:{x:coin.left,y:coin.top},ver:{x:ver.right,y:ver.bottom},
   mainBig:r(items[2]).height>=Math.max(...items.map(b=>r(b).height))-1};});
 console.log('TITLE',w,JSON.stringify(title));
 check(`title nav bawah main tengah ${w}`,title.order[2]==='playBtn'&&title.sameRow&&
  title.navBottom>title.H*0.62&&title.mainBig);
 check(`title koin kanan atas versi kanan bawah ${w}`,
  title.coin.x>title.W*0.7&&title.coin.y<title.H*0.2&&
  title.ver.x>title.W*0.8&&title.ver.y>title.H*0.85);
 await overflow(`title ${w}`);await shot(`title-${w}x${h}`);
 await page.click('#charHubBtn');await sleep(700);await overflow(`karakter ${w}`);
 const kar=await page.evaluate(()=>({
  grid:document.getElementById('variantGrid').getBoundingClientRect().left,
  portrait:document.querySelector('#character .portraitbox').getBoundingClientRect().left,
  stats:document.getElementById('sheetStats').children.length,
  kit:document.querySelectorAll('#sheetKitIcons .kitIc').length}));
 check(`karakter grid kiri hero kanan 4 angka kit ${w}`,
  kar.grid<kar.portrait&&kar.stats===4&&kar.kit===2,JSON.stringify(kar));
 await shot(`karakter-${w}x${h}`);
 await page.evaluate(()=>document.querySelector('#character .closeX').click());await sleep(500);
 await page.click('#shopHubBtn');await sleep(700);
 const pity=await page.evaluate(()=>document.querySelectorAll('#pityBar i').length);
 check(`toko Nyalakan pity bar ${w}`,pity===10);
 await shot(`toko-nyalakan-${w}x${h}`);
 await page.click('#tabPerks');await sleep(600);await overflow(`toko perkuat ${w}`);
 check(`toko Perkuat pip ${w}`,await page.evaluate(()=>!!document.querySelector('#shopGrid .perkPips')));
 await shot(`toko-perkuat-${w}x${h}`);
 await page.click('#tabAch');await sleep(600);await overflow(`toko atur ${w}`);
 const atur=await page.evaluate(()=>({
  risks:document.querySelectorAll('#shopRiskRow .riskBtn').length,
  refund:!!document.getElementById('refundBtn')}));
 check(`toko Atur modifier+refund ${w}`,atur.risks===4&&atur.refund,JSON.stringify(atur));
 await shot(`toko-atur-${w}x${h}`);
 await page.evaluate(()=>document.querySelector('#shop .closeX').click());await sleep(500);
 await page.click('#collectionBtn');await sleep(700);await overflow(`koleksi ${w}`);
 const coll=await page.evaluate(()=>{const p=document.getElementById('collProg');
  const r=p.getBoundingClientRect();
  return{prog:p.textContent,right:r.right,top:r.top,W:innerWidth};});
 check(`koleksi progres kanan atas ${w}`,/^\d+\/\d+$/.test(coll.prog)&&coll.right>coll.W*0.7,JSON.stringify(coll));
 await shot(`koleksi-${w}x${h}`);
 const collTabs=await page.evaluate(()=>{const ts=[...document.querySelectorAll('#collTabs .hubTab')];
  return{n:ts.length,tops:[...new Set(ts.map(t=>Math.round(t.getBoundingClientRect().top)))]};});
 check(`koleksi tab sebaris ${w}`,collTabs.n===8&&collTabs.tops.length===1,JSON.stringify(collTabs));
 await page.evaluate(()=>document.querySelector('#collTabs [data-tab="ach"]').click());await sleep(600);
 check(`pencapaian baris ikon+hadiah ${w}`,await page.evaluate(()=>
  !!document.querySelector('#collGrid .achCard .achIc')&&
  !!document.querySelector('#collGrid .achCard .achReward')));
 await shot(`pencapaian-${w}x${h}`);
 await page.evaluate(()=>document.querySelector('#collection .closeX').click());await sleep(500);
 await page.click('#settingsBtn');await sleep(600);await overflow(`settings ${w}`);
 const setLab=await page.evaluate(()=>[...document.querySelectorAll('#settings .setrow label')]
  .map(l=>l.textContent).join('|'));
 check(`settings label utuh ${w}`,setLab.includes('Angka Damage')&&
  setLab.includes('Mini HP Musuh')&&setLab.includes('Analog Kanan')&&
  setLab.includes('Guncangan Layar'),setLab.slice(0,120));
 await shot(`settings-${w}x${h}`);
 await page.evaluate(()=>document.querySelector('#settings .closeX').click());await sleep(500);
 await page.click('#playBtn');await sleep(700);await overflow(`loadout ${w}`);await shot(`loadout-${w}x${h}`);
 await page.click('#toMapBtn');await sleep(600);
 const mapCols=await page.evaluate(()=>{const cs=[...document.querySelectorAll('#mapGrid .mapCard')];
  return{n:cs.length,tops:[...new Set(cs.map(c=>Math.round(c.getBoundingClientRect().top)))]};});
 check(`map 4 kartu sebaris ${w}`,mapCols.n===4&&mapCols.tops.length===1,JSON.stringify(mapCols));
 await shot(`map-${w}x${h}`);await page.click('#startRunBtn');await sleep(700);
 await shot(`gameplay-${w}x${h}`);
 const hud34=await page.evaluate(()=>{const LB=window.LB;
  const vis=el=>{const st=getComputedStyle(el),b=el.getBoundingClientRect();
   return st.display!=='none'&&st.visibility!=='hidden'&&parseFloat(st.opacity)>0.05&&b.width>0;};
  const words=[...document.querySelectorAll('#hudLayer *')]
   .filter(el=>vis(el)&&el.children.length===0)
   .map(el=>el.textContent.trim()).filter(Boolean).join(' ')
   .split(/\s+/).filter(Boolean).length;
  const banner=document.getElementById('banner');
  const bb=banner.getBoundingClientRect();
  const scale=Math.min(innerWidth/1280,innerHeight/720);
  return{words,bannerFont:parseFloat(getComputedStyle(banner).fontSize),
   bannerTop:Math.round(bb.top),H:innerHeight,
   heroPx:Math.round(LB.player.displayHeight*scale),
   heroScale:LB.playerBaseScale};});
 console.log('HUD34',w,JSON.stringify(hud34));
 check(`teks gameplay kecil tepi hero besar ${w}`,hud34.words<=22&&
  hud34.bannerFont<=17&&hud34.bannerTop<hud34.H*0.25&&hud34.heroPx>=78,
  JSON.stringify(hud34));
 await sleep(1000);await shot(`gameplay-ramai-${w}x${h}`);
 const hud33=await page.evaluate(()=>{const LB=window.LB;LB.time=125;LB.buffT=9;
  LB.adrenaline=50;LB.syncSpecialHud();LB.syncHud();
  return{spawn:document.getElementById('spawnChip').textContent,
   buff:document.getElementById('buffTray').textContent,
   ring:document.getElementById('specialBtn').style.getPropertyValue('--charge')};});
 console.log('HUD33',w,JSON.stringify(hud33));
 check(`spawn chip+buff+ring ${w}`,!hud33.spawn.includes('Menit')&&hud33.spawn.includes('♛')&&
  hud33.buff.includes('✦')&&hud33.ring==='50%');
 await page.evaluate(()=>{const LB=window.LB;LB.xp=LB.xpNext;LB.levelUp();});
 await sleep(900);await overflow(`levelup ${w}`);
 const lv=await page.evaluate(()=>{const hero=document.getElementById('lvHero')
   .getBoundingClientRect();const cards=[...document.querySelectorAll('#choices .choice')];
  return{heroLeft:hero.left,heroRight:hero.right,
   cardLeft:Math.min(...cards.map(c=>c.getBoundingClientRect().left)),
   n:cards.length,tops:[...new Set(cards.map(c=>Math.round(c.getBoundingClientRect().top)))],
   stats:document.querySelectorAll('#lvHero .lvStats span').length};});
 console.log('LEVELUP',w,JSON.stringify(lv));
 check(`levelup hero kiri 4 kartu sejajar ${w}`,lv.n===4&&lv.tops.length===1&&
  lv.heroRight<=lv.cardLeft+2&&lv.stats===4);
 await shot(`levelup-${w}x${h}`);
 await page.evaluate(()=>document.querySelector('#choices .choice').click());
 await sleep(700);
 const perf=await page.evaluate(()=>{const LB=window.LB;
  for(let i=0;i<40;i++){const m=LB.spawnEnemy(i%3?'shade':'sprinter',false);
   m.spr.setPosition(LB.player.x+((i%9)-4)*54,LB.player.y+(Math.floor(i/9)-2)*58);}
  const t0=performance.now();for(let i=0;i<30;i++)LB.update(0,16.7);
  return Math.round(performance.now()-t0);});
 console.log('PERF crowd30',w,perf+'ms');
 check(`performa kerumunan ${w}`,perf<2500,perf+'ms');
 await page.click('#pauseBtn');await sleep(700);await overflow(`pause ${w}`);
 const pause=await page.evaluate(()=>({
  tabs:document.querySelectorAll('.pauseTab').length,
  growth:document.getElementById('pauseBuild').textContent.includes('Ikatan Tumbuh'),
  lanjut:document.getElementById('resumeBtn').textContent,
  keluar:document.getElementById('quitBtn').textContent}));
 check(`pause ikon tab growth ${w}`,pause.tabs===3&&pause.growth&&
  pause.lanjut.includes('Lanjut')&&pause.keluar.includes('Keluar'),JSON.stringify(pause));
 await shot(`pause-${w}x${h}`);
 await page.evaluate(()=>document.querySelector('[data-ptab="resep"]').click());await sleep(400);
 await shot(`pause-resep-${w}x${h}`);
 await page.click('#pauseSettingsBtn');await sleep(600);
 check(`settings dari pause ${w}`,await page.evaluate(()=>
  document.getElementById('settings').style.display==='flex'));
 await shot(`settings-pause-${w}x${h}`);
 await page.evaluate(()=>document.querySelector('#settings .closeX').click());await sleep(500);
 check(`kembali ke pause ${w}`,await page.evaluate(()=>
  document.getElementById('pause').style.display==='flex'));
 await page.click('#resumeBtn');await sleep(600);
 await page.evaluate(()=>{const LB=window.LB;LB.mode='playing';LB.xpNext=999999;LB.stats.revive=0;LB.stats.hp=1;LB.iframes=0;LB.shieldUntil=0;LB.hurtPlayer(999);});
 await sleep(900);await overflow(`results ${w}`);
 check(`results tampil ${w}`,await page.evaluate(()=>
  document.getElementById('endscreen').style.display==='flex'));
 const res=await page.evaluate(()=>({score:document.getElementById('endScore').textContent,
  scoreSize:parseFloat(getComputedStyle(document.getElementById('endScore')).fontSize),
  stats:[...document.querySelectorAll('#endStats .stat span')].map(e=>e.textContent),
  again:document.getElementById('againBtn').textContent,
  hub:document.getElementById('endMenuBtn').textContent}));
 console.log('RESULTS',w,JSON.stringify(res));
 check(`results skor besar ikon hub ${w}`,res.scoreSize>=38&&
  res.stats.join().includes('WAKTU')&&res.stats.join().includes('KOIN+BONUS')&&
  res.again.includes('Ganti Hero')&&res.hub.includes('Hub'));
 await shot(`results-${w}x${h}`);
 const save=await page.evaluate(()=>{const raw=localStorage.getItem('lentera-bintang-meta');
  return{has:!!raw,code:typeof exportSaveCode==='function'?exportSaveCode().slice(0,5):''};});
 check(`save aman ${w}`,save.has&&save.code.startsWith('LB'),JSON.stringify(save));
 await page.evaluate(()=>document.getElementById('endMenuBtn').click());await sleep(600);
}
check('tanpa page error',errors.length===0,errors.slice(0,3).join(' | '));
await browser.close();server.close();
console.log(all?'QC v34 ALL PASS':'QC v34 ADA FAIL');
process.exit(all?0:1);
