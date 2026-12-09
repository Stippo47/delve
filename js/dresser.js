// The Dresser page (round 25, lane dress25; dresser.html, not part of the game). Dress the plain person in any mix of the
// round 25 gear and see it as the game draws it: js/dresser-outfit.js writes the figure's SVG, js/parts.js (loadArt /
// getRig / paintRig, the game's renderer and ink outline) draws it large and at game size in four facings, js/parts.js
// poseFor poses it (idle breathing, an attack), js/fx-touch.js draws the school effect on what it holds.
// Fast on an iPhone 11: a figure is built once per outfit (its raster sets are kept for the last few outfits, the
// older ones' canvases let go), the panel redraws only its own tab, and each frame only paints the ready rasters.
import * as O from './dresser-outfit.js';
import { loadArt, getRig, paintRig, poseFor } from './parts.js';
import { drawTouch } from './fx-touch.js';
import { SCHOOLS } from './gear-casters.js';
import { FAMILIES as RANGED } from './gear-ranged.js';
import { SKINS, HAIR_COLOURS, HAIR_MORE } from './folk.js';
import { HOLDS, ATKS, HOLD, ATK, setHold, setAtk } from './hold.js'; // (round 26, lane hold26: the Hold and Attack pickers)

const FOLK_U = 22 * 220 / 54;            // a villager's size: room units per 220 box (vr 22, headR 54)
const GAME_PX = 414 / 494 * 0.8;          // CSS px per room unit on an iPhone 11 at the game's default zoom (render.js)
const FLOOR = '#D9D0BF', DARK = '#3A3440', BG = '#2F2734';
const FACES = [Math.PI / 2, Math.PI, -Math.PI / 2, 0]; // facing the viewer, left, away, right (0 = +x, as the sim)
const $ = (s) => document.querySelector(s);
const view = $('#view'), ctx = view.getContext('2d');
const FILM = /[?&]film\b/.test(location.search); // (tools/dress25/shots.mjs: frames stepped by the tool, a steady clock for films)
let filmT = 0;
const BIGK = +((location.search.match(/[?&]big=([\d.]+)/) || [])[1] || 0.86); // (round 26, lane hold26: ?big=0.66, the big figure smaller in its box, so a spear's thrust stays in it in films)

// ---------------------------------------------------------------- state
const TABS = [['person', 'Person'], ['head', 'Head'], ['back', 'Back'], ['body', 'Body'], ['main', 'Main'], ['off', 'Off'], ['charms', 'Charms'], ['magic', 'Magic']];
const UI = { tab: 'person', charm: 0, pose: 'idle', turning: true, dark: false, locks: {} };
let outfit = null;
try { if (location.hash.length > 3) outfit = O.parseOutfitCode(location.hash.slice(1)); } catch (e) { outfit = null; }
if (!outfit) outfit = O.normalOutfit({ main: { kind: 'caster', family: 'wand' }, school: 'none' });

// ---------------------------------------------------------------- figures: svg -> blob url -> raster sets (cached)
const KEEP = 10; // outfits whose rasters are kept (each holds a big and a game-size set)
const cache = new Map(); // svg text -> { url, sets: Set }
function entryFor(svg) {
  let e = cache.get(svg);
  if (e) { cache.delete(svg); cache.set(svg, e); return e; } // (most recent last)
  e = { url: URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })), sets: new Set() };
  cache.set(svg, e); loadArt(e.url);
  for (const [k, old] of cache) { if (cache.size <= KEEP) break; if (old === shown || old === pending) continue; free(old); cache.delete(k); }
  return e;
}
// let an old outfit's canvases go (parts.js keeps every art it loaded; its sets are emptied here so the phone's canvas
// memory does not fill after many rolls. A later look at the same outfit makes a fresh art.)
function free(e) {
  for (const s of e.sets) { for (const L of s.layers || []) for (const c of [L.img, L.ink, ...Object.values(L.tints || {})]) if (c && c.width) { c.width = 0; c.height = 0; } s.layers = []; s.ready = false; }
  e.sets.clear(); URL.revokeObjectURL(e.url);
}
const rig = (e, px) => { const s = getRig(e.url, px, FOLK_U); if (s && s.ready) e.sets.add(s); return s && s.ready ? s : null; };

