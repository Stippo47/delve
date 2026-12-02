// one-off: blows on the hero side with no source at all, and where they come from
globalThis.location = { search: '?x' }; globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const [id, ab, tier] = process.argv.slice(2);
const M = await import('../preview-measure.mjs'); const { AUDIT, newStats } = await import('../../js/stats.js'); const { setSeed } = await import('../../js/util.js');
setSeed(11); const S = M.steadyStage({ t: 'hero', id, move: ab, tier: +tier });
AUDIT.on = (ev, w, u, src, amt, o = {}) => { if (ev === 'takenBuffs' && u && u.team === S.hero.team && !src && !o.dot) console.log('t', S.t.toFixed(2), u.kind, amt.toFixed(1), JSON.stringify(o).slice(0, 120), new Error().stack.split('\n').slice(2, 6).map((l) => l.trim().replace(/.*\/js\//, '')).join(' < ')); };
for (let i = 0; i < 400; i++) { if (!S.w.stats) S.w.stats = newStats([id]); S.step(1 / 30); }
