// Round 24 art lane r24-floors: pictures of each new place (tools/r24-floors/places.js).
//   node tools/r24-floors/shoot.mjs [--port 9075] [--only id,id] [--out docs/clips/r24-floors] [--seed 5] [--dpr 2]
// Per place: <out>/<id>/arena.png (a real room of the game at phone size, a fight in it, a wall in view) and
// big.png (the place alone, large: an L-shaped room with a free-standing wall, so corners and both wall kinds show).
// --before: arena.png of today's room for that place's dungeon, as before.png (for side by side).
import { openEdge } from '../edge.mjs';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const site = +opt('port', 9075), out = path.resolve(opt('out', 'docs/clips/r24-floors')), seed = +opt('seed', 5), dpr = +opt('dpr', 2);
const only = opt('only', '') ? opt('only', '').split(',') : null, before = args.includes('--before'), noBig = args.includes('--nobig');
const FOES = {
  wildwood: ['wolf', 'goblin', 'slime', 'bandit', 'sproutling'], crypt: ['rattler', 'rattlerBow', 'ghost', 'gaper', 'rat'],
  sewers: ['rat', 'slime', 'lizardBlade', 'crab', 'ratPlague'], warren: ['goblin', 'goblinSpear', 'hobgoblin', 'mouse', 'orc'],
  frost: ['frostWolf', 'snowman', 'bat', 'slimeIce', 'spiderFrost'], ember: ['imp', 'hellhound', 'fireSlime', 'devil', 'cinderBat'],
  spire: ['cherub', 'angel', 'sunBlade', 'seraph', 'choirSprite'], dunes: ['scarab', 'cobra', 'mummy', 'jackal', 'golem'],
  foundry: ['gearSprite', 'bombBot', 'automaton', 'bee', 'drillBot'],
};
const PARTY = ['paladin', 'archer', 'pyromancer', 'cleric'];