// ---------------------------------------------------------------- the unit poseFor reads (a stand-in for a sim unit)
function styleOf(o) {
  const m = o.main, off = o.off, st = {}, armed = (x) => x.kind !== 'none' && x.kind !== 'shield';
  let anim = 'punch';
  if (m.kind === 'sword' || m.kind === 'axe') anim = 'swing';
  if (m.kind === 'blunt') { anim = 'swing'; if (m.family === 'maul' || m.family === 'hammer') st.slamPose = true; }
  if (m.kind === 'dagger') { anim = 'thrust'; st.straight = true; }
  if (m.kind === 'polearm') { if (['halberd', 'glaive', 'scythe'].includes(m.family)) anim = 'swing'; else { anim = 'thrust'; st.stab = 1; } }
  if (m.kind === 'caster') anim = 'cast';
  if (m.kind === 'ranged') { const k = RANGED[m.family].kind; if (k === 'bow' || k === 'slingshot') { anim = 'draw'; st.bow = true; } else if (k === 'xbow' || k === 'pipe') anim = 'shoot'; else anim = 'throw'; }
  if (off.kind === 'shield') st.off = 'shield';
  if (O.isTwo(m) && m.kind !== 'ranged') st.twoHand = true; // (round 26, lane hold26: both fists on one weapon: held further out straight ahead, ?hold=c|d)
  if ((m.kind === 'dagger' && m.pair) || (armed(m) && armed(off) && off.kind !== 'caster')) st.dual = true;
  return { anim, style: st };
}
const unit = { id: 1, kind: 'dresser', facing: FACES[0], spd: 0, bob: 0, st: {}, buffs: [], anim: null, def: {} };

// ---------------------------------------------------------------- what is shown
let shown = null, pending = null, failMsg = '', buildMs = 0, readyMs = 0;
let anchorList = [], styleNow = styleOf(outfit);
function apply(next, { push = true } = {}) {
  outfit = O.normalOutfit(next);
  const code = O.outfitCode(outfit);
  if (push) history.replaceState(null, '', '#' + code);
  $('#what').textContent = O.describeOutfit(outfit);
  let svg;
  try { svg = O.dress(outfit); failMsg = ''; }
  catch (e) { failMsg = 'This mix could not be drawn: ' + (e && e.message); console.warn(failMsg, code); $('#what').textContent = failMsg; return; }
  const t0 = performance.now();
  pending = entryFor(svg); pending.t0 = t0; buildMs = performance.now() - t0;
  pending.anchors = O.anchors(outfit); pending.style = styleOf(outfit);
  $('#busy').hidden = false;
  renderTabs();
}

// ---------------------------------------------------------------- layout
let W = 390, H = 280, dpr = 1, bigBox = 240, cell = 62, gridX = 0;
function layout() {
  dpr = Math.min(3, window.devicePixelRatio || 1);
  W = Math.min(document.documentElement.clientWidth || 390, 560);
  cell = Math.ceil(FOLK_U * GAME_PX * 1.06);                  // a game-size figure's box
  const gridW = cell * 2 + 6;
  bigBox = Math.max(180, Math.min(W - gridW - 18, 340));
  H = Math.max(bigBox + 12, cell * 4 + 30);
  gridX = W - gridW - 6;
  view.width = Math.round(W * dpr); view.height = Math.round(H * dpr); view.style.height = H + 'px';
  const st = $('#stage'), top = $('#top');
  st.style.top = top.offsetHeight + 'px';
  $('#tabs').style.top = top.offsetHeight + H + 'px';
}
window.addEventListener('resize', layout);

