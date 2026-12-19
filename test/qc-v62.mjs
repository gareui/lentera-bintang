import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v62-shots');fs.mkdirSync(shots,{recursive:true});
const server=http.createServer((req,res)=>{const clean=req.url.split('?')[0];const p=path.join(root,clean==='/'?'index.html':clean);
 fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end()}else{res.writeHead(200,{'Content-Type':p.endsWith('.js')?'text/javascript':p.endsWith('.jpg')?'image/jpeg':'text/html'});res.end(d)}})});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const exe=process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const browser=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu-sandbox','--use-gl=swiftshader']});
const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let all=true;
const check=(name,cond,extra='')=>{console.log(`${cond?'PASS':'FAIL'} ${name} ${extra}`);all&&=!!cond;};

await page.setViewport({width:1280,height:720});
await page.goto(`http://127.0.0.1:${port}/?test=1`,{waitUntil:'domcontentloaded'});await sleep(4200);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
const passN=(internal.match(/PASS/g)||[]).length,failN=(internal.match(/FAIL/g)||[]).length;
console.log(`INTERNAL: ${passN} PASS ${failN} FAIL`);
if(failN)console.log(internal.split('|').filter(x=>x.includes('FAIL')).join('\n'));
check('internal >=97 tanpa FAIL',failN===0&&passN>=97);

