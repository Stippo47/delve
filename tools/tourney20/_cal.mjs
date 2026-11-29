// Calibration (round 20, tourney20): a Paladin (and an ally) against candidate pressures; seconds until the Paladin falls.
//   node tools/tourney20/_cal.mjs "boneKing;rattler:8:1" none,cleric,druid [hpMul]
import { fight } from './lib.mjs';
const cands = process.argv[2].split(';');
const allies = (process.argv[3]||'none,cleric,druid,bard').split(',');
const mul = +(process.argv[4]||100);
for (const c of cands) {
  const b = c.split(',').map(x=>{const [k,n,r]=x.split(':');return {k,n:+n||1,rank:+r||0};});
  const line=[];
  for (const al of allies) {
    let tot=0, wins=0; const t0=Date.now();
    for (let s=0;s<4;s++){ const a=[{k:'paladin',n:1,tier:3}]; if(al!=='none')a.push({k:al,n:1,tier:3});
      const r=fight({a,b,seed:1000+s,hpMul:{b:mul},stop:{s:'a',st:0}}); const p=r.u.find(u=>u.s==='a'&&u.st===0); tot+=p.down??r.t; wins+=r.w==='a'?1:0; }
    line.push(`${al} ${(tot/4).toFixed(0)}s${wins?' W'+wins:''} (${((Date.now()-t0)/4).toFixed(0)}ms)`);
  }
  console.log(c.padEnd(30), line.join(' | '));
}
