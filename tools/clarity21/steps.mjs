// Round 21 (lane clarity21): the hurt steps, one full-size still: a row of rats and a row of heroes at 100, 75, 50, 25
// and 0% health, then the rat dead on the floor and the hero downed, on one arena, in video mode (no labels, no card).
//   node tools/clarity21/steps.mjs --arena crypt [--hero paladin] [--foe rat] [--q "hpdarkmax=80"] [--out x.png] [--port 8993]
import { openEdge } from '../edge.mjs';
import path from 'node:path'; import url from 'node:url';
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const arena = opt('arena', 'crypt'), hero = opt('hero', 'paladin'), foe = opt('foe', 'rat');
const out = path.resolve(opt('out', path.join(ROOT, 'docs/clips/clarity21', `steps-${arena}.png`)));
const scn = { id: 'steps', arena, size: [700, 520], blue: [{ k: hero, n: 6, tier: 3 }], red: [{ k: foe, n: 6, rank: 0 }], form: { blue: 'line', red: 'line' } };
const edge = await openEdge();
try {
  const page = await (await edge.browser.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3 })).newPage();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto(`http://localhost:${+opt('port', 8993)}/?video=1&card=0&labels=0${opt('q') ? '&' + opt('q') : ''}`);
  await page.waitForFunction(() => window.GAME && GAME.ready, null, { timeout: 60000 });
  await page.evaluate((scn) => { GAME.record(true); GAME.startShow(scn, 1, null); }, scn);
  await page.waitForTimeout(700);
  await page.evaluate(() => GAME.recFrame(0));
  await page.waitForTimeout(700); // the art renders
  await page.evaluate(() => {
    const w = GAME.run.world, H = [0.999999, 0.75, 0.5, 0.25, 0.0001];
    const rows = [w.units.filter((u) => u.team === GAME.run.battle?.teamB || u.team === 'enemy'), w.units.filter((u) => u.team !== 'enemy' && u.team !== 'neutral')];
    const fg = w.units.filter((u) => u.def && u.team !== 'neutral');
    const red = fg.filter((u) => u.team === 'enemy'), blue = fg.filter((u) => u.team !== 'enemy');
    const cx = w.W / 2, cy = w.H / 2, gap = 84;
    // portrait: the room's x runs up the screen, its y across it
    const place = (list, x) => list.slice(0, 6).forEach((u, i) => {
      u.x = x; u.y = cy + (i - 2.5) * gap; u.vx = u.vy = 0; u.act = null; u.anim = null; u.hitT = 0; u.flashT = 0; u.spd = 0; u.hop = 0;
      u.facing = Math.PI; if (i < 5) u.hp = u.maxHp * H[i]; else u.hp = u.maxHp * 0.0001; u._hpLag = u._hpSeen = u.hp; u._hpWait = 0;
    });
    place(red, cx + 80); place(blue, cx - 60);
    const r5 = red[5]; if (r5) { r5.dead = true; w.units.splice(w.units.indexOf(r5), 1); w.corpses.push({ kind: r5.kind, x: r5.x, y: r5.y, vr: r5.vr, facing: r5.facing, t: 4, age: 2, z: 0 }); }
    const b5 = blue[5]; if (b5) { b5.downed = true; b5.hp = 0; }
    GAME.run.show.cam = null; w.particles.length = 0; w.fx.length = 0; w.telegraphs.length = 0; if (w.danger) w.danger.length = 0;
  });
  for (let i = 0; i < 3; i++) await page.evaluate(() => GAME.recFrame(0));
  await page.waitForTimeout(400);
  await page.evaluate(() => GAME.recFrame(0));
  await page.screenshot({ path: out });
  console.log('->', out, errs.length ? errs.join('\n') : '');
} finally { await edge.close(); }
