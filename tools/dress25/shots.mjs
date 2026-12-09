// Round 25, lane dress25: the Dresser (dresser.html) in a headless Edge at iPhone size (390x844, dpr 3), through its own
// buttons. Needs `node tools/serve.mjs 9131` from the worktree (or DRESS_PORT).
//   node tools/dress25/shots.mjs smoke              one screenshot, console errors
//   node tools/dress25/shots.mjs exercise           every tab, every chip of every row tapped (and the rows each pick opens)
//   node tools/dress25/shots.mjs rolls [n=300]      n random rolls (some with slots kept), each drawn before the next
//   node tools/dress25/shots.mjs outfits            the eight showcase outfits, one screenshot each (docs/clips/dress25/)
//   node tools/dress25/shots.mjs film               a film of using it (docs/clips/dress25/using-the-dresser.mp4)
// Every mode counts console errors and page errors and prints them; the exit code is 1 if there were any.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { openEdge } from '../edge.mjs';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '../..');
const PORT = +(process.env.DRESS_PORT || 9131), BASE = `http://127.0.0.1:${PORT}/dresser.html`;
const OUT = path.join(ROOT, 'docs/clips/dress25'); fs.mkdirSync(OUT, { recursive: true });
const mode = process.argv[2] || 'smoke', arg = process.argv[3];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const errors = [];
const edge = await openEdge();
let code = 0;
try {
  const ctx = await edge.browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: mode === 'film' ? 2 : 3, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('pageerror ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ' ' + m.text()); });
  const open = async (hash = '', q = '') => { await page.goto(BASE + q + (hash ? '#' + hash : '')); await page.waitForFunction(() => window.dresser, null, { timeout: 30000 }); await settle(); };
  const settle = async (ms = 20000) => { await page.waitForFunction(() => { if (/[?&]film\b/.test(location.search)) window.dresser.step(0); return window.dresser.ready(); }, null, { timeout: ms, polling: 40 }).catch(() => errors.push('never drawn: ' + page.url())); };
  if (mode === 'smoke') {
    await open(arg || '');
    await sleep(600); await page.screenshot({ path: path.join(OUT, 'smoke.png') });
    console.log('code', await page.evaluate(() => window.dresser.code()));
  }
  if (mode === 'exercise') {
    await open();
    let taps = 0;
    const tabs = await page.$$eval('#tabs button', (bs) => bs.map((b) => b.dataset.tab));
    for (const tab of tabs) {
      await page.evaluate((t) => window.dresser.tab(t), tab);
      // per row: tap each chip in turn (a row's options change with the picks before it, so read it again each time)
      const kinds = tab === 'charms' ? [0, 1, 2] : [null];
      for (const ci of kinds) {
        if (ci != null) { await page.evaluate((i) => { window.dresser.ui.charm = i; window.dresser.tab('charms'); }, ci); }
        const kindRow = await page.$$eval('#panel .chips button', (bs) => [...new Set(bs.map((b) => b.dataset.f))].find((f) => /:kind$/.test(f)) || null);
        const kindN = kindRow ? await page.$$eval(`#panel button[data-f="${kindRow}"]`, (bs) => bs.length) : 1;
        for (let k = 0; k < kindN; k++) {
          if (kindRow) { await page.click(`#panel button[data-f="${kindRow}"][data-i="${k}"]`); taps++; await settle(); }
          const rows = await page.$$eval('#panel .chips button', (bs) => [...new Set(bs.map((b) => b.dataset.f))].filter((f) => !/:kind$/.test(f) && f !== 'charmtab'));
          for (const r of rows) {
            const n = await page.$$eval(`#panel button[data-f="${r}"]`, (bs) => bs.length);
            for (let i = 0; i < n; i++) {
              const sel = `#panel button[data-f="${r}"][data-i="${i}"]`;
              if (!(await page.$(sel))) continue; // (the row went: a pick before it hid it)
              await page.click(sel); taps++; await settle();
              if (/:(decor|deco|extra)$/.test(r)) { await page.click(sel); taps++; } // multi rows: off again, so the next is tried alone
            }
          }
        }
        if (kindRow) { await page.click(`#panel button[data-f="${kindRow}"][data-i="${Math.min(1, kindN - 1)}"]`); await settle(); }
      }
      console.log('tab', tab, 'taps so far', taps, 'errors', errors.length);
    }
    for (const p of ['attack', 'idle']) { await page.evaluate((x) => window.dresser.pose(x), p); await sleep(1200); }
    await page.click('#face'); await page.click('#floor'); await page.click('#turn'); await sleep(300);
    console.log('taps', taps, 'outfits cached', await page.evaluate(() => window.dresser.cached()));
  }
  if (mode === 'rolls') {
    const n = +(arg || 300);
    await open();
    await page.evaluate(() => window.dresser.pose('attack'));
    const times = [], builds = [];
    const locks = [[], ['person'], ['main'], ['off'], ['head', 'body'], ['charms', 'school'], ['main', 'off'], ['back']];
    for (let i = 0; i < n; i++) {
      const lk = locks[i % locks.length];
      const c = await page.evaluate(([seed, lk]) => { for (const k of ['person', 'head', 'back', 'body', 'main', 'off', 'charms', 'school']) window.dresser.ui.locks[k] = lk.includes(k); return window.dresser.roll(seed); }, [9000 + i, lk]);
      await settle();
      const f = await page.evaluate(() => window.dresser.failed());
      if (f) errors.push('roll ' + i + ': ' + f + ' ' + c);
      const tm = await page.evaluate(() => window.dresser.timing()); times.push(tm.readyMs); builds.push(tm.buildMs);
      if (i % 50 === 0) console.log('roll', i, c.slice(0, 120));
    }
    await sleep(500); await page.screenshot({ path: path.join(OUT, 'after-rolls.png') });
    const med = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)], mx = (a) => Math.max(...a);
    console.log('rolls', n, 'outfits cached', await page.evaluate(() => window.dresser.cached()), `| svg written: median ${med(builds).toFixed(1)} ms, max ${mx(builds).toFixed(1)} | tap to drawn: median ${med(times).toFixed(0)} ms, max ${mx(times).toFixed(0)} ms (this PC's headless Edge)`);
    const mem = await page.evaluate(() => (performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : -1)); console.log('js heap MB', mem);
  }
  if (mode === 'outfits') {
    const list = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/dress25/outfits.json'), 'utf8'));
    for (const o of list) {
      await open(o.code, '?film'); // (a steady clock: the effect and the pose land on the same frame each time)
      await page.evaluate((o) => { window.dresser.tab(o.tab || 'main'); window.dresser.face(o.face || 0); if (o.dark) document.querySelector('#floor').click(); if (o.pose) window.dresser.pose(o.pose); for (let i = 0; i < (o.steps || 40); i++) window.dresser.step(1 / 30); }, o);
      await page.screenshot({ path: path.join(OUT, o.name + '.png') });
      console.log('wrote', o.name, await page.evaluate(() => window.dresser.code()));
    }
  }
  if (mode === 'film') {
    // a scripted visit: rolls, a few taps through the tabs, a school, the attack, a turn; 30 frames a second
    const frames = fs.mkdtempSync(path.join(OUT, '.frames-'));
    await open(fs.readFileSync(path.join(ROOT, 'tools/dress25/film-start.txt'), 'utf8').trim(), '?film');
    let f = 0;
    const shot = async (secs) => { for (let i = 0; i < Math.round(secs * 30); i++) { await page.evaluate(() => window.dresser.step(1 / 30)); await page.screenshot({ path: path.join(frames, String(f++).padStart(5, '0') + '.png') }); } };
    const tap = async (sel, pause = 0.6) => { const b = await page.$(sel); if (!b) { errors.push('film: no ' + sel); return; } await b.scrollIntoViewIfNeeded(); await b.tap(); await waitDrawn(); await shot(pause); };
    const waitDrawn = async () => { for (let i = 0; i < 400 && !(await page.evaluate(() => window.dresser.ready())); i++) await page.evaluate(() => window.dresser.step(1 / 30)); };
    const chip = (row, i) => `#panel button[data-f="${row}"][data-i="${i}"]`;
    await shot(2.2);
    await tap('#tabs button[data-tab="person"]', 0.4); await tap(chip('person:body', 3), 0.9); await tap(chip('person:hair', 8), 0.9); await tap(chip('person:beard', 7), 0.9);
    await tap('#tabs button[data-tab="head"]', 0.4); await tap(chip('head:kind', 1), 0.7); await tap(chip('head:item', 6), 0.9); await tap(chip('head:grade', 1), 0.8);
    await tap('#tabs button[data-tab="body"]', 0.4); await tap(chip('body:kind', 1), 0.6); await tap(chip('body:gkind', 4), 0.9); await tap(chip('body:grade', 1), 0.8);
    await tap('#tabs button[data-tab="back"]', 0.4); await tap(chip('back:kind', 1), 0.9);
    await tap('#tabs button[data-tab="main"]', 0.4); await tap(chip('main:kind', 1), 0.7); await tap(chip('main:family', 1), 0.8); await tap(chip('main:grade', 3), 0.8);
    await tap('#tabs button[data-tab="off"]', 0.4); await tap(chip('off:kind', 1), 0.7); await tap(chip('off:family', 8), 0.9); await tap(chip('off:emblem', 12), 0.9);
    await tap('#tabs button[data-tab="magic"]', 0.4); await tap(chip('school', 1), 2.2); await tap(chip('school', 13), 2.2);
    await tap('#bar [data-pose="attack"]', 3.2); await tap('#bar [data-pose="idle"]', 0.6);
    await tap('#tabs button[data-tab="main"]', 0.4); await tap('#panel button[data-f="lock:main"]', 0.5);
    for (let i = 0; i < 4; i++) await tap('#roll', 1.3);
    await shot(1);
    const out = path.join(OUT, 'using-the-dresser.mp4');
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(frames, '%05d.png'), '-vf', 'scale=780:-2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-movflags', '+faststart', out]);
    fs.rmSync(frames, { recursive: true, force: true });
    console.log('wrote', out, f, 'frames');
  }
} catch (e) { errors.push('tool: ' + (e && e.stack || e)); }
finally { await edge.close(); }
const uniq = [...new Set(errors)];
console.log(errors.length ? `${errors.length} errors (${uniq.length} different):\n` + uniq.slice(0, 30).join('\n') : 'no console errors');
process.exit(errors.length ? 1 : 0);
