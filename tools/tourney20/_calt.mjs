// Calibration: every role test on a sample of 15 heroes, 3 seeds each (a quick look at each test's spread).
//   node tools/tourney20/_calt.mjs [test ids]
import { fight } from './lib.mjs';
import { TESTS } from './events.mjs';
import { seedOf } from './lib.mjs';
const heroes='paladin,tower,bulwark,archer,pyromancer,cleric,druid,twinfang,shade,berserker,storm,necromancer,bard,monk,engineer'.split(',');
const only=process.argv[2]?process.argv[2].split(','):null;
for (const T of TESTS) { if (only && !only.includes(T.id)) continue;
  const t0=Date.now(); let n=0; const per=[];
  for (const h of [...heroes,'_base']) { if(h==='_base'&&!T.base) continue; let sc=0; for (let s=0;s<3;s++){ const seed=seedOf(T.id,s); const r=fight(h==='_base'?T.base.spec(seed):T.spec(h,seed)); sc+=(h==='_base'?T.base.measure(r):T.measure(r)).score; n++; } per.push(h.slice(0,5)+':'+(sc/3).toFixed(0)); }
  console.log(T.id.padEnd(15), ((Date.now()-t0)/n).toFixed(0)+'ms', per.join(' '));
}
