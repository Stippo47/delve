// node tools/formula27/odds.mjs "paladin v goblin:30" "berserker v wolf:6:1" ...   who wins, and how long it takes
import { openPage, tryArgs, args } from './lib.mjs';
const P = await openPage({ port: 9061, wide: false, fps: 30 }), side = (s) => s.split(',').map((x) => { const [k, n, rank] = x.trim().split(':'); return { k, n: +(n || 1), rank: +(rank || 0) }; });
try { for (const a of args.filter((x) => x.includes(' v '))) { const [b, r] = a.split(' v '); const R = await tryArgs(P.page, { arena: 'warren', size: [900, 520], limit: 60, blue: side(b), red: side(r) }, [1, 2, 3, 4, 5, 6, 7, 8]); console.log(a, '| blue', R.filter((x) => x.winner === 'a').length + '/8', '| secs', R.map((x) => Math.round(x.t)).join(' '), '| drama', Math.max(...R.map((x) => x.drama))); } }
finally { await P.edge.close(); } process.exit(0);
