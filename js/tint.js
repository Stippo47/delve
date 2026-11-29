// Round 20 (lane tint20): a hero's own colours. The designer: "being able change the colour of any hero. Hair, skin,
// primary equipment colour and secondary equipment colour. For equipment the brightness value should stay pretty
// constant. A dark purple hood can turn into a dark red or green cloak but not a bright white yellow. Pure blacks and
// whites can be tinted slightly so you can get off faint pink or yellow or blue from white, the overall brightness
// should stay similar."
//
// Four channels per hero: hair, skin, pri (primary equipment), sec (secondary equipment). Which of an art file's
// colours belong to which channel is data, js/tint-map.js (written by tools/tint20/build-map.mjs from each SVG's fills,
// grouped by colour and where they are, then checked by hand: tools/tint20/overrides.json). Every colour the map
// doesn't name (metal, eyes, gold trim, wood, the ink) is left as it is.
//
// How a colour is turned (all in OKLab / OKLCH, so "lightness" is what the eye sees):
//   each channel has an anchor (its main colour, by area). A choice says what the anchor becomes; every other colour of
//   the channel keeps its offset from the anchor, so the shading steps (light top, dark side, a darker fold) stay.
//   pri / sec (equipment): lightness is never changed. Only hue and chroma: hue = the new hue + the colour's own offset
//     from the anchor's hue; chroma = the colour's chroma x (new chroma / the anchor's). A near-black or near-white
//     colour (L under 0.3 or over 0.9) never takes more chroma than a faint tint (FAINT) unless it had it already, and a
//     channel whose anchor is near-black or near-white (a white robe, a black hood) only ever takes a faint tint.
//   hair: lightness moves too (blonde from black): the anchor goes to the new lightness, the darker steps scale toward
//     black and the lighter ones toward white with it, so their order and spacing hold. Hue and chroma as above.
//   skin: the round 19 folk way (js/folk.js skinDefs): every skin shade is the anchor times its own per-channel ratio, so
//     a hero's face, ears and fists in "Deep" are the very shades a Deep villager has.
//
// A choice (save.heroes[id].tint, or a unit's u.tint from a scenario):
//   { hair: 'blonde' | '#rrggbb', skin: 'deep' | '#rrggbb', pri: 'red' | '#rrggbb' | { h, c }, sec: ... }
//   equipment names (EQUIP_HUES) or a hex: only its hue and chroma are used, never its lightness. { h: degrees, c:
//   chroma } is what the picker saves. Anything left out stays as drawn.
// The art address of a tinted hero is its file + '#t=' + a short key (tintKey), so each colourway is its own cached rig
// in parts.js (split and rasterised once per size, then free every frame) and its own portrait in sprites.js.
import { TINT_MAP } from './tint-map.js';
import { SKINS, HAIR_COLOURS } from './folk.js';

// ---------------------------------------------------------------- OKLab
const toLin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const toSrgb = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055) * 255;
export function rgb2lab(r, g, b) {
  const R = toLin(r), G = toLin(g), B = toLin(b);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function lab2lin(L, a, b) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}