// ---------------------------------------------------------------- drawing
// the figure at (x, y) CSS px facing `face`, its 220 box `box` CSS px wide, with the pose and the school effects
function drawFigure(set, x, y, face, box, pose, T, anchorsOn, seed) {
  const k = box / 220 * dpr;
  ctx.save(); ctx.translate(x * dpr, y * dpr); ctx.rotate(face - Math.PI / 2); ctx.transform(k, 0, 0, k, -100 * k, -100 * k);
  paintRig(ctx, set, pose, 'normal');
  ctx.restore();
  if (!anchorsOn.length) return;
  const scale = box * dpr / FOLK_U; // canvas px per room unit
  anchorsOn.forEach((a, i) => {
    const L = a.arm && set.layers.find((l) => l.id === a.arm), p = a.arm && pose[a.arm];
    const map = L && p ? ([px, py]) => { const c = Math.cos(p.r || 0), s = Math.sin(p.r || 0), dx = px - L.pivot[0], dy = py - L.pivot[1]; return [L.pivot[0] + (p.dx || 0) + dx * c - dy * s, L.pivot[1] + (p.dy || 0) + dx * s + dy * c]; } : null;
    try { drawTouch(ctx, { anchor: a.anchor, school: outfit.school, x: x * dpr / scale, y: y * dpr / scale, face, sizeU: FOLK_U, scale, T, seed: seed + i * 7, map }); } catch (e) { /* one effect failing must not stop the page */ }
  });
}
let faceA = FACES[0], faceI = 0, faceHold = 0, attackT = 0, last = FILM ? 0 : performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const T = now / 1000;
  // a pending outfit becomes the shown one once both its sizes are rastered
  if (pending) {
    const big = rig(pending, bigBox * dpr), game = rig(pending, FOLK_U * GAME_PX * dpr);
    if (big && game) { readyMs = performance.now() - pending.t0; shown = pending; shown.big = big; shown.game = game; pending = null; $('#busy').hidden = true; }
    else if (!FILM && performance.now() - pending.t0 > 20000) { failMsg = 'This mix could not be drawn (its picture did not load)'; console.warn(failMsg, O.outfitCode(outfit)); $('#what').textContent = failMsg; $('#busy').hidden = true; pending = null; }
  }
  if (shown) { const b = rig(shown, bigBox * dpr), g = rig(shown, FOLK_U * GAME_PX * dpr); if (b) shown.big = b; if (g) shown.game = g; }
  // turning: hold a facing, then turn a quarter
  if (UI.turning) { faceHold += dt; if (faceHold > 1.6) { faceHold = 0; faceI = (faceI + 1) % 4; } }
  const target = FACES[faceI]; let d = target - faceA; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
  faceA += d * (1 - Math.exp(-dt * 9));
  // the pose: the game's poseFor on a stand-in unit
  const S = shown ? shown.style : styleNow;
  unit.def = { art: shown ? shown.url : '', attackAnim: S.anim, role: 'melee', speed: 60, arc: 1.9, style: S.style };
  unit.facing = faceA;
  if (UI.pose === 'attack') {
    attackT += dt;
    if (!unit.anim && attackT > 0.9) { attackT = 0; unit.anim = { kind: S.anim, t: 0, dur: S.anim === 'draw' ? 0.7 : 0.62, wind: S.anim === 'draw' ? 0.42 : 0.3 }; unit._lastAnim = null; }
  }
  if (unit.anim) { unit.anim.t += dt; if (unit.anim.t >= unit.anim.dur) unit.anim = null; }
  let pose = {};
  if (shown) { try { pose = poseFor(unit, { time: T }, dt); } catch (e) { pose = {}; } }
  // paint
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = BG; ctx.fillRect(0, 0, view.width, view.height);
  const bx = 8, by = (H - bigBox) / 2;
  rrect(bx, by, bigBox, bigBox, 14, UI.dark ? DARK : FLOOR);
  const on = shown ? fxTargets(shown.anchors) : [];
  if (shown && shown.big) {
    ctx.save(); ctx.beginPath(); ctx.rect(bx * dpr, by * dpr, bigBox * dpr, bigBox * dpr); ctx.clip();
    drawFigure(shown.big, bx + bigBox / 2, by + bigBox / 2, faceA, bigBox * BIGK, pose, T, on, 3);
    ctx.restore();
    if (HOLD.on || ATK.on || FILM) { ctx.fillStyle = UI.dark ? '#EDE6D8' : '#2B2230'; ctx.font = `700 ${11 * dpr}px system-ui, sans-serif`; ctx.fillText(`Hold: ${HOLD.name}`, (bx + 8) * dpr, (by + bigBox - 22) * dpr); ctx.fillText(`Attack: ${ATK.name}`, (bx + 8) * dpr, (by + bigBox - 8) * dpr); } // (round 26, lane hold26)
  }
  // game size: the four facings on the light and the dark floor (iPhone 11 size, 1:1)
  label('game size', gridX + 2, 11);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) {
    const x = gridX + c * (cell + 6), y = 16 + r * (cell + 4);
    rrect(x, y, cell, cell, 8, c ? DARK : FLOOR);
    if (shown && shown.game) drawFigure(shown.game, x + cell / 2, y + cell / 2, FACES[r], FOLK_U * GAME_PX, pose, T + r * 0.37, on, 11 + r * 3 + c);
  }
  if (!FILM) requestAnimationFrame(frame);
}
function rrect(x, y, w, h, r, col) { ctx.fillStyle = col; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x * dpr, y * dpr, w * dpr, h * dpr, r * dpr); else ctx.rect(x * dpr, y * dpr, w * dpr, h * dpr); ctx.fill(); }
function label(s, x, y) { ctx.fillStyle = '#B9AFC4'; ctx.font = `600 ${11 * dpr}px system-ui, sans-serif`; ctx.fillText(s, x * dpr, y * dpr); }
function fxTargets(list) {
  if (!list || outfit.school === 'none') return (list || []).filter((a) => a.anchor && a.anchor.idle); // (an item's own idle effect always shows: amber sparks, censer smoke)
  const on = outfit.fxOn;
  return list.filter((a) => on === 'all' || (on === 'both' && a.slot !== 'charm') || a.slot === on || (on === 'charms' && a.slot === 'charm') || (a.anchor && a.anchor.idle));
}

