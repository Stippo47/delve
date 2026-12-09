// The Zoo (round 25, lane zoo25): not part of the game, a page of its own (zoo.html, like lab.html). Every new enemy and
// prop made in round 25 (art/r25/), drawn the way the game draws it, at game size on an iPhone: figures through
// js/parts.js (loadArt / getRig / paintRig and the ink outline it grows, lineFor(sizeU) thick), props through a copy of
// js/sprites.js's prop path (getProp / inkProp: the #sprite silhouette grown by OUTLINE in pixels), shadows as the
// game's one shadow layer (render.js drawShadows: discs merged, then laid down at 0.36), effects by js/fx-touch.js
// drawTouch at each piece's data-fx anchor. Nothing here is read by the game.
//
// Moving parts move, cheaply, one small loop per creature (only for what is on screen):
//   tails in parts (#back-tail-1..n): a spring chain (render.js drawTail's springs) trailing a body that wanders
//   one-part tails (#back on the kobold, lizardfolk, bone hound/rat, demon brute): the same chain, one link
//   the toad: closed, then toad-open.svg with #front-tongue shot out and back (pose dy)
//   the scorpion: the beasts lane's strike (tools/r25-beasts/page.html ANIM.strike), the raised tail with its own outline
//   the centipede: a wave running down #head, #seg-1..6, #tail
//   capes, hair, tentacles, streamers: a slow sway; wings flap; the pixie's wings flutter (squeezed across)
// The iron golem is put together here from the generator's exported files (tools/r25-arcane/src/iron.py): the body and
// head from iron-golem/iron-head-<head>.svg, each hand from iron-golem/iron-hands-<kind>.svg, as one SVG (ids in the
// hand files prefixed so their defs don't clash), so any of the 147 mixes is drawn by the same renderer.
import { loadArt, getRig, paintRig, partPivot, growInk, growOwn, domOf } from './parts.js';
import { INK, OUTLINE, OUTLINES, OLCOL, inkRGB, TAU } from './util.js';
import { drawTouch } from './fx-touch.js';
import { shadowFit } from './shadowfit.js';
import { DEFS } from './units.js';
import { headR } from './sprites.js';

// ---------------------------------------------------------------- the pieces
const B = 'art/r25/r25-beasts/', F = 'art/r25/r25-folk/', A = 'art/r25/r25-arcane/', PD = 'art/r25/r25-props-dungeon/', PW = 'art/r25/r25-props-wild/';
const TAIL = (n) => ({ chain: Array.from({ length: n }, (_, i) => 'back-tail-' + (i + 1)) });
const ONE = { chain: ['back'] }, SWAY = { sway: ['back'] }, CAPE = { sway: ['back'], amp: 0.05 };
const FAMS = [
  ['beasts', 'Beasts'], ['undead', 'Undead'], ['folk', 'Folk'], ['magical', 'Magical'], ['props', 'Props'],
];
const PIECES = [];
const add = (fam, id, name, url, sizeU, o = {}) => PIECES.push({ fam, id, name, url, sizeU, ...o });
// beasts (r25-beasts; sizes from its jobs.py)
[['bear', 'Bear', 145], ['cave-bear', 'Cave bear', 160], ['war-bear', 'War bear', 150], ['owlbear', 'Owlbear', 150, CAPE],
  ['stag', 'Stag', 135, { chain: ['back'], k: 0.6 }], ['thornback', 'Thornback', 130], ['tusker', 'Old Tusker', 135],
  ['giant-rat', 'Giant rat', 85, TAIL(4)], ['plague-rat', 'Plague rat', 85, TAIL(4)],
  ['toad', 'Giant toad', 105, { toad: true }], ['scorpion', 'Scorpion', 110, { strike: true }], ['centipede', 'Giant centipede', 120, { crawl: true }],
  ['croc', 'Croc', 106, CAPE], ['scarab', 'Scarab', 80], ['panther', 'Panther', 125, TAIL(5)], ['giant-bat', 'Giant bat', 110, { flap: 0.45, speed: 8 }],
  ['vulture', 'Vulture', 125, { flap: 0.12, speed: 2.4 }], ['monitor', 'Monitor', 120, TAIL(5)],
].forEach(([id, name, s, an]) => add('beasts', id, name, B + id + '.svg', s, an && (an.toad || an.strike || an.crawl) ? { ...an, anim: null } : { anim: an }));
// undead and folk (r25-folk; sizes from its jobs.py: 88 for undead, 86.4 for folk unless named)
const FS = { 'goblin-pothelm': 66, 'orc-berserker': 100, 'cult-hierophant': 104, kobold: 62, lizardfolk: 92, gnoll: 96, 'dwarf-delver': 88, 'sea-raider': 92,
  'deserter-knight': 92, 'jackal-guard': 92, 'bone-giant': 120, 'bone-golem': 120, 'zombie-bloated': 100, 'bone-rat': 48, 'bone-hound': 88, lich: 96, 'death-knight': 100 };
const FX_FOLK = { 'dwarf-delver': { body: 'candle' }, gravedigger: { 'arm-l': 'candle' }, 'plague-bearer': { 'arm-r': 'smoke' }, lich: { 'arm-r': 'dark' },
  'skeleton-mage': { 'arm-l': 'dark', 'arm-r': 'dark' } };
[['skeleton-knight', 'Skeleton knight'], ['skeleton-shield', 'Skeleton shieldbearer'], ['skeleton-mage', 'Skeleton mage'], ['skeleton-crossbow', 'Skeleton crossbowman'],
  ['zombie', 'Zombie', 0, { vars: [['Crooked mouth', 'zombie'], ['Slack mouth', 'zombie-mouth-slack'], ['Gaping mouth', 'zombie-mouth-gape']] }],
  ['zombie-bloated', 'Bloated zombie'], ['zombie-crawler', 'Crawling zombie', SWAY], ['ghoul', 'Ghoul', 0, { vars: [['Hands only', 'ghoul'], ['Forearms', 'ghoul-forearm']] }],
  ['mummy', 'Mummy', CAPE], ['wraith', 'Wraith', SWAY], ['banshee', 'Banshee', SWAY], ['lich', 'Lich'], ['death-knight', 'Death knight'],
  ['bone-giant', 'Bone giant'], ['bone-hound', 'Bone hound', ONE], ['bone-rat', 'Bone rat', ONE], ['bone-golem', 'Bone golem'],
  ['gravedigger', 'Gravedigger'], ['plague-bearer', 'Plague bearer'], ['possessed-armour', 'Possessed armour'],
].forEach(([id, name, an, o]) => add('undead', id, name, F + id + '.svg', FS[id] || 88, { anim: an || null, fxFolk: FX_FOLK[id], ...(o || {}),
  vars: o && o.vars ? o.vars.map(([l, f]) => ({ label: l, url: F + f + '.svg' })) : null }));
