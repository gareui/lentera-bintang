// Simulasi pacing analitik Lentera Bintang (v17).
// v17: bossMul per hero (Penyanyi Resonansi+refrain/echo ke boss/elite ~x1.45,
// Tabib racun stack 5 + dps x1.3 ke boss/elite ~x1.40, Ksatria melee ke
// boss/elite x0.88, Pemburu crit-overflow diminishing ~x0.97), perisai DPS
// soft-cap boss (cap=maxHp/9 per dtk, kelebihan x0.15; elite cap
// max(650,maxHp/5)), perisai Reruntuhan 0.75->0.85, magnet dasar +15%
// (permata tertinggal 8%->6,5%). Target bossTTK semua hero 4-14 dtk.
// Model detik-per-detik dari konstanta nyata index.html: spawn interval/batch,
// skala HP musuh 1+t/68 (v14), XP per tipe, kurva XP 5+(lv-1)*5.5, elite x6 HP (v14),
// mini-boss x18.2, boss 3100*bossHp (v14), adrenalin kill+4/elite+25.
// Asumsi pemain "rata-rata baik": upgrade = +9% DPS efektif per level (campur ofensif/utilitas),
// forge combine +25% saat siap (~45% durasi), segel +8% per elite terbunuh,
// bengkel +7% per kunjungan, ultimate = 6x dmg area, cap kerumunan 64 tiap meter penuh,
// efisiensi bidik/AoE per hero (spread & melee tidak semua kena).
// Ini alat cek timpang, bukan pengganti playtest HP Klein.
const MAPS = [
  { id:'padang', dur:360, bossHp:1,    spawn:1,    hpMul:1,    xpMul:1 },
  { id:'rawa',   dur:420, bossHp:1.25, spawn:1.12, hpMul:1.12, xpMul:1.25 },
  { id:'reruntuhan', dur:480, bossHp:1.55, spawn:1.2, hpMul:1.22, xpMul:1 },
];
const HEROES = [
  // baseDps: dmg16*1.06(attr) / fireMs * kitMul * critAvg * efisiensi
  { id:'penjaga',  baseDps:16.96/0.430*1.0*1.055*1.12, aoe:1.25, bossMul:1 },
  { id:'tabib',    baseDps:16.96/0.482*0.8*1.055*1.35, aoe:1.35, bossMul:1.40 }, // +racun DoT; v17 stack boss/elite
  { id:'pemburu',  baseDps:16.96*1.18/0.335*1.0*1.21*0.92, aoe:1.15, bossMul:0.97 }, // v17 crit overflow diminishing
  { id:'arsitek',  baseDps:16.96/0.550*1.5*1.055*0.95, aoe:1.3, bossMul:1 },
  { id:'penyanyi', baseDps:16.96/0.452*0.78*1.055*1.0, aoe:1.9, bossMul:1.45 }, // v14 mul .62->.78; v17 Resonansi boss/elite
  { id:'ksatria',  baseDps:16.96*1.1/0.396*1.35*1.055*0.85, aoe:1.8, bossMul:0.88 }, // v14 mul 1.55->1.35; v17 melee vs boss/elite
];
// rata-rata HP & XP musuh per fase (dari tabel spawnEnemy + campuran spawn)
function enemyAvg(t, dur) {
  const ph = t < dur/3 ? 0 : t < dur*2/3 ? 1 : 2;
  const hp = [30, 52, 78][ph], xp = [1.15, 2.1, 3.1][ph];
  return { hp: hp*(1+t/68), xp }; // v14 skala HP dilunakkan
}
function simulate(hero, map, mode) {
  const dur = map.dur, bossAt = dur-30;
  const eliteAt = (mode==='pekat' ? [.12,.26,.42,.58,.72,.84] : [.18,.38,.68,.85])
    .map(f=>Math.round(dur*f)).filter(t=>t<bossAt-20);
  const bengkelAt = [.30,.62].map(f=>Math.round(dur*f));
  let level=1, xp=0, xpNext=5, kills=0, dps=hero.baseDps, adrenaline=0, ults=0;
  let aliveHp=0, peakAlive=0, forgeAt=null, segel=0, firstLevel=null, lvAtBoss=0;
  const dpsAt = {};
  for (let t=0; t<bossAt; t++) {
    const interval = Math.max(0.34, Math.min(1.2, 1.2-t*0.0028))/map.spawn*(mode==='pekat'?0.85:1);
    const batch = 1+Math.floor(t/70); // v14
    const spawned = batch/interval;
    const { hp, xp: xpEach } = enemyAvg(t, dur);
    const hpMul = map.hpMul*(mode==='pekat'?1.15:1);
    const aliveN = aliveHp/(hp*hpMul);
    const room = Math.max(0, 64-aliveN); // cap kerumunan game
    aliveHp += Math.min(spawned, room)*hp*hpMul;
    // DPS efektif ke kerumunan; ultimate area sesekali
    let eff = dps*hero.aoe;
    if (adrenaline>=100) { adrenaline=0; ults++; aliveHp -= dps*6*hero.aoe; }
    const dealt = Math.min(aliveHp, eff);
    aliveHp -= dealt;
    const killRate = dealt/(hp*hpMul);
    kills += killRate;
    adrenaline = Math.min(100, adrenaline + killRate*4);
    xp += killRate*xpEach*map.xpMul*(mode==='pekat'?1.15:1)*0.935; // v17 magnet +15%: 6,5% permata tertinggal
    while (xp>=xpNext) {
      xp-=xpNext; level++; xpNext=Math.round(5+(level-1)*5.5);
      dps*=1.09; if (firstLevel===null) firstLevel=t;
    }
    if (eliteAt.includes(t)) { // elite terbunuh ~20 dtk kemudian: segel+forge peluang
      segel=Math.min(3,segel+1); dps*=1.08; adrenaline=Math.min(100,adrenaline+25);
      xp += 30*map.xpMul;
    }
    if (t===Math.round(dur/2)) { dps*=1.08; xp+=60*map.xpMul; } // mini-boss segel+magnet
    if (bengkelAt.includes(t)) dps*=1.07;
    if (forgeAt===null && t>=dur*0.42) { forgeAt=t; dps*=1.25; }
    peakAlive = Math.max(peakAlive, aliveHp/(hp*hpMul));
    if (t%60===0) dpsAt[t]=Math.round(dps);
  }
  lvAtBoss = level;
  const bossHpRaw = 3100*map.bossHp;
  const bossHp = bossHpRaw*(map.id==='reruntuhan'?1.06:1); // v17 perisai 0.85 di >66% HP (efektif +6%)
  // v17 perisai DPS soft-cap: di atas cap/dtk, kelebihan hanya x0.15
  const softCap=(d,cap)=>d<=cap?d:cap+(d-cap)*0.15;
  const bossDps = softCap(dps*hero.bossMul, bossHpRaw/9);
  const bossTtk = bossHp/bossDps; // single target, tanpa AoE bonus
  const eliteHpLate = 150*(1+(dur*0.85)/68)*6*map.hpMul*(mode==='pekat'?1.15:1);
  const eliteDps = softCap(dps*hero.bossMul, Math.max(650,eliteHpLate/5));
  return { hero:hero.id, map:map.id, mode, level:lvAtBoss, kills:Math.round(kills),
    firstLevel, ults, peakAlive:Math.round(peakAlive),
    dpsBoss:Math.round(dps), bossTtk:+bossTtk.toFixed(1),
    eliteTtkLate:+(eliteHpLate/eliteDps).toFixed(1), dpsAt };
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
console.log('level pertama dtk', Math.min(...by('firstLevel')), '-', Math.max(...by('firstLevel')));
console.log('peakAlive (musuh setara)', Math.min(...by('peakAlive')), '-', Math.max(...by('peakAlive')));
