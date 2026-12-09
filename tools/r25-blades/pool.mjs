// Round 25, lane r25-blades: the pool shown to the designer, board by board. Used by jobs-deck.mjs (the pictures)
// and deck.mjs (the draft deck). kind 's' = sword (js/gear-swords.js), 'd' = dagger (js/gear-daggers.js).
const G = ['crude', 'plain', 'fine', 'master', 'legend'], GN = { crude: 'crude', plain: 'plain', fine: 'fine', master: 'masterwork', legend: 'legendary' };
const SF = { arming: 'Arming sword', long: 'Longsword', broad: 'Broadsword', short: 'Short sword', leaf: 'Leaf blade', falchion: 'Falchion', cutlass: 'Cutlass', sabre: 'Sabre', scimitar: 'Scimitar', katana: 'Katana', rapier: 'Rapier', khopesh: 'Khopesh', great: 'Greatsword', claymore: 'Claymore', flamberge: 'Flamberge', practice: 'Wooden practice sword' };
const DF = { dagger: 'Dagger', fang: 'Fang', long: 'Long dagger', stiletto: 'Stiletto', parry: 'Parrying dagger', dirk: 'Dirk', kris: 'Kris', hunting: 'Hunting knife', kitchen: 'Kitchen knife', cleaver: 'Cleaver', seax: 'Seax', tanto: 'Tanto', kunai: 'Kunai', karambit: 'Karambit', sickle: 'Sickle', bone: 'Bone knife', flint: 'Flint knife' };
const S = (id, label, spec, text, folk) => ({ id, label, kind: 's', spec, text, folk });
const D = (id, label, spec, text, folk) => ({ id, label, kind: 'd', spec, text, folk });
const MATS = ['steel', 'iron', 'bronze', 'silver', 'gold', 'dark', 'bone', 'obsidian', 'crystal'];
const ENG = { vine: 'Vine', waves: 'Waves', chevron: 'Chevrons', stars: 'Moon and stars', flames: 'Flames', knot: 'Knotwork', runes: 'Runes' };
export const BOARDS = [
  { id: 'sw-shape', title: 'Swords: the kinds', text: 'Sixteen kinds, each held the way the hero with that kind holds it.',
    items: Object.entries(SF).map(([k, n]) => S('fam-' + k, n, { family: k })) },
  { id: 'sw-grade', title: 'Swords: grades', text: 'Crude to legendary on four kinds. Each step changes the guard, pommel or blade shape.',
    items: ['arming', 'great', 'rapier', 'katana'].flatMap((k) => G.map((g) => S(`grade-${k}-${g}`, `${SF[k]}, ${GN[g]}`, { family: k, grade: g })) ) },
  { id: 'sw-material', title: 'Swords: materials', text: 'One arming sword in nine materials. Only polished metal gets the thin middle line the heroes have.',
    items: MATS.map((m) => S('mat-' + m, m[0].toUpperCase() + m.slice(1) + (m === 'dark' ? ' (blackened steel)' : ''), { family: 'arming', material: m })) },
  { id: 'sw-condition', title: 'Swords: wear and damage', text: 'A longsword chipped, notched, rusted, cracked, broken and down to its hilt.',
    items: ['chipped', 'notched', 'rusted', 'cracked', 'broken', 'hilt'].map((c) => S('cond-' + c, { chipped: 'Chipped', notched: 'Battle-notched', rusted: 'Rusted', cracked: 'Cracked', broken: 'Broken', hilt: 'Hilt only' }[c], { family: 'long', condition: c })) },
  { id: 'sw-engraved', title: 'Swords: etched and inlaid', text: 'Seven patterns, etched dark into a longsword, then the same in gold inlay. Painted flat on the blade.',
    items: [...Object.entries(ENG).map(([e, n]) => S('etch-' + e, 'Etched: ' + n, { family: 'long', grade: 'fine', decor: ['engraved'], engrave: e })),
      ...Object.entries(ENG).map(([e, n]) => S('inlay-' + e, 'Gold inlay: ' + n, { family: 'long', grade: 'master', decor: ['inlay'], engrave: e }))] },
  { id: 'sw-named', title: 'Swords: named mixes', text: 'Picks mixed together, as the unit creator would.',
    items: [
      S('mix-fire', 'Fire sword', { family: 'long', grade: 'master', decor: ['inlay'], engrave: 'flames' }, 'The fire itself is the casters lane\'s moving effect, running along the marked line.'),
      S('mix-knight', 'Knight\'s sword', { family: 'arming', grade: 'fine', decor: ['gem'] }),
      S('mix-rusty', 'Rusty crude blade', { family: 'arming', grade: 'crude', condition: 'rusted' }),
      S('mix-broken-great', 'Broken greatsword', { family: 'great', grade: 'plain', condition: 'broken' }),
      S('mix-moon', 'Moon blade', { family: 'leaf', grade: 'legend', material: 'silver', decor: ['engraved'], engrave: 'stars', gem: 'sapphire' }),
      S('mix-obsidian', 'Obsidian edge', { family: 'broad', grade: 'fine', material: 'obsidian', hilt: 'bone', gem: 'amethyst', decor: ['gem'] }),
      S('mix-crystal', 'Crystal rapier', { family: 'rapier', grade: 'master', material: 'crystal', hilt: 'silver' }),
      S('mix-temple', 'Temple khopesh', { family: 'khopesh', grade: 'master', decor: ['inlay'], engrave: 'waves' }),
      S('mix-hamon', 'Chipped master katana', { family: 'katana', grade: 'master', condition: 'chipped' }),
      S('mix-rune', 'Rune claymore', { family: 'claymore', grade: 'legend', material: 'dark', decor: ['engraved'], engrave: 'runes', gem: 'emerald' }),
      S('mix-pirate', 'Captain\'s cutlass', { family: 'cutlass', grade: 'legend', decor: ['gem'], gem: 'emerald' }),
      S('mix-practice', 'Battered practice sword', { family: 'practice', grade: 'crude', condition: 'chipped' }),
    ] },
  { id: 'sw-bodies', title: 'Swords on every build', text: 'The same sword on the seven builds; the hold moves with the shoulders.',
    items: ['skinny', 'fat', 'brute', 'feminine', 'old', 'young'].map((b) => S('body-' + b, { skinny: 'Skinny', fat: 'Fat', brute: 'Brutish', feminine: 'Feminine', old: 'Old', young: 'Young' }[b], { family: b === 'brute' || b === 'old' ? 'great' : 'long', grade: 'fine' }, null, { body: b, beard: b === 'old' ? 'long' : 'none', hair: b === 'feminine' ? 'ponytail' : 'bowl' })) },
  { id: 'dg-shape', title: 'Daggers: the kinds', text: 'Seventeen kinds. The dagger is held like the Bandit\'s knife.',
    items: Object.entries(DF).map(([k, n]) => D('fam-' + k, n, { family: k })) },
  { id: 'dg-grade', title: 'Daggers: grades', text: 'Crude to legendary on three kinds.',
    items: ['dagger', 'stiletto', 'hunting'].flatMap((k) => G.map((g) => D(`grade-${k}-${g}`, `${DF[k]}, ${GN[g]}`, { family: k, grade: g }))) },
  { id: 'dg-pairs', title: 'Daggers in both hands', text: 'Fangs held like the Twinfang\'s, long daggers crossed like the Shade\'s, and others in pairs.',
    items: [D('pair-fang', 'Fangs', { family: 'fang', pair: true }), D('pair-fang-legend', 'Fangs, legendary', { family: 'fang', grade: 'legend', pair: true }), D('pair-long', 'Long daggers', { family: 'long', pair: true }), D('pair-long-fine', 'Long daggers, fine', { family: 'long', grade: 'fine', pair: true }),
      D('pair-karambit', 'Karambits', { family: 'karambit', pair: true }), D('pair-kunai', 'Kunai', { family: 'kunai', pair: true }), D('pair-sickle', 'Sickles', { family: 'sickle', pair: true })] },
  { id: 'dg-material', title: 'Daggers: materials, wear', text: 'A dagger in eight materials, then worn and broken.',
    items: [...['iron', 'bronze', 'silver', 'gold', 'dark', 'bone', 'obsidian', 'crystal'].map((m) => D('mat-' + m, m[0].toUpperCase() + m.slice(1) + (m === 'dark' ? ' (blackened steel)' : ''), { family: 'dagger', material: m })),
      ...['chipped', 'rusted', 'cracked', 'broken'].map((c) => D('cond-' + c, { chipped: 'Chipped', rusted: 'Rusted', cracked: 'Cracked', broken: 'Broken' }[c], { family: 'dagger', condition: c }))] },
  { id: 'dg-decor', title: 'Daggers: decoration', text: 'Etched, gold inlay, a gem in the guard, a wrapped grip.',
    items: [D('dec-etch', 'Etched vine', { family: 'dagger', grade: 'fine', decor: ['engraved'], engrave: 'vine' }), D('dec-inlay', 'Gold inlay knotwork', { family: 'dagger', grade: 'master', decor: ['inlay'], engrave: 'knot' }),
      D('dec-gem', 'Gem in the guard', { family: 'dagger', grade: 'fine', decor: ['gem'], gem: 'sapphire' }), D('dec-wrap', 'Wrapped grip', { family: 'long', grade: 'plain', decor: ['wrapped'], grip: 'blue' }),
      D('dec-kris', 'Gold kris', { family: 'kris', grade: 'master', decor: ['inlay'], engrave: 'flames' }), D('dec-ritual', 'Ritual dagger', { family: 'dagger', grade: 'legend', material: 'dark', decor: ['engraved'], engrave: 'runes', gem: 'amethyst' })] },
];
// the effects anchor pictures: the line (guard to tip) and point (gem or tip) fxAnchor gives, drawn over the figure
export const ANCHORS = [
  S('fx-long', 'Longsword', { family: 'long', grade: 'master', decor: ['inlay'], engrave: 'flames' }), S('fx-great', 'Greatsword', { family: 'great', grade: 'legend' }),
  S('fx-katana', 'Katana', { family: 'katana', grade: 'fine' }), S('fx-cutlass', 'Cutlass', { family: 'cutlass' }), S('fx-rapier', 'Rapier', { family: 'rapier', grade: 'fine' }),
  D('fx-dagger', 'Dagger', { family: 'dagger', grade: 'fine', decor: ['gem'] }), D('fx-fangs', 'Fangs (a pair)', { family: 'fang', pair: true }), D('fx-long-pair', 'Long daggers (a pair)', { family: 'long', pair: true }),
];
