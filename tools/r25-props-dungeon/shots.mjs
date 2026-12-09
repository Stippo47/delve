// Round 25, lane r25-rooms (from round 24's r24-props-dungeon tool): stills of the new natural props in the real game renderer (its floor, its light, the
// one round shadow layer and the renderer's own outline). One headless Edge for a whole list of shots. PREVIEW ONLY:
// the game's files are not changed; js/sprites.js and js/render.js are patched in the page (ctx.route) so a prop name
// with a slash is fetched from art/r24/, and a pillar may carry its own scale and shadow discs.
//   node tools/r24-props-dungeon/shots.mjs <spec.json> [--port 9076] [--only a,b]
// spec: [{ out, theme, env (1), zoom (0.8 = the game's), clip: [col, row, cols, rows],
//          crop: [x, y, w, h] (css px of the 390x844 phone screen),
//          cam: [col, row], cols (6), rows (9),
//          heroes: [[col,row,facing?], ...] (the party's paladin, archer, twinfang in that order),
//          foes: [{ kind, at: [col,row], facing }],
//          things: [{ name ("r24-props-dungeon/x" = art/r24/r24-props-dungeon/x.svg) | old (a prop in art/props, or "rock"),
//                     at: [col,row], sc (1.2 = a grid rock), r (collider, room units: its shadow is r x 1.45, the game's),
//                     sh: [[dx,dy,r], ...] (shadow discs for a long thing, room units, in the art's own frame), flat (no shadow) }] }]
// Screen cells are the game's 80-unit cells as they show on a portrait phone (the view is turned: world +x is up).
import { openEdge } from '../edge.mjs';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const site = +opt('port', 9110);
let spec = JSON.parse(fs.readFileSync(args[0], 'utf8'));
const only = opt('only', '');
if (only) spec = spec.filter((s) => only.split(',').some((o) => s.out.includes(o)));
const names = [...new Set(spec.flatMap((s) => s.things.filter((t) => t.name).map((t) => t.name)))];
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')), '..', '..');
const must = (t, a, b) => { if (!t.includes(a)) throw new Error('patch point gone: ' + a); return t.replace(a, b); };

