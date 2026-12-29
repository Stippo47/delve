// The goblins' hands, big: standing, and through both strikes (to judge the art and that no arm comes off the body).
import { openPage } from './lib.mjs'; import fs from 'node:fs';
const P = await openPage({ port: 9061, wide: true, fps: 30 });
try {
  const kinds = await P.page.evaluate(async () => { const { DEFS } = await import('./js/units.js'); const K = Object.keys(DEFS).filter((k) => /goblin/i.test(k) && !/chief|king|hob/i.test(k)).slice(0, 5); GAME.startShow({ arena: 'warren', size: [900, 500], blue: K.map((k) => ({ k })), red: [{ k: 'goblin' }] }, 1); GAME.recFrame(0); return K; });
  const go = () => P.page.evaluate(async () => { const { shoot } = await import('./tools/formula27/poses.js'), S = 330, us = GAME.run.sides.a, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = S * 6; c.height = S * us.length; g.fillStyle = '#C2A173'; g.fillRect(0, 0, c.width, c.height);
    us.forEach((u, j) => [[null, 0], ['swing', 0.12], ['swing', 0.3], ['swing', 0.42], ['thrust', 0.3], ['thrust', 0.4]].forEach(([k, t], i) => { const p = shoot(GAME.run, u, Math.PI + 0.3, k && { kind: k, dur: 0.62, wind: 0.3 }, t, 1200, 250); g.drawImage(p, i * S, j * S, S, S); g.fillStyle = '#222'; g.font = '18px Arial'; g.fillText(`${u.kind} ${k || 'stand'} ${t}`, i * S + 6, j * S + 20); }));
    return c.toDataURL('image/jpeg', 0.9).slice(23); });
  await go(); await P.page.waitForTimeout(1500); fs.writeFileSync('docs/clips/formula27/hands.jpg', Buffer.from(await go(), 'base64')); console.log(kinds, P.errors);
} finally { await P.edge.close(); } process.exit(0);
