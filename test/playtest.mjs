import puppeteer from 'puppeteer-core';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mime = {'.html':'text/html','.js':'text/javascript','.md':'text/plain'};
const server = http.createServer((req,res)=>{
  const clean=req.url.split('?')[0]; const p = path.join(root, clean==='/'?'index.html':clean);
  fs.readFile(p,(e,d)=>{ if(e){res.writeHead(404);res.end();} 
    else {res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});res.end(d);} });
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const port = server.address().port;
const exe = process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const browser = await puppeteer.launch({executablePath:exe, args:['--no-sandbox','--disable-gpu-sandbox','--use-gl=swiftshader']});
const page = await browser.newPage();
const errors=[];
page.on('pageerror',e=>errors.push('PAGEERROR '+e.message));
page.on('console',m=>{ if(m.type()==='error') errors.push('CONSOLE '+m.text()); });
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const state=()=>page.evaluate(()=>({mode:window.LB?.mode,x:window.LB?.player.x,y:window.LB?.player.y,
  kills:window.LB?.kills,level:window.LB?.level,xp:window.LB?.xp,
  enemies:window.LB?.enemies.length,gems:window.LB?.gems.length,hp:window.LB?.stats.hp,time:window.LB?.time}));

await page.setViewport({width:1280,height:720});
await page.goto(`http://127.0.0.1:${port}/?test=1`,{waitUntil:'networkidle0'});
await sleep(600);
const testResult = await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
console.log('INTERNAL:',testResult);

await page.goto(`http://127.0.0.1:${port}/`,{waitUntil:'networkidle0'});
await sleep(900);
await page.screenshot({path:path.join(root,'test','shot-menu.png')});
await page.click('#settingsBtn'); await sleep(350);
await page.screenshot({path:path.join(root,'test','shot-settings.png')});
await page.click('#settingsBack'); await sleep(250);
await page.click('#shopBtn'); await sleep(350);
await page.screenshot({path:path.join(root,'test','shot-shop.png')});
await page.click('#shopBack'); await sleep(250);
await page.click('#playBtn');
await sleep(400);
const s0=await state(); console.log('START:',JSON.stringify(s0));
// gerak kanan 1.2 detik (input asli)
await page.keyboard.down('KeyD'); await sleep(1200); await page.keyboard.up('KeyD');
const s1=await state(); console.log('AFTER MOVE:',JSON.stringify(s1));
// main sungguhan: keliling cari musuh/permata, dash sesekali, pilih upgrade bila muncul
const dirs=['KeyW','KeyA','KeyS','KeyD'];
let leveled=false;
for(let i=0;i<40;i++){
  const k=dirs[i%4];
  await page.keyboard.down(k); await sleep(650); await page.keyboard.up(k);
  if(i%7===3) await page.keyboard.press('Space');
  const st=await state();
  if(st.mode==='levelup'){
    await sleep(700);
    await page.screenshot({path:path.join(root,'test','shot-levelup.png')});
    await page.click('#choices .choice');
    leveled=true; console.log('LEVELUP chosen at',JSON.stringify(st));
    break;
  }
  if(st.mode==='over'){ console.log('DIED early',JSON.stringify(st)); break; }
}
await sleep(600);
const s2=await state(); console.log('AFTER PLAY:',JSON.stringify(s2),'leveled=',leveled);
await page.screenshot({path:path.join(root,'test','shot-gameplay.png')});
await page.click('#pauseBtn'); await sleep(350);
await page.screenshot({path:path.join(root,'test','shot-pause.png')});
console.log('PAUSED:',JSON.stringify(await state()));
// regresi v3: Pengaturan dari Jeda tidak boleh tertutup layar pause
await page.click('#pauseSettingsBtn'); await sleep(350);
await page.screenshot({path:path.join(root,'test','shot-settings-from-pause.png')});
const settingsTop = await page.evaluate(()=>{
  const el=document.elementFromPoint(innerWidth/2,innerHeight/2);
  return {display:document.getElementById('settings').style.display,
          top:el?.closest('#settings')?'settings':(el?.id||el?.className||'none'),
          zSettings:getComputedStyle(document.getElementById('settings')).zIndex,
          zPause:getComputedStyle(document.getElementById('pause')).zIndex};
});
console.log('SETTINGS FROM PAUSE:',JSON.stringify(settingsTop));
await page.click('#settingsBack'); await sleep(250);
await page.click('#resumeBtn'); await sleep(300);
// Pengaturan langsung dari HUD: game jeda, tutup = lanjut lagi
await page.click('#hudSettingsBtn'); await sleep(350);
console.log('SETTINGS FROM HUD:',JSON.stringify(await state()));
await page.click('#settingsBack'); await sleep(300);
console.log('AFTER HUD SETTINGS:',JSON.stringify(await state()));

// HP landscape + sentuh joystick
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await sleep(700);
if((await state()).mode!=='playing'){ await page.tap('#playBtn').catch(()=>page.click('#playBtn')); await sleep(500); }
// QC mobile: semua tombol HUD >=48px, tidak tumpang tindih, titik tengah bisa diklik
const hudQc = await page.evaluate(()=>{
  const ids=['hudSettingsBtn','pauseBtn','fsBtn','dashBtn'];
  const rects=ids.map(id=>{const r=document.getElementById(id).getBoundingClientRect();
    return {id,left:r.left,right:r.right,top:r.top,bottom:r.bottom,w:r.width,h:r.height,
            cx:r.left+r.width/2,cy:r.top+r.height/2};});
  const overlap=[];
  for(let i=0;i<rects.length;i++) for(let j=i+1;j<rects.length;j++){
    const a=rects[i],b=rects[j];
    if(!(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top))
      overlap.push(a.id+'x'+b.id);
  }
  const clickable=rects.map(r=>{
    const el=document.elementFromPoint(r.cx,r.cy);
    return {id:r.id,hit:el?.id===r.id||!!el?.closest('#'+r.id)};
  });
  return {rects:rects.map(({id,w,h})=>({id,w:Math.round(w),h:Math.round(h)})),
          overlap,clickable};
});
console.log('HUD QC MOBILE:',JSON.stringify(hudQc));
await page.touchscreen.touchStart(200,300);
await page.touchscreen.touchMove(260,300);
await sleep(900);
const s3=await state(); console.log('MOBILE TOUCH:',JSON.stringify(s3));
await page.screenshot({path:path.join(root,'test','shot-mobile.png')});
await page.touchscreen.touchEnd();

console.log('ERRORS:',errors.length?errors.join(' | '):'none');
await browser.close(); server.close();
const pass = testResult.includes('PASS') && !testResult.includes('FAIL')
  && s1.x>s0.x+60 && errors.length===0 && (s2.kills>0||s2.gems>0||s2.xp>0)
  && settingsTop.top==='settings' && +settingsTop.zSettings>+settingsTop.zPause
  && hudQc.overlap.length===0 && hudQc.clickable.every(c=>c.hit)
  && hudQc.rects.every(r=>r.w>=48&&r.h>=48);
console.log(pass?'PLAYTEST PASS':'PLAYTEST CHECK');
process.exit(pass?0:1);
