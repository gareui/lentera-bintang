import puppeteer from 'puppeteer-core';import http from 'http';import fs from 'fs';import path from 'path';import{fileURLToPath}from'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const shots=path.join(root,'test','qc-v101-shots');fs.mkdirSync(shots,{recursive:true});
const server=http.createServer((req,res)=>{const clean=req.url.split('?')[0];const p=path.join(root,clean==='/'?'index.html':clean);
 fs.readFile(p,(e,d)=>{if(e){res.writeHead(404);res.end()}else{res.writeHead(200,{'Content-Type':p.endsWith('.js')?'text/javascript':p.endsWith('.jpg')?'image/jpeg':p.endsWith('.webp')?'image/webp':'text/html'});res.end(d)}})});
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
const hudRects=()=>page.evaluate(()=>{
 const r=id=>{const b=document.getElementById(id).getBoundingClientRect();
  return {w:Math.round(b.width),h:Math.round(b.height),right:Math.round(b.right),bottom:Math.round(b.bottom)};};
 return {dash:r('dashBtn'),special:r('specialBtn'),adren:r('adrenWrap'),
  aimBase:document.getElementById('aimBase').style.display,
  aimOff:document.body.classList.contains('aim-off'),mode:window.LB.mode};
});

// tes internal (termasuk cek v9 ON/OFF)
await page.setViewport({width:1280,height:720});
await page.goto(`http://127.0.0.1:${port}/?test=1`,{waitUntil:'domcontentloaded'});await sleep(6000);
const internal=await page.evaluate(()=>document.getElementById('test-result')?.textContent||'NO TEST');
const passN=(internal.match(/PASS/g)||[]).length,failN=(internal.match(/FAIL/g)||[]).length;
console.log(`INTERNAL: ${passN} PASS ${failN} FAIL`);
if(failN)console.log(internal.split('|').filter(x=>x.includes('FAIL')).join('\n'));
check('internal >=121 tanpa FAIL',failN===0&&passN>=125);
check('cek v10 internal lulus',/PASS analog serangan OFF/.test(internal)&&/PASS OFF auto-aim/.test(internal));

