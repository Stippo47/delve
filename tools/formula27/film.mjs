// Round 27 (lane formula27): one battle in the formula (js/video-duel.js).
//   node tools/formula27/film.mjs --scn mob-goblins | --blue paladin:1 --red goblin:7 [--arena warren] [--teamblue X] [--teamred Y]
//     [--seed N | --find 30] [--len 10-28] [--want blue|red] [--wide] [--fps 60] [--sound] [--names file.json] [--out x.mp4]
//     [--at 0.1,0.5 --after 0,1 --dir folder]   stills instead of a film (seconds of film; seconds after the last blow)
// Needs `node tools/serve.mjs 9061` running here.
import { tune, ROOT, opt, has, openPage, findSeed, tryArgs, filmFight, encoder, finishSound, mux } from './lib.mjs';
import fs from 'node:fs';
import path from 'node:path';
const side = (s, d) => (s || d).split(',').map((x) => { const [k, n, rank, tier] = x.split(':'); return { k, n: +(n || 1), rank: +(rank || 0), ...(tier ? { tier: +tier } : {}) }; });
let scn;
if (opt('scn')) scn = JSON.parse(fs.readFileSync(path.join(ROOT, 'scenarios', opt('scn') + '.json'), 'utf8'));
else scn = { arena: opt('arena', 'crypt'), size: opt('size', has('wide') ? '900,500' : '900,520').split(',').map(Number), limit: 60, blue: side(opt('blue'), 'paladin'), red: side(opt('red'), 'goblin:7') };
if (opt('teamblue') || opt('teamred')) scn.team = { blue: opt('teamblue'), red: opt('teamred') };
const fps = +opt('fps', 60), wide = has('wide'), P = await openPage({ port: +opt('port', 9061), wide, fps });
let code = 0;
try {
  const len = opt('len', '10-28').split('-').map(Number), want = { blue: 'a', red: 'b' }[opt('want')] || '';
  if (opt('tune')) await tune(P.page, scn, opt('tune'));
  const ref = opt('seed') ? (await tryArgs(P.page, scn, [+opt('seed')]))[0] : await findSeed(P.page, scn, { n: +opt('find', 30), len, want });
  if (!ref) throw new Error('no fight fits');
  console.log(`seed ${ref.seed}: ${ref.winner} at ${ref.t}s`);
  const names = opt('names') ? JSON.parse(fs.readFileSync(opt('names'), 'utf8')) : null;
  if (opt('at') || opt('after')) {
    const dir = path.resolve(opt('dir', 'docs/clips/formula27/stills')); fs.mkdirSync(dir, { recursive: true });
    const r = await filmFight(P, scn, ref, { names, stills: { dir, tag: opt('tag', wide ? 'w' : 'p'), at: opt('at', '').split(',').filter(Boolean).map(Number), after: opt('after', '').split(',').filter(Boolean).map(Number) } });
    console.log(r);
  } else {
    const out = path.resolve(opt('out', `docs/clips/formula27/${opt('scn', 'battle')}${wide ? '-wide' : ''}.mp4`)), silent = has('sound') ? out.replace(/\.mp4$/, '.silent.mp4') : out;
    const enc = encoder(silent, fps), sound = has('sound') ? { secs: ref.t + 25, fps, music: opt('music', 'fighting-is-not-an-option'), sting: 'victory-fanfare-short', duel: true, musicVol: 0.13 } : null;
    const r = await filmFight(P, scn, ref, { enc, names, sound, speed: +opt('speed', 1) }); await enc.end();
    if (sound) { const { wav } = await finishSound(P.page, out); mux(silent, wav, out); fs.rmSync(silent); fs.rmSync(wav); }
    console.log(r, '->', out); if (!r.same) code = 3;
  }
  console.log(P.errors.length ? 'page errors:\n' + [...new Set(P.errors)].join('\n') : 'no page errors');
} finally { await P.edge.close(); }
process.exit(code);