[['goblin-pothelm', 'Goblin pot-helm'], ['kobold', 'Kobold', ONE], ['lizardfolk', 'Lizardfolk', ONE], ['gnoll', 'Gnoll', CAPE], ['jackal-guard', 'Jackal guard'],
  ['orc-berserker', 'Orc berserker'], ['cult-acolyte', 'Cult acolyte'], ['cult-hierophant', 'Cult hierophant'], ['dwarf-delver', 'Dwarf delver'],
  ['sea-raider', 'Sea raider'], ['deserter-knight', 'Deserter knight'], ['pirate-deckhand', 'Pirate deckhand', CAPE], ['poacher', 'Poacher'],
].forEach(([id, name, an]) => add('folk', id, name, F + id + '.svg', FS[id] || 86.4, { anim: an || null, fxFolk: FX_FOLK[id] }));
// magical (r25-arcane; sizes from its kit PIECES)
const HEADS = [['A', 'core', 'A: the core'], ['B', 'drop', 'B: made of the element'], ['C', 'crest', 'C: core with a crest']];
[['fire', 124], ['frost', 124], ['earth', 132], ['air', 120], ['water', 124], ['storm', 124], ['dark', 124], ['radiant', 124], ['plant', 124]].forEach(([e, s]) =>
  add('magical', e + '-elemental', e[0].toUpperCase() + e.slice(1) + ' elemental', A + e + '-elemental.svg', s,
    { anim: e === 'earth' ? null : { sway: ['back'], amp: 0.06 }, fx: true, school: e,
      vars: HEADS.map(([k, h, l]) => ({ label: 'Head ' + l, url: A + 'elementals/' + e + '-' + h + '.svg' })) }));
add('magical', 'iron-golem', 'Iron golem', A + 'iron-golem.svg', 136, { fx: true, golem: true });
[['clay-golem', 'Clay golem', 128], ['crystal-golem', 'Crystal golem', 132], ['living-armour', 'Living armour', 120], ['grimoire', 'Grimoire', 84, SWAY],
  ['haunted-blade', 'Haunted blade', 104, SWAY, true], ['tar-ooze', 'Tar ooze', 120], ['demon-brute', 'Demon brute', 136, ONE], ['watcher', 'Watcher', 112, { sway: ['back'], amp: 0.12 }],
  ['toadstool-brute', 'Toadstool brute', 118], ['sporeling', 'Sporeling', 82], ['bramble-brute', 'Bramble brute', 132], ['snapjaw', 'Snapjaw', 128, CAPE],
  ['pixie', 'Pixie', 64, { flutter: 'back' }],
].forEach(([id, name, s, an, fx]) => add('magical', id, name, A + id + '.svg', s, { anim: an || null, fx: !!fx }));
// props (r25-rooms; sc, cells and shadow discs from tools/r25-props-dungeon/pieces.json and tools/r25-props-wild/pieces.json)
[['pillar', 'Pillar', 1.31, [1, 1]], ['pillar-cracked', 'Cracked pillar', 1.31, [1, 1]], ['pillar-broken', 'Broken pillar', 1.31, [1, 1]],
  ['pillar-fallen-start', 'Fallen pillar, start', 1, [1, 1], [[-30, -4, 27], [-10, 0, 24], [10, 0, 24], [30, 0, 24]]],
  ['pillar-fallen-mid', 'Fallen pillar, middle', 1, [1, 1], [[-30, 0, 24], [-10, 0, 24], [10, 0, 24], [30, 0, 24]]],
  ['pillar-fallen-end', 'Fallen pillar, end', 1, [1, 1], [[-30, 0, 24], [-10, 0, 24], [6, 0, 22]]],
  ['statue', 'Statue', 2, [2, 2]], ['statue-headless', 'Headless statue', 2, [2, 2]],
  ['crates', 'Crates', 2, [2, 2], [[-40, -40, 28], [40, -40, 28], [-40, 40, 28], [40, 40, 28]]], ['barrel-water', 'Open water barrel', 1.15, [1, 1]],
  ['table-long', 'Long table', 2, [2, 1], [[-40, 0, 26], [40, 0, 26]]], ['table-round', 'Round table', 1.2, [1, 1]], ['table-small', 'Writing table', 1.2, [1, 1]],
  ['weapon-rack', 'Weapon rack', 2, [2, 1], [[-40, 0, 24], [40, 0, 24]]], ['mine-cart', 'Mine cart', 1.15, [1, 1]], ['mine-cart-empty', 'Empty mine cart', 1.15, [1, 1]],
  ['grave', 'Grave', 1.15, [1, 1]], ['coffin', 'Coffin', 2, [2, 1], [[-36, 0, 24], [30, 0, 24]]], ['sarcophagus', 'Sarcophagus', 2, [2, 1], [[-40, 0, 26], [40, 0, 26]]],
  ['altar', 'Altar', 1.15, [1, 1]], ['bones', 'Bone pile', 1.15, [1, 1]], ['hoard', 'Treasure heap', 1.15, [1, 1]], ['well', 'Well', 1.15, [1, 1]],
  ['candelabra', 'Candelabrum', 1.15, [1, 1]], ['anvil', 'Anvil', 1.15, [1, 1]], ['forge', 'Forge', 1.15, [1, 1]], ['rubble', 'Rubble', 1.15, [1, 1]],
  ['wall-broken', 'Broken wall', 2, [2, 1], [[-40, 0, 24], [40, 0, 24]]],
].forEach(([id, name, sc, cells, sh]) => add('props', id, name, PD + id + '.svg', 86.4 * sc, { prop: { sc, cells, r: 30, sh: sh || null }, sub: 'dungeon', fx: id === 'altar' || id === 'candelabra' }));
// the fallen pillar laid out as the game would: a start, three middles and an end, a cell each
add('props', 'pillar-fallen-row', 'Fallen pillar, laid as a row', PD + 'pillar-fallen-start.svg', 86.4, { sub: 'dungeon',
  row: ['start', 'mid', 'mid', 'mid', 'end'].map((k) => PD + 'pillar-fallen-' + k + '.svg'), prop: { sc: 1, cells: [5, 1], r: 30 } });
[['boulder-moss', 'Mossy boulder', 1.2, 24], ['stump', 'Stump', 1.2, 20], ['mushroom-big', 'Big toadstool', 1.2, 22],
  ['log', 'Log', 2.4, 22, 2, 0, [[-62, -4, 17], [-31, -2, 18], [0, 0, 18], [31, 1, 18], [62, 3, 16]]], ['tree', 'Tree', 2.3, 44, 2, 1],
  ['bramble', 'Bramble', 1.2, 20], ['boulder-cracked', 'Cracked boulder', 1.2, 24], ['crystals', 'Crystals', 1.45, 20], ['boulder-geode', 'Geode boulder', 1.2, 24],
  ['boulder-snow', 'Snowy boulder', 1.2, 24], ['ice-chunks', 'Ice chunks', 1.2, 20], ['lava-vent', 'Lava vent', 1.2, 24], ['basalt', 'Basalt columns', 1.2, 22],
  ['cactus', 'Cactus', 1.2, 30], ['beast-skull', 'Beast skull', 1.2, 24], ['ribcage', 'Ribcage', 2.4, 24, 2, 1], ['ant-mound', 'Ant mound', 1.2, 24],
  ['reeds', 'Reeds', 1.2, 16], ['lily-pads', 'Lily pads', 1.2, 30, 1, 1], ['web', 'Web', 1.2, 30, 1, 1],
].forEach(([id, name, sc, r, cells, flat, sh]) => add('props', id, name, PW + id + '.svg', 86.4 * sc, { sub: 'wild',
  prop: { sc, cells: [cells || 1, cells || 1], r, flat: !!flat, sh: sh || null } }));