export function rgb2lch(r, g, b) { const [L, a, bb] = rgb2lab(r, g, b); const C = Math.hypot(a, bb); let H = Math.atan2(bb, a) * 180 / Math.PI; if (H < 0) H += 360; return [L, C, H]; }
// OKLCH -> sRGB 0-255, the chroma cut back (hue and lightness kept) until it fits
export function lch2rgb(L, C, H) {
  const h = H * Math.PI / 180, ca = Math.cos(h), sa = Math.sin(h);
  const fits = (c) => { const v = lab2lin(L, c * ca, c * sa); return v.every((x) => x >= -0.0005 && x <= 1.0005) ? v : null; };
  let v = fits(C);
  if (!v) { let lo = 0, hi = C; for (let i = 0; i < 16; i++) { const mid = (lo + hi) / 2; if (fits(mid)) lo = mid; else hi = mid; } v = fits(lo) || lab2lin(L, 0, 0); }
  return v.map((x) => Math.max(0, Math.min(255, Math.round(toSrgb(Math.max(0, Math.min(1, x)))))));
}
const hex2 = (n) => n.toString(16).padStart(2, '0').toUpperCase();
export const rgbHex = ([r, g, b]) => '#' + hex2(r) + hex2(g) + hex2(b);
export function hexRgb(h) { let x = String(h).replace('#', ''); if (x.length === 3) x = [...x].map((c) => c + c).join(''); const n = parseInt(x.slice(0, 6), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
export const hexLch = (h) => rgb2lch(...hexRgb(h));
export const lchHex = (L, C, H) => rgbHex(lch2rgb(L, C, H));

// ---------------------------------------------------------------- the rules' numbers
export const FAINT = 0.032;          // the most chroma a near-black or near-white may take: a faint pink, cream, sky...
export const DARK_L = 0.3, LIGHT_L = 0.9;           // near-black / near-white, per colour
export const ANCHOR_DARK = 0.32, ANCHOR_LIGHT = 0.86; // a channel whose main colour is this dark or light: faint tints only
const NEUTRAL_C = 0.025;              // an anchor greyer than this has no hue worth keeping: the new hue is taken whole
export const faintOnly = (anchorHex) => { const [L] = hexLch(anchorHex); return L < ANCHOR_DARK || L > ANCHOR_LIGHT; };

// Named equipment colours (OKLCH hues; chroma comes from the hero's own anchor, so a dull cloak stays dull).
export const EQUIP_HUES = { red: 25, rust: 45, orange: 60, gold: 88, olive: 115, green: 145, teal: 185, sky: 225, blue: 262, violet: 295, plum: 325, rose: 355 };
// Hair: the folk colours (natural) and a few dyes, at the lightness they show at.
export const HAIR_DYES = { crimson: { name: 'Crimson', c: '#B03A3A' }, pink: { name: 'Pink', c: '#E08AB0' }, violet: { name: 'Violet', c: '#7A5AA8' },
  blue: { name: 'Blue', c: '#4E74B8' }, teal: { name: 'Teal', c: '#3F9A94' }, green: { name: 'Green', c: '#5E9A48' } };
export const HAIRS = { ...HAIR_COLOURS, ...HAIR_DYES };
// Skin: the folk skins (seven natural, moss, slate, ash, ember) and one grey.
export const SKIN_TONES = { ...SKINS, grey: { name: 'Grey', c: '#B4B2AE', fantasy: true } };

// ---------------------------------------------------------------- a choice, tidied
// -> { hair: hex | null, skin: hex | null, pri: { h, c } | null, sec: { h, c } | null }; c null: the anchor's own chroma
function equipOf(v) {
  if (v == null || v === '' || v === false) return null;
  if (typeof v === 'object' && isFinite(v.h)) return { h: ((+v.h % 360) + 360) % 360, c: v.c != null && isFinite(v.c) ? Math.max(0, Math.min(0.3, +v.c)) : null };
  if (typeof v === 'string' && EQUIP_HUES[v] != null) return { h: EQUIP_HUES[v], c: null };
  if (typeof v === 'string' && (v === 'grey' || v === 'plain')) return { h: 0, c: 0 };
  if (typeof v === 'string' && /^#?[0-9a-f]{6}$/i.test(v)) { const [, C, H] = hexLch(v); return { h: H, c: C }; }
  return null;
}
const hexOf = (v, table) => (typeof v === 'string' ? (table[v] ? table[v].c : /^#?[0-9a-f]{6}$/i.test(v) ? (v[0] === '#' ? v : '#' + v).toUpperCase() : null) : null);
export function cleanTint(t) {
  if (!t || typeof t !== 'object') { if (typeof t === 'string' && t) return cleanTint({ pri: t, sec: t }); return null; }
  const o = { hair: hexOf(t.hair, HAIRS), skin: hexOf(t.skin, SKIN_TONES), pri: equipOf(t.pri), sec: equipOf(t.sec) };
  return o.hair || o.skin || o.pri || o.sec ? o : null;
}
// a short stable key for the cache and the art's address
export function tintKey(t) {
  const o = cleanTint(t); if (!o) return '';
  const e = (x) => (x ? Math.round(x.h) + (x.c == null ? '' : '_' + Math.round(x.c * 1000)) : '');
  return [o.hair ? o.hair.slice(1) : '', o.skin ? o.skin.slice(1) : '', e(o.pri), e(o.sec)].join('.');
}
export function parseTintKey(k) {
  const [hair, skin, pri, sec] = String(k).split('.');
  const eq = (s) => { if (!s) return null; const [h, c] = s.split('_'); return { h: +h, c: c == null ? null : +c / 1000 }; };
  return { hair: hair ? '#' + hair : null, skin: skin ? '#' + skin : null, pri: eq(pri), sec: eq(sec) };
}

// ---------------------------------------------------------------- turning one colour
// ch: 'hair' | 'skin' | 'pri' | 'sec'; A: the channel's anchor hex; t: the cleaned choice. -> [r, g, b]
const memo = new Map();
export function tintRGB(r, g, b, ch, A, t) {
  const key = r + ',' + g + ',' + b + ch + A + JSON.stringify(t[ch]);
  let v = memo.get(key); if (v) return v;
  v = turn(r, g, b, ch, A, t[ch]);
  if (memo.size > 20000) memo.clear();
  memo.set(key, v); return v;
}
function turn(r, g, b, ch, A, want) {
  if (!want) return [r, g, b];
  if (ch === 'skin') { // the folk way: the anchor's own ratios, kept
    const a = hexRgb(A), n = hexRgb(want);
    return [r, g, b].map((x, i) => Math.max(0, Math.min(255, Math.round(n[i] * x / Math.max(1, a[i])))));
  }
  const [La, Ca, Ha] = hexLch(A), [Lx, Cx, Hx] = rgb2lch(r, g, b);
  let Lt, Ct, Ht;
  if (ch === 'hair') { [Lt, Ct, Ht] = hexLch(want); }
  else { Lt = La; Ht = want.h; Ct = want.c == null ? Ca : want.c; if (faintOnly(A)) Ct = Math.min(Ct, FAINT); }
  // lightness: equipment never moves; hair maps [0, La] onto [0, Lt] and [La, 1] onto [Lt, 1]
  const L = ch === 'hair' ? (Lx <= La ? Lx * Lt / Math.max(0.01, La) : Lt + (Lx - La) * (1 - Lt) / Math.max(0.01, 1 - La)) : Lx;
  // chroma: the colour's share of the anchor's, at the new strength (a grey anchor: the new strength, flat)
  let C = Ca >= NEUTRAL_C ? Cx * Ct / Ca : Ct * (Cx < NEUTRAL_C ? 1 : Math.min(1.6, Cx / NEUTRAL_C));
  // hue: the new hue plus the colour's own offset from the anchor's (only where both have a hue to speak of)
  let dh = Ca >= NEUTRAL_C && Cx >= 0.02 ? Hx - Ha : 0; if (dh > 180) dh -= 360; if (dh < -180) dh += 360;
  const H = (Ht + dh + 360) % 360;
  // the faint rule, per colour: a near-black or near-white takes no more than a faint tint unless it had more already
  if (ch !== 'hair' && (Lx < DARK_L || Lx > LIGHT_L)) C = Math.min(C, Math.max(Cx, FAINT));
  if (ch === 'hair') C = Math.min(C, 0.2);
  return lch2rgb(L, C, H);
}

// ---------------------------------------------------------------- the map
// TINT_MAP[file] = { hair: { a: anchor hex, c: [hexes] }, skin, pri, sec } (a channel left out: the art has none)
export const CHANNELS = ['hair', 'skin', 'pri', 'sec'];
export const CH_NAME = { hair: 'Hair', skin: 'Skin', pri: 'Main colour', sec: 'Second colour' };
const fileOf = (url) => String(url).split('#')[0].split('?')[0];
export const mapOf = (url) => TINT_MAP[fileOf(url)] || null;
export const channelsOf = (url) => { const m = mapOf(url); return m ? CHANNELS.filter((c) => m[c]) : []; };
// colour hex (upper case, 6 digits) -> [channel, anchor] for one file
const lookups = new Map();
function lookupOf(file) {
  let L = lookups.get(file); if (L) return L;
  const m = TINT_MAP[file]; L = new Map();
  if (m) for (const ch of CHANNELS) if (m[ch]) for (const h of m[ch].c) L.set(h.toUpperCase(), [ch, m[ch].a]);
  lookups.set(file, L); return L;
}

// An SVG's text with a choice applied (only the colours the map names; url(#id) references left alone).
export function tintSvgText(text, file, tint) {
  const t = cleanTint(tint); if (!t) return text;
  const L = lookupOf(fileOf(file)); if (!L.size) return text;
  const one = (hex) => {
    const x = (hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex).toUpperCase();
    const hit = L.get('#' + x); if (!hit || !t[hit[0]]) return null;
    return rgbHex(tintRGB(...hexRgb(x), hit[0], hit[1], t));
  };
  return text
    .replace(/(url\(|href=")?#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z_-])/g, (m, ref, h) => (ref ? m : one(h) || m))
    .replace(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(,\s*[\d.]+\s*)?\)/g, (m, r, g, b, a) => {
      const n = one(hex2(+r) + hex2(+g) + hex2(+b)); if (!n) return m;
      const [R, G, B] = hexRgb(n); return a ? `rgba(${R},${G},${B}${a})` : `rgb(${R},${G},${B})`;
    });
}

// ---------------------------------------------------------------- addresses
export function tintUrl(art, tint) {
  if (!art || !mapOf(art)) return art;
  const k = tintKey(tint); return k ? fileOf(art) + '#t=' + k : art;
}
export function parseTintUrl(url) {
  const i = String(url).indexOf('#t=');
  return i < 0 ? null : { file: url.slice(0, i), tint: parseTintKey(url.slice(i + 3)) };
}

// ---------------------------------------------------------------- whose colours
// The save's choices: main.js hands its save over (bindTints), so the camp, the Book, a run's and a battle's heroes all
// read the same ones without the save passed down to every drawing.
let getSave = () => null;
export function bindTints(fn) { getSave = fn; }
export function savedTint(kind) { const s = getSave(); const h = s && s.heroes && s.heroes[kind]; return h && h.tint ? h.tint : null; }
export function setSavedTint(save, kind, tint) {
  const h = save && save.heroes && save.heroes[kind]; if (!h) return;
  const t = cleanTint(tint);
  if (!t) delete h.tint; else h.tint = { ...(h.tint || {}), ...tint };
  for (const ch of CHANNELS) if (h.tint && (h.tint[ch] == null || h.tint[ch] === '')) delete h.tint[ch];
  if (h.tint && !cleanTint(h.tint)) delete h.tint;
}
// A hero kind's art with its saved colours.
export const heroArtUrl = (kind, art) => tintUrl(art, savedTint(kind));
// The art a unit is drawn with: its own tint (a scenario's u.tint; false: none), else its lead's (the Mob's other
// bodies), else the save's for its kind. Kept on the unit until its art or its tint changes.
export function artOf(u) {
  const art = u.def.art; if (!art) return art;
  const t = u.tint !== undefined ? u.tint : u.partOf && u.partOf.tint !== undefined ? u.partOf.tint : savedTint(u.partOf ? u.partOf.kind : u.kind);
  if (!t) return art;
  const c = u._tA;
  if (c && c[0] === art && c[1] === t) return c[2];
  const url = tintUrl(art, t); u._tA = [art, t, url]; return url;
}

// ---------------------------------------------------------------- the picker's rows
// Swatches for one channel of one art: [{ id, name, hex (what the anchor becomes, for the dot), value (to save) }].
export function swatchesFor(art, ch) {
  const m = mapOf(art); if (!m || !m[ch]) return [];
  const A = m[ch].a;
  if (ch === 'hair') return Object.entries(HAIRS).map(([id, o]) => ({ id, name: o.name, hex: o.c, value: id }));
  if (ch === 'skin') return Object.entries(SKIN_TONES).map(([id, o]) => ({ id, name: o.name, hex: o.c, value: id }));
  const [La, Ca] = hexLch(A);
  if (faintOnly(A)) { // a white or black piece: faint tints only
    const F = { rose: 0, peach: 55, cream: 95, mint: 160, sky: 235, lilac: 305 };
    return [{ id: 'plain', name: 'Plain', hex: lchHex(La, 0, 0), value: { h: 0, c: 0 } },
      ...Object.entries(F).map(([id, h]) => ({ id, name: id[0].toUpperCase() + id.slice(1), hex: lchHex(La, FAINT, h), value: { h, c: FAINT } }))];
  }
  const C = Math.max(Ca, 0.05);
  return [...Object.entries(EQUIP_HUES).map(([id, h]) => ({ id, name: id[0].toUpperCase() + id.slice(1), hex: lchHex(La, C, h), value: { h, c: Math.round(C * 1000) / 1000 } })),
    { id: 'grey', name: 'Grey', hex: lchHex(La, 0.006, 260), value: { h: 260, c: 0.006 } }];
}
// what the anchor of a channel looks like under a choice (the picker's "now" dot)
export function anchorNow(art, ch, tint) {
  const m = mapOf(art); if (!m || !m[ch]) return null;
  const t = cleanTint(tint); if (!t || !t[ch]) return m[ch].a;
  return rgbHex(tintRGB(...hexRgb(m[ch].a), ch, m[ch].a, t));
}
