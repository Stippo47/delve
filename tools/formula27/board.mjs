// node tools/formula27/board.mjs   the design board (board.js) as pictures in docs/clips/formula27/board
import { openPage } from './lib.mjs';
import fs from 'node:fs';
const P = await openPage({ port: 9061, wide: true, fps: 30 }), dir = 'docs/clips/formula27/board'; fs.mkdirSync(dir, { recursive: true });
try {
  await P.page.evaluate(() => { GAME.startShow({ arena: 'warren', size: [900, 500], blue: [{ k: 'paladin' }], red: [{ k: 'goblin', n: 3 }] }, 1); GAME.recFrame(0); });
  for (let i = 0; i < 5; i++) { await P.page.evaluate(() => import('./tools/formula27/board.js').then((B) => B.prepare(GAME.run))); await P.page.waitForTimeout(400); }
  const n = await P.page.evaluate(() => import('./tools/formula27/board.js').then((B) => B.count));
  for (let i = -1; i < n; i++) fs.writeFileSync(`${dir}/${i < 0 ? 'all' : i + 1}.jpg`, Buffer.from(await P.page.evaluate((i) => import('./tools/formula27/board.js').then((B) => (i < 0 ? B.all() : B.sheet(i)).toDataURL('image/jpeg', 0.92).slice(23)), i), 'base64'));
  console.log(n, 'looks', P.errors);
} finally { await P.edge.close(); } process.exit(0);