// the iron golem's parts (tools/r25-arcane/src/iron.py HEADS, HANDS)
const G_HEADS = ['helm', 'dome', 'horned'], G_HANDS = ['fist', 'claw', 'drill', 'flamer', 'cannon', 'laser', 'current'];

// the effect each anchor name shows (fx-touch.js TOUCHES): data-fx names on the arcane sprites, candles on props
const FX_NAME = { smoke: 'smoke', haunt: 'dark', 'candle-flame': 'candle', spark: 'storm', flamer: 'fire', current: 'storm', laser: 'sparks', cannon: 'smoke' };

// ---------------------------------------------------------------- settings, scale
const Q = new URLSearchParams(location.search);
const S = { move: Q.get('move') !== '0', fx: Q.get('fx') !== '0', light: Q.get('floor') === 'light' };
const DPR = Math.min(window.devicePixelRatio || 1, 3);
// the game's scale: render.js layout, portrait, zoom 0.8: CSS px per room unit = screen width / (480 + 14) * 0.8
const GAME = () => Math.min(window.innerWidth, 600) / 494 * 0.8;
const CELL = 80;
const FLOOR = () => (S.light ? '#D9D0BF' : '#3A3440');
const GRIDC = () => (S.light ? 'rgba(43,34,48,0.10)' : 'rgba(237,230,216,0.07)');
const hero = (() => { const d = DEFS.paladin; return { name: 'Paladin', url: d.art, sizeU: d.vr * 220 / (d.headR || headR('paladin')) * (d.size || 1) }; })();

// ---------------------------------------------------------------- figure rigs (js/parts.js)
const wantPx = (sizeU, ppu) => sizeU * ppu * DPR; // device pixels across the 220 box
function rigOf(url, sizeU, ppu) { // the set, and whether it is the right size yet
  const px = wantPx(sizeU, ppu), s = getRig(url, px, sizeU);
  if (!s) return [null, false];
  const want = Math.min(640, px * 248 / 220);
  return [s, s.ready && Math.abs(s.px - want) / want < 0.2];
}
const texts = new Map(); // url -> svg text (for the effect anchors)
function svgText(url) { if (!texts.has(url)) texts.set(url, fetch(url).then((r) => r.text()).catch(() => '')); return texts.get(url); }
// effect anchors of an art file: [{ point, r, idle, part }]
const anchors = new Map();
function anchorsOf(p, url) {
  const key = p.id + '|' + url;
  if (anchors.has(key)) return anchors.get(key);
  anchors.set(key, null);
  svgText(url).then((t) => {
    const out = [], doc = new DOMParser().parseFromString(t, 'image/svg+xml'), sp = doc.getElementById('sprite');
    if (sp && sp.getAttribute('data-fx')) for (const e of sp.getAttribute('data-fx').split(';')) { // "name x y; ..." (r25-arcane)
      const [n, x, y] = e.trim().split(/\s+/); const kind = n.replace(/^[lr]-/, ''), idle = n === 'core' ? p.school : FX_NAME[kind];
      if (idle) out.push({ point: [+x, +y], r: n === 'core' ? 10 : 7, idle, part: n.startsWith('l-') ? 'arm-l' : n.startsWith('r-') ? 'arm-r' : null });
    }
    if (p.fxFolk) for (const [part, idle] of Object.entries(p.fxFolk)) { const el = doc.getElementById(part); const v = el && el.getAttribute('data-fx'); // "x y" on a part (r25-folk)
      if (v) { const [x, y] = v.trim().split(/\s+/).map(Number); out.push({ point: [x, y], r: 7, idle, part }); } }
    for (const c of doc.querySelectorAll('.fx-anchor[data-fx]')) { const idle = FX_NAME[c.getAttribute('data-fx')]; // invisible circles (r25-rooms props)
      if (idle) out.push({ point: [+c.getAttribute('cx'), +c.getAttribute('cy')], r: 5, idle, part: null }); }
    anchors.set(key, out); dirtyAll();
  });
  return null;
}

// ---------------------------------------------------------------- the iron golem, put together
const golems = new Map();
function golemUrl(head, left, right) {
  const key = head + '|' + left + '|' + right;
  if (golems.has(key)) return golems.get(key).url; // null while it is being made
  const e = { url: null }; golems.set(key, e);
  const I = A + 'iron-golem/';
  Promise.all([svgText(I + 'iron-head-' + head + '.svg'), svgText(I + 'iron-hands-' + left + '.svg'), svgText(I + 'iron-hands-' + right + '.svg')]).then(([th, tl, tr]) => {
    const P = new DOMParser(), doc = P.parseFromString(th, 'image/svg+xml'), defs = doc.querySelector('defs'), fx = [];
    for (const [side, text, pre] of [['arm-l', tl, 'zl'], ['arm-r', tr, 'zr']]) {
      // the hand file's own ids (gradients, shared paths) prefixed, so they can't clash with the head file's
      const ids = [...text.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]).filter((id) => !/^(sprite|body|arm-[lr])$/.test(id));
      let t = text; for (const id of ids) { const q = id.replace(/[-]/g, '\\-'); t = t.replace(new RegExp(`(id="|url\\(#|href="#)${q}(["\\)])`, 'g'), `$1${pre}-${id}$2`); }
      const d2 = P.parseFromString(t, 'image/svg+xml');
      for (const c of [...d2.querySelector('defs').children]) defs.appendChild(doc.importNode(c, true));
      doc.getElementById(side).replaceWith(doc.importNode(d2.getElementById(side), true));
      const f = (d2.getElementById('sprite').getAttribute('data-fx') || '').split(';').map((s) => s.trim()).find((s) => s.startsWith(side === 'arm-l' ? 'l-' : 'r-'));
      if (f) fx.push(f);
    }
    fx.push('smoke 77 40');
    doc.getElementById('sprite').setAttribute('data-fx', fx.join('; '));
    const text = new XMLSerializer().serializeToString(doc);
    e.url = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
    texts.set(e.url, Promise.resolve(text));
    loadArt(e.url).then(dirtyAll);
  });
  return null;
}