// ---------------------------------------------------------------- the panel
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const isOn = (cur, v, multi) => (multi ? (cur || []).includes(v) : cur === v || (cur == null && v === ''));
function chipRow(id, label, opts, cur, { multi = false, swatch = null, wrap = false } = {}) {
  const b = opts.map(([v, name], i) => {
    const sw = swatch ? swatch(v) : null;
    return `<button data-f="${id}" data-i="${i}" class="${isOn(cur, v, multi) ? 'on' : ''}">${sw ? `<span class="sw" style="background:${sw}"></span>` : ''}${esc(name)}</button>`;
  }).join('');
  return `<div class="field"><div class="lab">${esc(label)}</div><div class="chips${wrap ? ' wrap' : ''}">${b}</div></div>`;
}
const rows = new Map(); // data-f id -> { opts, set(value) }
function bindRow(id, opts, set) { rows.set(id, { opts, set }); }
function slotFields(slot, st, path) {
  let h = '';
  const kinds = O.SLOT_KINDS[slot === 'charm' ? 'charm' : slot].map((k) => [k, O.KINDS[k].name]);
  const kid = path + ':kind';
  h += chipRow(kid, 'What', kinds, st.kind, { wrap: true });
  bindRow(kid, kinds, (v) => setSlot(path, O.normalSlot({ kind: v }, slot)));
  if (st.kind === 'none') return h;
  for (const f of O.KINDS[st.kind].fields) {
    if (f.show && !f.show(st, slot)) continue;
    const opts = f.opts(st), id = path + ':' + f.k;
    const swatch = f.swatch ? (v) => (v ? O.DYES[v] : 'transparent') : null;
    h += chipRow(id, f.label, opts, st[f.k], { multi: f.multi, swatch });
    bindRow(id, opts, (v) => {
      const cur = slotAt(path); let nv = v;
      if (f.multi) { const a = cur[f.k] || []; nv = a.includes(v) ? a.filter((x) => x !== v) : [...a, v]; }
      setSlot(path, O.normalSlot({ ...cur, [f.k]: nv }, slot));
    });
  }
  return h;
}
const slotAt = (path) => (path.startsWith('charm') ? outfit.charms[+path.slice(5)] : outfit[path]);
function setSlot(path, st) {
  const o = { ...outfit, charms: outfit.charms.slice() };
  if (path.startsWith('charm')) o.charms[+path.slice(5)] = st; else o[path] = st;
  if (path === 'main' && O.isTwo(st) && o.off.kind !== 'none') toast('Both hands on it: the off hand is empty now');
  apply(o); renderPanel();
}
function headButtons(lockKey, rollFn) {
  rows.set('lock:' + lockKey, { opts: [[0]], set: () => { UI.locks[lockKey] = !UI.locks[lockKey]; renderPanel(); renderTabs(); } });
  rows.set('roll:' + lockKey, { opts: [[0]], set: rollFn });
  return `<div class="head"><button data-f="lock:${lockKey}" data-i="0" class="${UI.locks[lockKey] ? 'on' : ''}">${UI.locks[lockKey] ? 'Kept when rolling' : 'Keep when rolling'}</button><span class="grow"></span><button data-f="roll:${lockKey}" data-i="0">Roll this</button></div>`;
}
const rnd = () => Math.random();
function renderPanel() {
  rows.clear();
  const t = UI.tab; let h = '';
  if (t === 'person') {
    h += headButtons('person', () => { apply({ ...outfit, person: O.randomOutfit(rnd).person }); renderPanel(); });
    for (const f of O.PERSON_FIELDS) {
      const p = outfit.person; if (f.show && !f.show(p, outfit)) continue;
      const opts = f.opts(p), id = 'person:' + f.k;
      const swatch = f.skin ? (v) => (SKINS[v] || {}).c : f.hairSwatch ? (v) => ((HAIR_COLOURS[v] || HAIR_MORE[v]) || {}).c || 'transparent' : null;
      h += chipRow(id, f.label, opts, p[f.k], { swatch });
      bindRow(id, opts, (v) => { apply({ ...outfit, person: { ...outfit.person, [f.k]: v } }); renderPanel(); });
    }
  } else if (t === 'charms') {
    h += headButtons('charms', () => { const r = O.randomOutfit(rnd); apply({ ...outfit, charms: r.charms }); renderPanel(); });
    const tabs = [0, 1, 2].map((i) => [i, `Charm ${i + 1}${outfit.charms[i].kind !== 'none' ? '' : ' (none)'}`]);
    h += chipRow('charmtab', 'Which', tabs, UI.charm);
    bindRow('charmtab', tabs, (v) => { UI.charm = v; renderPanel(); });
    h += slotFields('charm', outfit.charms[UI.charm], 'charm' + UI.charm);
    h += '<p class="note">Worn under the chin, at the ears, nose, wrists, fingers or the hip. A wrist or finger piece on a hand that holds a weapon is left off (the weapon brings its own fist); a pair keeps the free hand\'s one. A shield hand keeps them.</p>';
  } else if (t === 'magic') {
    h += headButtons('school', () => { const r = O.randomOutfit(rnd); apply({ ...outfit, school: r.school }); renderPanel(); });
    const sch = O.SCHOOL_KEYS.map((k) => [k, (SCHOOLS[k] || {}).name || k]);
    h += chipRow('school', 'School effect (animated, js/fx-touch.js)', sch, outfit.school, { swatch: (v) => (v === 'none' ? 'transparent' : (SCHOOLS[v] || {}).c), wrap: true });
    bindRow('school', sch, (v) => { apply({ ...outfit, school: v }); renderPanel(); });
    h += chipRow('fxon', 'On', O.FX_ON, outfit.fxOn, { wrap: true });
    bindRow('fxon', O.FX_ON, (v) => { apply({ ...outfit, fxOn: v }); renderPanel(); });
    h += '<p class="note">The effect is drawn over the sprite every frame at the item\'s own anchor (each gear module\'s fxAnchor), and turns and swings with the arm. Items with their own idle effect (the amber wand\'s sparks, a censer\'s smoke) always show it.</p>';
  } else {
    const slot = t;
    h += headButtons(slot, () => { const r = O.randomOutfit(rnd, outfit, Object.fromEntries(['person', 'head', 'back', 'body', 'main', 'off', 'charms', 'school'].filter((k) => k !== slot).map((k) => [k, true]))); apply(r); renderPanel(); });
    if (slot === 'off' && O.isTwo(outfit.main)) h += '<p class="note">The main hand\'s weapon takes both hands, so the off hand holds nothing. Pick a one-handed main weapon to use the off hand.</p>';
    else h += slotFields(slot, outfit[slot], slot);
  }
  $('#panel').innerHTML = h;
  for (const c of $('#panel').querySelectorAll('.chips:not(.wrap)')) { const on = c.querySelector('.on'); if (on) c.scrollLeft = Math.max(0, on.offsetLeft - c.clientWidth / 2 + on.offsetWidth / 2); }
}
$('#panel').addEventListener('click', (ev) => {
  const b = ev.target.closest('button[data-f]'); if (!b) return;
  const r = rows.get(b.dataset.f); if (!r) return;
  const keepX = b.parentElement.scrollLeft, f = b.dataset.f;
  r.set(r.opts[+b.dataset.i][0]);
  const again = $('#panel').querySelector(`[data-f="${CSS.escape(f)}"]`); if (again && again.parentElement.classList.contains('chips')) again.parentElement.scrollLeft = keepX;
});
function renderTabs() {
  const has = { person: false, head: outfit.head.kind !== 'none', back: outfit.back.kind !== 'none', body: outfit.body.kind !== 'none', main: outfit.main.kind !== 'none', off: outfit.off.kind !== 'none', charms: outfit.charms.some((c) => c.kind !== 'none'), magic: outfit.school !== 'none' };
  const lockOf = (k) => UI.locks[k === 'magic' ? 'school' : k];
  $('#tabs').innerHTML = TABS.map(([k, n]) => `<button data-tab="${k}" class="${UI.tab === k ? 'on' : ''}">${lockOf(k) ? '<span class="lk">kept</span>' : ''}${esc(n)}${has[k] ? '<span class="dot"></span>' : ''}</button>`).join('');
}
$('#tabs').addEventListener('click', (ev) => { const b = ev.target.closest('button[data-tab]'); if (!b) return; UI.tab = b.dataset.tab; renderTabs(); renderPanel(); window.scrollTo({ top: 0 }); });

