// Round 20 (lane show20): the ranked scenario table for docs/show20.md, from a scan (scan.mjs --out x.json) and the
// scenario files.   node tools/show20/report.mjs docs/clips/show20/scan-final.json
import fs from 'node:fs'; import path from 'node:path'; import url from 'node:url';
globalThis.location = { search: '?x' }; globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '../..');
const { DEFS } = await import(url.pathToFileURL(path.join(ROOT, 'js/units.js')));
const scan = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const rk = ['', 'elite ', 'major '];
const side = (list) => (list || []).map((s) => `${s.n > 1 ? s.n + ' ' : ''}${rk[s.rank || 0]}${(DEFS[s.k] && DEFS[s.k].name) || s.k}${s.tier != null ? ' (tier ' + s.tier + ')' : ''}`).join(' + ');
const rows = [];
scan.forEach((r, i) => {
  const s = JSON.parse(fs.readFileSync(path.join(ROOT, 'scenarios', r.id + '.json'), 'utf8'));
  const waves = (s.waves || []).map((w) => `${w.n} ${rk[w.rank || 0]}${DEFS[w.k] ? DEFS[w.k].name : w.k}${w.at != null ? ' at ' + w.at + 's' : ' when cleared'}`).join(', ');
  const form = s.form ? ` Start: ${Object.entries(s.form).map(([k, v]) => k + ' ' + v).join(', ')}.` : '';
  rows.push(`| ${i + 1} | **${r.id}** | ${s.q} | Blue: ${side(s.blue)}. Red: ${side(s.red)}.${waves ? ' Waves (red): ' + waves + '.' : ''} Arena ${s.arena}, room ${Array.isArray(s.size) ? s.size.join('x') : s.size}${s.obstacles ? ', ' + s.obstacles + ' props' : ''}.${form} | ${r.median}s (${r.min}-${r.max}) | ${r.blueWins}/${r.n} | ${Math.round(r.close * 100)}% | ${r.drama.toFixed(2)} | ${r.score.toFixed(2)} |`);
});
console.log('| # | Scenario | The question | Set-up (exact) | Length, median (range) | Blue wins | Close runs | Mean drama | Score |');
console.log('|---|---|---|---|---|---|---|---|---|');
console.log(rows.join('\n'));
