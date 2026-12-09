// Round 25 lane r25-ranged: what the boards show. Each entry: one item, its picture file name, its title and line.
// group: bows crossbows slings thrown arrows bolts shot materials condition deco mixes
const HELD = { bow: [100, 166, 1.45], xbow: [112, 166, 1.45], hand: [138, 168, 1.45], side: [134, 166, 1.45], sling: [140, 172, 1.4], pipe: [100, 166, 1.45] };
const REF = { bow: ['@archer', 'the Archer'], xbow: ['@crossbowman', 'the Crossbowman'], hand: ['@crossbowman', 'the Crossbowman'], sling: ['@slinger', 'the Slinger'], side: ['@ninja', 'the Ninja'], pipe: ['@ninja', 'the Ninja'] };
const fam = { crudebow: 'bow', selfbow: 'bow', shortbow: 'bow', longbow: 'bow', recurve: 'bow', hornbow: 'bow', handxbow: 'hand', lightxbow: 'xbow', heavyxbow: 'xbow', rock: 'side', slingshot: 'bow', sling: 'sling', stars: 'side', bolas: 'sling', boomerang: 'side', chakram: 'side', blowpipe: 'pipe' };
export const ITEMS = [];
const add = (group, id, title, sub, spec, o = {}) => ITEMS.push({ group, id, title, sub, spec, ...o });
// bows
add('bows', 'crude', 'Crude bow', 'picked: a bent green stick, twig stubs, twine at the tips and grip', { family: 'crudebow', grade: 'crude' });
add('bows', 'self-plain', 'Self bow', 'the Archer\'s curve, a thinner stave; lit from the left like his', { family: 'selfbow', grade: 'plain' });
add('bows', 'self-good', 'Self bow (good)', 'a leather grip wrapped along the stave', { family: 'selfbow', grade: 'good' });
add('bows', 'self-fine', 'Self bow (fine)', 'horn caps fitted over both tips', { family: 'selfbow', grade: 'fine' });
add('bows', 'self-master', 'Self bow (masterwork)', 'picked: gilt caps ending in scrolls, gold bands either side of the grip', { family: 'selfbow', grade: 'master' });
add('bows', 'short', 'Short bow', 'narrow and deep, a thick C', { family: 'shortbow', grade: 'plain' });
add('bows', 'long', 'Longbow (good)', 'wider than the shoulders, shallow; yew, a pale back painted on', { family: 'longbow', grade: 'good' });
add('bows', 'recurve', 'Recurve bow (fine)', 'the tips flick forward', { family: 'recurve', grade: 'fine' });
add('bows', 'horn', 'Horn bow (masterwork)', 'dark horn, a pale back, stiff ears at the tips', { family: 'hornbow', grade: 'master' });
// crossbows
add('crossbows', 'hand', 'Hand crossbow', 'one hand, drawn over the fist that holds its grip', { family: 'handxbow', grade: 'plain' });
add('crossbows', 'hand-fine', 'Hand crossbow (fine)', 'caps on the prod', { family: 'handxbow', grade: 'fine' });
add('crossbows', 'light', 'Light crossbow', 'the Crossbowman\'s, in wood: the string straight behind the prod', { family: 'lightxbow', grade: 'plain' });
add('crossbows', 'light-crude', 'Light crossbow (crude)', 'a stick prod lashed on with twine', { family: 'lightxbow', grade: 'crude' });
add('crossbows', 'light-good', 'Light crossbow (good)', 'a stirrup in front', { family: 'lightxbow', grade: 'good' });
add('crossbows', 'heavy', 'Heavy crossbow (fine)', 'a steel prod, thicker stock, stirrup, caps', { family: 'heavyxbow', grade: 'fine' });
add('crossbows', 'heavy-master', 'Heavy crossbow (masterwork)', 'gilt caps, stirrup and bands', { family: 'heavyxbow', grade: 'master' });
// slings and rocks
add('slings', 'rock-crude', 'Rock (crude)', 'a broken lump', { family: 'rock', grade: 'crude' });
add('slings', 'rock', 'Rock', 'a smooth river stone', { family: 'rock', grade: 'plain' });
add('slings', 'rock-good', 'Rock (good)', 'a knapped flint point', { family: 'rock', grade: 'good' });
add('slings', 'slingshot-crude', 'Slingshot (crude)', 'a barked forked stick', { family: 'slingshot', grade: 'crude' });
add('slings', 'slingshot', 'Slingshot', 'held as the Archer holds a bow: the band is its string', { family: 'slingshot', grade: 'plain' });
add('slings', 'slingshot-good', 'Slingshot (good)', 'a wrapped handle', { family: 'slingshot', grade: 'good' });
add('slings', 'slingshot-fine', 'Slingshot (fine)', 'wider fork, capped prongs', { family: 'slingshot', grade: 'fine' });
add('slings', 'sling-crude', 'Sling (crude)', 'a strip of rag', { family: 'sling', grade: 'crude' });
add('slings', 'sling', 'Sling', 'the Slinger\'s: two cords and a leather pouch', { family: 'sling', grade: 'plain' });
add('slings', 'sling-fine', 'Sling (fine)', 'braided cords, a diamond pouch, a lead bullet', { family: 'sling', grade: 'fine' });
// thrown and blown
add('thrown', 'stars', 'Throwing star', 'picked: the Ninja\'s star, at his size, one in the fist', { family: 'stars', grade: 'plain' });
add('thrown', 'stars-good', 'Throwing star (good)', 'picked: six points', { family: 'stars', grade: 'good' });
add('thrown', 'stars-fine', 'Throwing star (fine)', 'a round star of eight blades', { family: 'stars', grade: 'fine' });
add('thrown', 'stars-crude', 'Throwing star (crude)', 'two bent nails crossed and bound', { family: 'stars', grade: 'crude' });
add('thrown', 'bolas', 'Bolas', 'picked: three stitched leather balls', { family: 'bolas', grade: 'plain' });
add('thrown', 'bolas-good', 'Bolas (good)', 'picked: three iron balls', { family: 'bolas', grade: 'good' });
add('thrown', 'bolas-crude', 'Bolas (crude)', 'two rag-wrapped stones', { family: 'bolas', grade: 'crude' });
add('thrown', 'bolas-fine', 'Bolas (fine)', 'spiked balls on chains', { family: 'bolas', grade: 'fine' });
add('thrown', 'boomerang', 'Boomerang', 'a smooth bend', { family: 'boomerang', grade: 'plain' });
add('thrown', 'boomerang-fine', 'Boomerang (fine)', 'longer arms, cut marks, capped ends', { family: 'boomerang', grade: 'fine' });
add('thrown', 'chakram', 'Chakram', 'a flat steel ring', { family: 'chakram', grade: 'plain' });
add('thrown', 'chakram-fine', 'Chakram (fine)', 'a cross and a gold hub', { family: 'chakram', grade: 'fine' });
add('thrown', 'blowpipe', 'Blowpipe', 'bamboo, held from the mouth', { family: 'blowpipe', grade: 'plain' });
add('thrown', 'blowpipe-fine', 'Blowpipe (fine)', 'a mouthpiece and iron bands', { family: 'blowpipe', grade: 'fine' });
// arrows: alone, then loaded in a plain self bow
for (const [h, t, sub, picked] of [['field', 'Field point', 'the game\'s own arrow: its chevron fletch, shaft and head', 1], ['bodkin', 'Bodkin', 'a long narrow spike', 1], ['barbed', 'Barbed arrow', 'two barbs hooked back', 1], ['swallow', 'Swallowtail', 'a forked head', 1], ['blunt', 'Bird blunt', 'a round wooden knob', 1], ['whistle', 'Whistler', 'a bone bulb with holes', 1], ['broadhead', 'Broadhead', 'a wide flat blade', 0], ['crude', 'Flint arrow', 'a knapped flint lashed on, a torn feather', 0], ['pitch', 'Pitch arrow', 'a rag wad: where a fire effect would sit', 0]])
  add('arrows', h, t, (picked ? 'picked: ' : '') + sub, { family: 'selfbow', grade: 'plain', ammo: { family: 'arrow', head: h } }, { ammo: { family: 'arrow', head: h } });
