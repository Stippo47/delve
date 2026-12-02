// one-off: each ability's scene name (for grouping the check's flags)
globalThis.location = { search: '?x' }; globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { sceneOf } = await import('../../js/preview-scenes.js'); const { HEROES } = await import('../../js/heroes.js'); const { ABILITIES } = await import('../../js/kits.js');
const out = {}; for (const id in HEROES) for (const a of HEROES[id].abilities) out[id + ':' + a.id] = sceneOf(a.id, ABILITIES[a.id]).name;
console.log(JSON.stringify(out));