const edge = await openEdge({ flags: ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio'] });
const errors = [];
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: dpr });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('' + e));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
  await page.goto(`http://localhost:${site}/?seed=${seed}&env=1`);
  await page.waitForFunction(() => window.GAME && GAME.ready && GAME.state === 'camp', null, { timeout: 180000 });
  const places = await page.evaluate(async () => { const P = await import('./tools/r24-floors/places.js'); P.install(); return Object.values(P.PLACES).map((p) => ({ id: p.id, theme: p.theme, foes: p.foes || null })); });
  for (const pl of places.filter((p) => !only || only.includes(p.id))) {
    const t0 = Date.now();
    const foes = pl.foes || FOES[pl.theme];
    await page.evaluate(async ({ id, theme, foes, party, before }) => {
      const P = await import('./tools/r24-floors/places.js'), R = await import('./js/render.js'), S = await import('./js/sim.js');
      P.PREVIEW.id = before ? null : id;
      document.getElementById('hud').style.visibility = 'hidden'; document.getElementById('dock').style.visibility = 'hidden';
      // a spot where the fight has open floor round it and a wall is in view (portrait: room x runs up the screen;
      // the screen shows about 1100 x 560 room units)
      const inF = (w, x, y) => (w.cells && w.cells.length ? w.cells : [{ x: 0, y: 0, w: w.W, h: w.H }]).some((c) => x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h);
      const blocked = (w, x, y) => (w.walls || []).some((r) => x > r.x - 30 && x < r.x + r.w + 30 && y > r.y - 30 && y < r.y + r.h + 30);
      const best = (w) => { let top = null;
        for (let x = 300; x < w.W - 300; x += 50) for (let y = 120; y < w.H - 120; y += 40) {
          let ok = true; for (let dx = -260; dx <= 260 && ok; dx += 65) for (let dy = -130; dy <= 130 && ok; dy += 65) if (!inF(w, x + dx, y + dy) || blocked(w, x + dx, y + dy)) ok = false;
          if (!ok) continue;
          let n = 0, m = 0; for (let dx = -540; dx <= 540; dx += 90) for (let dy = -280; dy <= 280; dy += 70) { m++; if (inF(w, x + dx, y + dy)) n++; }
          const f = n / m, sc = -Math.abs(f - 0.8) - Math.abs(x - w.W / 2) / w.W * 0.05; if (!top || sc > top.sc) top = { x, y, sc, f };
        } return top; };
      let w = null, B = null;
      for (let t = 0; t < 40; t++) { GAME.record(true); GAME.startRun({ depth: 1, theme, party }); w = GAME.run.world; B = best(w); if (B && B.sc > -0.06) break; }
      if (!B) B = { x: w.W / 2, y: w.H / 2 };
      w.water = []; // the channels are logic; this preview paints none
      for (let i = 0; i < 40; i++) GAME.recFrame(1 / 30);
      for (const u of w.units) if (u.team !== 'hero') u.x = -9999;
      w.hazards.length = 0; w.pickups.length = 0;
      const cx = B.x, cy = B.y, heroes = w.units.filter((u) => u.team === 'hero');
      const spots = [[-150, -60], [-170, 50], [-90, 10], [-230, -5]];
      heroes.forEach((u, i) => { const s = spots[i % spots.length]; u.x = cx + s[0]; u.y = cy + s[1]; u.facing = 0; });
      const fs2 = [[60, -90], [90, 20], [40, 110], [170, -30], [200, 80]];
      const mine = new Set(heroes);
      foes.forEach((k, i) => { try { const u = S.spawn(w, k, cx + fs2[i][0], cy + fs2[i][1], { level: 1 }); u.facing = Math.PI; mine.add(u); } catch (e) { console.warn(k, e); } });
      const calm = () => { for (const u of w.units) { if (!mine.has(u)) u.x = -9999; u.atkT = 99; u.abilT = 99; } if (w.projectiles) w.projectiles.length = 0; w.hazards.length = 0; };
      calm();
      w.pillars = w.pillars.filter((p) => Math.hypot(p.x - cx, p.y - cy) > 260);
      R.view.manual = cx; R.view.manualY = cy; R.view.manualT = 999; R.view.snap = true;
      for (let i = 0; i < 4; i++) { GAME.recFrame(1 / 30); calm(); }
    }, { id: pl.id, theme: pl.theme, foes, party: PARTY, before });
    await new Promise((r) => setTimeout(r, 700));
    await page.evaluate(() => GAME.recFrame(0));
    await new Promise((r) => setTimeout(r, 150));
    const dir = path.join(out, pl.id); fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, before ? 'before.png' : 'arena.png');
    await page.screenshot({ path: file });
    console.log(pl.id, Date.now() - t0, 'ms', path.relative(process.cwd(), file));
    if (!before && !noBig) {
      const url = await page.evaluate(async ({ id, theme }) => {
        const P = await import('./tools/r24-floors/places.js'), R = await import('./js/render.js');
        const rot = R.view.rot; R.view.rot = false;
        const A = 440, B2 = 360, W = A * 2, H = B2 * 2, k = 1.5, pad = 48;
        const cells = [{ c: 0, r: 0, x: 0, y: 0, w: A, h: B2 }, { c: 1, r: 0, x: A, y: 0, w: A, h: B2 }, { c: 0, r: 1, x: 0, y: B2, w: A, h: B2 }];
        const w = { W, H, cells, pillars: [], walls: [{ x: 250, y: 150, w: 70, h: 160 }], water: [], doors: [{ y: 180 }], doorIn: { y: 540 }, theme: { id: theme } };
        const c = document.createElement('canvas'); c.width = (W + pad * 2) * k; c.height = (H + pad * 2) * k; const g = c.getContext('2d');
        g.scale(k, k); g.translate(pad, pad);
        P.paintPlace(g, w, id, pad);
        R.view.rot = rot; return c.toDataURL('image/png');
      }, { id: pl.id, theme: pl.theme });
      fs.writeFileSync(path.join(dir, 'big.png'), Buffer.from(url.split(',')[1], 'base64'));
    }
  }
} finally {
  await edge.close();
  if (errors.length) console.log('page errors:\n' + [...new Set(errors)].slice(0, 12).join('\n'));
}
