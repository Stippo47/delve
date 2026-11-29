// Calibration: a sample of heroes (tier TIER, default 3) with optional fixed allies against candidate foe groups; win rates.
//   TIER=2 node tools/tourney20/_calg.mjs "golem:1:2;jackal:2:2" [paladin,archer]
import { fight } from './lib.mjs';
const heroes='paladin,archer,pyromancer,cleric,twinfang,berserker,storm,necromancer,bard,shade,monk,engineer'.split(',');
const pre=process.argv[3]?process.argv[3].split(','):[];
for (const c of process.argv[2].split(';')) {
  const b=c.split(',').map(x=>{const [k,n,r]=x.split(':');return {k,n:+n||1,rank:+r||0};});
  let w=0,n=0,t=0,m=0; const t0=Date.now(); const per=[];
  for (const h of heroes){ let hw=0; for(let s=0;s<3;s++){ const a=[...pre.map(k=>({k,n:1,tier:3})),{k:h,n:1,tier:+(process.env.TIER||3)}]; const r=fight({a,b,seed:77+s}); const x=r.w==='a'?1:r.w==='draw'?.5:0; w+=x;hw+=x;n++;t+=r.t;m+=r.hA-r.hB;} per.push(h[0]+h[1]+':'+hw); }
  console.log(c.padEnd(40),'win',(w/n).toFixed(2),'margin',(m/n).toFixed(2),'t',(t/n).toFixed(0),'ms',((Date.now()-t0)/n).toFixed(0),per.join(' '));
}