add('arrows', 'fletch-long', 'Long flight', 'picked: a long fletch', { family: 'selfbow', grade: 'plain', ammo: { family: 'arrow', head: 'field', fletch: 'long' } }, { ammo: { family: 'arrow', head: 'field', fletch: 'long' } });
add('arrows', 'fletch-barred', 'Barred hawk', 'a barred fletch', { family: 'selfbow', grade: 'plain', ammo: { family: 'arrow', head: 'field', fletch: 'barred' } }, { ammo: { family: 'arrow', head: 'field', fletch: 'barred' } });
add('arrows', 'fletch-round', 'Round cut', 'a round fletch', { family: 'selfbow', grade: 'plain', ammo: { family: 'arrow', head: 'field', fletch: 'round' } }, { ammo: { family: 'arrow', head: 'field', fletch: 'round' } });
for (const [h, t, sub] of [['quarrel', 'Quarrel', 'no tail, a square head'], ['broad', 'Broad bolt', 'a wide head'], ['barbed', 'Barbed bolt', 'barbs back'], ['blunt', 'Blunt bolt', 'a fat iron knob']])
  add('bolts', h, t, sub, { family: 'lightxbow', grade: 'plain', ammo: { family: 'bolt', head: h } }, { ammo: { family: 'bolt', head: h } });
