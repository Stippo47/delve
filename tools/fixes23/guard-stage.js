// Round 23 (lane fixes23): the Guard reach test, staged on lab.html?m=fight (passed to tools/labshot.mjs --eval). The
// Paladin in the middle; a Cleric 70 away (edge to edge) at 70% health and a Archer 330 away at 45%, each with two
// bandits on it. Before the reach limit he Guards the most hurt (the Archer, far); with it, the Cleric beside him.
const S = await import('./js/sim.js'), K = await import('./js/kits.js'), H = await import('./js/heroes.js');
const w = LAB.w; w.units.length = 0; w.fx.length = 0; if (w.projectiles) w.projectiles.length = 0;
const hero = (k, x, y, f) => { const u = S.spawn(w, k, x, y); u.facing = 0; K.initKit(u, k, { nodes: H.tierBuild(k, 2) }, 1); u.hp = u.maxHp * f; return u; };
const pal = hero('paladin', 560, 240, 1), cl = hero('cleric', 560 + 34 + 22 + 70, 240, 0.7), ar = hero('archer', 560 - 34 - 22 - 330, 240, 0.45);
for (const id of Object.keys(pal.kit.cd)) pal.kit.cd[id] = id === 'guard' ? 1.0 : 99;
for (const u of [pal, cl, ar]) u.moveMul = 1e-4; // (held on their spots: their own walking stopped, as the bench's stages do)
for (const u of [cl, ar]) for (const id of Object.keys(u.kit.cd)) u.kit.cd[id] = 99;
const foe = (x, y, t) => { const e = S.spawn(w, 'bandit', x, y); e.team = 'enemy'; e.aggro = true; e.target = t; e.facing = Math.atan2(t.y - y, t.x - x); return e; };
foe(cl.x + 40, cl.y - 50, cl); foe(cl.x + 40, cl.y + 50, cl); foe(ar.x - 10, ar.y - 60, ar); foe(ar.x - 10, ar.y + 60, ar);
window.GUARD_LOG = []; const t0 = performance.now();
setInterval(() => { const g = pal.guardOf; if (g && pal.guardOfT > 0 && !GUARD_LOG.includes(g.kind)) GUARD_LOG.push(g.kind); }, 30);
