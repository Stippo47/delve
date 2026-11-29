// Calibration: the tanks guarding an Archer against candidate divers (endless foes); seconds until the Archer falls.
//   node tools/tourney20/_calguard.mjs "frostWolf:4:2;hellhound:4:2"
import { fight, seedOf } from './lib.mjs';
const hs='paladin,tower,bulwark,oldguard,dame,griffon,warden,_base'.split(',');
for (const c of process.argv[2].split(';')) { const b=c.split(',').map(x=>{const [k,n,r]=x.split(':');return {k,n:+n||1,rank:+r||0};});
 const per=[]; for (const h of hs){ let sc=0; for(let s=0;s<4;s++){ const a=h==='_base'?[{k:'archer',n:1,tier:3}]:[{k:h,n:1,tier:3},{k:'archer',n:1,tier:3}]; const st=h==='_base'?0:1; const r=fight({a,b,seed:seedOf('g',s),endless:'b',stop:{s:'a',st}}); const m=r.u.find(u=>u.s==='a'&&u.st===st); sc+=m.down??r.t;} per.push(h.slice(0,5)+':'+(sc/4).toFixed(0)); }
 console.log(c.padEnd(25), per.join(' ')); }
