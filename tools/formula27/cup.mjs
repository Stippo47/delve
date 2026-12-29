// Round 27 (lane formula27): a knockout cup in one film: the bracket (js/video-bracket.js), each battle in the formula
// (js/video-duel.js), the bracket again, to the champion.
//   node tools/formula27/cup.mjs --teams paladin,goblin:3:2,samurai,berserker [--wide] [--sound] [--fps 60] [--out x.mp4]
//     [--stills dir]   the bracket screens only, as stills, with made-up results
// 4 or 8 teams (kind[:how many[:rank]]), in bracket order. Who goes through is who wins most of 14 seeds; the battle
// filmed is the best one that ends that way (js/show.js drama, and a good length).
import { opt, has, openPage, findSeed, tryArgs, filmFight, encoder, finishSound, mux } from './lib.mjs';
import fs from 'node:fs';
import path from 'node:path';
const teams = opt('teams', 'paladin,samurai,berserker,duelist').split(',').map((x) => { const [k, n, rank] = x.split(':'); return { k, n: +(n || 1), rank: +(rank || 0) }; });
const fps = +opt('fps', 60), wide = has('wide'), P = await openPage({ port: +opt('port', 9061), wide, fps }), { page } = P, n = teams.length, len = opt('len', '9-24').split('-').map(Number);
const bracket = (cup, t) => page.evaluate(async ([cup, t]) => {
  const B = await import('./js/video-bracket.js'), V = await import('./js/video.js'), c = document.getElementById('game'), H = Object.assign(Object.create(V.introHelp()), { dpr: c.width / innerWidth });
  B.drawBracket(c.getContext('2d'), innerWidth, innerHeight, cup, t, H); return c.toDataURL('image/jpeg', 0.93).slice(23);
}, [cup, t]).then((s) => Buffer.from(s, 'base64'));
const info = (cup) => page.evaluate(async (cup) => { const B = await import('./js/video-bracket.js'); return { T: B.bracketTimes(cup), next: B.nextMatch(cup) }; }, cup);
const cup = { teams: teams.map(({ k }) => ({ k })), wins: [], from: '' };
try {
  await page.evaluate((ks) => { GAME.startShow({ arena: 'warren', size: [900, 520], blue: [{ k: ks[0] }], red: [{ k: ks[1] }] }, 1); GAME.recFrame(0); }, teams.map((t) => t.k));
  for (let i = 0; i < 6; i++) { await bracket(cup, 1); await page.waitForTimeout(200); }
  if (opt('stills')) {
    const dir = path.resolve(opt('stills')); fs.mkdirSync(dir, { recursive: true });
    for (let m = 0; m < n; m++) { const { T, next } = await info(cup); for (const t of m === 0 ? [0.4, T.next + 0.4, T.end - 0.1] : next ? [T.move + 0.25, T.next + 0.4] : [T.move + 0.3, T.crown + 0.6, T.end - 0.2]) fs.writeFileSync(path.join(dir, `${wide ? 'w' : 'p'}${n}-${m}-${t.toFixed(2)}.jpg`), await bracket(cup, t)); if (!next) break; const w = m % 2 ? next.b : next.a; cup.wins.push(w); cup.from = w === next.a ? 'a' : 'b'; }
  } else {
    // every battle first, unseen, so the film never waits on one
    const fights = [], plan = { teams: cup.teams, wins: [] };
    for (;;) {
      const { next } = await info(plan); if (!next) break;
      const A = teams[next.a], B = teams[next.b], scn = { arena: opt('arena', ['warren', 'crypt', 'warren'][next.round] || 'crypt'), size: [900, 520], limit: 60, blue: [A], red: [B] };
      const all = await tryArgs(page, scn, Array.from({ length: 14 }, (_, i) => 2000 + i)), a = all.filter((r) => r.winner === 'a').length, w = a * 2 >= all.length ? 'blue' : 'red';
      console.log(`${A.k} v ${B.k}: ${a}-${all.length - a}`);
      const ref = await findSeed(page, scn, { from: 2000, n: +opt('find', 30), len, want: w === 'blue' ? 'a' : 'b' }); fights.push({ scn, ref }); plan.wins.push(w === 'blue' ? next.a : next.b);
    }
    const out = path.resolve(opt('out', `docs/clips/formula27/cup${n}${wide ? '-wide' : ''}.mp4`)), silent = out.replace(/\.mp4$/, '.silent.mp4'), enc = encoder(has('sound') ? silent : out, fps);
    if (has('sound')) await page.evaluate((o) => import('./tools/sound20/film-audio.js').then((A) => A.begin(o)), { secs: fights.reduce((t, f) => t + f.ref.t + 16, 12), fps, music: opt('music', 'fighting-is-not-an-option'), sting: 'victory-fanfare-short', duel: true, musicVol: 0.13 });
    const show = async () => { // a bracket screen, with its sounds
      const { T, next } = await info(cup), N = Math.round(T.end * fps);
      await page.evaluate(([T, first, last]) => { if (!window.FILMSND) return; const c = FILMSND.cue; if (first) { for (let i = 0; i < 4; i++) c('tile', 0.4, 0.9 + i * 0.1, 0.15 + i * 0.1); } else { c('stamp0', 0.6, 0.8, T.out); c('sweep', 0.5, 1.1, T.move); c('tile', 0.7, 0.9, T.move + 0.5); } if (!last) { c('tile', 0.6, 1.2, T.next); c('vs', 0.6, 1.15, T.next + 0.25); } else { c('last', 0.9, 1.1, T.crown); for (let i = 0; i < 5; i++) c('stamp' + i % 3, 0.3, 1 + i * 0.04, T.crown + 0.55 + i * 0.045); for (let i = 0; i < 9; i++) c('stamp' + i % 3, 0.5, 0.85 + i * 0.03, T.crown + 0.85 + i * 0.06); c('crown', 0.6, 1, T.crown + 0.8); c('sparkle', 0.6, 1, T.crown + 1); } }, [T, !cup.wins.length, !next]);
      for (let i = 0; i < N; i++) { if (!next && i === Math.round((T.crown + 0.1) * fps)) await page.evaluate(() => window.FILMSND && FILMSND.stingNow()); await enc.add(await bracket(cup, i / fps)); await page.evaluate(() => window.FILMSND && FILMSND.idle()); }
    };
    await show(); let ok = true;
    for (const [i, f] of fights.entries()) {
      const { next } = await info(cup), r = await filmFight(P, f.scn, f.ref, { enc, wipe: true }); ok &&= r.same;
      console.log(`battle ${i + 1}: ${r.secs.toFixed(1)}s`); cup.wins.push(f.ref.winner === 'a' ? next.a : next.b); cup.from = f.ref.winner; await show();
    }
    await enc.end();
    if (has('sound')) { const { wav } = await finishSound(page, out); mux(silent, wav, out); fs.rmSync(silent); fs.rmSync(wav); }
    console.log(ok ? 'every battle replayed exactly' : 'A BATTLE DID NOT REPLAY', '->', out);
  }
  console.log(P.errors.length ? 'page errors:\n' + [...new Set(P.errors)].join('\n') : 'no page errors');
} finally { await P.edge.close(); }
process.exit(0);
