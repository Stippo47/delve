// one-off: dump the state around the blows tools/abil24/check.mjs calls far
globalThis.location = { search: '?x' }; globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const [id, ab, tier] = process.argv.slice(2);
const PS = await import('../../js/preview-sim.js'); const M = await import('../preview-measure.mjs');
const { AUDIT, newStats } = await import('../../js/stats.js'); const { setSeed } = await import('../../js/util.js');
setSeed(11); const S = M.steadyStage({ t: 'hero', id, move: ab, tier: +tier });
AUDIT.on = (ev, w, u, src, amt, o = {}) => {
  if (ev !== 'dealt' || !u || u.team !== S.hero.team || !src || src.team === u.team) return;
  const gap = Math.hypot(src.x - u.x, src.y - u.y) - src.r - u.r;
  if (gap > +(process.env.GAP || 60) || (process.env.NOSWING && !(src.anim || src.act || S.w.time - src.lastAttackT < 1.2))) console.log('t', S.t.toFixed(2), u.kind, '<-', src.kind, 'gap', gap | 0, 'src', src.x | 0, src.y | 0, 'act', JSON.stringify(src.act && { type: src.act.type, t: src.act.t }), 'anim', src.anim && src.anim.kind, 'u', u.x | 0, u.y | 0, 'o', JSON.stringify(o).slice(0, 150), new Error().stack.split('\n').slice(2, 7).map((l) => l.trim().replace(/.*\/js\//, '')).join(' < '));
};
for (let i = 0; i < 300; i++) { if (!S.w.stats) S.w.stats = newStats([id]); S.step(1 / 30); }