// ---------------------------------------------------------------- the bar and the top buttons
function rollAll() {
  const keep = { ...UI.locks };
  apply(O.randomOutfit(rnd, outfit, keep)); renderPanel();
}
$('#roll').addEventListener('click', rollAll);
$('#share').addEventListener('click', async () => {
  const url = location.href.split('#')[0] + '#' + O.outfitCode(outfit);
  try { if (navigator.share) { await navigator.share({ title: 'Delve outfit', url }); return; } } catch (e) { /* cancelled: copy instead */ }
  try { await navigator.clipboard.writeText(url); toast('Link copied'); } catch (e) { toast(url); }
});
for (const b of document.querySelectorAll('#bar [data-pose]')) b.addEventListener('click', () => { UI.pose = b.dataset.pose; unit.anim = null; attackT = 1; for (const x of document.querySelectorAll('#bar [data-pose]')) x.classList.toggle('on', x === b); });
// (round 26, lane hold26: Hold and Attack, js/hold.js's switches, the same ?hold= / ?atk= the game reads; kept in the address)
function renderHoldBar() {
  const row = (lab, list, cur, f) => `<span class="lab2">${lab}</span>` + Object.entries(list).map(([k, v]) => `<button data-${f}="${k}" class="${cur === k ? 'on' : ''}" title="${esc(v.note)}">${esc(v.name)}</button>`).join('');
  $('#bar2').innerHTML = `<div>${row('Hold', HOLDS, HOLD.key, 'hold')}</div><div>${row('Attack', ATKS, ATK.key, 'atk')}</div>`;
}
function holdUrl() {
  const q = new URLSearchParams(location.search); if (HOLD.on) q.set('hold', HOLD.key); else q.delete('hold'); if (ATK.on) q.set('atk', ATK.key); else q.delete('atk');
  const s = q.toString().replace(/=(&|$)/g, '$1'); history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash);
}
$('#bar2').addEventListener('click', (ev) => {
  const b = ev.target.closest('button'); if (!b) return;
  if (b.dataset.hold) setHold(b.dataset.hold); if (b.dataset.atk) { setAtk(b.dataset.atk); if (UI.pose !== 'attack') document.querySelector('#bar [data-pose="attack"]').click(); }
  holdUrl(); renderHoldBar(); toast((b.dataset.hold ? HOLD : ATK).note);
});
$('#turn').addEventListener('click', () => { UI.turning = !UI.turning; $('#turn').classList.toggle('on', UI.turning); });
$('#face').addEventListener('click', () => { UI.turning = false; $('#turn').classList.remove('on'); faceI = (faceI + 1) % 4; });
$('#floor').addEventListener('click', () => { UI.dark = !UI.dark; $('#floor').classList.toggle('on', UI.dark); });
view.addEventListener('click', () => { faceI = (faceI + 1) % 4; faceHold = 0; });
let toastT = 0;
function toast(s) { const t = $('#toast'); t.textContent = s; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2200); }
window.addEventListener('hashchange', () => { try { const o = O.parseOutfitCode(location.hash.slice(1)); if (O.outfitCode(o) !== O.outfitCode(outfit)) { apply(o, { push: false }); renderPanel(); } } catch (e) { /* a bad code: keep what is shown */ } });