// ---------------------------------------------------------------- props (a copy of js/sprites.js's prop path)
// loadProps: an outline filter taken out, #spill / #glow apart (light, no outline), layers outside #sprite never inked,
// #sprite inked whole (or a child at a time where children are data-ink="own"); getProp / inkProp: rastered at a size
// rounded to 16 px, the silhouette (alpha under a half counts as nothing) grown by the outline in pixels, in INK.
const propSrc = new Map(), propImgs = new Map();
function propText(url) {
  if (propSrc.has(url)) return propSrc.get(url);
  propSrc.set(url, null);
  svgText(url).then((t) => {
    const doc = new DOMParser().parseFromString(t, 'image/svg+xml'), ser = new XMLSerializer();
    for (const el of doc.documentElement.querySelectorAll('[filter]')) if (/#outline\b/.test(el.getAttribute('filter'))) { if (el.getAttribute('id') !== 'sprite') el.setAttribute('data-ink', 'own'); el.removeAttribute('filter'); }
    const extra = doc.querySelector('#spill, #glow'), spr = doc.querySelector('#sprite');
    const over = !!(extra && spr && (extra.compareDocumentPosition(spr) & 2));
    const a = doc.documentElement.cloneNode(true); if (extra) a.querySelector('#' + extra.id).remove();
    const marks = [], sp = a.querySelector('#sprite'), kids = sp ? [...sp.children] : [];
    const own = kids.some((k) => k.getAttribute('data-ink') === 'own');
    for (const el of [...a.children]) { if (el.tagName === 'defs' || el.tagName === 'title') continue;
      if (el === sp && own) for (const k of kids) marks.push([k, k.getAttribute('data-ink') === 'own']); else marks.push([el, el === sp]); }
    marks.forEach(([el], i) => el.setAttribute('data-l', String(i)));
    const layers = [];
    marks.forEach(([, ink], i) => { const last = layers[layers.length - 1]; if (last && !ink && !last.ink) last.ids.push(i); else layers.push({ ink, ids: [i] }); });
    for (const L of layers) { const r = a.cloneNode(true); for (const el of [...r.querySelectorAll('[data-l]')]) if (!L.ids.includes(+el.getAttribute('data-l'))) el.remove(); L.text = ser.serializeToString(r); }
    let x = null; if (extra) { const b = doc.documentElement.cloneNode(true); const s2 = b.querySelector('#sprite'); if (s2) s2.remove(); x = ser.serializeToString(b); }
    propSrc.set(url, { layers, extra: x, over });
    dirtyAll();
  });
  return null;
}
const mk = (px) => { const c = document.createElement('canvas'); c.width = c.height = px; return c; };
function rasterSvg(text, px) {
  return new Promise((resolve) => {
    const sized = text.replace(/<svg([^>]*?)\swidth="[^"]*"/, '<svg$1').replace(/<svg([^>]*?)\sheight="[^"]*"/, '<svg$1').replace('<svg', `<svg width="${px}" height="${px}"`);
    const img = new Image(), u = URL.createObjectURL(new Blob([sized], { type: 'image/svg+xml' }));
    img.onload = () => { const c = mk(px); c.getContext('2d').drawImage(img, 0, 0, px, px); URL.revokeObjectURL(u); resolve(c); };
    img.onerror = () => { URL.revokeObjectURL(u); resolve(null); };
    img.src = u;
  });
}
function ownDom(c) { try { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height), m = domOf(d.data, c.width); return m ? inkRGB(m[0], m[1], m[2]) : INK; } catch { return INK; } }
function inkProp(layers, px, line) {
  const pad = Math.ceil(line) + 2, c = mk(px + pad * 2), g = c.getContext('2d');
  for (const L of layers) {
    if (L.ink && line > 0) {
      const p = mk(px + pad * 2), pg = p.getContext('2d'); pg.drawImage(L.c, pad, pad);
      try { const d = pg.getImageData(0, 0, p.width, p.height), q = d.data; for (let i = 3; i < q.length; i += 4) q[i] = Math.max(0, Math.min(255, (q[i] - 110) * 3)); pg.putImageData(d, 0, 0); } catch {}
      g.drawImage(!OLCOL.own ? growInk(p, line, INK) : OLCOL.how === 'pixel' ? growOwn(p, line) : growInk(p, line, ownDom(p)), 0, 0);
    }
    g.drawImage(L.c, pad, pad);
  }
  return { c, pad };
}
function propImg(url, px, linePx) { // { img, pad, size, extra, over, exact } or null
  const src = propText(url); if (!src) return null;
  const size = Math.max(16, Math.min(1024, Math.ceil(px / 16) * 16));
  const line = OUTLINES ? Math.round((linePx > 0 ? linePx * size / px : size * 6 / 220) * 4) / 4 : 0;
  const key = url + ':' + size + ':' + line;
  let e = propImgs.get(key);
  if (!e) {
    e = { ready: false }; propImgs.set(key, e);
    Promise.all([Promise.all(src.layers.map((L) => rasterSvg(L.text, size))), src.extra ? rasterSvg(src.extra, size) : null]).then(([ms, x]) => {
      if (ms.some((m) => !m)) return;
      const k = inkProp(ms.map((m, i) => ({ c: m, ink: src.layers[i].ink })), size, line);
      Object.assign(e, { img: k.c, pad: k.pad, size, extra: x, over: src.over, ready: true }); dirtyAll();
    });
  }
  if (e.ready) return { ...e, exact: true };
  for (const [k, o] of propImgs) if (o.ready && k.startsWith(url + ':')) return { ...o, exact: false };
  return null;
}

