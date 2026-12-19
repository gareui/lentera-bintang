// Simulasi cadence Forge v7 (model aturan yang sama dengan index.html):
// elite 60/150/240/330, drop 55% (100% bila combine siap), pity combine 45s,
// jadwal tempa 120/270 bila >=100s tanpa Forge + >=2 skill aktif tambahan,
// satu Forge belum dibuka, jeda minimal 45s, pemain mengambil Forge ~12s
// setelah drop. 20 run, RNG ber-seed agar reproduksibel.
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);
 t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
const RUNS=20, DUR=360;
let totalForges=0, maxWait=0, waits=[];
for(let run=0;run<RUNS;run++){
 const rnd=mulberry32(7000+run*131);
 // skenario: combine siap pada waktu acak 90-300 (atau tidak pernah 25%),
 // skill aktif tambahan >=2 mulai menit ~1:30-2:30.
 const readyAt=rnd()<.25?Infinity:90+rnd()*210;
 const twoActivesAt=90+rnd()*60;
 let lastDrop=-999, waitingUntil=-1, pityAt=null, schedIdx=0, forges=0, readyWait=null;
 const drop=t=>{
   if(t<waitingUntil) return false;          // satu belum dibuka
   if(t-lastDrop<45) return false;           // jeda minimal
   lastDrop=t; waitingUntil=t+12; forges++;
   if(readyWait===null&&t>=readyAt) readyWait=t-readyAt;
   return true;
 };
 for(let t=0;t<=DUR;t+=1){
   const ready=t>=readyAt;
   if(ready&&readyWait===null&&t<waitingUntil) readyWait=0; // Forge sudah menunggu dibuka
   if([60,150,240,330].includes(t)){          // elite mati
     if(ready||rnd()<0.55) drop(t);
   }
   if(rnd()<0.004&&t>60) drop(t);             // jackpot slot sesekali
   if(ready&&pityAt===null) pityAt=t+45;
   if(pityAt!==null&&t>=pityAt&&t>=waitingUntil){ if(drop(t)) pityAt=null; }
   const sched=[120,270];
   if(schedIdx<sched.length){
     if(t>sched[schedIdx]+30) schedIdx++;
     else if(t>=sched[schedIdx]&&t-lastDrop>=100&&t>=twoActivesAt&&t>=waitingUntil){
       if(drop(t)) schedIdx++;
     }
   }
 }
 totalForges+=forges;
 if(readyAt!==Infinity){ const w=readyWait??(DUR-readyAt); waits.push(w); maxWait=Math.max(maxWait,w); }
 console.log(`run ${run+1}: forge=${forges} combineSiap=${readyAt===Infinity?'-':Math.round(readyAt)+'s'} tunggu=${readyWait===null?'-':Math.round(readyWait)+'s'}`);
}
console.log(`RATA-RATA forge/run: ${(totalForges/RUNS).toFixed(2)}`);
console.log(`TUNGGU combine->Forge: rata-rata ${waits.length?(waits.reduce((a,b)=>a+b,0)/waits.length).toFixed(1):'-'}s, terlama ${Math.round(maxWait)}s (target <=45s)`);
const ok=totalForges/RUNS>=2.5&&totalForges/RUNS<=5.5&&maxWait<=46;
console.log(ok?'FORGE SIM PASS':'FORGE SIM FAIL');
process.exit(ok?0:1);