async function auditScreen(name){
 const r=await page.evaluate(()=>{
  const vis=el=>{const s=getComputedStyle(el),b=el.getBoundingClientRect();
   return s.display!=='none'&&s.visibility!=='hidden'&&b.width>0&&b.height>0;};
  const bad=[];
  document.querySelectorAll('.screen').forEach(sc=>{
   if(!vis(sc))return;
   sc.querySelectorAll('button,h1,h2,h3,.card,.hubTab,.menuitem,.mapCard,.choice,.collCard,.shopitem,.gachaPanel').forEach(el=>{
    if(!vis(el))return;const b=el.getBoundingClientRect();
    // Elemen scrollable boleh lebih tinggi dari viewport hanya bila ancestor-nya scroll.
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
async function shot(name){await page.screenshot({path:path.join(shots,name+'.png')});}

for(const[w,h]of[[844,390],[740,360]]){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(`http://127.0.0.1:${port}/?v=6.2`,{waitUntil:'domcontentloaded'});await sleep(1300);
 let r=await auditScreen(`title ${w}x${h}`);await shot(`title-${w}x${h}`);
 check(`title ringkas ${w}`,!r.text.includes('Bayangan menyerbu')&&!r.text.includes('Siapkan penjaga')&&r.text.toLowerCase().includes('v6.2'));

 await page.click('#charHubBtn');await sleep(450);r=await auditScreen(`karakter ${w}x${h}`);await shot(`character-${w}x${h}`);
 await page.click('#character .closeX');await sleep(250);
 await page.click('#shopHubBtn');await sleep(450);r=await auditScreen(`toko ${w}x${h}`);await shot(`shop-${w}x${h}`);
 check(`toko ringkas ${w}`,!r.text.includes('Tarik penjaga baru')&&!r.text.includes('Belanja pasti'));
 await page.click('#tabPerks');await sleep(250);await auditScreen(`berkah ${w}x${h}`);await shot(`perks-${w}x${h}`);
 await page.click('#shop .closeX');await sleep(250);
 await page.click('#collectionBtn');await sleep(450);r=await auditScreen(`koleksi ${w}x${h}`);await shot(`collection-${w}x${h}`);
 await page.evaluate(()=>syncCollection('character'));await sleep(250);
 const detail=await page.evaluate(()=>{const c=document.querySelector('#collGrid .collCard');
   const before=getComputedStyle(c.querySelector('small')).display;c.click();
   return {before,after:getComputedStyle(c.querySelector('small')).display};});
 check(`detail koleksi tap ${w}`,detail.before==='none'&&detail.after!=='none',JSON.stringify(detail));
 await shot(`collection-detail-${w}x${h}`);
 await page.click('#collection .closeX');await sleep(250);
 await page.click('#settingsBtn');await sleep(450);r=await auditScreen(`pengaturan ${w}x${h}`);await shot(`settings-${w}x${h}`);
 check(`pengaturan ringkas ${w}`,!r.text.includes('Matikan musik')&&!r.text.includes('tersimpan otomatis'));
 await page.click('#settings .closeX');await sleep(250);

 // Alur klik nyata Main -> setup -> map -> ganti map -> gameplay.
 await page.click('#playBtn');await sleep(550);r=await auditScreen(`setup ${w}x${h}`);await shot(`setup-${w}x${h}`);
 check(`setup ringkas ${w}`,!r.text.includes('SIAPA YANG DIMAINKAN')&&!r.text.includes('Pilih penjaga dan perlengkapan'));
 await page.click('#toMapBtn');await sleep(500);r=await auditScreen(`map ${w}x${h}`);await shot(`map-${w}x${h}`);
 const mapState=await page.evaluate(()=>{const b=document.getElementById('startRunBtn').getBoundingClientRect();
  return {visible:b.top>=0&&b.bottom<=innerHeight&&b.left>=0&&b.right<=innerWidth&&b.height>=44,
   text:document.getElementById('mapselect').innerText};});
 check(`map footer + ringkas ${w}`,mapState.visible&&!mapState.text.includes('Ketuk kartu')&&!mapState.text.includes('Musuh:'));
 const cards=await page.$$('#mapGrid .mapCard');await cards[1].click();await sleep(350);
 const sel=await page.evaluate(()=>({map:Meta.setup.map,btn:document.getElementById('startRunBtn').textContent,
   screen:document.getElementById('mapselect').style.display}));
 check(`klik kartu memilih ${w}`,sel.map==='rawa'&&sel.btn.includes('RAWA KABUT')&&sel.screen==='flex',JSON.stringify(sel));
 await page.click('#startRunBtn');await sleep(1100);
 const hud=await page.evaluate(()=>({mode:window.LB.mode,map:window.LB.map.id,
   objective:document.getElementById('objective').style.display,
   special:document.getElementById('specialHint').textContent,
   dash:document.getElementById('dashBtn').textContent}));
 check(`gameplay HUD ringkas ${w}`,hud.mode==='playing'&&hud.map==='rawa'&&hud.objective==='none'&&!hud.special&&!hud.dash.includes('SPASI'),JSON.stringify(hud));
 await shot(`gameplay-${w}x${h}`);

 // Banner tanpa subjudul + toast pendek.
 await page.evaluate(()=>{window.LB.banner('TES','PENJELASAN PANJANG');window.LB.toast('★+1 · ♥+20');});
 await sleep(450);await shot(`banner-toast-${w}x${h}`);
 const bt=await page.evaluate(()=>document.getElementById('banner').textContent+'|'+document.getElementById('toast').textContent);
 check(`banner/toast ringkas ${w}`,!bt.includes('PENJELASAN'),bt);

 // Level-up, Forge, Slot, jeda via state game nyata.
 await page.evaluate(()=>{window.LB.levelUp();});await sleep(650);
 r=await auditScreen(`levelup ${w}x${h}`);await shot(`levelup-${w}x${h}`);
 await page.evaluate(()=>{hideScreens();window.LB.mode='playing';
   window.LB.upLevels={chain:4,frost:4};window.LB.openForge();});await sleep(450);
 r=await auditScreen(`forge ${w}x${h}`);await shot(`forge-${w}x${h}`);
 check(`forge ringkas ${w}`,!r.text.includes('Dua skill aktif level maksimum'));
 await page.evaluate(()=>{window.LB.closeForge();window.LB.spawnShrine();window.LB.openRisk();});await sleep(450);
 r=await auditScreen(`slot ${w}x${h}`);await shot(`slot-${w}x${h}`);
 check(`slot ringkas ${w}`,!r.text.includes('Tiga simbol sama')&&!r.text.includes('Pilih mode'));
 await page.click('#slotSpinBtn');await sleep(450);await auditScreen(`slot-spin ${w}x${h}`);await shot(`slot-spin-${w}x${h}`);
 await page.click('#slotLeaveBtn');await sleep(350);
 await page.click('#pauseBtn');await sleep(450);r=await auditScreen(`jeda ${w}x${h}`);await shot(`pause-${w}x${h}`);
 check(`jeda ringkas ${w}`,!r.text.includes('Lenteramu menunggu'));
 await page.click('#pause .closeX');await sleep(350);
 const resumed=await page.evaluate(()=>window.LB.mode);
 check(`resume ${w}`,resumed==='playing',resumed);
}
console.log('ERRORS:',JSON.stringify(errors));all&&=errors.length===0;
console.log(all?'QC V6.2 PASS':'QC V6.2 FAIL');
await browser.close();server.close();
process.exit(all?0:1);
