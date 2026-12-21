// Perf kerumunan Starlantern: ms/update + FPS rAF dengan musuh padat.
import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const MIME={'.js':'text/javascript','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json','.html':'text/html','.json':'application/json'};
const server=http.createServer((req,res)=>{let clean=decodeURIComponent(req.url.split('?')[0]);
 const p=path.join(root,clean==='/'?'index.html':clean);
 fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end()}else{res.writeHead(200,{'Content-Type':MIME[path.extname(p)]||'text/html'});res.end(d)}});});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const exe=process.env.HOME+'/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const browser=await puppeteer.launch({executablePath:exe,args:['--no-sandbox','--disable-gpu-sandbox','--use-gl=swiftshader']});
const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(`http://127.0.0.1:${port}/`,{waitUntil:'load'});await sleep(2500);
await page.evaluate(()=>{localStorage.clear();location.reload();});await sleep(2500);
await page.click('#playBtn');await sleep(600);await page.click('#toMapBtn');await sleep(500);await page.click('#startRunBtn');await sleep(1200);
const setup=await page.evaluate(()=>{
 const LB=window.LB; LB.xpNext=999999; LB.stats.hp=99999; LB.stats.maxHp=99999;
 const types=['shade','sprinter','charger','cultist','splitter','leech','spitter','brute'];
 const want=Number(new URLSearchParams(location.search).get('n'))||64;
 while(LB.enemies.length<want){const e=LB.spawnEnemy(types[LB.enemies.length%types.length],false);
  const a=Math.random()*6.28,r=180+Math.random()*420;
  e.spr.setPosition(LB.player.x+Math.cos(a)*r,LB.player.y+Math.sin(a)*r*.72); e.hp*=30; e.maxHp=e.hp;}
 LB.upLevels={orbit:3,nova:3,frost:2,chain:2,multi:2}; LB.stats.orbit=3; LB.stats.nova=3; LB.stats.frost=2; LB.stats.chain=2; LB.stats.shots=3;
 if(LB.rebuildOrbiters)LB.rebuildOrbiters();
 return {enemies:LB.enemies.length,mode:LB.mode};
});
console.log('SETUP',JSON.stringify(setup));
const bench=await page.evaluate(async()=>{
 const LB=window.LB;
 // warmup
 for(let i=0;i<30;i++)LB.update(0,16.7);
 const t0=performance.now();const N=180;
 for(let i=0;i<N;i++)LB.update(0,16.7);
 const ms=(performance.now()-t0)/N;
 const fps=await new Promise(res=>{let frames=0;const start=performance.now();
  const loop=()=>{frames++;if(performance.now()-start<3000)requestAnimationFrame(loop);
   else res(frames/((performance.now()-start)/1000));};requestAnimationFrame(loop);});
 return {msPerUpdate:Math.round(ms*100)/100,fps:Math.round(fps*10)/10,
  enemies:LB.enemies.length,bullets:LB.bullets.length,gems:LB.gems.length,
  vfxTier:LB._vfxTier||0,perfTier:LB._perfTier||0,frameEma:Math.round((LB._frameEma||0)*10)/10};
});
console.log('PERF',JSON.stringify(bench));
console.log('ERRORS',JSON.stringify(errors.slice(0,5)));
await browser.close();server.close();