// ---------------------------------------------------------------- the game's shadow: discs merged in a layer, laid at 0.36
const SHADOW_A = 0.36;
let discImg = null;
function disc() {
  if (discImg) return discImg;
  const c = mk(64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgb(43,34,48)'); gr.addColorStop(0.6, 'rgb(43,34,48)'); gr.addColorStop(1, 'rgba(43,34,48,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (discImg = c);
}
let shC = null;
function shadowLayer(ctx, discs) { // discs: [x, y, r] in device px
  if (!discs.length) return;
  const W = ctx.canvas.width, H = ctx.canvas.height;
  if (!shC) shC = document.createElement('canvas');
  if (shC.width < W || shC.height < H) { shC.width = Math.max(shC.width, W); shC.height = Math.max(shC.height, H); }
  const g = shC.getContext('2d'); g.clearRect(0, 0, W, H);
  const im = disc(); for (const [x, y, r] of discs) g.drawImage(im, x - r, y - r, r * 2, r * 2);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = SHADOW_A; ctx.drawImage(shC, 0, 0, W, H, 0, 0, W, H); ctx.restore();
}
const fakeDefs = new Map();
function unitShadowR(url, sizeU) { // render.js shadowSize for a body drawn from art (headR 54, as the lanes' previews), with shadowfit.js's rule
  let d = fakeDefs.get(url); if (!d) { d = { def: { art: url } }; fakeDefs.set(url, d); }
  const hr = 54, vr = sizeU * hr / 220;
  return vr * 1.75 * shadowFit(d, hr);
}

// ---------------------------------------------------------------- motion
const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
const pulse = (t, a, b, c, d) => (t < a ? 0 : t < b ? ease((t - a) / (b - a)) : t < c ? 1 : t < d ? 1 - ease((t - c) / (d - c)) : 0);
const rot = (x, y, a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };
// the body's wander: a slow turning to and fro (what makes a trailing tail swing)
const wander = (t, amp) => amp * (0.62 * Math.sin(t * 0.9) + 0.38 * Math.sin(t * 2.1 + 1.3));
// A spring chain (render.js drawTail's springs) for tail parts laid straight back, root first, each with its pivot at its
// root joint. The joints live in the view's frame (SVG units about 100,100), where the body is turned by phi; each part's
// pose (in the body's frame) turns it to its link and moves its pivot onto the joint before it.
function chainPose(a, url, ids, phi, dt, k = 1) {
  const P = ids.map((id) => partPivot(url, id)); if (P.some((p) => !p)) return {};
  let st = a.chains[ids[0]];
  const n = ids.length, J = P.slice(); // rest joints: each pivot, then the tip one link on
  const last = n > 1 ? [P[n - 1][0] - P[n - 2][0], P[n - 1][1] - P[n - 2][1]] : [0, -38];
  J.push([P[n - 1][0] + last[0] * 0.9, P[n - 1][1] + last[1] * 0.9]);
  const Ls = ids.map((_, i) => Math.hypot(J[i + 1][0] - J[i][0], J[i + 1][1] - J[i][1]));
  const W = (p) => { const [x, y] = rot(p[0] - 100, p[1] - 100, phi); return [x + 100, y + 100]; };
  if (!st) { st = a.chains[ids[0]] = { pts: J.slice(1).map((p) => ({ x: W(p)[0], y: W(p)[1], vx: 0, vy: 0 })) }; }
  const steps = Math.max(1, Math.ceil(dt / (1 / 60))), h = dt / steps, KS = 55 * k, DS = 8;
  const root = W(J[0]), d0 = rot(J[1][0] - J[0][0], J[1][1] - J[0][1], phi), L0 = Math.hypot(...d0);
  for (let s = 0; s < steps; s++) {
    let px = root[0], py = root[1], dx = d0[0] / L0, dy = d0[1] / L0;
    for (let i = 0; i < n; i++) {
      const p = st.pts[i], rx = px + dx * Ls[i], ry = py + dy * Ls[i];
      p.vx += (rx - p.x) * KS * h; p.vy += (ry - p.y) * KS * h;
      const damp = Math.exp(-h * DS); p.vx *= damp; p.vy *= damp; p.x += p.vx * h; p.y += p.vy * h;
      const ex = p.x - px, ey = p.y - py, L = Math.hypot(ex, ey) || 1; p.x = px + ex / L * Ls[i]; p.y = py + ey / L * Ls[i];
      dx = ex / L; dy = ey / L; px = p.x; py = p.y;
    }
  }
  const out = {}; let jx = root[0], jy = root[1];
  for (let i = 0; i < n; i++) {
    const p = st.pts[i], [bx, by] = rot(jx - 100, jy - 100, -phi), [sx, sy] = rot(p.x - jx, p.y - jy, -phi);
    const r = Math.atan2(sy, sx) - Math.atan2(J[i + 1][1] - J[i][1], J[i + 1][0] - J[i][0]);
    out[ids[i]] = { r, dx: bx + 100 - P[i][0], dy: by + 100 - P[i][1] };
    jx = p.x; jy = p.y;
  }
  return out;
}
// the scorpion's strike (tools/r25-beasts/page.html ANIM.strike, kept as the beasts lane made it): an idle sway, then the
// tail rears up over the back, the sting stabs past the head, and it settles; the pincers snip meanwhile
const STRIKE_T = 3.4;
function strikePose(url, t) {
  const ids = TAIL(6).chain, P = ids.map((id) => partPivot(url, id)); if (P.some((p) => !p)) return {};
  const n = ids.length, sw = 0.08 * Math.sin(t * 3), rear = pulse(t, 0.7, 1.3, 2.5, 3.0), stab = pulse(t, 1.6, 1.72, 1.95, 2.3);
  const PIT = [1.35, 2.05, 2.45, 2.75, 3.0, 3.35], STAB = [0, -0.1, -0.25, -0.4, -0.5, -0.35];
  const out = {}; let jx = P[0][0], jy = P[0][1];
  for (let i = 0; i < n; i++) { const p = rear * PIT[i] + stab * STAB[i], c = Math.cos(p), r = (c < 0 ? Math.PI : 0) + sw * (1 - rear);
    out[ids[i]] = { r, dx: jx - P[i][0], dy: jy - P[i][1] };
    if (i + 1 < n) { const vx = P[i + 1][0] - P[i][0], vy = (P[i + 1][1] - P[i][1]) * c, cs = Math.cos(sw * (1 - rear)), sn = Math.sin(sw * (1 - rear)); jx += vx * cs - vy * sn; jy += vx * sn + vy * cs; } }
  const k = Math.sin(t * 6) * 0.18 * pulse(t, 0.3, 0.6, 3.0, 3.35);
  out['arm-l'] = { r: k }; out['arm-r'] = { r: -k };
  if (t > 1.0 && t < 2.8) out.over = ids;
  return out;
}
// the centipede: a wave running from the head down the body (each part turned about its own front joint, placed on the
// end of the part before), the whole kept centred
const CENTI = ['head', 'seg-1', 'seg-2', 'seg-3', 'seg-4', 'seg-5', 'seg-6', 'tail'];
function crawlPose(url, t) {
  const P = CENTI.map((id) => partPivot(url, id)); if (P.some((p) => !p)) return {};
  const th = CENTI.map((_, i) => 0.42 * Math.sin(t * 4.2 - i * 0.8));
  const pos = [P[0].slice()];
  for (let i = 1; i < P.length; i++) { const [vx, vy] = rot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], th[i - 1]); pos.push([pos[i - 1][0] + vx, pos[i - 1][1] + vy]); }
  let mx = 0, my = 0; for (let i = 0; i < P.length; i++) { mx += pos[i][0] - P[i][0]; my += pos[i][1] - P[i][1]; } mx /= P.length; my /= P.length;
  const out = {}; CENTI.forEach((id, i) => { out[id] = { r: th[i], dx: pos[i][0] - P[i][0] - mx, dy: pos[i][1] - P[i][1] - my }; });
  return out;
}
const TOAD_T = 3.6;
// The pose (and art) of a piece at its own time t: { url, pose, phi (the body's turn) }
function poseOf(a, t, dt) {
  const p = a.piece, an = p.anim || {}, out = { url: a.url, pose: {}, phi: 0 };
  if (!S.move) return out;
  if (p.toad) {
    const tt = t % TOAD_T, open = tt > 1.3 && tt < 2.55;
    if (open) { out.url = B + 'toad-open.svg'; out.pose['front-tongue'] = { dy: 95 * pulse(tt, 1.45, 1.62, 1.9, 2.3) }; }
    return out;
  }
  if (p.strike) { out.pose = strikePose(a.url, t % STRIKE_T); return out; }
  if (p.crawl) { out.pose = crawlPose(a.url, t); return out; }
  if (an.chain) { out.phi = wander(t, a.wanderAmp); Object.assign(out.pose, chainPose(a, a.url, an.chain, out.phi, dt, an.k || 1)); }
  if (an.sway) for (const id of an.sway) out.pose[id] = { r: (an.amp || 0.09) * Math.sin(t * 1.4 + 0.7) };
  if (an.flap) { // seen from above a wingbeat is the wing folding in toward the body and out again, swept back a little
    const f = 0.5 + 0.5 * Math.sin(t * (an.speed || 8)), sx = 1 - an.flap * f, r = an.flap * 0.5 * f;
    out.pose['wing-l'] = { r: -r, sx }; out.pose['wing-r'] = { r, sx }; }
  if (an.flutter) out.pose[an.flutter] = { sx: 1 - 0.28 * (0.5 + 0.5 * Math.sin(t * 26)) };
  return out;
}
const moves = (p) => !!(p.anim || p.toad || p.strike || p.crawl);

