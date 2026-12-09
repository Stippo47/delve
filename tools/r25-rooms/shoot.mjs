// Round 25 art lane r25-rooms: pictures of the redone places (tools/r25-rooms/places.js), all through the game's renderer.
//   node tools/serve.mjs 9110, then node tools/r25-rooms/shoot.mjs [--port 9110] [--only id,id] [--out docs/clips/r25-rooms]
//     [--before] (today's room for that dungeon instead of the place) [--r24] (round 24's places.js) [--dpr 3]
// Per place, a real room of the game at phone size (390 x 844) with the party and that dungeon's foes:
//   door.png  the camera on the doors (the room's far wall, top of the screen), so walls and doors meet in view
//   fight.png the camera on the fight, a side wall and a free-standing wall in view where the room has one
// Preview only: the place is painted through render.js's w.paintGround hook (installed on Object.prototype by
// places.js), no game file changes.
import { openEdge } from '../edge.mjs';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const site = +opt('port', 9110), out = path.resolve(opt('out', 'docs/clips/r25-rooms')), seed = +opt('seed', 5), dpr = +opt('dpr', 3);
const only = opt('only', '') ? opt('only', '').split(',') : null, before = args.includes('--before'), r24 = args.includes('--r24');
const views = opt('views', 'room,fight').split(',');
const wireVoid = args.includes('--wire-void'), padTo = +opt('pad', 48); // --pad 56: render.js's floor cache pad (the door crowns), see places.js paintPlace
                         // (p25-rooms) the screen past the floor picture in the place's own colour, see places.js PREVIEW.wiredVoid