for (const [h, t, sub, w] of [['pebble', 'River pebble', 'bigger, its own outline', 'sling'], ['flint', 'Flint chip', 'sharp faces', 'sling'], ['lead', 'Lead bullet', 'almond-shaped', 'sling'], ['clay', 'Clay ball', 'a thumb dent', 'slingshot'], ['firepot', 'Fire pot', 'a wick: where a fire effect would sit', 'sling']])
  add('shot', h, t, sub, { family: w, grade: 'plain', ammo: { family: 'shot', head: h } }, { ammo: { family: 'shot', head: h } });
// materials on the plain self bow
for (const m of ['ash', 'yew', 'blackwood', 'bamboo', 'bone', 'horn', 'steel'])
  add('materials', m, m[0].toUpperCase() + m.slice(1) + ' self bow', 'material: ' + m, { family: 'selfbow', grade: 'plain', material: m });
for (const [c, t] of [['cracked', 'Cracked'], ['frayed', 'Frayed string'], ['splinted', 'Splinted'], ['snapped', 'Snapped']]) {
  add('condition', c, t + ' self bow', 'condition: ' + t.toLowerCase(), { family: 'selfbow', grade: 'plain', condition: c });
  add('condition', 'x-' + c, t + ' light crossbow', 'condition: ' + t.toLowerCase(), { family: 'lightxbow', grade: 'plain', condition: c });
}
for (const [d, t] of [['beads', 'Beads'], ['feathers', 'Feathers'], ['wrap', 'Cloth wraps'], ['carved', 'Carvings'], ['fur', 'Fur grip'], ['gilt', 'Gilt caps']])
  add('deco', d, t, (d === 'beads' ? 'picked: ' : '') + 'decoration on the plain self bow', { family: 'selfbow', grade: 'plain', deco: [d] });
add('mixes', 'm1', 'A hunter\'s yew longbow', 'longbow, good, yew, feathers', { family: 'longbow', grade: 'good', deco: ['feathers'] });
add('mixes', 'm2', 'A raider\'s horn bow', 'horn bow, fine, beads, fur grip', { family: 'hornbow', grade: 'fine', deco: ['beads', 'fur'] });
add('mixes', 'm3', 'A poacher\'s crude bow', 'crude bow, splinted, frayed', { family: 'crudebow', grade: 'crude', condition: 'splinted' });
add('mixes', 'm4', 'A guard\'s heavy crossbow', 'heavy crossbow, good, wraps, broad bolt', { family: 'heavyxbow', grade: 'good', deco: ['wrap'], ammo: { family: 'bolt', head: 'broad' } });
export const kindOf = (it) => fam[it.spec.family];
export function jobFor(it, dir = 'docs/clips/r25-ranged/') {
  const k = kindOf(it), [ref, refName] = REF[k] || [];
  const alone = it.ammo ? { ammo: it.ammo, flat: true } : { item: it.spec };
  return { out: `${dir}${it.group}-${it.id}.png`, fn: 'board', spec: { title: it.title, sub: it.sub, alone, aloneLabel: it.ammo ? 'the ammo alone' : 'alone', held: { folk: it.spec }, heldZoom: HELD[k], heldLabel: 'on the plain person', ref: ref && { url: ref }, refName, zmax: it.ammo ? 3.2 : 2.6, fill: it.ammo && it.ammo.family === 'shot' ? 0.4 : 0.8 } };
}