// ---------------------------------------------------------------- views: a canvas, its actors, one loop for all
// an actor: { piece, url, x, y (CSS px in the view), ppu (CSS px per room unit), deg (its facing: 0 = the file's, front
// down the screen), wanderAmp, phase, chains }
const views = new Set();
let dirty = true; const dirtyAll = () => { dirty = true; for (const v of views) v.dirty = true; };
function makeView(canvas, w, h, actors, o = {}) {
  canvas.width = Math.round(w * DPR); canvas.height = Math.round(h * DPR); canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
  const v = { canvas, ctx: canvas.getContext('2d'), w, h, actors, grid: o.grid || null, fill: o.fill !== false, visible: !o.lazy, main: !!o.lazy, dirty: true, t0: performance.now() };
  views.add(v);
  if (o.lazy) io.observe(canvas);
  canvas._view = v;
  return v;
}
const io = new IntersectionObserver((es) => { for (const e of es) { const v = e.target._view; if (v) { v.visible = e.isIntersecting; if (v.visible) v.dirty = true; } } }, { rootMargin: '120px' });
function actor(piece, x, y, ppu, o = {}) {
  return { piece, url: o.url || piece.url, x, y, ppu, deg: o.deg || 0, wanderAmp: o.wander ?? 0.3, phase: o.phase ?? Math.random() * 20, chains: {} };
}
function drawView(v, T, dt) {
  const g = v.ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, v.canvas.width, v.canvas.height);
  if (v.fill) { g.fillStyle = FLOOR(); g.fillRect(0, 0, v.canvas.width, v.canvas.height); }
  if (v.grid) { // the floor's 80-unit cells, lined up with v.grid.ox, oy (CSS px)
    const c = CELL * v.grid.ppu * DPR; g.strokeStyle = GRIDC(); g.lineWidth = Math.max(1, DPR * 0.75); g.beginPath();
    for (let x = (v.grid.ox * DPR) % c; x < v.canvas.width; x += c) { g.moveTo(x, 0); g.lineTo(x, v.canvas.height); }
    for (let y = (v.grid.oy * DPR) % c; y < v.canvas.height; y += c) { g.moveTo(0, y); g.lineTo(v.canvas.width, y); }
    g.stroke();
  }
  let ok = true; const shadows = [], jobs = [];
  for (const a of v.actors) {
    const p = a.piece, s = a.ppu * DPR; // device px per room unit
    if (p.prop) { // a prop, or the fallen row (a cell each, laid across)
      const pr = p.prop, box = 86.4, list = p.row ? p.row.map((u, i) => [u, (i - (p.row.length - 1) / 2) * CELL, PIECES.find((q) => q.url === u)]) : [[a.url, 0, p]];
      for (const [u, ox, q] of list) {
        const qp = (q && q.prop) || pr, cx = a.x * DPR + ox * s, cy = a.y * DPR;
        if (!qp.flat) { if (qp.sh) for (const [dx, dy, r] of qp.sh) shadows.push([cx + dx * s, cy + dy * s, r * 1.45 * s]); else shadows.push([cx, cy, (qp.r || 30) * 1.45 * s]); }
        jobs.push(() => {
          const e = propImg(u, box * a.ppu * DPR * qp.sc, OUTLINE * a.ppu * DPR); if (!e) { ok = false; return; } if (!e.exact) ok = false;
          const B2 = box * qp.sc * s, pu = e.pad / e.size * B2;
          g.save(); g.translate(cx, cy);
          if (!e.over && e.extra) g.drawImage(e.extra, -B2 / 2, -B2 / 2, B2, B2);
          g.drawImage(e.img, -B2 / 2 - pu, -B2 / 2 - pu, B2 + pu * 2, B2 + pu * 2);
          if (e.over && e.extra) g.drawImage(e.extra, -B2 / 2, -B2 / 2, B2, B2);
          g.restore();
          if (S.fx && q && q.fx) fxAt(g, a, q, u, cx, cy, s, qp.sc * 86.4, 0, T);
        });
      }
      continue;
    }
    const t = (T + a.phase), st = poseOf(a, t, dt), url = st.url;
    if (!url) { ok = false; continue; }
    const [set, exact] = rigOf(url, p.sizeU, a.ppu); if (!set) { ok = false; continue; } if (!exact) ok = false;
    if (st.url !== a.url) rigOf(a.url, p.sizeU, a.ppu); // (the toad: keep its closed rig warm)
    const cx = a.x * DPR, cy = a.y * DPR, ang = a.deg * Math.PI / 180 + st.phi;
    shadows.push([cx, cy, unitShadowR(a.url, p.sizeU) * s]);
    jobs.push(() => {
      const k = p.sizeU * s / 220;
      const put = (S2, pose) => { g.save(); g.translate(cx, cy); g.rotate(ang); g.scale(k, k); g.translate(-100, -100); paintRig(g, S2, pose, 'normal'); g.restore(); };
      if (st.pose.over) { // a part raised over the body (the scorpion's tail) is inked on its own, over the rest
        const ov = new Set(st.pose.over), pose = { ...st.pose }; delete pose.over;
        put({ ...set, layers: set.layers.filter((L) => !ov.has(L.id)) }, pose); put({ ...set, layers: set.layers.filter((L) => ov.has(L.id)) }, pose);
      } else put(set, st.pose);
      if (S.fx && p.fx || S.fx && p.fxFolk) fxAt(g, a, p, url, cx, cy, s, p.sizeU, ang, T, st.pose);
    });
  }
  shadowLayer(g, shadows);
  for (const j of jobs) j();
  v.dirty = !ok;
}
// effects at a piece's anchors (fx-touch.js drawTouch, in room units about the figure's middle)
function fxAt(g, a, p, url, cx, cy, s, sizeU, ang, T, pose = {}) {
  const list = anchorsOf(p, url); if (!list) return;
  g.save(); g.setTransform(s, 0, 0, s, cx, cy);
  for (const an of list) {
    const q = an.part && pose[an.part], map = q ? (pt) => { const L = partPivot(url, an.part) || [100, 100], [x, y] = rot(pt[0] - L[0], pt[1] - L[1], q.r || 0); return [L[0] + (q.dx || 0) + x, L[1] + (q.dy || 0) + y]; } : null;
    drawTouch(g, { anchor: { point: an.point, r: an.r, idle: an.idle }, x: 0, y: 0, face: ang + Math.PI / 2, sizeU, scale: 1, T: T + a.phase, seed: 3, map });
  }
  g.restore();
}
const detailOpen = () => document.getElementById('detail').classList.contains('open');
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  frame(now / 1000, dt);
  if (!MANUAL) requestAnimationFrame(loop);
}
// ?clock=manual (the film tool): no loop of its own; ZOO.step(dt) draws one frame dt seconds on
const MANUAL = Q.get('clock') === 'manual';
let clockT = 0;
const PERF = { n: 0, ms: 0, views: 0 };
function frame(T, dt) {
  const t0 = performance.now();
  for (const v of views) {
    if (!v.canvas.isConnected) { views.delete(v); io.unobserve(v.canvas); continue; }
    if (!v.visible || (v.main && detailOpen())) continue;
    const live = S.move && v.actors.some((a) => moves(a.piece)) || S.fx && v.actors.some((a) => a.piece.fx || a.piece.fxFolk);
    if (live || v.dirty) { drawView(v, T, dt); PERF.views++; }
  }
  PERF.n++; PERF.ms += performance.now() - t0;
}

