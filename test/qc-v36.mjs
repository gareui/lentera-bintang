// QC v36 Starlantern: karakter dimiliki, etalase shop, UI scale,
// level-up kompak+bank, overcharge slot full, perf kerumunan.
import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v36-shots');fs.mkdirSync(shots,{recursive:true});
const MIME={'.js':'text/javascript','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json','.html':'text/html','.json':'application/json'};
const server=http.createServer((req,res)=>{let clean=decodeURIComponent(req.url.split('?')[0]);
 const p=path.join(root,clean==='/'?'index.html':clean);
 fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end()}else{res.writeHead(200,{'Content-Type':MIME[path.extname(p)]||'text/html'});res.end(d)}});});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const base=`http://127.0.0.1:${port}/`;
const exe=process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const browser=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu-sandbox','--use-gl=swiftshader']});
const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let all=true;
const check=(n,c,x='')=>{console.log(`${c?'PASS':'FAIL'} ${n} ${x}`);all&&=!!c;};
const shot=async n=>page.screenshot({path:path.join(shots,n+'.png')});
async function overflow(name){await sleep(350);const bad=await page.evaluate(()=>{
 const vis=el=>{const s=getComputedStyle(el),b=el.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&b.width>0&&b.height>0;};
 const out=[];document.querySelectorAll('.screen').forEach(sc=>{if(!vis(sc))return;
  sc.querySelectorAll('button,h1,h2,.card,.mapCard,.choice,.wardenCard').forEach(el=>{if(!vis(el))return;
   let scr=false;for(let p=el.parentElement;p&&p!==sc;p=p.parentElement){const o=getComputedStyle(p).overflowY;if(o==='auto'||o==='scroll')scr=true;}
   const b=el.getBoundingClientRect();
   if(!scr&&(b.left<-1||b.right>innerWidth+1||b.top<-1||b.bottom>innerHeight+1))out.push(sc.id+':'+(el.id||el.className));});});
 return out.slice(0,8);});check('overflow '+name,bad.length===0,JSON.stringify(bad));}

await page.setViewport({width:1280,height:720});
await page.goto(base+'?test=1',{waitUntil:'load'});await sleep(22000);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
const passN=(internal.match(/PASS/g)||[]).length,failN=(internal.match(/FAIL/g)||[]).length;
console.log(`INTERNAL: ${passN} PASS ${failN} FAIL`);
if(failN)console.log(internal.split('|').filter(x=>x.includes('FAIL')).join('\n'));
check('internal tanpa FAIL',failN===0&&passN>=245,`pass=${passN}`);
check('cek v36 internal',/PASS v36 overcharge/.test(internal)&&/PASS v36 perf/.test(internal)&&/PASS v36 etalase/.test(internal));

for(const[w,h]of[[844,390],[740,360]]){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(base+'?v=36',{waitUntil:'load'});await sleep(900);
 await page.evaluate(()=>{localStorage.clear();location.reload();});await sleep(2000);
 check(`chip v36 ${w}`,await page.evaluate(()=>document.querySelector('.versionchip').textContent==='v36'));
 const scale=await page.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--uiscale')));
 console.log('UISCALE auto',w,scale);check(`ui scale auto aman ${w}`,scale>=.72&&scale<=1);
 await overflow(`title ${w}`);await shot(`title-${w}x${h}`);
 // Character: owned only (fresh save = 1 hero)
 await page.click('#charHubBtn');await sleep(700);
 const charInfo=await page.evaluate(()=>({variants:document.getElementById('variantGrid').children.length,
  text:document.getElementById('variantGrid').textContent}));
 console.log('CHAR',w,JSON.stringify(charInfo));
 check(`karakter hanya dimiliki ${w}`,charInfo.variants===1&&charInfo.text.includes('Lantern Keeper'));
 await overflow(`character ${w}`);await shot(`character-${w}x${h}`);
 await page.evaluate(()=>{document.querySelector('#character .closeX').click();});await sleep(500);
 // Shop showcase: all 7 viewable
 await page.click('#shopHubBtn');await sleep(700);
 const shopInfo=await page.evaluate(()=>({wardens:document.getElementById('wardenGrid').children.length,
  text:document.getElementById('wardenGrid').textContent}));
 console.log('SHOP',w,shopInfo.wardens);
 check(`etalase shop 7 warden ${w}`,shopInfo.wardens===7&&shopInfo.text.includes('Corona Knight')&&shopInfo.text.includes('Not summoned'));
 await overflow(`shop ${w}`);await shot(`shop-showcase-${w}x${h}`);
 await page.evaluate(()=>{document.querySelector('#shop .closeX').click();});await sleep(500);
 // Settings UI scale
 await page.click('#settingsBtn');await sleep(600);
 await page.select('#setUiScale','0.75');await sleep(400);
 const small=await page.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--uiscale')));
 check(`ui scale 75% ${w}`,Math.abs(small-.75)<.01);
 await overflow(`settings-small ${w}`);await shot(`settings-uiscale-${w}x${h}`);
 await page.select('#setUiScale','auto');await sleep(300);
 await page.evaluate(()=>{document.querySelector('#settings .closeX').click();});await sleep(500);
 // Run: level-up compact + bank
 await page.click('#playBtn');await sleep(600);await page.click('#toMapBtn');await sleep(500);await page.click('#startRunBtn');await sleep(1100);
 await page.evaluate(()=>{const LB=window.LB;LB.xp=0;LB.xpNext=5;LB.level=1;LB.gainXp(5+LB.xpNeedFor(2)+LB.xpNeedFor(3));});
 await sleep(700);
 const lv=await page.evaluate(()=>{const card=document.querySelector('#levelup .card').getBoundingClientRect();
  return{head:document.querySelector('#levelup h2').textContent,picks:window.LB.levelPicksLeft,
   choices:document.getElementById('choices').children.length,
   cardW:Math.round(card.width),cardH:Math.round(card.height),W:innerWidth,H:innerHeight};});
 console.log('LEVELUP',w,JSON.stringify(lv));
 check(`level-up bank kompak ${w}`,lv.picks===3&&lv.choices===4&&lv.cardW<lv.W&&lv.cardH<lv.H);
 await overflow(`levelup ${w}`);await shot(`levelup-${w}x${h}`);
 // slot full overcharge
 await page.evaluate(()=>{const LB=window.LB;LB.levelPicksLeft=0;
  LB.upLevels={orbit:5,nova:4,chain:4,frost:4,dmg:5,rate:5,speed:5,magnet:5,hp:5};
  LB.stats.orbit=5;LB.stats.nova=4;LB.xp=LB.xpNext;LB.levelUp();});
 await sleep(700);
 const oc=await page.evaluate(()=>({hint:document.getElementById('levelHint').textContent,
  kinds:[...document.querySelectorAll('#choices .choice')].map(c=>c.className),
  text:document.getElementById('choices').textContent}));
 console.log('OVERCHARGE',w,oc.hint,oc.kinds.length);
 check(`overcharge slot full ${w}`,oc.hint.includes('OVERCHARGE')&&oc.kinds.every(c=>c.includes('overcharge')));
 await overflow(`overcharge ${w}`);await shot(`slot-full-${w}x${h}`);
}
console.log('ERRORS',JSON.stringify(errors.slice(0,5)));
check('tanpa page error',errors.length===0);
console.log(all?'ALL PASS':'SOME FAIL');
await browser.close();server.close();process.exit(all?0:1);