// alur nyata ponsel: matikan analog di Pengaturan, reload, main mode OFF
for(const[w,h]of[[844,390],[740,360]]){
 await page.setViewport({width:w,height:h,isMobile:true,hasTouch:true});
 await page.goto(`http://127.0.0.1:${port}/?v=10`,{waitUntil:'domcontentloaded'});await sleep(1400);
 // mulai dari ON bersih tiap ukuran
 await page.evaluate(()=>{Settings.aimStick=true;saveSettings();syncSettingsUI();});
 let r=await auditScreen(`title ${w}x${h}`);await shot(`title-${w}x${h}`);
 check(`chip v10.1 ${w}`,await page.evaluate(()=>document.querySelector('.versionchip').textContent==='v10.1'));
 await page.click('#settingsBtn');await sleep(550);
 r=await auditScreen(`pengaturan ${w}x${h}`);await shot(`pengaturan-${w}x${h}`);
 const before=await page.evaluate(()=>({t:document.getElementById('setAimStick').textContent,
   label:[...document.querySelectorAll('#settings .setrow label')].map(l=>l.textContent)}));
 check(`toggle Analog Serangan ON awal ${w}`,before.t==='ON'&&before.label.includes('Analog Serangan'),JSON.stringify(before));
 await page.click('#setAimStick');await sleep(350);await shot(`pengaturan-off-${w}x${h}`);
 const off=await page.evaluate(()=>({t:document.getElementById('setAimStick').textContent,
   saved:JSON.parse(localStorage.getItem('lentera-bintang-settings')).aimStick,
   aimOff:document.body.classList.contains('aim-off')}));
 check(`toggle OFF tersimpan ${w}`,off.t==='OFF'&&off.saved===false&&off.aimOff,JSON.stringify(off));
 await page.click('#settings .closeX');await sleep(400);
 // reload: pilihan OFF harus bertahan
 await page.goto(`http://127.0.0.1:${port}/?v=10`,{waitUntil:'domcontentloaded'});await sleep(1400);
 await page.click('#settingsBtn');await sleep(550);
 const persisted=await page.evaluate(()=>document.getElementById('setAimStick').textContent);
 check(`OFF bertahan setelah reload ${w}`,persisted==='OFF');
 await page.click('#settings .closeX');await sleep(400);
 // main mode OFF lewat klik nyata
 await page.click('#playBtn');await sleep(700);
 r=await auditScreen(`setup ${w}x${h}`);await shot(`setup-${w}x${h}`);
 check(`portrait setup ${w}`,await page.evaluate(()=>document.getElementById('plyPreview').innerHTML.includes('portrait-6-hero')));
 await page.click('#toMapBtn');await sleep(550);
 await page.click('#startRunBtn');await sleep(1200);
 const hud=await hudRects();
 console.log(`HUD OFF ${w}:`,JSON.stringify(hud));
 check(`gameplay OFF ${w}`,hud.mode==='playing'&&hud.aimOff);
 check(`dash/special besar kanan bawah OFF ${w}`,
   hud.dash.w>=76&&hud.special.w>=68&&hud.dash.bottom>h-30&&hud.special.bottom>h-30&&
   hud.special.right<hud.dash.right-hud.dash.w+4,JSON.stringify(hud));
 check(`adrenalin di atas tombol OFF ${w}`,hud.adren.bottom<=hud.dash.bottom-hud.dash.h+6,JSON.stringify(hud.adren));
 await shot(`gameplay-off-${w}x${h}`);
 check(`art termuat ${w}`,await page.evaluate(()=>window.__artReady===true&&window.LB.player.texture.key.startsWith('hero-')&&window.LB.groundTex.texture.key.startsWith('tekstur-')));
 await page.evaluate(()=>{window.LB.levelUp();});await sleep(900);
 r=await auditScreen(`levelup ${w}x${h}`);await shot(`levelup-${w}x${h}`);
 check(`ikon levelup ${w}`,await page.evaluate(()=>document.getElementById('choices').innerHTML.includes('icons-')));
 await page.click('#choices .choice');await sleep(500);
 // sentuh kanan tidak memunculkan analog; auto-aim ke musuh di bawah
 await page.evaluate(()=>{const LB=window.LB;LB.spawnT=999999;LB.eventT=999999;LB.shrineT=999999;
   LB.enemies.slice().forEach(e=>e.spr.destroy());LB.enemies=[];
   LB.bullets.slice().forEach(b=>b.spr.destroy());LB.bullets=[];
   const e=LB.spawnEnemy('brute',false);
   e.spr.setPosition(LB.player.x,LB.player.y+230);e.hp=99999;e.maxHp=99999;e.speed=0;
   window.__seenVy=[];clearInterval(window.__seenT);
   window.__seenT=setInterval(()=>{window.LB.bullets.forEach(b=>window.__seenVy.push(Math.round(b.vy)));},40);});
 const cdp=await page.createCDPSession();
 const touch=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,
   touchPoints:pts.map((p,i)=>({x:p[0],y:p[1],id:i+1}))});
 await touch('touchStart',[[Math.round(w*0.62),Math.round(h*0.45)]]);
 await sleep(150);
 await touch('touchMove',[[Math.round(w*0.62),Math.round(h*0.2)]]); // geser ke atas
 await sleep(1500);
 const offAim=await page.evaluate(()=>({aim:window.LB.aim.active,aimActive:window.LB.aimActive(),
   aimBase:document.getElementById('aimBase').style.display,aimFx:window.LB.aimFx.visible,
   bullets:window.LB.bullets.map(b=>({vx:Math.round(b.vx),vy:Math.round(b.vy)})),
   seenVy:window.__seenVy||[]}));
 console.log(`OFF AIM ${w}:`,JSON.stringify(offAim));
 check(`sentuh kanan tidak membidik OFF ${w}`,!offAim.aim&&!offAim.aimActive&&offAim.aimBase!=='block'&&!offAim.aimFx);
 check(`auto-aim ke musuh bawah OFF ${w}`,
   offAim.seenVy.length>0&&offAim.seenVy.every(v=>v>0),
   `seen=${offAim.seenVy.length} vy=${JSON.stringify([...new Set(offAim.seenVy)])}`);
 await shot(`autoaim-off-${w}x${h}`);
 await touch('touchEnd',[]);await sleep(250);
 await page.click('#pauseBtn');await sleep(500);
 await page.click('#pause .closeX');await sleep(350);
 check(`resume OFF ${w}`,await page.evaluate(()=>window.LB.mode)==='playing');
}