// ---------------------------------------------------------------- the grid
const $ = (s, el = document) => el.querySelector(s);
const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); for (const c of kids) if (c != null) e.append(c); return e; };
const footU = (p) => (p.row ? p.row.length * CELL + 30 : p.prop ? Math.max(86.4 * p.prop.sc, p.prop.cells[0] * CELL) * 1.08 : Math.max(p.sizeU * 1.18, 70));
const hasMoves = (p) => (p.toad ? 'tongue' : p.strike ? 'strike' : p.crawl ? 'crawl' : p.anim && p.anim.chain ? 'tail' : p.anim && (p.anim.flap || p.anim.flutter) ? 'wings' : p.anim ? 'sway' : '');
function buildGrid() {
  const main = $('#main'), nav = $('#fams'); main.textContent = ''; nav.textContent = '';
  const ppu = GAME();
  for (const [fam, title] of FAMS) {
    const ps = PIECES.filter((p) => p.fam === fam);
    nav.append(h('a', { href: '#f-' + fam, onclick: (e) => { e.preventDefault(); document.getElementById('f-' + fam).scrollIntoView({ behavior: 'smooth' }); } }, title));
    const sec = h('section', { id: 'f-' + fam }, h('h2', {}, title + ' ', h('small', {}, String(ps.length))));
    let grid = null, sub = null;
    for (const p of ps) {
      if (p.sub !== sub || !grid) { sub = p.sub; if (sub) sec.append(h('h3', {}, sub === 'dungeon' ? 'Dungeon props' : 'Natural props')); grid = h('div', { class: 'grid' }); sec.append(grid); }
      const u = footU(p), wpx = Math.max(76, Math.ceil(u * ppu)), hpx = Math.max(60, Math.ceil((p.row ? CELL * 1.3 : u) * ppu));
      const c = h('canvas'), mv = [hasMoves(p), p.golem ? 'builder' : p.vars ? 'versions' : ''].filter(Boolean).join(' · ');
      const t = h('div', { class: 'tile', style: `width:${wpx + 4}px`, onclick: () => { location.hash = p.id; } }, c, h('span', {}, p.name, mv ? h('b', {}, ' · ' + mv) : null));
      grid.append(t);
      makeView(c, wpx, hpx, [actor(p, wpx / 2, hpx / 2, ppu, { url: p.golem ? A + 'iron-golem.svg' : p.url })], { lazy: true });
    }
    main.append(sec);
  }
}

