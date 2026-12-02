// e24-folk: pictures of new art inside the real game, at game size, beside heroes and liked foes. PREVIEW ONLY: nothing
// in the game's code changes. In the headless page each new piece is given a throwaway kind (a copy of the bandit's
// entry with the new file as its art), a battle is started with the clock stopped, everyone is stood in rows and one
// frame is drawn.
//   node tools/serve.mjs 9072   (in the worktree)      node tools/e24-folk/arena.mjs <shots.json> [filter]
// shots.json: [{ out, arena, heroes: [kind], liked: [kind], foes: [{ svg, vr, headR }], zoom, w, h }]
import fs from 'node:fs'; import path from 'node:path';
import { openEdge } from '../edge.mjs';
const PORT = 9072;
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '../..');
const shots = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).filter((s) => !process.argv[3] || s.out.includes(process.argv[3]));
const edge = await openEdge({});
try {
  for (const s of shots) {
    const W = s.w || 390, H = s.h || 844;
    const ctx = await edge.browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: s.scale || 3 });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => console.log('pageerror', e.message));
    for (let i = 0; ; i++) {
      try { if (i) await page.reload(); else await page.goto(`http://localhost:${PORT}/?seed=4`); await page.waitForFunction(() => window.GAME && GAME.ready && GAME.state === 'camp', null, { timeout: 30000, polling: 200 }); break; }
      catch (e) { if (i >= 4) throw e; }
    }
    await page.evaluate(async (s) => {
      const { DEFS } = await import('./js/units.js');
      const R = await import('./js/render.js');
      GAME.save.cheat = true;
      const SLOTS = ['bandit', 'banditAxe', 'banditDagger', 'banditSpear', 'banditTorch', 'banditGreat', 'poacher', 'goblin', 'hobgoblin', 'orc', 'orcShaman', 'lizardman', 'lizardBlade', 'banditBrute', 'jackal', 'mummy'];
      const foes = s.foes.map((f, i) => SLOTS[i]);
      const red = [...foes, ...(s.liked || [])];
      GAME.record(true);
      GAME.startBattle({ arena: s.arena || 'wildwood', size: 's', a: s.heroes.map((k) => ({ k, n: 1 })), b: red.map((k) => ({ k, n: 1 })) });
      const w = GAME.run.world;
      const us = w.units.filter((u) => !u.dead);
      s.foes.forEach((f, i) => { const u = us.find((u) => u.kind === SLOTS[i]); if (!u) return; const vr = f.vr || 22; u.def = { ...u.def, art: f.svg, headR: f.headR || 54, vr, r: vr * 1.36, size: 1 }; u.vr = vr; u.r = vr * 1.36; u.elite = false; u.rank = 0; });
      const byKind = (k) => us.find((u) => u.kind === k && !u.__placed);
      const cx = w.W / 2, cy = w.H / 2;
      const place = (kinds, x, face, gap) => { const n = kinds.length; kinds.forEach((k, i) => { const u = byKind(k); if (!u) return; u.__placed = true; u.x = x; u.y = cy + (i - (n - 1) / 2) * gap; u.facing = face; u.vx = u.vy = 0; u.aim = face; }); };
      const rows = s.rows || 1, per = Math.ceil(red.length / rows), gap = s.gap || 84;
      for (let r = 0; r < rows; r++) place(red.slice(r * per, (r + 1) * per), cx + (s.ox ?? 70) + 60 + r * (s.rowGap || 84), Math.PI, gap);
      place(s.heroes, cx + (s.ox ?? 70) - 60, 0, gap);
      for (const u of w.units) if (!u.__placed) { u.dead = true; u.x = cx; u.y = cy; }
      w.units = w.units.filter((u) => u.__placed);
      if (s.clear !== false) { for (const key of ['props', 'obstacles', 'rocks', 'hazards', 'cells', 'decor', 'pillars']) if (Array.isArray(w[key])) w[key] = w[key].filter((p) => Math.hypot(p.x - cx, p.y - cy) > 200); }
      if (s.zoom) R.setZoom(s.zoom);
      GAME.run.fade = 0; R.snapCamera();
    }, s);
    for (let i = 0; i < 40; i++) { { const er = await page.evaluate(() => { try { GAME.recFrame(0); return null; } catch (e) { return String(e.stack || e); } }); if (er && i === 0) console.log('draw error', er); } await page.waitForTimeout(120); const ok = await page.evaluate(async () => { const P = await import('./js/parts.js'); return true; }); if (i > 12 && ok) break; }
    const out = path.resolve(ROOT, s.out); fs.mkdirSync(path.dirname(out), { recursive: true });
    await page.screenshot({ path: out });
    console.log('wrote', s.out);
    await ctx.close();
  }
} finally { await edge.close(); }