// nyalakan lagi dari jeda -> Pengaturan, lalu twin-stick ON bekerja
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(`http://127.0.0.1:${port}/?v=10`,{waitUntil:'domcontentloaded'});await sleep(1400);
await page.evaluate(()=>{Meta.equipped.character='penjaga';Meta.equipped.weapon='lentera';saveMeta();
  Settings.aimStick=false;saveSettings();syncSettingsUI();
  const LB=window.LB;LB.startGame();LB.spawnT=999999;LB.eventT=999999;LB.shrineT=999999;
  LB.enemies.slice().forEach(e=>e.spr.destroy());LB.enemies=[];});
await sleep(400);
await page.click('#pauseBtn');await sleep(500);
await page.click('#pauseSettingsBtn');await sleep(550);
await shot('pengaturan-dari-jeda-844x390');
check('dari jeda toggle masih OFF',await page.evaluate(()=>document.getElementById('setAimStick').textContent)==='OFF');
await page.click('#setAimStick');await sleep(350);
const onState=await page.evaluate(()=>({t:document.getElementById('setAimStick').textContent,
  saved:JSON.parse(localStorage.getItem('lentera-bintang-settings')).aimStick,
  aimOff:document.body.classList.contains('aim-off')}));
check('toggle ON tersimpan',onState.t==='ON'&&onState.saved===true&&!onState.aimOff,JSON.stringify(onState));
await page.click('#settings .closeX');await sleep(450);
check('tutup pengaturan kembali ke jeda',
  await page.evaluate(()=>document.getElementById('pause').style.display)==='flex');
await page.click('#pause .closeX');await sleep(400);
const hudOn=await hudRects();
console.log('HUD ON:',JSON.stringify(hudOn));
check('dash/special di atas analog kanan ON',hudOn.dash.bottom<390-90&&hudOn.special.bottom<390-90,JSON.stringify(hudOn));
const x0=await page.evaluate(()=>window.LB.player.x);
const cdp=await page.createCDPSession();
const touch=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,
  touchPoints:pts.map((p,i)=>({x:p[0],y:p[1],id:i+1}))});
await touch('touchStart',[[170,300],[680,300]]);
await sleep(120);
await touch('touchMove',[[120,300],[680,215]]);
await sleep(1600);
const dual=await page.evaluate(()=>{const LB=window.LB;return {
  joy:LB.joy.active,aim:LB.aim.active,src:LB.aim.source,ang:+LB.aim.ang.toFixed(2),
  aimFx:LB.aimFx.visible,aimBase:document.getElementById('aimBase').style.display,
  bullets:LB.bullets.map(b=>({vx:Math.round(b.vx),vy:Math.round(b.vy)}))};});
const x1=await page.evaluate(()=>window.LB.player.x);
console.log('DUAL ON:',JSON.stringify(dual),'x',Math.round(x0),'->',Math.round(x1));
check('twin-stick ON dua analog bersamaan',dual.joy&&dual.aim&&dual.src==='touch'&&dual.aimBase==='block'&&dual.aimFx);
check('gerak kiri + bidik atas ON',x1<x0-25&&Math.abs(dual.ang+Math.PI/2)<0.35);
check('serangan dasar mengikuti bidik ON',
  dual.bullets.length>0&&dual.bullets.every(b=>b.vy<0),JSON.stringify(dual.bullets));
await shot('dual-analog-on-844x390');
await touch('touchEnd',[]);await sleep(300);
check('lepas analog kembali auto ON',
  await page.evaluate(()=>!window.LB.aim.active&&!window.LB.joy.active&&!window.LB.aimFx.visible));

