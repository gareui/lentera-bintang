// Simulasi pacing analitik Lentera Bintang (v32: ksatria melee 1,22, utama +35%; v31 Growth +1%/lv basic+ult, boss 3250, skala HP /64).
// v27 Peramal: dmg x1,08, fireMs 430x0,95, mul bintang 0,92, homing andal
// (efisiensi 1,02), Rasi Penjaga = tekanan berkala (aoe 1,3), ultimate
// Peta Takdir menandai layar (bossMul 1,05: tanda+ledakan ke boss penuh).
// v22: elite x4,5 + cap 55% HP boss, mini-boss cap 80%, boss Pekat
// HP x1,15, ultimate jarang (kill +1,6 dibatasi ember 2,2/dtk, elite +18,
// ember waktu +0,55/dtk, cooldown 20 dtk isi x0,35) target ult tiap
// 40-60 dtk, XP fraksional (model memang tanpa ceil sejak awal).
// v20: tantangan preset + Lomba Fajar + estimasi bintang/run.
// Model tantangan: Utama Saja = AoE efektif x0,72 (aktif non-khas mati),
// pertumbuhan DPS/level +9% -> +7,5% (pasif+khas saja), tanpa Forge,
// kompensasi serangan utama +35% damage (tanpa ini bossTTK maks ~26 dtk);
// Gerombolan = spawn +35% (interval/1,35, cap 64 tetap), XP +20%;
// Tanpa Bekal = tanpa Sup Bintang (pembanding: bekal XP +15%).
// Bintang/run estimasi: runStars ~6 + elite + 3 mini-boss + kill/250,
// +5 menang, x1,5 Pekat, x bonus tantangan (mati di Lomba Fajar).
// v17: bossMul per hero (Penyanyi Resonansi+refrain/echo ke boss/elite ~x1.45,
// Tabib racun stack 5 + dps x1.3 ke boss/elite ~x1.40, Ksatria melee ke
// boss/elite x0.88, Pemburu crit-overflow diminishing ~x0.97), perisai DPS
// soft-cap boss (cap=maxHp/9 per dtk, kelebihan x0.15; elite cap
// max(650,maxHp/5)), perisai Reruntuhan 0.75->0.85, magnet dasar +15%
// (permata tertinggal 8%->6,5%). Target bossTTK semua hero 4-14 dtk.
// Model detik-per-detik dari konstanta nyata index.html: spawn interval/batch,
// skala HP musuh 1+t/68 (v14), XP per tipe, kurva XP 5+(lv-1)*5.5, elite x6 HP (v14),
// mini-boss x18.2, boss 3250*bossHp (v31), adrenalin kill+4/elite+25.
// Asumsi pemain "rata-rata baik": upgrade = +9% DPS efektif per level (campur ofensif/utilitas),
// forge combine +25% saat siap (~45% durasi), segel +8% per elite terbunuh,
// bengkel +7% per kunjungan, ultimate = 6x dmg area, cap kerumunan 64 tiap meter penuh,
// efisiensi bidik/AoE per hero (spread & melee tidak semua kena).
// Ini alat cek timpang, bukan pengganti playtest HP Klein.
const MAPS = [
  { id:'padang', dur:360, bossHp:1,    spawn:1,    hpMul:1,    xpMul:1 },
  { id:'rawa',   dur:420, bossHp:1.25, spawn:1.12, hpMul:1.12, xpMul:1.25 },
  { id:'reruntuhan', dur:480, bossHp:1.55, spawn:1.2, hpMul:1.22, xpMul:1 },
  { id:'puncak', dur:540, bossHp:1.85, spawn:1.28, hpMul:1.35, xpMul:1 }, // v26 Puncak Gerhana 9 mnt
];
const HEROES = [
  // baseDps: dmg16*1.06(attr) / fireMs * kitMul * critAvg * efisiensi
  { id:'penjaga',  baseDps:16.96/0.430*1.0*1.055*1.12, aoe:1.25, bossMul:1 },
  { id:'tabib',    baseDps:16.96/0.482*0.8*1.055*1.35, aoe:1.35, bossMul:1.40 }, // +racun DoT; v17 stack boss/elite
  { id:'pemburu',  baseDps:16.96*1.18/0.335*1.0*1.21*0.92, aoe:1.15, bossMul:0.97 }, // v17 crit overflow diminishing
  { id:'arsitek',  baseDps:16.96/0.550*1.5*1.055*0.95, aoe:1.3, bossMul:1 },
  { id:'penyanyi', baseDps:16.96/0.452*0.78*1.055*1.0, aoe:1.9, bossMul:1.45 }, // v14 mul .62->.78; v17 Resonansi boss/elite
  { id:'ksatria',  baseDps:16.96*1.1/0.396*1.22*1.055*0.85, aoe:1.8, bossMul:0.88 }, // v14 mul 1.55->1.35; v17 melee vs boss/elite
  { id:'peramal',  baseDps:16.96*1.08/0.409*0.92*1.055*1.02, aoe:1.3, bossMul:1.05 }, // v27 homing ringan + Rasi Penjaga
];
// rata-rata HP & XP musuh per fase (dari tabel spawnEnemy + campuran spawn)
function enemyAvg(t, dur) {
  const ph = t < dur/3 ? 0 : t < dur*2/3 ? 1 : 2;
  const hp = [30, 52, 78][ph], xp = [1.15, 2.1, 3.1][ph];
  return { hp: hp*(1+t/64), xp }; // v31 skala 68->64
}
function simulate(hero, map, mode, challenge='none', bekal=false) {
  const dur = map.dur, bossAt = dur-30;
  const eliteAt = (map.id==='puncak'
      ? (mode==='pekat' ? [.08,.20,.34,.50,.66,.80] : [.10,.24,.40,.58,.74,.86]) // v26 elite lebih awal
      : mode==='pekat' ? [.12,.26,.42,.58,.72,.84] : [.18,.38,.68,.85])
    .map(f=>Math.round(dur*f)).filter(t=>t<bossAt-20);
  const bengkelAt = [.30,.62].map(f=>Math.round(dur*f));
  let level=1, xp=0, xpNext=5, kills=0, dps=hero.baseDps*(challenge==='utama'?1.35:1)*(map.id==='reruntuhan'?1.15:map.id==='puncak'?1.2:1), adrenaline=0, ults=0, ultCd=0; // v20 utama +35%
  let aliveHp=0, peakAlive=0, forgeAt=null, segel=0, firstLevel=null, lvAtBoss=0;
  const dpsAt = {};
  for (let t=0; t<bossAt; t++) {
    const interval = Math.max(0.34, Math.min(1.2, 1.2-t*0.0028))/map.spawn*(mode==='pekat'?0.85:1)
      /(challenge==='gerombolan'?1.35:1); // v20 spawn +35%
    const batch = 1+Math.floor(t/70); // v14
    const spawned = batch/interval;
    const { hp, xp: xpEach } = enemyAvg(t, dur);
    const hpMul = map.hpMul*(mode==='pekat'?1.15:1);
    const aliveN = aliveHp/(hp*hpMul);
    const room = Math.max(0, 64-aliveN); // cap kerumunan game
    aliveHp += Math.min(spawned, room)*hp*hpMul;
    // DPS efektif ke kerumunan; ultimate area sesekali
    let eff = dps*(1+0.45*Math.max(0,level-1)*0.01)*hero.aoe*(challenge==='utama'?0.72:1); // v31 Growth basic+ult
    if (adrenaline>=100) { adrenaline=0; ults++; ultCd=20; aliveHp -= dps*6*hero.aoe; }
    const dealt = Math.min(aliveHp, eff);
    aliveHp -= dealt;
    const killRate = dealt/(hp*hpMul);
    kills += killRate;
    ultCd=Math.max(0,ultCd-1);
    adrenaline = Math.min(100, adrenaline +
      (Math.min(killRate*1.6,2.2)+0.55)*(ultCd>0?0.35:1)); // v22
    xp += killRate*xpEach*map.xpMul*(mode==='pekat'?1.15:1)*0.935
      *(challenge==='gerombolan'?1.2:1)*(bekal?1.15:1); // v20 XP tantangan/bekal
    while (xp>=xpNext) {
      xp-=xpNext; level++; xpNext=Math.round(5+(level-1)*5.5);
      dps*=(challenge==='utama'?1.075:1.09); if (firstLevel===null) firstLevel=t;
    }
    if (eliteAt.includes(t)) { // elite terbunuh ~20 dtk kemudian: segel+forge peluang
      segel=Math.min(3,segel+1); dps*=1.08; adrenaline=Math.min(100,adrenaline+18); // v22
      xp += 30*map.xpMul;
    }
    if (t===Math.round(dur/2)) { dps*=1.08; xp+=60*map.xpMul; } // mini-boss segel+magnet
    if (bengkelAt.includes(t)) dps*=1.07;
    if (challenge!=='utama' && forgeAt===null && t>=dur*0.42) { forgeAt=t; dps*=1.25; }
    peakAlive = Math.max(peakAlive, aliveHp/(hp*hpMul));
    if (t%60===0) dpsAt[t]=Math.round(dps);
  }
  lvAtBoss = level;
  const bossHpRaw = 3250*map.bossHp*(mode==='pekat'?1.15:1); // v22 Pekat boss +15%
  const bossHp = bossHpRaw*(map.id==='reruntuhan'?1.06:1); // v17 perisai 0.85 di >66% HP (efektif +6%)
  // v17 perisai DPS soft-cap: di atas cap/dtk, kelebihan hanya x0.15
  const softCap=(d,cap)=>d<=cap?d:cap+(d-cap)*0.15;
  const bossDps = softCap(dps*(1+0.45*Math.max(0,lvAtBoss-1)*0.01)*hero.bossMul, bossHpRaw/9); // v31 Growth
  const bossTtk = bossHp/bossDps; // single target, tanpa AoE bonus
  const eliteHpLate = Math.min(150*(1+(dur*0.85)/64)*4.5*map.hpMul*(mode==='pekat'?1.15:1),
    bossHpRaw*0.55); // v22 elite x4,5 cap 55% boss
  const wardenEliteLate = Math.min(260*(1+(dur*0.85)/64)*4.5*map.hpMul*(mode==='pekat'?1.15:1),
    bossHpRaw*0.55);
  const eliteDps = softCap(dps*hero.bossMul, Math.max(650,eliteHpLate/5));
  const chalMul={none:1,utama:1.30,tanpabekal:1.15,gerombolan:1.25}[challenge];
  const runStarsEst=6+eliteAt.length+3+kills/250;
  const starsEst=Math.round((runStarsEst+5+(map.id==='puncak'?4:0))*(mode==='pekat'?1.5:1)*chalMul); // v26 reward puncak
  return { hero:hero.id, map:map.id, mode, challenge, level:lvAtBoss, kills:Math.round(kills),
    firstLevel, ults, peakAlive:Math.round(peakAlive),
    dpsBoss:Math.round(dps), bossTtk:+bossTtk.toFixed(1),
    eliteTtkLate:+(eliteHpLate/eliteDps).toFixed(1),
    wardenEliteTtk:+(wardenEliteLate/softCap(dps*hero.bossMul,Math.max(650,wardenEliteLate/5))).toFixed(1),
    ultEvery:ults?Math.round(bossAt/ults):null, starsEst, dpsAt };
}
const rows=[];
for (const map of MAPS) for (const mode of ['normal','pekat'])
  for (const hero of HEROES) rows.push(simulate(hero,map,mode));
