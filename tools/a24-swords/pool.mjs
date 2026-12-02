// lane a24-swords: the pool the boards show, one entry per picture. board: which board (Riffle card) it goes on.
// Every entry is just a spec for js/gear-swords.js; nothing here is a hand-made picture.
import { FAMILIES, MATERIALS, TOUCHES, ENGRAVINGS } from '../../js/gear-swords.js';
const P = [];
const add = (board, id, name, spec, note = '') => P.push({ board, id, name, spec, note });

// 1. the shapes: every family, plain steel
for (const k of Object.keys(FAMILIES)) add('shape', k, FAMILIES[k].name, { family: k, grade: 'plain' }, FAMILIES[k].from ? 'lifted from ' + FAMILIES[k].from : '');

// 2. grade ladders: crude, plain, fine, masterwork, legendary (each step a new shape: guard, pommel, blade base)
const GR = [['crude', 'Crude'], ['plain', 'Plain'], ['fine', 'Fine'], ['master', 'Masterwork'], ['legend', 'Legendary']];
for (const fam of ['arming', 'rapier', 'katana', 'claymore', 'sabre']) for (const [g, gn] of GR) add('grade', `${fam}-${g}`, `${gn} ${FAMILIES[fam].name.toLowerCase()}`, { family: fam, grade: g });

// 3. materials, on a fine arming sword (the material also moves the shape where it would: wood rounds, obsidian
// is knapped, bone is knobbly, crystal has facets, dark metal grows barbs)
for (const k of Object.keys(MATERIALS)) add('material', k, MATERIALS[k].name + ' sword', { family: 'arming', grade: 'fine', material: k });

// 4. condition
const CO = [['chipped', 'Chipped'], ['notched', 'Notched'], ['rusted', 'Rusted'], ['cracked', 'Cracked'], ['broken', 'Broken blade'], ['hilt', 'Hilt only']];
for (const [c, cn] of CO) add('condition', `long-${c}`, `${cn} longsword`, { family: 'long', grade: 'plain', condition: c });
add('condition', 'great-broken', 'Broken greatsword', { family: 'great', grade: 'fine', condition: 'broken' });
add('condition', 'cutlass-rusted', 'Rusted cutlass', { family: 'cutlass', grade: 'plain', material: 'iron', condition: 'rusted' });
add('condition', 'arming-crude-notched', 'Notched crude sword', { family: 'arming', grade: 'crude', material: 'iron', condition: 'notched' });

// 5. engraving and decoration (on the broadsword: the widest blade, so the pattern has room)
for (const k of Object.keys(ENGRAVINGS)) add('engraved', `broad-${k}`, `Engraved: ${ENGRAVINGS[k].toLowerCase()}`, { family: 'broad', grade: 'fine', decor: ['engraved'], engrave: k });
add('engraved', 'broad-inlay-vine', 'Gold inlay: vine', { family: 'broad', grade: 'master', decor: ['inlay'], engrave: 'vine' });
add('engraved', 'great-inlay-scales', 'Gold inlay: dragon scales', { family: 'great', grade: 'master', decor: ['inlay'], engrave: 'scales' });
add('engraved', 'long-runed', 'Runed longsword', { family: 'long', grade: 'fine', decor: ['runed', 'gem'], gem: 'sapphire' });
add('engraved', 'katana-hamon', 'Katana with a temper line', { family: 'katana', grade: 'fine', decor: ['hamon', 'tassel'] });
add('engraved', 'arming-gem-wrap', 'Gem pommel, wrapped grip', { family: 'arming', grade: 'fine', decor: ['gem', 'wrapped', 'fuller'], gem: 'emerald' });
add('engraved', 'sabre-engraved', 'Engraved sabre', { family: 'sabre', grade: 'master', decor: ['engraved', 'gem'], engrave: 'knot' });

// 6. school touches, all on the same fine arming sword so only the effect changes
for (const k of Object.keys(TOUCHES)) if (k !== 'none') add('touch', `arming-${k}`, `${TOUCHES[k]} sword`, { family: 'arming', grade: 'fine', touch: k });

