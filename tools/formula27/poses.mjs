import { openPage } from './lib.mjs'; import fs from 'node:fs';
const P = await openPage({ port: 9061, wide: true, fps: 30 });
try {
  await P.page.evaluate(() => { GAME.startShow({ arena: 'warren', size: [900, 500], blue: [{ k: 'paladin' }], red: [{ k: 'goblin', n: 3 }] }, 1); GAME.recFrame(0); });
  const go = () => P.page.evaluate(async () => { const { shoot } = await import('./tools/formula27/poses.js'), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1800; c.height = 1200; g.fillStyle = '#789'; g.fillRect(0, 0, 1800, 1200); let n = 0;
    for (const [sd, f] of [['a', 0.3], ['b', Math.PI + 0.3]]) for (const kind of ['swing', 'thrust']) for (const t of [0.12, 0.24, 0.3, 0.36, 0.42, 0.5]) { const p = shoot(GAME.run, GAME.run.sides[sd][0], f, { kind, dur: 0.62, wind: 0.3 }, t); g.drawImage(p, (n % 6) * 300, Math.floor(n / 6) * 300, 300, 300); g.fillStyle = '#fff'; g.font = '20px Arial'; g.fillText(`${kind} ${t}`, (n % 6) * 300 + 8, Math.floor(n / 6) * 300 + 24); n++; }
    return c.toDataURL('image/jpeg', 0.9).slice(23); });
  await go(); await P.page.waitForTimeout(1500); fs.writeFileSync('docs/clips/formula27/poses.jpg', Buffer.from(await go(), 'base64')); console.log(P.errors);
} finally { await P.edge.close(); } process.exit(0);