console.table(rows.map(({dpsAt,...r})=>r));
const by=(k)=>rows.map(r=>r[k]);
console.log('level@boss', Math.min(...by('level')), '-', Math.max(...by('level')));
console.log('bossTTK dtk', Math.min(...by('bossTtk')), '-', Math.max(...by('bossTtk')));
console.log('eliteTTK akhir dtk', Math.min(...by('eliteTtkLate')), '-', Math.max(...by('eliteTtkLate')));
console.log('ult/run', Math.min(...by('ults')), '-', Math.max(...by('ults')));
console.log('ult tiap dtk', Math.min(...by('ultEvery')), '-', Math.max(...by('ultEvery')));
console.log('elite warden akhir TTK dtk', Math.min(...by('wardenEliteTtk')), '-', Math.max(...by('wardenEliteTtk')));
console.log('level pertama dtk', Math.min(...by('firstLevel')), '-', Math.max(...by('firstLevel')));
console.log('peakAlive (musuh setara)', Math.min(...by('peakAlive')), '-', Math.max(...by('peakAlive')));

// ===== v20: tantangan preset (normal, semua hero/map) =====
const chalRows=[];
for (const challenge of ['none','utama','tanpabekal','gerombolan'])
  for (const map of MAPS) for (const hero of HEROES)
    chalRows.push(simulate(hero,map,'normal',challenge,challenge==='none'));
