// QC v35 Lentera Bintang: pembersihan tampilan — satu notif tepi atas,
// tanpa fullscreen HUD, tanpa glow fiktif, tanpa informasi dobel.
// Klik nyata 844x390 + 740x360: title/loadout/gameplay ramai notif/levelup.
import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v35-shots');fs.mkdirSync(shots,{recursive:true});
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
async function overflow(name){await sleep(400);const bad=await page.evaluate(()=>{
 const vis=el=>{const s=getComputedStyle(el),b=el.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&b.width>0&&b.height>0;};
 const out=[];document.querySelectorAll('.screen').forEach(sc=>{if(!vis(sc))return;
  sc.querySelectorAll('button,h1,h2,.card,.mapCard,.choice,.slotCell').forEach(el=>{if(!vis(el))return;
   let scr=false;for(let p=el.parentElement;p&&p!==sc;p=p.parentElement){const o=getComputedStyle(p).overflowY;if(o==='auto'||o==='scroll')scr=true;}
   const b=el.getBoundingClientRect();
   if(!scr&&(b.left<-1||b.right>innerWidth+1||b.top<-1||b.bottom>innerHeight+1))out.push(sc.id+':'+(el.id||el.className));});});
 return out.slice(0,8);});check('overflow '+name,bad.length===0,JSON.stringify(bad));}

await page.setViewport({width:1280,height:720});
await page.goto(base+'?test=1',{waitUntil:'load'});await sleep(20000);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
const passN=(internal.match(/PASS/g)||[]).length,failN=(internal.match(/FAIL/g)||[]).length;
console.log(`INTERNAL: ${passN} PASS ${failN} FAIL`);
if(failN)console.log(internal.split('|').filter(x=>x.includes('FAIL')).join('\n'));
check('internal tanpa FAIL',failN===0&&passN>=240,`pass=${passN}`);
check('cek v35+v34 internal',/PASS v35 notif tunggal/.test(internal)&&/PASS v34 visual senja/.test(internal));

for(const[w,h]of[[844,390],[740,360]]){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(base+'?v=35',{waitUntil:'load'});await sleep(1000);
 await page.evaluate(()=>{localStorage.clear();location.reload();});await sleep(1800);
 check(`chip v35 ${w}`,await page.evaluate(()=>document.querySelector('.versionchip').textContent==='v35'));
 await overflow(`title ${w}`);await shot(`title-${w}x${h}`);
 await page.click('#playBtn');await sleep(700);await overflow(`loadout ${w}`);await shot(`loadout-${w}x${h}`);
 await page.click('#toMapBtn');await sleep(600);await page.click('#startRunBtn');await sleep(900);
 // momen notif bersamaan ala screenshot Klein + kerumunan
 const notif=await page.evaluate(()=>{const LB=window.LB;
  for(let i=0;i<36;i++){const m=LB.spawnEnemy(i%3?'shade':'sprinter',false);
   m.spr.setPosition(LB.player.x+((i%9)-4)*58,LB.player.y+(Math.floor(i/9)-2)*62);}
  LB._notifBusy=false;LB._notifQueue=[];LB._bannerAt=0;LB._notifKey="";
  LB.banner("⚒ MAHKOTA PLASMA");
  LB.miniBanner("Orbit Korona ✓");
  LB.toast("◆ <b>Gear Penghancur</b>");
  LB.setObjective("<b>Bertahan!</b> ♛ 8:30");
  const vis=id=>{const el=document.getElementById(id),st=getComputedStyle(el),b=el.getBoundingClientRect();
   return st.display!=='none'&&parseFloat(st.opacity)>0.05&&b.width>0;};
  const bb=document.getElementById('banner').getBoundingClientRect();
  return{banner:document.getElementById('banner').textContent,
   bannerTop:Math.round(bb.top),bannerBottom:Math.round(bb.bottom),H:innerHeight,
   toastVis:vis('toast'),miniVis:vis('miniBanner'),objVis:vis('objective'),
   fsBtn:!!document.getElementById('fsBtn'),
   groundLight:!!LB.groundLight,glowAlpha:LB.glow.alpha,glowScale:LB.glow.scaleX,
   queue:(LB._notifQueue||[]).length};});
 console.log('NOTIF',w,JSON.stringify(notif));
 check(`satu notif tepi atas ${w}`,notif.banner.includes('MAHKOTA')&&
  !notif.toastVis&&!notif.miniVis&&!notif.objVis&&
  notif.bannerBottom<notif.H*0.32,JSON.stringify(notif));
 check(`tanpa fsBtn+glow fiktif ${w}`,!notif.fsBtn&&!notif.groundLight&&
  notif.glowAlpha<=.3&&notif.glowScale<=.85);
 await shot(`gameplay-notif-${w}x${h}`);
 await sleep(1900);await shot(`gameplay-ramai-${w}x${h}`);
 const perf=await page.evaluate(()=>{const LB=window.LB;
  const t0=performance.now();for(let i=0;i<30;i++)LB.update(0,16.7);
  return Math.round(performance.now()-t0);});
 console.log('PERF crowd30',w,perf+'ms');
 check(`performa kerumunan ${w}`,perf<2500,perf+'ms');
 await page.evaluate(()=>{const LB=window.LB;LB.xp=LB.xpNext;LB.levelUp();});
 await sleep(900);await overflow(`levelup ${w}`);await shot(`levelup-${w}x${h}`);
 await page.evaluate(()=>document.querySelector('#choices .choice').click());await sleep(600);
}
check('tanpa page error',errors.length===0,errors.slice(0,3).join(' | '));
await browser.close();server.close();
console.log(all?'QC v35 ALL PASS':'QC v35 ADA FAIL');
process.exit(all?0:1);
