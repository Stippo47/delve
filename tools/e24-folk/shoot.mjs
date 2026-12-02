// e24-folk: HTML pages -> PNGs through one headless Edge.
//   node tools/e24-folk/shoot.mjs <jobs.json>      jobs: [{ html: "<abs path>", out: "<abs path>", w, h, scale }]
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { openEdge } from '../edge.mjs';
const jobs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const edge = await openEdge({});
try {
  for (const j of jobs) {
    const ctx = await edge.browser.newContext({ viewport: { width: Math.ceil(j.w), height: Math.ceil(j.h) }, deviceScaleFactor: j.scale || 2 });
    const page = await ctx.newPage();
    await page.goto(pathToFileURL(j.html).href);
    await page.waitForTimeout(250);
    fs.mkdirSync(path.dirname(j.out), { recursive: true });
    await page.screenshot({ path: j.out });
    await ctx.close();
    console.log('wrote', j.out);
  }
} finally { await edge.close(); }