// 7. named pieces: the mixes, the way a unit would carry them
add('named', 'knight', 'Knight\'s sword', { family: 'arming', grade: 'plain', hilt: 'gold' }, 'today\'s Paladin sword, from the generator');
add('named', 'oldguard', 'Old Guard\'s greatsword', { family: 'great', grade: 'fine', hilt: 'gold', grip: 'dark', decor: ['fuller'] });
add('named', 'peasant', 'Peasant\'s stick sword', { family: 'practice', grade: 'crude' }, 'the first rung (creator plan: wooden sword)');
add('named', 'militia', 'Militia\'s crude sword', { family: 'arming', grade: 'crude', material: 'iron', condition: 'chipped' }, 'the crude iron sword of the plan');
add('named', 'ember-great', 'Ember greatsword', { family: 'great', grade: 'legend', material: 'dark', touch: 'fire', decor: ['runed'] });
add('named', 'frostbrand', 'Frostbrand', { family: 'long', grade: 'master', material: 'silver', touch: 'frost', decor: ['engraved'], engrave: 'stars' });
add('named', 'dragonbone', 'Dragonbone blade', { family: 'broad', grade: 'legend', material: 'bone', gem: 'amber' }, 'the plan\'s dragonbone blade');
add('named', 'runeblade', 'Legendary rune blade', { family: 'long', grade: 'legend', decor: ['runed', 'fuller'], gem: 'sapphire' }, 'the plan\'s rune blade');
add('named', 'sunblade', 'Sunblade', { family: 'arming', grade: 'legend', material: 'gold', touch: 'holy', decor: ['engraved'], engrave: 'sun' });
add('named', 'stormzwei', 'Storm zweihander', { family: 'zwei', grade: 'master', touch: 'storm', decor: ['engraved'], engrave: 'chevron' });
add('named', 'venom', 'Venom falchion', { family: 'falchion', grade: 'fine', material: 'dark', touch: 'poison' });
add('named', 'shade-scimitar', 'Shade scimitar', { family: 'scimitar', grade: 'master', material: 'obsidian', touch: 'shadow' });
add('named', 'crystal-rapier', 'Crystal rapier', { family: 'rapier', grade: 'legend', material: 'crystal', touch: 'spirit' });
add('named', 'tide-cutlass', 'Tide cutlass', { family: 'cutlass', grade: 'master', touch: 'water', decor: ['engraved'], engrave: 'waves' });
add('named', 'blood-khopesh', 'Blood khopesh', { family: 'khopesh', grade: 'master', material: 'bronze', touch: 'blood', decor: ['engraved'], engrave: 'eye' });
add('named', 'grove-leaf', 'Grove leaf blade', { family: 'leaf', grade: 'master', material: 'bronze', touch: 'nature', decor: ['engraved'], engrave: 'vine' });
add('named', 'headsman', 'Headsman\'s sword', { family: 'exec', grade: 'fine', material: 'iron', decor: ['engraved'], engrave: 'script', grip: 'red' });
add('named', 'saw-brigand', 'Brigand\'s saw blade', { family: 'saw', grade: 'crude', material: 'iron', condition: 'rusted' });
add('named', 'twin-fork', 'Forked holy blade', { family: 'forked', grade: 'master', material: 'silver', touch: 'holy', decor: ['inlay'], engrave: 'chevron' });
add('named', 'earth-great', 'Stonecleaver', { family: 'claymore', grade: 'fine', material: 'iron', touch: 'earth' });
add('named', 'wind-sabre', 'Gale sabre', { family: 'sabre', grade: 'legend', material: 'silver', touch: 'wind' });
add('named', 'ronin', 'Broken katana', { family: 'katana', grade: 'fine', condition: 'broken', decor: ['hamon'] });
add('named', 'estoc-fine', 'Duelist\'s estoc', { family: 'estoc', grade: 'master', decor: ['engraved', 'gem'], engrave: 'script', gem: 'ruby' });
add('named', 'flame-flamberge', 'Burning flamberge', { family: 'flamberge', grade: 'legend', touch: 'fire', decor: ['inlay'], engrave: 'flames' });

// 8. other builds holding them (the grip and the hold follow the folk body: hand size, scaled builds)
const body = (id, name, b, spec, hair, beard) => P.push({ board: 'bodies', id, name, spec, folk: { body: b, hair: hair || 'bowl', beard: beard || 'none' } });
body('brute-great', 'Brute with a greatsword', 'brute', { family: 'great', grade: 'fine' }, 'shaved', 'full');
body('fem-rapier', 'Rapier, feminine build', 'feminine', { family: 'rapier', grade: 'master' }, 'ponytail');
body('old-katana', 'Old build with a katana', 'old', { family: 'katana', grade: 'master', decor: ['hamon'] }, 'balding', 'long');
body('young-practice', 'Young build, practice sword', 'young', { family: 'practice', grade: 'plain' }, 'messy');
body('fat-falchion', 'Fat build, falchion', 'fat', { family: 'falchion', grade: 'fine', material: 'iron' }, 'crop', 'scruff');
body('skinny-sabre', 'Skinny build, sabre', 'skinny', { family: 'sabre', grade: 'fine' }, 'swept', 'moustache');

export const POOL = P;
