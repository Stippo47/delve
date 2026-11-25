// Round 19 (icons-abil): turns tools/icons-abil/sheets/*.html into pngs through the installed Edge, headless.
//   node tools/icons-abil/render.mjs [prefix] [--out dir]
// jobs.json (written by build.mjs): [name, cssWidth, deviceScale, outDir]
import { openEdge } from '../edge.mjs';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const only = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : '';
const jobs = JSON.parse(fs.readFileSync(path.join(HERE, 'sheets', 'jobs.json'), 'utf8')).filter(([n]) => n.startsWith(only));
const edge = await openEdge({ flags: ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio'] }); // (the site for the game shots is on 8951; Edge picks its own debugging port)
let errs = 0;
try {
  const pages = {};
  for (const [name, w, scale, outDir] of jobs) {
    const key = `${w}@${scale}`;
    if (!pages[key]) { pages[key] = await (await edge.browser.newContext({ viewport: { width: w, height: 800 }, deviceScaleFactor: scale })).newPage(); pages[key].on('pageerror', (e) => { errs++; console.log('pageerror', name, String(e)); }); }
    const page = pages[key];
    await page.goto(pathToFileURL(path.join(HERE, 'sheets', name + '.html')).href);
    await page.waitForFunction(() => [...document.images].every((i) => i.complete));
    const out = path.resolve(HERE, '..', '..', outDir); fs.mkdirSync(out, { recursive: true });
    await page.locator('#shot').screenshot({ path: path.join(out, name + '.png') });
  }
  console.log('rendered', jobs.length, 'pages,', errs, 'page errors');
} finally { await edge.close(); }
