// e24-beasts: an in-arena still at game size, staged. Nothing in the game's files changes: in the browser only, a few
// host kinds' defs are pointed at this lane's art files and sizes, a battle starts, the live loop is stopped, and every
// unit is set down in a still line-up (heroes on the left facing right, the beasts facing them), then one frame drawn.
//   node tools/e24-beasts/arena2.mjs <out.png> --set "wolf=art/r24/e24-beasts/bear.svg@130,boar=...@90" --b wolf,boar,alpha
//        [--a paladin,archer,knight] [--arena wildwood] [--zoom 1] [--clip x,y,w,h] [--rows 2]
// @N = the drawn size in game units of the 220 art box (a hero ~90, the wolf 113, the dire wolf ~141, the troll 133).
import { openEdge } from '../edge.mjs';
import path from 'node:path';
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const edge = await openEdge({ port: 9460 + Math.floor(Math.random() * 200) });
const parse = (s) => s.split(',').filter(Boolean).map((x) => { const [k, n] = x.split('*'); return { k, n: +n || 1, rank: 0 }; });
const sets = (opt('set', '')).split(',').filter(Boolean).map((s) => { const [host, rest] = s.split('='); const [file, size] = rest.split('@'); return { host, file, size: +size || 0 }; });
try {
  const page = await (await edge.browser.newContext({ viewport: { width: 414, height: 896 }, deviceScaleFactor: 3 })).newPage();
  page.on('pageerror', (e) => console.log('pageerror', e.message));
  await page.goto(`http://localhost:9071/?seed=${opt('seed', 4)}`);
  await page.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 120000 });
  await page.evaluate(async ([a, b, z, arena, sets, gap]) => {
    const { DEFS } = await import('./js/units.js');
    for (const s of sets) { const d = DEFS[s.host]; d.art = s.file; if (s.size) d.vr = s.size * (d.headR || 60) / 220; }
    GAME.save.cheat = true;
    GAME.startBattle({ arena, a, b, size: 's' });
    (await import('./js/render.js')).setZoom(z);
    await new Promise((r) => setTimeout(r, 700)); GAME.setSpeed(0);
    const w = GAME.run.world, us = w.units.filter((u) => !u.dead);
    const he = us.filter((u) => u.team === 'hero'), fo = us.filter((u) => u.team !== 'hero');
    const cx = w.W / 2, cy = w.H / 2;
    // the phone shows the world turned: world +x is up the screen, world y runs across it. Heroes in a row low down,
    // the beasts in a row (or two) above them, all facing the heroes.
    he.forEach((u, i) => { u.x = cx - 170; u.y = cy - (he.length - 1) * 55 + i * 110; u.facing = 0; u.mvA = 0; });
    const sz = (u) => u.vr * 220 / (u.def.headR || 60) * 0.62;
    const rows = []; let row = [], wsum = 0;
    for (const u of fo) { if (row.length && wsum + sz(u) > +(window.__rowW || 520)) { rows.push(row); row = []; wsum = 0; } row.push(u); wsum += sz(u) + gap; }
    if (row.length) rows.push(row);
    let x = cx - 40;
    for (const r of rows) {
      const tot = r.reduce((a, u) => a + sz(u) + gap, -gap), hmax = Math.max(...r.map(sz));
      x += hmax / 2; let y = cy - tot / 2;
      for (const u of r) { y += sz(u) / 2; u.x = x; u.y = y; u.facing = Math.PI; u.mvA = Math.PI; y += sz(u) / 2 + gap; }
      x += hmax / 2 + 20;
    }
    for (const u of us) { u.vx = u.vy = 0; u.home = { x: u.x, y: u.y }; u.px = u.x; u.py = u.y; u.fa = u.facing; }
    window.__pin = () => { for (const u of us) { u.x = u.px; u.y = u.py; u.facing = u.fa; u.mvA = u.fa; u.vx = u.vy = 0; u.lungeT = 0; u.hitT = 0; u.atkT = 99; u.abilT = 99; } for (const k of ['fx', 'telegraphs', 'particles', 'shots', 'projectiles']) if (Array.isArray(w[k])) w[k].length = 0; };
    window.__pin();
  }, [parse(opt('a', 'paladin,archer')), parse(opt('b', 'wolf')), +opt('zoom', 1), opt('arena', 'wildwood'), sets, +opt('gap', 6)]);
  for (let i = 0; i < 6; i++) { await page.waitForTimeout(300); await page.evaluate(() => window.__pin()); }
  const c = opt('clip', '');
  const clip = c ? (([x, y, width, height]) => ({ x, y, width, height }))(c.split(',').map(Number)) : undefined;
  await page.screenshot({ path: path.resolve(args[0]), clip });
  console.log('wrote', args[0]);
} finally { await edge.close(); }