// ---------------------------------------------------------------- one piece, large
function openDetail(id) {
  const p = PIECES.find((q) => q.id === id), D = $('#detail');
  if (!p) { D.classList.remove('open'); D.textContent = ''; document.body.style.overflow = ''; for (const v of views) v.dirty = true; return; }
  D.textContent = ''; D.classList.add('open'); document.body.style.overflow = 'hidden'; D.scrollTop = 0;
  const W = Math.min(window.innerWidth, 600) - 16, ppu = GAME();
  const cells = p.prop ? p.prop.cells : null;
  const sizeTxt = p.prop ? `${cells[0]}×${cells[1]} cell${cells[0] * cells[1] > 1 ? 's' : ''}` : `${(p.sizeU / CELL).toFixed(2)} cells across (a hero ${(hero.sizeU / CELL).toFixed(2)})`;
  D.append(h('div', { class: 'top' }, h('button', { onclick: () => (history.length > 1 ? history.back() : (location.hash = '')) }, '‹ Zoo'),
    h('h2', {}, p.name, h('small', {}, FAMS.find((f) => f[0] === p.fam)[1] + (p.sub ? ' · ' + p.sub : '') + ' · ' + sizeTxt))));
  const cur = { url: p.golem ? A + 'iron-golem.svg' : p.url, head: 'dome', left: 'fist', right: 'fist' };
  const all = [], vs = [];
  const artNote = h('code', {}, ''); const setUrl = (u) => { cur.url = u; artNote.textContent = u.startsWith('blob:') ? `r25-arcane/iron-golem/ iron-head-${cur.head} + iron-hands-${cur.left} (left) + iron-hands-${cur.right} (right), put together here` : u.replace('art/r25/', ''); for (const a of all) if (a.piece === p) { a.url = u; a.chains = {}; } for (const v of vs) v.dirty = true; };
  // the large view: the 220 box about 58% of the width (room for a tongue, a raised tail), a prop's box about 82%
  const big = h('canvas', { class: 'stage' });
  const bigU = p.row ? p.row.length * CELL * 1.05 : p.prop ? Math.max(86.4 * p.prop.sc, cells[0] * CELL) / 0.82 : p.sizeU / (p.toad || p.strike ? 0.56 : 0.66);
  const bppu = W / bigU, bh = p.row ? Math.round(CELL * 1.6 * bppu) : W;
  const bigA = actor(p, W / 2, bh / 2 + (p.toad ? -W * 0.1 : 0), bppu, { wander: 0.35, phase: 0, url: cur.url }); all.push(bigA);
  vs.push(makeView(big, W, bh, [bigA], { grid: p.prop ? { ppu: bppu, ox: W / 2 - (cells[0] % 2 ? CELL / 2 : 0) * bppu, oy: bh / 2 - (cells[1] % 2 ? CELL / 2 : 0) * bppu } : null }));
  D.append(big);
  const pick = h('div'); D.append(pick);
  // game size beside a hero, on the floor's cells: the hero in a cell, one cell between, then the piece (a prop on its cells)
  const n = p.prop ? cells[0] : Math.max(1, Math.ceil(p.sizeU / CELL - 0.15)), rows = p.prop ? cells[1] : Math.max(1, Math.ceil(p.sizeU / CELL - 0.15));
  const even = rows % 2 === 0, gh = Math.round((rows + 1.4) * CELL * ppu), cy = gh / 2 - (even ? CELL / 2 * ppu : 0);
  const left = Math.max(6, (W - (2 + n + 0.6) * CELL * ppu) / 2), hx = left + CELL / 2 * ppu;
  const pcx = hx + (1.5 + n / 2) * CELL * ppu, pcy = cy + (even ? CELL / 2 * ppu : 0);
  const gc = h('canvas', { class: 'stage' });
  const heroP = { id: 'hero', name: hero.name, url: hero.url, sizeU: hero.sizeU };
  const gameA = actor(p, p.row ? hx + (1.5 + n / 2) * CELL * ppu : pcx, pcy, ppu, { phase: 0, url: cur.url }); all.push(gameA);
  vs.push(makeView(gc, W, gh, [actor(heroP, hx, cy, ppu, { phase: 0 }), gameA], { grid: { ppu, ox: hx - CELL / 2 * ppu, oy: cy - CELL / 2 * ppu } }));
  D.append(h('div', { class: 'lbl' }, h('b', {}, 'Game size'), ` (the game's zoom on this screen) beside the ${hero.name}; the lines are the floor's cells`), gc);
  // four facings at game size (figures turn; props stand as drawn)
  if (!p.prop) {
    const fw = Math.floor((W - 18) / 4), fu = Math.max(p.sizeU * 1.25, 70), fp = Math.min(ppu, fw / fu), fh = Math.round(fu * fp);
    const row = h('div', { class: 'facings' });
    [[0, 'facing down'], [90, 'facing left'], [180, 'facing up'], [-90, 'facing right']].forEach(([deg, l]) => {
      const c = h('canvas'), a = actor(p, fw / 2, fh / 2, fp, { deg, wander: 0.2, phase: deg / 37, url: cur.url }); all.push(a);
      vs.push(makeView(c, fw, fh, [a], { fill: false })); row.append(h('div', {}, c, h('span', {}, l)));
    });
    D.append(h('div', { class: 'lbl' }, h('b', {}, 'Four facings'), fp < ppu * 0.99 ? ' (a little under game size, to fit)' : ' at game size'), row);
  }
  // pickers (under the large view)
  if (p.vars) {
    const row = h('div', { class: 'chips' });
    p.vars.forEach((vv, i) => { const b = h('button', { class: i ? '' : 'on', onclick: () => { [...row.children].forEach((x) => x.classList.remove('on')); b.classList.add('on'); setUrl(vv.url); } }, vv.label); row.append(b); });
    pick.append(h('div', { class: 'lbl' }, 'Pick a version'), row);
  }
  if (p.golem) {
    pick.append(h('div', { class: 'lbl' }, h('b', {}, 'Build it'), ': a head and each hand (3 × 7 × 7 = 147 golems)'));
    const want = () => { const u = golemUrl(cur.head, cur.left, cur.right); if (u) setUrl(u); else setTimeout(want, 50); };
    for (const [key, label, opts] of [['head', 'Head', G_HEADS], ['left', 'Left hand', G_HANDS], ['right', 'Right hand', G_HANDS]]) {
      const row = h('div', { class: 'chips' }, h('span', { class: 'k' }, label));
      for (const o of opts) { const b = h('button', { class: cur[key] === o ? 'on' : '', onclick: () => { cur[key] = o; [...row.querySelectorAll('button')].forEach((x) => x.classList.toggle('on', x === b)); want(); } }, o); row.append(b); }
      pick.append(row);
    }
    want();
  }
  const mv = hasMoves(p);
  const notes = {
    tail: 'Tail parts trail on a spring chain while the body turns to and fro (in a fight the unit\'s own turning would drive it).',
    tongue: 'Closed, then the open-mouth art with its tongue part shot straight out and back.',
    strike: 'The beasts lane\'s test strike: the tail rears over the back and stabs past the head; raised, it gets its own outline. The pincers snip.',
    crawl: 'A wave runs down the head, the six identical middle pieces and the tail end.',
    wings: 'The wings are their own parts.', sway: 'Its back part sways (a cape, hair, tentacles, streamers, a short tail).',
  };
  if (mv) D.append(h('p', { class: 'note' }, h('b', {}, 'Moving parts: '), notes[mv]));
  if (p.fx || p.fxFolk) D.append(h('p', { class: 'note' }, h('b', {}, 'Effects: '), 'drawn over the sprite by fx-touch.js at the art\'s effect anchors (data-fx); nothing glows in the art itself.'));
  artNote.textContent = p.row ? 'r25-props-dungeon/pillar-fallen-start, -mid ×3, -end' : p.golem ? 'r25-arcane/iron-golem/ (head and hand files, put together here)' : p.url.replace('art/r25/', '');
  D.append(h('p', { class: 'note' }, 'Art: ', artNote));
}
window.addEventListener('hashchange', () => openDetail(decodeURIComponent(location.hash.slice(1))));

// ---------------------------------------------------------------- the bar
function bar() {
  const set = (id, on) => $(id).classList.toggle('on', on);
  set('#bMove', S.move); set('#bFx', S.fx); set('#bFloor', S.light); document.body.classList.toggle('light', S.light);
  $('#bMove').onclick = () => { S.move = !S.move; set('#bMove', S.move); dirtyAll(); };
  $('#bFx').onclick = () => { S.fx = !S.fx; set('#bFx', S.fx); dirtyAll(); };
  $('#bFloor').onclick = () => { S.light = !S.light; set('#bFloor', S.light); document.body.classList.toggle('light', S.light); dirtyAll(); };
}

bar();
buildGrid();
if (location.hash.length > 1) openDetail(decodeURIComponent(location.hash.slice(1)));
if (!MANUAL) requestAnimationFrame(loop);
// for the checks (tools/zoo25/shots.mjs): every piece's id, and whether everything on screen is drawn at its right size
window.ZOO = { ids: PIECES.map((p) => p.id), settled: () => ![...views].some((v) => v.visible && v.dirty && !(v.main && detailOpen())), golemUrl, S, dirtyAll,
  perf: PERF, dbg: () => [...views].filter((v) => v.visible && !(v.main && detailOpen())).map((v) => v.actors.map((a) => a.piece.id).join('+') + (v.dirty ? ' DIRTY' : '')), step: (dt) => { clockT += dt; frame(clockT, dt); }, set: (k, v) => { S[k] = v; dirtyAll(); } };
