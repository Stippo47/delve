// Round 22, lane creator22b: turns the plan's SVG pictures (docs/creator22b/*.svg) into full-size PNG stills in
// docs/clips/creator22b/ with headless Edge's own --screenshot (one short-lived Edge per picture, own temp profile,
// removed after). A plan tool only; nothing in the game reads it.   node tools/creator22b/png.mjs [name ...]
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const EDGE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find((p) => fs.existsSync(p)) || 'msedge'; // (as tools/edge.mjs; no playwright needed here)

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')), '..', '..');
const src = path.join(root, 'docs', 'creator22b'), out = path.join(root, 'docs', 'clips', 'creator22b');
fs.mkdirSync(out, { recursive: true });
const want = process.argv.slice(2);
for (const f of fs.readdirSync(src).filter((f) => f.endsWith('.svg'))) {
  const name = f.slice(0, -4);
  if (want.length && !want.includes(name)) continue;
  const svg = fs.readFileSync(path.join(src, f), 'utf8');
  const m = svg.match(/viewBox="0 0 (\d+) (\d+)"/); const W = +m[1], H = +m[2];
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'delve-edge-'));
  const html = path.join(prof, 'p.html');
  fs.writeFileSync(html, `<!doctype html><html><body style="margin:0;background:#000">${svg}</body></html>`);
  const png = path.join(out, name + '.png');
  try {
    execFileSync(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio', `--user-data-dir=${prof}`,
      `--window-size=${W},${H}`, `--screenshot=${png}`, 'file:///' + html.replace(/\\/g, '/')], { stdio: 'ignore', timeout: 60000 });
  } catch (e) { console.log('edge:', e.message.split('\n')[0]); }
  try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
  console.log(fs.existsSync(png) ? 'wrote' : 'FAILED', path.relative(root, png), W + 'x' + H);
}
