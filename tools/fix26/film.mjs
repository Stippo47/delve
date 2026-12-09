// Round 26, lane fix26: short films of the three switches (docs/fix26.md), through the game's own renderer.
// Needs `node tools/serve.mjs 9141` from the worktree.
//   node tools/fix26/film.mjs room <place> [--q floorpad=56] [--zoom 0.8] [--view door|room] [--secs 4] [--out x.mp4]
//     a fight in one of round 25's places (tools/r25-rooms/places.js, preview art on the game's w.paintGround hook) at
//     phone size; --q passes the game's address switches (floorpad=56, seavoid=1)
//   node tools/fix26/film.mjs today <theme> [--q ...]    the same in today's room for that dungeon (no place painted)
//   node tools/fix26/film.mjs dresser [--before] [--family staff] [--face 3] [--secs 4] [--out x.mp4]
//     the Dresser (dresser.html) with a casting item, Attack on; --before serves js/parts.js without round 26's line
//     (the item's part, #arm-r-weapon, not following its arm: what the game did before)
//   --still: one png (the last frame) instead of a film
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { openEdge } from '../edge.mjs';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '../..');
const args = process.argv.slice(2), mode = args[0], what = args[1];
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const PORT = +opt('port', 9141), secs = +opt('secs', 4), fps = 30, q = opt('q', ''), dpr = +opt('dpr', 2);
const out = path.resolve(opt('out', path.join(ROOT, 'docs/clips/fix26', `${mode}-${what || ''}${q ? '-' + q.replace(/[=&]/g, '') : ''}.mp4`)));
fs.mkdirSync(path.dirname(out), { recursive: true });
const frames = out.replace(/\.mp4$/, '-frames'); fs.rmSync(frames, { recursive: true, force: true }); fs.mkdirSync(frames, { recursive: true });
const errors = [];
const edge = await openEdge({ flags: ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio'] });
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: dpr });
  if (args.includes('--before')) await ctx.route('**/js/parts.js', async (route) => {
    let t = fs.readFileSync(path.join(ROOT, 'js/parts.js'), 'utf8');
    const line = t.split('\n').find((l) => l.includes("else if (/^arm-[lr]-weapon$/.test(id))"));
    if (!line) throw new Error('patch point gone');
    t = t.replace(line + '\n', '');
    await route.fulfill({ status: 200, contentType: 'text/javascript', body: t });
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('' + e));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  let step, clip = null;
  if (mode === 'dresser') {
    await page.goto(`http://127.0.0.1:${PORT}/dresser.html?film`);
    await page.waitForFunction(() => window.dresser, null, { timeout: 30000 });
    const code = await page.evaluate(async (fam) => { const O = await import('./js/dresser-outfit.js'); return O.outfitCode(O.normalOutfit({ main: { kind: 'caster', family: fam }, school: 'none' })); }, opt('family', 'staff'));
    await page.evaluate((c) => window.dresser.set(c), code);
    await page.waitForFunction(() => { window.dresser.step(0); return window.dresser.ready(); }, null, { timeout: 30000, polling: 40 });
    await page.evaluate((f) => { window.dresser.face(f); window.dresser.pose('attack'); }, +opt('face', 3));
    console.log('outfit', code);
    step = () => page.evaluate(() => window.dresser.step(1 / 30));
    const r = await page.evaluate(() => { const b = document.querySelector('#stage').getBoundingClientRect(); return { x: b.x, y: b.y, width: b.width, height: b.height }; });
    clip = r;
  } else {
    await page.goto(`http://localhost:${PORT}/?seed=5&env=1${q ? '&' + q : ''}`);
    await page.waitForFunction(() => window.GAME && GAME.ready && GAME.state === 'camp', null, { timeout: 180000 });
    const info = await page.evaluate(async ({ id, today, zoom, view }) => {
      const P = await import('./tools/r25-rooms/places.js'), R = await import('./js/render.js'), S = await import('./js/sim.js');
      P.install(); const pl = today ? null : P.PLACES[id] || Object.values(P.PLACES).find((p) => p.id === id);
      P.PREVIEW.id = pl ? pl.id : null;
      const theme = pl ? pl.theme : id;
      document.getElementById('hud').style.visibility = 'hidden'; document.getElementById('dock').style.visibility = 'hidden';
      GAME.record(true); GAME.startRun({ depth: 1, theme, party: ['paladin', 'archer', 'pyromancer', 'cleric'] }); const w = GAME.run.world;
      // shoot.mjs's fixed test room: two doors in the far wall, a wall run joined to the side, one standing free, corners
      const cs = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) if (!(c === 1 && r === 1)) cs.push({ c, r, x: c * 320, y: r * 240, w: 320, h: 240 });
      w.W = 1280; w.H = 480; w.cells = cs; w.chunks = { nc: 4, nr: 2 };
      w.walls = [{ x: 880, y: 0, w: 80, h: 160, grid: true }, { x: 720, y: 320, w: 80, h: 160, grid: true }, { x: 1040, y: 280, w: 160, h: 80, grid: true }];
      w.doors = [{ y: 110, kind: 'fight', chosen: false }, { y: 370, kind: 'treasure', chosen: false }]; w.doorIn = { x: 0, y: 160 };
      w.pillars = []; w.cleared = false; w.water = []; w.hazards.length = 0; w.pickups.length = 0;
      const FOES = { sewers: ['rat', 'slime', 'lizardBlade', 'crab', 'ratPlague'], crypt: ['rattler', 'rattlerBow', 'ghost', 'gaper', 'rat'], warren: ['goblin', 'goblinSpear', 'hobgoblin', 'mouse', 'orc'], spire: ['cherub', 'angel', 'sunBlade', 'seraph', 'choirSprite'], foundry: ['gearSprite', 'bombBot', 'automaton', 'bee', 'drillBot'], dunes: ['scarab', 'cobra', 'mummy', 'jackal', 'golem'] };
      const cx = view === 'door' ? 1080 : 640, cy = 240, heroes = w.units.filter((u) => u.team === 'hero');
      for (const u of w.units) if (u.team !== 'hero') u.x = -9999;
      w.units = w.units.filter((u) => u.team === 'hero');
      heroes.forEach((u, i) => { const s = [[-300, -50], [-320, 50], [-240, 0], [-380, 0]][i]; u.x = cx + s[0]; u.y = cy + s[1]; u.facing = 0; });
      (FOES[theme] || FOES.crypt).forEach((k, i) => { const o = [[-20, -110], [40, -20], [-90, 70], [130, -80], [-70, 190]][i]; try { const u = S.spawn(w, k, cx + o[0], Math.max(40, Math.min(440, cy + o[1])), { level: 1 }); u.facing = Math.PI; } catch (e) { console.warn(k, e); } });
      for (let i = 0; i < 40; i++) GAME.recFrame(1 / 30); // (as shoot.mjs: the room's entry settles before the camera is set)
      if (zoom) R.setZoom(zoom);
      R.view.manual = view === 'door' ? 1020 : 640; R.view.manualY = cy; R.view.manualT = 999; R.view.snap = true;
      for (let i = 0; i < 4; i++) GAME.recFrame(1 / 30);
      return { theme, place: pl && pl.id, pad: R.FLOOR_PAD, seavoid: R.SEAVOID, voidCol: w.voidCol || null };
    }, { id: what, today: mode === 'today', zoom: +opt('zoom', 0) || null, view: opt('view', 'door') });
    console.log(JSON.stringify(info));
    step = () => page.evaluate(() => { GAME.run.world && (GAME.recFrame(1 / 30)); });
  }
  await new Promise((r) => setTimeout(r, 500));
  const n = args.includes('--still') ? 1 : Math.round(secs * fps);
  for (let i = 0; i < n; i++) {
    await step();
    await page.screenshot({ path: path.join(frames, String(i).padStart(5, '0') + '.png'), ...(clip ? { clip } : {}) });
  }
  if (args.includes('--still')) { fs.copyFileSync(path.join(frames, '00000.png'), out.replace(/\.mp4$/, '.png')); console.log('still', path.relative(ROOT, out.replace(/\.mp4$/, '.png'))); }
  else {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(frames, '%05d.png'), '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '22', '-movflags', '+faststart', out]);
    console.log('film', path.relative(ROOT, out));
  }
} finally {
  await edge.close();
  if (errors.length) console.log('page errors:\n' + [...new Set(errors)].slice(0, 12).join('\n'));
}
