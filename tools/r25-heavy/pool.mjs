// Round 25 lane r25-heavy: every item on the deck's boards, by board. Pictures: docs/clips/r25-heavy/<id>.png, made by
// node tools/r25-heavy/shots.mjs tools/r25-heavy/jobs-items.mjs; the deck by node tools/r25-heavy/deck.mjs.
const I = (id, gen, spec, label, text) => ({ id, gen, spec, label, text });
const grades = (pre, gen, family, names, texts, extra = {}) => names.map((n, g) => I(`${pre}-${g}`, gen, { family, grade: g, ...extra }, `${g + 1} ${n}`, texts[g]));

export const BOARDS = [
  // ---------------------------------------------------------------- blunt: the base weapons first
  { id: 'stick', pool: 'blunt', title: 'Sticks', text: 'Your first base weapon. Five steps, each a new outline from above.', pick: ['stick-1', 'stick-4'],
    items: grades('stick', 'blunt', 'stick', ['Crooked branch', 'Stick', 'Knobstick', 'Shillelagh', 'Knobkerrie'],
      ['a bent branch, two cut twigs, bark on', 'straight and trimmed, one knot', 'a round knob at the end', 'thicker, knobbly, a heavy root knob', 'a big round ball and a pommel knob']) },
  { id: 'stick-mats', pool: 'blunt', title: 'Stick: materials', text: 'What the stick is made of. Each changes how it is made, not only its colour.', pick: ['stickm-wood', 'stickm-iron'],
    items: [['green', 'Green wood', 'fresh-cut, bark still on'], ['wood', 'Ash', 'pale and smooth'], ['oak', 'Dark oak', 'dark and hard'], ['bone', 'Bone', 'a long bone, knuckled ends'], ['copper', 'Copper-shod', 'a copper cap and ring'], ['iron', 'Iron-shod', 'an iron cap and ring']]
      .map(([m, n, t]) => I('stickm-' + m, 'blunt', { family: 'stick', grade: 1, material: m }, n, t))
      .concat([['copper', 'Copper knob', 'a cast copper knob'], ['iron', 'Iron knob', 'a cast iron knob']].map(([m, n, t]) => I('stickk-' + m, 'blunt', { family: 'stick', grade: 2, material: m }, n, t))) },
  { id: 'club', pool: 'blunt', title: 'Clubs', text: 'Your second base weapon. Step 3 is the Bearskin\'s own club.', pick: ['club-1', 'club-2', 'club-3'],
    items: grades('club', 'blunt', 'club', ['Tree branch', 'Carved club', 'Root club', 'War club', 'Ringed war club'],
      ['a lumpy branch, two cut stubs, bark on', 'smooth, swelling to a round end', 'the Bearskin\'s gnarled root club', 'a big bulb, a carved collar, a pommel', 'three carved rings, a crown knob']) },
  { id: 'club-mats', pool: 'blunt', title: 'Club: materials', text: 'The carved club in each material: wood kinds, bone, a lashed stone, a metal cap.', pick: ['clubm-wood', 'clubm-stone', 'clubm-iron'],
    items: [['green', 'Green wood', 'bark on, fresh-cut'], ['wood', 'Ash', 'pale and smooth'], ['oak', 'Dark oak', 'dark and hard'], ['bone', 'Thighbone', 'a great bone, knuckled end'], ['stone', 'Stone-headed', 'a knapped stone set in the split end, lashed'], ['copper', 'Copper-capped', 'a cast cap with a thick rim'], ['iron', 'Iron-capped', 'a forged cap, riveted']]
      .map(([m, n, t]) => I('clubm-' + m, 'blunt', { family: 'club', grade: 1, material: m }, n, t)) },
  { id: 'mace', pool: 'blunt', title: 'Maces', text: 'Step 4 is the Tower\'s flanged mace, at its size.', pick: ['mace-1', 'mace-3'],
    items: grades('mace', 'blunt', 'mace', ['Lump mace', 'Ball mace', 'Knobbed mace', 'Flanged mace', 'Winged mace'],
      ['a lumpy cast lump on a stick', 'a smooth ball and a collar', 'six round knobs, a top knob', 'the Tower\'s: flanges, gold collar', 'six swept flanges, a crown spike, straps']) },
  { id: 'mace-mats', pool: 'blunt', title: 'Mace: materials', text: 'The ball mace in each material. Stone is knapped and lashed; bronze and gold are cast.', pick: ['macem-steel', 'macem-stone'],
    items: [['stone', 'Stone', 'a knapped lump, lashed on'], ['bronze', 'Bronze', 'cast'], ['iron', 'Iron', 'dull grey'], ['steel', 'Steel', 'the heroes\' steel'], ['black', 'Black iron', 'dark'], ['gold', 'Gold', 'cast']]
      .map(([m, n, t]) => I('macem-' + m, 'blunt', { family: 'mace', grade: 1, material: m }, n, t)) },
  { id: 'star', pool: 'blunt', title: 'Morning stars', text: 'Spiked heads on a haft, the Berserker\'s spikes.', pick: ['star-2', 'star-3'],
    items: grades('star', 'blunt', 'star', ['Nail bat', 'Spiked ball', 'Morning star', 'Crowned star', 'Great star'],
      ['a club with nails driven through', 'six spikes round a ball', 'a collar under the ball', 'the Berserker\'s four-sided top spike', 'eight long spikes, straps, a butt spike']) },
  { id: 'flail', pool: 'blunt', title: 'Flails', text: 'A head on a chain. Step 4 is the Berserker\'s own.', pick: ['flail-3'],
    items: grades('flail', 'blunt', 'flail', ['Grain flail', 'Ball flail', 'Spiked flail', 'War flail', 'Twin flail'],
      ['a swingle tied on by a thong', 'a smooth iron ball', 'six spikes', 'the Berserker\'s: spikes and a top spike', 'two spiked balls']) },
  { id: 'hammer', pool: 'blunt', title: 'War hammers', text: 'Step 3 is the Warhelm\'s hammer, put in the right hand.', pick: ['hammer-2', 'hammer-4'],
    items: grades('hammer', 'blunt', 'hammer', ['Mallet', "Smith's hammer", 'War hammer', 'Bearded hammer', 'Lucerne hammer'],
      ['a wooden barrel head', 'a square face, a wedge peen', 'the Warhelm\'s: block and beak', 'a flared face, a hooked beak, a top spike', 'three prongs, a long beak']) },
  { id: 'maul', pool: 'blunt', title: 'Mauls (two hands)', text: 'Held in both fists the Granny\'s way, the head out in front.', pick: ['maul-2'],
    items: grades('maul', 'blunt', 'maul', ['Beetle', 'Sledgehammer', 'Maul', 'Great hammer', 'War maul'],
      ['a wooden beetle, iron bands', 'a plain iron block', 'a barrel head, two bands', 'flared faces, a top spike, gold collar', 'bigger, iron straps down the haft']) },
  { id: 'pan', pool: 'blunt', title: 'Frying pans', text: 'Step 2 is the Chef\'s pan.', pick: ['pan-1'],
    items: grades('pan', 'blunt', 'pan', ['Skillet', 'Frying pan', 'Cast pan'], ['small, a wooden handle', 'the Chef\'s', 'thick rim, spouts, a helper loop']) },
  { id: 'blunt-wear', pool: 'blunt', title: 'Blunt: wear', text: 'The carved club and the flanged mace, worn and damaged. Each changes the outline.', pick: ['bwear-chipped', 'bwear-cracked'],
    items: [['sound', 'As new', 'whole'], ['chipped', 'Chipped', 'bites out of the head'], ['cracked', 'Cracked', 'a split down the head, a notch at the end'], ['broken', 'Broken', 'the end snapped off'], ['rusted', 'Rotten', 'damp patches and moss']]
      .map(([c, n, t]) => I('bwear-' + c, 'blunt', { family: 'club', grade: 1, condition: c }, n, t))
      .concat([['chipped', 'Chipped mace', 'bites out of the flanges'], ['broken', 'Broken mace', 'a flange knocked off'], ['rusted', 'Rusty mace', 'rust eating in']].map(([c, n, t]) => I('bwearm-' + c, 'blunt', { family: 'mace', grade: 3, material: 'iron', condition: c }, n, t))) },
  { id: 'blunt-trim', pool: 'blunt', title: 'Blunt: trim', text: 'Things added to a club. Any mix works.', pick: ['btrim-studs', 'btrim-wrap'],
    items: [['wrap', 'Leather grip', 'a wrapped grip'], ['bands', 'Iron bands', 'two bands round the head'], ['studs', 'Studs', 'five domed iron studs (the Bearskin\'s round 5)'], ['spikes', 'Spikes', 'iron spikes out of the sides and tip'], ['paint', 'Painted bands', 'two painted rings']]
      .map(([d, n, t]) => I('btrim-' + d, 'blunt', { family: 'club', grade: 1, decor: [d] }, n, t)) },
  // ---------------------------------------------------------------- axes
  { id: 'hatchet', pool: 'axe', title: 'Hatchets', text: 'Step 2 is the Werewolf\'s hatchet, held as he holds it.', pick: ['hatchet-1', 'hatchet-3'],
    items: grades('hatchet', 'axe', 'hatchet', ['Crude hatchet', 'Hatchet', 'Good hatchet', 'Fine hatchet', 'Masterwork hatchet'],
      ['a small lumpy wedge, tied on', 'the Werewolf\'s', 'the horns reach further out', 'sweeping horns, a back spike', 'long curled horns, a top spike']) },
  { id: 'bearded', pool: 'axe', title: 'Bearded axes', text: 'A long beard down toward the hand (the Axe Bandit\'s).', pick: ['bearded-1', 'bearded-3'],
    items: grades('bearded', 'axe', 'bearded', ['Crude bearded axe', 'Bearded axe', 'Long-bearded axe', 'Hooked bearded axe', 'Masterwork bearded axe'],
      ['lumpy, tied on', 'the Axe Bandit\'s', 'a longer beard', 'the beard hooks back, a back spike', 'a top spike too']) },
  { id: 'battle', pool: 'axe', title: 'Battle axes', text: 'A broad crescent (the Brute\'s).', pick: ['battle-1', 'battle-4'],
    items: grades('battle', 'axe', 'battle', ['Crude battle axe', 'Battle axe', 'Spiked battle axe', 'Horned battle axe', 'Masterwork battle axe'],
      ['a lumpy crescent, tied on', 'the Brute\'s crescent', 'a back spike', 'the horns curl in', 'wider, a top spike']) },
  { id: 'double', pool: 'axe', title: 'Double axes', text: 'Two matched blades.', pick: ['double-2'],
    items: grades('double', 'axe', 'double', ['Crude double axe', 'Double axe', 'Butterfly axe', 'Crowned double axe', 'Masterwork double axe'],
      ['two lumpy wedges, tied on', 'two blades', 'wider flare', 'a top spike', 'curled horns']) },
  { id: 'pick', pool: 'axe', title: 'War picks', text: 'A beak on one side, a hammer or spike behind.', pick: ['pick-2'],
    items: grades('pick', 'axe', 'pick', ['Stone pick', 'War pick', "Crow's beak", 'Spiked pick', 'Masterwork pick'],
      ['a knapped point, lashed', 'a straight beak, a small hammer', 'a hooked beak', 'a spike behind', 'a toothed hammer, a top spike']) },
  { id: 'great', pool: 'axe', title: 'Great axes (two hands)', text: 'Held in both fists the Granny\'s way, the blade turned out in front.', pick: ['great-1', 'great-3'],
    items: grades('great', 'axe', 'great', ['Crude great axe', 'Great axe', 'Bearded great axe', 'Double great axe', 'Masterwork great axe'],
      ['a big lumpy wedge, tied on', 'a big crescent', 'a long beard (a Dane axe)', 'two blades, a top spike', 'curled horns']) },
  { id: 'axe-mats', pool: 'axe', title: 'Axe: materials', text: 'The good hatchet in each. Knapped stone is chipped and lashed; cast metal is thicker.', pick: ['axem-flint', 'axem-bronze', 'axem-steel'],
    items: [['stone', 'Stone', 'knapped, lashed into the haft'], ['flint', 'Flint', 'knapped, lashed'], ['obsidian', 'Obsidian', 'black glass, knapped'], ['bone', 'Bone', 'a shoulder blade, lashed'], ['copper', 'Copper', 'cast, thick, rounded'], ['bronze', 'Bronze', 'cast'], ['iron', 'Iron', 'forged, matte'], ['steel', 'Steel', 'forged, a ground edge'], ['black', 'Black iron', 'forged, dark'], ['gold', 'Gold', 'cast']]
      .map(([m, n, t]) => I('axem-' + m, 'axe', { family: 'hatchet', grade: 2, material: m }, n, t)) },
  { id: 'axe-wear', pool: 'axe', title: 'Axe: wear', text: 'An iron battle axe, worn and damaged. Each changes the outline.', pick: ['awear-chipped', 'awear-broken'],
    items: [['sound', 'As new', 'whole'], ['chipped', 'Chipped', 'two bites out of the edge'], ['cracked', 'Cracked', 'a crack in from the edge'], ['broken', 'Broken', 'the lower blade snapped off'], ['rusted', 'Rusted', 'rust eating in']]
      .map(([c, n, t]) => I('awear-' + c, 'axe', { family: 'battle', grade: 1, material: 'iron', condition: c }, n, t)) },
  { id: 'axe-trim', pool: 'axe', title: 'Axe: trim', text: 'Things added to an axe. Any mix works.', pick: ['atrim-wrap'],
    items: [['wrap', 'Leather grip', 'a wrapped grip'], ['langets', 'Iron straps', 'straps down the haft from the head'], ['paint', 'Painted band', 'a band across the cheek'], ['inlay', 'Gold inlay', 'a gold lozenge set in the cheek']]
      .map(([d, n, t]) => I('atrim-' + d, 'axe', { family: 'battle', grade: 1, decor: [d] }, n, t)) },
  // ---------------------------------------------------------------- polearms
  { id: 'spear', pool: 'pole', title: 'Spears', text: 'From a sharpened stick to the Bulwark\'s winged spear (step 4), held as he holds it.', pick: ['spear-0', 'spear-3'],
    items: grades('spear', 'pole', 'spear', ['Sharpened stick', 'Leaf spear', 'Kite spear', 'Winged spear', 'Masterwork spear'],
      ['the shaft whittled to a charred point', 'a leaf head on a socket', 'the Bulwark\'s kite head', 'the Bulwark\'s: kite head, gold wings', 'a long leaf, lugs, a gold ring']) },
  { id: 'javelin', pool: 'pole', title: 'Javelins', text: 'Thin and light. Step 2 is the Huntress\'s.', pick: ['javelin-1'],
    items: grades('javelin', 'pole', 'javelin', ['Fire-hardened javelin', 'Javelin', 'Barbed javelin', 'Long-necked javelin', 'Masterwork javelin'],
      ['a charred point', 'the Huntress\'s slim leaf', 'barbs at the foot', 'a long iron neck', 'straps down the shaft']) },
  { id: 'harpoon', pool: 'pole', title: 'Harpoons', text: 'Barbed, a rope tied on. Step 3 is the Harpooner\'s.', pick: ['harpoon-2'],
    items: grades('harpoon', 'pole', 'harpoon', ['Bone harpoon', 'Harpoon', 'Barbed harpoon', 'Twice-barbed harpoon', 'Masterwork harpoon'],
      ['a one-sided bone point', 'small barbs', 'the Harpooner\'s barbed head', 'two pairs of barbs', 'three pairs']) },
  { id: 'trident', pool: 'pole', title: 'Tridents', text: 'Three prongs off a bar.', pick: ['trident-2'],
    items: grades('trident', 'pole', 'trident', ['Lashed trident', 'Trident', 'Barbed trident', 'Flared trident', 'Masterwork trident'],
      ['three sharpened sticks, lashed', 'three plain prongs', 'barbed prongs', 'the outer prongs flare out', 'flared, barbed, a gold ring']) },
  { id: 'pitchfork', pool: 'pole', title: 'Pitchforks', text: 'Turned in toward the middle the Haymaker\'s way. Step 3 is his.', pick: ['pitchfork-2'],
    items: grades('pitchfork', 'pole', 'pitchfork', ['Forked branch', 'Hayfork', 'Pitchfork', 'Four-tined fork', 'War fork'],
      ['a forked branch', 'two iron tines', 'the Haymaker\'s three tines', 'four tines', 'two long prongs and a hook']) },
  { id: 'halberd', pool: 'pole', title: 'Halberds (two hands)', text: 'Held the Granny\'s way, the blade across the front.', pick: ['halberd-1', 'halberd-3'],
    items: grades('halberd', 'pole', 'halberd', ['Voulge', 'Halberd', 'Bearded halberd', 'Crescent halberd', 'Masterwork halberd'],
      ['a cleaver blade tied on', 'axe, spike and fluke', 'a longer beard', 'a crescent blade', 'a longer spike']) },
  { id: 'glaive', pool: 'pole', title: 'Glaives (two hands)', text: 'A single-edged blade on a pole.', pick: ['glaive-1'],
    items: grades('glaive', 'pole', 'glaive', ['Pole knife', 'Glaive', 'Spurred glaive', 'Broad glaive', 'Masterwork glaive'],
      ['a knife lashed to a pole', 'a curved blade, a collar', 'a spur on the back', 'broader', 'a second spur, gold collar']) },
  { id: 'scythe', pool: 'pole', title: 'Scythes (two hands)', text: 'Step 2 is the Granny\'s, held as she holds it.', pick: ['scythe-1'],
    items: grades('scythe', 'pole', 'scythe', ['Pole sickle', 'Scythe', 'Long scythe', 'War scythe', 'Masterwork scythe'],
      ['a small blade, lashed', 'the Granny\'s', 'a longer blade', 'a strengthened back', 'a back spike']) },
  { id: 'pole-mats', pool: 'pole', title: 'Spear: materials', text: 'The kite spear in each. Knapped and bone heads are lashed on; metal sits on a socket.', pick: ['polem-flint', 'polem-steel'],
    items: [['flint', 'Flint', 'knapped, lashed'], ['obsidian', 'Obsidian', 'black glass, lashed'], ['bone', 'Bone', 'lashed'], ['copper', 'Copper', 'cast, rounded'], ['bronze', 'Bronze', 'cast'], ['iron', 'Iron', 'forged'], ['steel', 'Steel', 'forged'], ['black', 'Black iron', 'forged'], ['gold', 'Gold', 'cast']]
      .map(([m, n, t]) => I('polem-' + m, 'pole', { family: 'spear', grade: 2, material: m }, n, t)) },
  { id: 'pole-wear', pool: 'pole', title: 'Polearm: wear', text: 'The winged spear, worn and damaged.', pick: ['pwear-bent'],
    items: [['sound', 'As new', 'whole'], ['chipped', 'Chipped', 'bites out of the edges'], ['cracked', 'Cracked', 'a crack down the head'], ['bent', 'Bent', 'the head knocked crooked'], ['broken', 'Broken', 'the point snapped off']]
      .map(([c, n, t]) => I('pwear-' + c, 'pole', { family: 'spear', grade: 3, condition: c }, n, t)) },
  { id: 'pole-trim', pool: 'pole', title: 'Polearm: trim', text: 'Things added to a polearm, in your colour. Any mix works.', pick: ['ptrim-tassel', 'ptrim-pennant'],
    items: [['wrap', 'Leather grip', 'a wrapped grip'], ['bands', 'Iron bands', 'bands down the shaft'], ['tassel', 'Tassel', 'horsehair under the head'], ['pennant', 'Pennant', 'a cloth tied under the head'], ['paint', 'Painted shaft', 'painted rings']]
      .map(([d, n, t]) => I('ptrim-' + d, 'pole', { family: 'spear', grade: 3, deco: [d] }, n, t)) },
];
export const ITEMS = BOARDS.flatMap((b) => b.items.map((it) => ({ ...it, board: b.id })));