console.log('\n-- v20 tantangan (normal; pembanding none memakai Bekal Sup XP+15%) --');
for (const challenge of ['none','utama','tanpabekal','gerombolan']) {
  const r=chalRows.filter(x=>x.challenge===challenge);
  const mm=k=>[Math.min(...r.map(x=>x[k])),Math.max(...r.map(x=>x[k]))];
  console.log(challenge.padEnd(12),
    'bossTTK',mm('bossTtk').join('-'),'dtk',
    '| level@boss',mm('level').join('-'),
    '| kills',mm('kills').join('-'),
    '| peakAlive',mm('peakAlive').join('-'),
    '| bintang/run ~',mm('starsEst').join('-'));
}
// kombinasi terberat: Pekat + Gerombolan (spawn bertumpuk, cap 64)
const hardRows=[];
for (const map of MAPS) for (const hero of HEROES)
  hardRows.push(simulate(hero,map,'pekat','gerombolan'));
console.log('pekat+gerombolan bossTTK',
  Math.min(...hardRows.map(x=>x.bossTtk)),'-',Math.max(...hardRows.map(x=>x.bossTtk)),
  'dtk | peakAlive maks',Math.max(...hardRows.map(x=>x.peakAlive)),
  '| bintang/run ~',Math.min(...hardRows.map(x=>x.starsEst)),'-',
  Math.max(...hardRows.map(x=>x.starsEst)));

