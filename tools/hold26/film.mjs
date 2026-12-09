// Round 26, lane hold26: films of the Dresser (dresser.html, the game's own renderer: js/parts.js) with the ?hold= and
// ?atk= switches (js/hold.js), one panel per variant stacked top to bottom, every panel the same outfit and the same
// frames (the page's film clock is stepped by this tool). Needs `node tools/serve.mjs 9143` from the worktree.
//   node tools/hold26/film.mjs <name> --fit swsh|axe2|spear|staff|bow|<code> --panels a/a,b/a,c/a [--secs 2.8]
//        [--slow 2.8] (that many more seconds at a third of the speed) [--face 0..3] (the big figure's facing; the
//        game-size ones show all four) [--pose attack|idle] [--dpr 2] [--still t1,t2,...] (stills of each panel instead)
//        [--q big=0.66] (more page switches: the big figure smaller in its box)
// Out: docs/clips/hold26/<name>.mp4 (and frames in docs/clips/hold26/frames/<name>/ while it runs).
import fs from 'node:fs'; import path from 'node:path'; import url from 'node:url'; import { execFileSync } from 'node:child_process';
import { openEdge } from '../edge.mjs';
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const name = args[0], PORT = +opt('port', 9143), dpr = +opt('dpr', 2), fps = 30;
import { FITS } from './fits.mjs'; // (the five test outfits)
const fit = FITS[opt('fit', 'swsh')] || opt('fit');
const panels = opt('panels', 'a/a').split(',').map((s) => s.split('/'));
const secs = +opt('secs', 2.8), slow = +opt('slow', 0), face = +opt('face', 3), pose = opt('pose', 'attack');
const stills = opt('still') ? opt('still').split(',').map(Number) : null;
const OUT = path.join(ROOT, 'docs/clips/hold26'), FR = path.join(OUT, 'frames', name);
fs.rmSync(FR, { recursive: true, force: true }); fs.mkdirSync(FR, { recursive: true });
const edge = await openEdge();
const errors = [];
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 390, height: 900 }, deviceScaleFactor: dpr });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('pageerror ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  for (const [pi, [h, a]] of panels.entries()) {
    await page.goto(`http://127.0.0.1:${PORT}/dresser.html?film&hold=${h}&atk=${a}${opt('q') ? '&' + opt('q') : ''}#${fit}`);
    await page.waitForFunction(() => window.dresser, null, { timeout: 30000 });
    await page.waitForFunction(() => { window.dresser.step(0); return window.dresser.ready(); }, null, { timeout: 30000, polling: 50 });
    await page.evaluate(([f, p]) => { window.dresser.face(f); if (p === 'attack') window.dresser.pose('attack'); window.dresser.restart(); for (let i = 0; i < 10; i++) window.dresser.step(1 / 30); window.dresser.restart(); }, [face, pose]);
    const el = await page.$('#view');
    if (stills) {
      let t = 0;
      for (const [si, s] of stills.entries()) { while (t < s - 1e-6) { await page.evaluate(() => window.dresser.step(1 / 120)); t += 1 / 120; } await el.screenshot({ path: path.join(OUT, `${name}-${h}${a}-${String(si).padStart(2, '0')}.png`) }); }
      continue;
    }
    const n1 = Math.round(secs * fps), n2 = Math.round(slow * fps);
    for (let i = 0; i < n1 + n2; i++) {
      await el.screenshot({ path: path.join(FR, `p${pi}-${String(i).padStart(4, '0')}.png`) });
      await page.evaluate((dt) => window.dresser.step(dt), i < n1 ? 1 / fps : 1 / fps / 3);
    }
  }
  if (!stills) {
    const ins = [], parts = [];
    panels.forEach((_, pi) => { ins.push('-framerate', String(fps), '-i', path.join(FR, `p${pi}-%04d.png`)); });
    const n1 = Math.round(secs * fps);
    // a "slow" mark over the slowed part
    const chain = panels.map((_, pi) => `[${pi}:v]scale=trunc(iw/2)*2:trunc(ih/2)*2[v${pi}]`).join(';') + ';' + (panels.length > 1 ? panels.map((_, pi) => `[v${pi}]`).join('') + `vstack=inputs=${panels.length}[st]` : '[v0]copy[st]') +
      (slow ? `;[st]drawtext=fontfile='C\\:/Windows/Fonts/segoeuib.ttf':text='slowed to a third':fontcolor=0xE7B53E:fontsize=${14 * dpr}:x=w-tw-${10 * dpr}:y=${6 * dpr}:enable='gte(n\\,${n1})'[out]` : ';[st]copy[out]');
    const out = path.join(OUT, name + '.mp4');
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...ins, '-filter_complex', chain, '-map', '[out]', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', out]);
    console.log('wrote', path.relative(ROOT, out));
    fs.rmSync(FR, { recursive: true, force: true });
  }
} finally { await edge.close(); }
if (errors.length) { console.log('ERRORS', errors.slice(0, 10)); process.exitCode = 1; }