const edge = await openEdge({ flags: ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio'] });
const errors = [];
try {
  const W = 390, H = 844;
  const ctx = await edge.browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 3, serviceWorkers: 'block' });
  await ctx.route('**/js/sprites.js', async (route) => {
    let t = fs.readFileSync(path.join(root, 'js', 'sprites.js'), 'utf8');
    t = must(t, "'magma-boulder' /* (round 20, lane lava20) */];", `'magma-boulder', ${names.map((n) => JSON.stringify(n)).join(', ')}];`);
    t = must(t, 'fetch(`art/props/${n}.svg`)', "fetch(n.includes('/') ? `art/${n}.svg?v=${Date.now()}` : `art/props/${n}.svg`)");
    await route.fulfill({ status: 200, contentType: 'text/javascript', body: t });
  });
  await ctx.route('**/js/render.js', async (route) => {
    let t = fs.readFileSync(path.join(root, 'js', 'render.js'), 'utf8');
    t = must(t, 'const sc = p.grid ?', 'const sc = p.sc ? p.sc : p.grid ?');
    t = must(t, 'for (const p of w.pillars) if (!p.painted) disc(p.x, p.y, p.r * 1.45, 1);', 'for (const p of w.pillars) if (!p.painted && !p.flat) { if (p.sh) for (const [dx, dy, r] of p.sh) disc(p.x + dx, p.y + dy, r * 1.45, 1); else disc(p.x, p.y, p.r * 1.45, 1); }');
    t = must(t, 'export const ZOOM_MIN = 0.5, ZOOM_MAX = 1.5;', 'export const ZOOM_MIN = 0.5, ZOOM_MAX = 8;');
    await route.fulfill({ status: 200, contentType: 'text/javascript', body: t });
  });
  let page = null, cur = '', curKey = '';
  for (const s of spec) {
    cur = s.out;
    const key = (s.env || 1) + '';
    if (key !== curKey) {
      if (page) await page.close();
      page = await ctx.newPage(); curKey = key;
      page.on('pageerror', (e) => errors.push(`${cur}: ${e}`));
      page.on('console', (m) => { if (m.type() === 'error' || m.text().startsWith('dbg')) console.log('console:', m.text()); });
      await page.goto(`http://localhost:${site}/?seed=3&env=${s.env || 1}&party=paladin,archer,twinfang`);
      await page.waitForFunction(() => window.GAME && GAME.state === 'camp' && GAME.ready, null, { timeout: 90000 });
      await page.addStyleTag({ content: '#hud,#dock{visibility:hidden!important}' });
    }
    const box = await page.evaluate(async (s) => {
      const R = await import('./js/render.js'), SIM = await import('./js/sim.js');
      GAME.record(true); GAME.startRun({ depth: s.depth || 1, theme: s.theme, party: ['paladin', 'archer', 'twinfang'] });
      const w = GAME.run.world, G = 80;
      w.W = s.roomW || 1440; w.H = s.roomH || 720; w.cells = [{ c: 0, r: 0, x: 0, y: 0, w: w.W, h: w.H }]; w.walls = []; w.doors = [];
      w.pillars.length = 0; w.hazards.length = 0; w.pickups.length = 0; w.water = null; if (s.nodecor) w.decor = [];
      R.setZoom(s.zoom || 0.8);
      for (let i = 0; i < 40; i++) GAME.recFrame(1 / 30);
      for (const u of w.units) if (u.team !== 'hero') { u.x = -9999; u.y = -9999; }
      for (const k of ['projectiles', 'particles', 'texts', 'telegraphs', 'corpses', 'fx', 'danger']) if (Array.isArray(w[k])) w[k].length = 0;
      w.pillars.length = 0; w.hazards.length = 0; w.pickups.length = 0;
      const cols = s.cols || 6, rows = s.rows || 9;
      const cx = Math.round(w.W / 2 / G) * G, cy = Math.round(w.H / 2 / G) * G;
      const at = ([c, r]) => ({ x: cx + (rows / 2 - r - 0.5) * G, y: cy + (c - cols / 2 + 0.5) * G });
      const heroes = w.units.filter((u) => u.team === 'hero');
      heroes.forEach((h, i) => {
        const p = (s.heroes || [])[i];
        if (p) { const q = at(p); h.x = q.x; h.y = q.y; h.facing = p[2] ?? 0; h.vx = h.vy = 0; } else { h.x = -9999; h.y = -9999; }
      });
      for (const f of s.foes || []) {
        const q = at(f.at); let u = null;
        try { u = SIM.spawn(w, f.kind, q.x, q.y, { team: 'enemy' }); } catch (e) { console.log('dbg spawn failed ' + f.kind + ' ' + e); }
        if (u) { u.facing = f.facing ?? Math.PI; u.vx = u.vy = 0; }
      }
      for (const t of s.things) {
        const q = at(t.at), x = q.x + (t.dx || 0), y = q.y + (t.dy || 0);
        // the art is drawn upright on the phone (the room is turned a quarter): a shadow disc given in the art's
        // frame (x right, y down on screen) is world (-y, x)
        const sh = t.sh ? t.sh.map(([dx, dy, r]) => [-dy, dx, r]) : null;
        if (t.name) w.pillars.push({ x, y, r: t.r || 33, prop: t.name, sc: t.sc || 1.2, sh, flat: !!t.flat });
        else if (t.old === 'crate') w.walls.push({ x: x - 36, y: y - 36, w: 72, h: 72, prop: 'crate', grid: true });
        else w.pillars.push({ x, y, r: t.r || 33, prop: t.old === 'rock' ? undefined : t.old, grid: true });
      }
      const cam = at(s.cam || [cols / 2 - 0.5, rows / 2 - 0.5]);
      const draw = () => { R.view.manual = cam.x; R.view.manualY = cam.y; R.view.manualT = 999; R.view.snap = true; GAME.recFrame(0); };
      draw(); await new Promise((r) => setTimeout(r, 900)); draw(); await new Promise((r) => setTimeout(r, 400)); draw();
      if (!s.clip) return null;
      const m = R.view.m, [c0, r0, nc, nr] = s.clip;
      const a = at([c0 + 0.5, r0 + 0.5]), b = at([c0 + nc - 0.5, r0 + nr - 0.5]);
      const k = 1 / R.view.dpr;
      const sx = (P) => [(m[0] * P.x + m[2] * P.y + m[4]) * k, (m[1] * P.x + m[3] * P.y + m[5]) * k];
      const pa = sx({ x: a.x + G / 2, y: a.y - G / 2 }), pb = sx({ x: b.x - G / 2, y: b.y + G / 2 });
      const cv = document.getElementById('game').getBoundingClientRect();
      return { x: cv.left + Math.min(pa[0], pb[0]), y: cv.top + Math.min(pa[1], pb[1]), width: Math.abs(pb[0] - pa[0]), height: Math.abs(pb[1] - pa[1]) };
    }, s);
    const out = path.resolve(root, s.out);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    let clip = s.crop ? { x: s.crop[0], y: s.crop[1], width: s.crop[2], height: s.crop[3] } : undefined;
    if (box) { const x = Math.max(0, box.x), y = Math.max(0, box.y); clip = { x, y, width: Math.min(W - x, box.width), height: Math.min(H - y, box.height) }; }
    await page.screenshot({ path: out, clip });
    console.log('->', path.relative(root, out));
  }
} finally {
  await edge.close();
}
console.log(errors.length ? 'page errors:\n' + errors.join('\n') : 'no page errors');
