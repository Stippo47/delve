// one-off: where every foe is and what it is doing, a quarter second apart
globalThis.location = { search: '?x' }; globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const [id, ab, tier, secs = 4] = process.argv.slice(2);
const M = await import('../preview-measure.mjs');
const { AUDIT, newStats } = await import('../../js/stats.js'); const { setSeed } = await import('../../js/util.js');
setSeed(11); const S = M.steadyStage({ t: 'hero', id, move: ab, tier: +tier });
console.log('scene', S.scene, 'loop', S.loop);
for (let i = 0; i < secs * 30; i++) { if (!S.w.stats) S.w.stats = newStats([id]); S.step(1 / 30);
  if (i % 8 === 0) console.log(S.t.toFixed(2), S.w.units.filter((u) => !u.dead).map((u) => `${u.kind.slice(0, 6)}@${u.x | 0},${u.y | 0}${u.team === 'enemy' ? ` t=${u.target ? u.target.kind.slice(0, 5) : '-'} atk${u.atkT.toFixed(1)} ${u.act ? u.act.type : ''}${u.stunT > 0 ? ' STUN' : ''}${u.rootT > 0 ? ' ROOT' : ''}${u.moveMul < 0.01 ? ' HELD' : ''}${u.fearT > 0 ? ' FEAR' : ''} mode=${u.mode || ''}` : ''}`).join(' | ')); }
