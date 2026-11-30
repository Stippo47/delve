// Round 20b, lane herobal20: replays one strength-suite fight that threw, with the stack (for the lead)
import { fight } from '../tourney20/lib.mjs';
import { jobs } from './suite.mjs';
const [ev, key, s] = process.argv.slice(2);
const t = +ev[1], f = ev.split(':').slice(1).join(':');
const J = jobs({ quick: true, tiers: [t], only: [f.startsWith('r:') ? 'roles' : f] }).find((j) => j.ev === ev && j.key === key && j.s === +s);
try { fight(J.spec); console.log('no throw'); } catch (e) { const st = String(e.stack).split('\n'); const seen = {}; for (const l of st.slice(1, 400)) seen[l.trim()] = (seen[l.trim()] || 0) + 1; console.log(st[0]); console.log(Object.entries(seen).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([l, n]) => n + ' ' + l.replace(/file:\/\/\/[^ ]*\/js\//, 'js/')).join('\n')); }