// ===== v20: Lomba Fajar analitik (spawn terstandardisasi) =====
// interval clamp(.85-t*.0018,.28,.85), batch min(6,2+floor(t/45)),
// elite tiap 75 dtk, Bengkel 90/210, meta netral. Tantangan: bonus
// bintang mati; Gerombolan spawn/XP mati (standar adil) = sama dgn none;
// Utama Saja handicap diri (AoE x0,72, growth +7,5%, tanpa Forge).
function simulateFajar(hero, challenge='none') {
  let level=1,xp=0,xpNext=5,kills=0,dps=hero.baseDps*(challenge==='utama'?1.35:1),adrenaline=0,ults=0;
  let aliveHp=0,forgeAt=null,segel=0;
  for (let t=0;t<900;t++) {
    const interval=Math.max(0.28,Math.min(0.85,0.85-t*0.0018));
    const batch=Math.min(6,2+Math.floor(t/45));
    const {hp,xp:xpEach}=enemyAvg(Math.min(t,359),360);
    const aliveN=aliveHp/hp, room=Math.max(0,64-aliveN);
    aliveHp+=Math.min(batch/interval,room)*hp;
    let eff=dps*hero.aoe*(challenge==='utama'?0.72:1);
    if (adrenaline>=100){adrenaline=0;ults++;aliveHp-=dps*6*hero.aoe;}
    const dealt=Math.min(aliveHp,eff); aliveHp-=dealt;
    const killRate=dealt/hp; kills+=killRate;
    adrenaline=Math.min(100,adrenaline+killRate*4);
    xp+=killRate*xpEach*0.935;
    while (xp>=xpNext){xp-=xpNext;level++;xpNext=Math.round(5+(level-1)*5.5);
      dps*=(challenge==='utama'?1.075:1.09);}
    if (t>0&&t%75===0){segel=Math.min(3,segel+1);dps*=1.08;adrenaline=Math.min(100,adrenaline+25);}
    if (t===90||t===210) dps*=1.07;
    if (challenge!=='utama'&&forgeAt===null&&t>=150){forgeAt=t;dps*=1.25;}
    if (kills>=1000) return {hero:hero.id,challenge,time:t,level,ults};
  }
  return {hero:hero.id,challenge,time:null,level,ults,kills:Math.round(kills)};
}
console.log('\n-- v20 Lomba Fajar: detik ke 1.000 kill (analitik) --');
for (const challenge of ['none','utama']) {
  const r=HEROES.map(h=>simulateFajar(h,challenge));
  console.table(r);
  const times=r.map(x=>x.time).filter(x=>x!==null);
  console.log('fajar',challenge,'waktu',Math.min(...times),'-',Math.max(...times),'dtk');
}
console.log('\n-- v20 rincian bossTTK tantangan (normal) --');
for (const challenge of ['utama','gerombolan'])
  for (const map of MAPS)
    console.log(challenge,map.id,HEROES.map(h=>{
      const r=simulate(h,map,'normal',challenge);
      return `${h.id}:${r.bossTtk}s/Lv${r.level}`;}).join(' '));