// PC: bidik mouse mati saat OFF, hidup saat ON
await page.setViewport({width:1280,height:720});
await page.goto(`http://127.0.0.1:${port}/?v=10`,{waitUntil:'domcontentloaded'});await sleep(1400);
await page.evaluate(()=>{Settings.aimStick=false;saveSettings();syncSettingsUI();
  const LB=window.LB;LB.startGame();LB.spawnT=999999;LB.eventT=999999;LB.shrineT=999999;
  LB.enemies.slice().forEach(e=>e.spr.destroy());LB.enemies=[];});
await sleep(400);
await page.mouse.move(950,180);await page.mouse.down();await sleep(500);
const mouseOff=await page.evaluate(()=>({aim:window.LB.aim.active,aimActive:window.LB.aimActive()}));
await page.mouse.up();await sleep(200);
check('bidik mouse mati OFF',!mouseOff.aim&&!mouseOff.aimActive,JSON.stringify(mouseOff));
await page.evaluate(()=>{Settings.aimStick=true;saveSettings();syncSettingsUI();});
await page.mouse.move(950,180);await page.mouse.down();await sleep(500);
const mouseOn=await page.evaluate(()=>({aim:window.LB.aim.active,src:window.LB.aim.source,
  aimActive:window.LB.aimActive(),ang:+window.LB.aim.ang.toFixed(2)}));
await page.mouse.up();
check('bidik mouse hidup ON',mouseOn.aim&&mouseOn.src==='mouse'&&mouseOn.aimActive,JSON.stringify(mouseOn));
await shot('mouse-aim-on-1280x720');

// performa skenario ramai (baseline v7 audit: 2727 image, 2912 tween)
await page.setViewport({width:844,height:390,isMobile:true,hasTouch:true});
await page.goto(`http://127.0.0.1:${port}/?v=10`,{waitUntil:'domcontentloaded'});await sleep(1400);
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
console.log('PERF v10.1:',JSON.stringify({img:perf.img,tween:perf.tween,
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

// v10: jubah nebula + slot ilustrasi + lantai terang padang
await page.evaluate(()=>{Meta.collection.nebula=true;Meta.equipped.skin='nebula';saveMeta();
 const LB=window.LB;LB.applySkin();updateArtPreview();LB.openRisk();LB.spinSlot();});
await sleep(700);
let r2=await auditScreen('slot 844x390');await shot('slot-844x390');
check('slot ikon ilustrasi',await page.evaluate(()=>document.getElementById('slotGrid').innerHTML.includes('icons-slot')));
const skinDbg=await page.evaluate(()=>({tex:window.LB.player.texture.key,skinKey:window.LB.skinKey,skin:Meta.equipped.skin,char:Meta.equipped.character}));
check('jubah nebula sprite varian',skinDbg.tex.endsWith('-nebula'),JSON.stringify(skinDbg));
await page.evaluate(()=>{window.LB.leaveSlot();Meta.equipped.skin='amber';saveMeta();window.LB.applySkin();});

// v10.1: UI kit terpasang + banner pita + proyektil art
await page.evaluate(()=>{window.LB.banner('SLOT GERHANA','');});
await sleep(450);await shot('banner-844x390');
check('UI kit v10.1 terpasang',await page.evaluate(()=>
  getComputedStyle(document.querySelector('.menuitem.primary')).backgroundImage.includes('ui-btn-gold')&&
  getComputedStyle(document.getElementById('banner')).backgroundImage.includes('ui-banner')&&
  getComputedStyle(document.getElementById('joyBase')).backgroundImage.includes('ui-joy-disc')&&
  getComputedStyle(document.getElementById('joyKnob')).backgroundImage.includes('ui-joy-knob')&&
  window.LB.textures.exists('proj-vfx')));
console.log('ERRORS:',JSON.stringify(errors));all&&=errors.length===0;
console.log(all?'QC V10.1 PASS':'QC V10.1 FAIL');
await browser.close();server.close();
process.exit(all?0:1);