// ---------------------------------------------------------------- start
layout();
apply(outfit);
renderHoldBar(); // (round 26, lane hold26)
renderTabs(); renderPanel();
if (!FILM) requestAnimationFrame(frame);
// for the checking tools (tools/dress25/shots.mjs): set an outfit, roll, read the state
window.dresser = {
  set: (code) => { apply(O.parseOutfitCode(code)); renderPanel(); return O.outfitCode(outfit); },
  roll: (seed) => { apply(O.randomOutfit(seed == null ? rnd : O.dice(seed), outfit, { ...UI.locks })); renderPanel(); return O.outfitCode(outfit); },
  code: () => O.outfitCode(outfit), ready: () => !pending && !!shown, failed: () => failMsg,
  ui: UI, tab: (t) => { UI.tab = t; renderTabs(); renderPanel(); }, pose: (p) => document.querySelector(`#bar [data-pose="${p}"]`).click(),
  face: (i) => { UI.turning = false; $('#turn').classList.remove('on'); faceI = i; faceA = FACES[i]; },
  cached: () => cache.size, timing: () => ({ buildMs, readyMs }),
  step: (dt) => { filmT += dt * 1000; frame(filmT); }, // (film mode: one frame, dt seconds on)
  hold: (k) => { setHold(k); renderHoldBar(); return HOLD.key; }, atk: (k) => { setAtk(k); renderHoldBar(); return ATK.key; }, // (round 26, lane hold26)
  restart: () => { unit.anim = null; attackT = 0.9; }, // (round 26, lane hold26: the next frame starts a blow, for films)
};