const mod = r24 ? './tools/r24-floors/places.js' : './tools/r25-rooms/places.js';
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
  if (wireVoid || padTo !== 48) await ctx.route('**/js/render.js', async (route) => { // preview-only patches of one line each
    const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')), '..', '..');
    let t = fs.readFileSync(path.join(root, 'js', 'render.js'), 'utf8');
    const swap = (a, b) => { if (!t.includes(a)) throw new Error('patch point gone: ' + a); t = t.replace(a, b); };
    if (wireVoid) swap('ctx.fillStyle = voidColor(w); ctx.fillRect(0, 0, view.cw, view.ch);', 'ctx.fillStyle = w.voidCol || voidColor(w); ctx.fillRect(0, 0, view.cw, view.ch);');
    if (padTo !== 48) swap('const pad = 48; // the walls round the room', `const pad = ${padTo}; // the walls round the room`);
    await route.fulfill({ status: 200, contentType: 'text/javascript', body: t });
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('' + e));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
  await page.goto(`http://localhost:${site}/?seed=${seed}&env=1`);
  await page.waitForFunction(() => window.GAME && GAME.ready && GAME.state === 'camp', null, { timeout: 180000 });
  const places = await page.evaluate(async ([mod, wv, pad]) => { const P = await import(mod); P.install(); P.PREVIEW.wiredVoid = wv; P.PREVIEW.pad = pad; return Object.values(P.PLACES).map((p) => ({ id: p.id, theme: p.theme, foes: p.foes || null, layout: p.layout || null })); }, [mod, wireVoid, padTo]);
  if (before) { // today's rooms: one per dungeon
    const seen = new Set(); for (const p of places) { if (seen.has(p.theme)) p.skip = true; seen.add(p.theme); }
  }
  for (const pl of places.filter((p) => (!only || only.includes(p.id)) && !p.skip)) {
    for (const v of views) {
      const t0 = Date.now();
      const foes = pl.foes || FOES[pl.theme];
      await page.evaluate(async ({ id, theme, foes, party, before, v, mod, seed }) => {
        const P = await import(mod), R = await import('./js/render.js'), S = await import('./js/sim.js');
        P.PREVIEW.id = before ? null : id;
        document.getElementById('hud').style.visibility = 'hidden'; document.getElementById('dock').style.visibility = 'hidden';
        const inF = (w, x, y) => (w.cells && w.cells.length ? w.cells : [{ x: 0, y: 0, w: w.W, h: w.H }]).some((c) => x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h);
        const blocked = (w, x, y) => (w.walls || []).some((r) => x > r.x - 30 && x < r.x + r.w + 30 && y > r.y - 30 && y < r.y + r.h + 30);
        let w = null, B = null;
        for (let t = 0; t < 40; t++) {
          GAME.record(true); GAME.startRun({ depth: 1, theme, party }); w = GAME.run.world;
          if (v === 'door') { // the far wall with its doors: a door in the middle of the screen's width, open floor before it
            const d = (w.doors || [])[0]; if (!d) continue;
            const x = w.W - 250, y = d.y; let ok = true;
            for (let dx = -200; dx <= 120 && ok; dx += 40) for (let dy = -120; dy <= 120 && ok; dy += 40) if (!inF(w, x + dx, y + dy) || blocked(w, x + dx, y + dy)) ok = false;
            if (ok || t > 30) { B = { x, y, door: true }; break; }
          } else {
            let top = null;
            for (let x = 300; x < w.W - 300; x += 50) for (let y = 120; y < w.H - 120; y += 40) {
              let ok = true; for (let dx = -260; dx <= 260 && ok; dx += 65) for (let dy = -130; dy <= 130 && ok; dy += 65) if (!inF(w, x + dx, y + dy) || blocked(w, x + dx, y + dy)) ok = false;
              if (!ok) continue;
              let n = 0, m = 0; for (let dx = -540; dx <= 540; dx += 90) for (let dy = -280; dy <= 280; dy += 70) { m++; if (inF(w, x + dx, y + dy)) n++; }
              const blk = (w.walls || []).some((r) => !r.prop && Math.abs(r.x + r.w / 2 - x) < 450 && Math.abs(r.y + r.h / 2 - y) < 230) ? 0.08 : 0;
              const f = n / m, sc = -Math.abs(f - 0.8) + blk - Math.abs(x - w.W / 2) / w.W * 0.05; if (!top || sc > top.sc) top = { x, y, sc, f };
            }
            B = top; if (B && B.sc > 0.0) break;
          }
        }
        if (v === 'room') { // one fixed room for every place: a door wall, a wall run joined to the side, one standing free,
          // an inner corner (a chunk of rock) and an outer one, so every join shows (the camera on the far end)
          const cs = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) if (!(c === 1 && r === 1)) cs.push({ c, r, x: c * 320, y: r * 240, w: 320, h: 240 });
          w.W = 1280; w.H = 480; w.cells = cs; w.chunks = { nc: 4, nr: 2 };
          w.walls = [{ x: 880, y: 0, w: 80, h: 160, grid: true }, { x: 720, y: 320, w: 80, h: 160, grid: true }, { x: 1040, y: 280, w: 160, h: 80, grid: true }];
          w.doors = [{ y: 110, kind: 'fight', chosen: false }, { y: 370, kind: 'treasure', chosen: false }]; w.doorIn = { x: 0, y: 160 };
          w.pillars = []; w.cleared = false;
          B = { x: 1000, y: 240, room: true };
        }
        if (!B) B = { x: w.W / 2, y: w.H / 2 };
        w.water = [];
        for (let i = 0; i < 40; i++) GAME.recFrame(1 / 30);
        w.hazards.length = 0; w.pickups.length = 0;
        const cx = B.x, cy = B.y, heroes = w.units.filter((u) => u.team === 'hero');
        const hs = B.room ? [[-300, -50], [-320, 50], [-240, 0], [-380, 0]] : B.door ? [[-150, -70], [-170, 60], [-90, 0], [-230, -5]] : [[-150, -60], [-170, 50], [-90, 10], [-230, -5]];
        heroes.forEach((u, i) => { const s = hs[i % hs.length]; u.x = cx + s[0]; u.y = cy + s[1]; u.facing = 0; });
        const fs2 = B.room ? [[-20, -110], [40, -20], [-90, 70], [130, -80], [-70, 190]] : B.door ? [[40, -110], [70, 30], [10, 120], [110, -40], [120, 90]] : [[60, -90], [90, 20], [40, 110], [170, -30], [200, 80]];
        const mine = new Set(heroes);
        foes.forEach((k, i) => { try { const u = S.spawn(w, k, cx + fs2[i][0], cy + fs2[i][1], { level: 1 }); u.facing = Math.PI; mine.add(u); } catch (e) { console.warn(k, e); } });
        const calm = () => { for (const u of w.units) { if (!mine.has(u)) u.x = -9999; u.atkT = 99; u.abilT = 99; } if (w.projectiles) w.projectiles.length = 0; w.hazards.length = 0; };
        calm();
        if (!B.room) w.pillars = w.pillars.filter((p) => Math.hypot(p.x - cx, p.y - cy) > 260);
        R.view.manual = B.room ? 760 : B.door ? w.W - 330 : cx; R.view.manualY = cy; R.view.manualT = 999; R.view.snap = true;
        for (let i = 0; i < 4; i++) { GAME.recFrame(1 / 30); calm(); }
      }, { id: pl.id, theme: pl.theme, foes, party: PARTY, before, v, mod, seed });
      await new Promise((r) => setTimeout(r, 700));
      await page.evaluate(() => GAME.recFrame(0));
      await new Promise((r) => setTimeout(r, 150));
      const dir = path.join(out, (before ? 'before-' + pl.theme : r24 ? 'r24-' + pl.id : pl.id) + (wireVoid ? '-wired' : '') + (padTo !== 48 ? '-pad' + padTo : '')); fs.mkdirSync(dir, { recursive: true });
      const file = path.join(dir, v + '.png');
      await page.screenshot({ path: file });
      console.log(pl.id, v, Date.now() - t0, 'ms', path.relative(process.cwd(), file));
    }
  }
} finally {
  await edge.close();
  if (errors.length) console.log('page errors:\n' + [...new Set(errors)].slice(0, 12).join('\n'));
}
