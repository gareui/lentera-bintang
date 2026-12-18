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
await page.click('#resumeBtn'); await sleep(300);

// HP landscape + sentuh joystick
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await sleep(700);
if((await state()).mode!=='playing'){ await page.tap('#playBtn').catch(()=>page.click('#playBtn')); await sleep(500); }
await page.touchscreen.touchStart(200,300);
await page.touchscreen.touchMove(260,300);
await sleep(900);
const s3=await state(); console.log('MOBILE TOUCH:',JSON.stringify(s3));
await page.screenshot({path:path.join(root,'test','shot-mobile.png')});
await page.touchscreen.touchEnd();

console.log('ERRORS:',errors.length?errors.join(' | '):'none');
await browser.close(); server.close();
const pass = testResult.includes('PASS') && !testResult.includes('FAIL')
  && s1.x>s0.x+60 && errors.length===0 && (s2.kills>0||s2.gems>0||s2.xp>0);
console.log(pass?'PLAYTEST PASS':'PLAYTEST CHECK');
process.exit(pass?0:1);
