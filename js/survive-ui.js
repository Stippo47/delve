// The Horde's screens (round 20, lane survive20; the rules are in survive.js): the start page (pick one to four
// heroes), the clock and kill count in the top bar while it runs, the hero cards' gold bar (gold toward the next level)
// and the result card (time survived, kills, what each hero bought). Its layer is made here; index.html links the css.
// iPhone Safari: tappable things with children are divs with role="button".
import { HEROES } from './heroes.js';
import { portrait } from './inspect.js';
import { I } from './ui-kit.js';
import { cue } from './sfx.js';
import { surviveRoster, PARTY_MAX, priceOf, bestOf } from './survive.js';
import { upSvg, RIM } from './survive-art.js';
import { treeFor } from './heroes.js';
import { DEFS } from './units.js';

let api = null, layer = null, picked = [];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const face = (k, cls = '') => `<span class="sv-face ${cls}"><img src="${portrait(k)}" alt=""></span>`;

export function initSurviveUI(opts) {
  api = opts; // { save(), persist(), onStart(party), onClose() }
  layer = document.createElement('div'); layer.id = 'survive'; layer.className = 'hidden';
  document.body.appendChild(layer);
  layer.addEventListener('click', onClick);
  document.getElementById('result').addEventListener('click', onResultClick);
}

// ================================================================ the start page
export function openHorde() {
  const save = api.save(), roster = surviveRoster(save);
  if (!picked.length) { const keep = (save.survive && save.survive.party) || save.party || []; picked = keep.filter((k) => roster.includes(k)).slice(0, PARTY_MAX); }
  picked = picked.filter((k) => roster.includes(k));
  if (!picked.length && roster.length) picked = [roster[0]];
  render();
}
function render() {
  const save = api.save(), roster = surviveRoster(save), best = bestOf(save, picked.length);
  const tiles = roster.map((k) => { const i = picked.indexOf(k);
    return `<div role="button" class="sv-pick${i >= 0 ? ' on' : ''}" data-sv="pick:${k}">${face(k)}${i >= 0 ? `<i class="sv-n">${i + 1}</i>` : ''}<b>${esc(HEROES[k].name)}</b></div>`; }).join('');
  layer.innerHTML = `<div class="sv-page">
    <header class="sv-bar"><div role="button" class="top-back" data-sv="close" aria-label="back">${I.back}</div><h1 class="top-title sm">The Horde</h1></header>
    <div class="sv-body">
      <div class="sv-pitch"><p>An open field with no walls and no end. The horde comes from every side and never stops: more of them,
        then tougher ones, then elites, and now and then a boss. Your heroes start fresh at level 1. Gold they walk over
        levels them up and buys their skills on its own. They mend slowly. How long can they last?</p></div>
      <div class="sv-party"><span class="cap">The party · ${picked.length} of ${PARTY_MAX}</span>
        <div class="sv-chosen">${picked.map((k) => face(k, 'md')).join('') || '<span class="quiet small">Pick up to four heroes below.</span>'}</div>
        <span class="quiet small sv-best">${best ? `Best with ${picked.length}: ${mmss(best.time)}, ${best.kills} kills` : `No run with ${picked.length || 'a'} hero${picked.length === 1 ? '' : 'es'} yet`}</span></div>
      <div class="sv-grid">${tiles || '<p class="quiet">No heroes yet.</p>'}</div>
    </div>
    <footer class="sv-foot"><p class="quiet small">Nothing is won or lost here: no gold, XP or items come home. Only the best time is kept.</p>
      <div role="button" class="btn primary wide ${picked.length ? '' : 'off'}" data-sv="go">Into the field</div></footer></div>`;
}
function onClick(e) {
  const b = e.target.closest('[data-sv]'); if (!b) return;
  const [act, arg] = b.dataset.sv.split(':');
  if (act === 'close') { cue('tap'); api.onClose(); }
  else if (act === 'pick') {
    const i = picked.indexOf(arg);
    if (i >= 0) picked.splice(i, 1); else if (picked.length < PARTY_MAX) picked.push(arg); else { cue('deny'); return; }
    cue('tap'); render();
  } else if (act === 'go') {
    if (!picked.length) { cue('deny'); return; }
    const save = api.save(); save.survive = save.survive || { best: {} }; save.survive.party = picked.slice(); api.persist();
    cue('tap'); api.onStart(picked.slice());
  }
}

// ================================================================ while it runs
// The top bar: the clock and the kills; the hero cards: the XP bar shows the gold toward the next level, the badge
// the level the gold has bought (hud.js draws the cards; this sets those two parts after it).
export function hordeHud(run) {
  document.getElementById("where").textContent = hordeTitle(run);
  document.getElementById('hCoins').textContent = Math.floor(run.gold);
  for (const k of run.party) {
    const el = document.getElementById('hc-' + k); if (!el) continue;
    const hs = run.heroes[k], need = priceOf(hs.lv);
    el.classList.add('sv');
    const bar = el.querySelector('.hc-xp > i'), em = el.querySelector('.hc-xp > em'), lv = el.querySelector('.hc-lv');
    if (bar) bar.style.width = Math.min(100, 100 * hs.gold / need).toFixed(1) + '%';
    if (em) em.textContent = `${Math.floor(hs.gold)}/${need}`;
    if (lv && lv.textContent !== String(hs.lv)) { if (lv.textContent) { lv.classList.remove('up'); void lv.offsetWidth; lv.classList.add('up'); } lv.textContent = hs.lv; }
  }
}
export const hordeTitle = (run) => `${mmss(run.t)} · ${run.kills} kill${run.kills === 1 ? "" : "s"}`;

// ================================================================ the result
let resultActs = null;
const nodeName = (k, id) => { if (id === 'level') return 'a level'; const n = treeFor(k).find((x) => x.id === id); return n ? n.name : id; };
// a bought node's icon as a little image tag (the same picture as over the hero's head)
function chip(k, b) {
  const n = b.id === 'level' ? null : treeFor(k).find((x) => x.id === b.id);
  const kind = !n ? 'level' : n.kind === 'ability' || n.kind === 'tier' ? n.kind : n.kind === 'keystone' ? 'keystone' : 'stat';
  const svg = upSvg(n)[1];
  return `<span class="sv-chip" style="--rim:${RIM[kind]}" title="${esc(nodeName(k, b.id))}">${svg}${n && n.tier ? `<i>${['', 'I', 'II', 'III'][n.tier]}</i>` : ''}</span>`;
}
export function showHordeResult(sum, best, acts) {
  resultActs = acts; // { again(), change(), camp() }
  const r = document.getElementById('result');
  const heroes = sum.heroes.map((h, i) => {
    const nodes = h.bought.filter((b) => b.id !== 'level');
    return `<div class="rhero sv-rh" style="--d:${0.35 + i * 0.12}s">${face(h.k)}
      <div class="rh-mid"><b>${esc(HEROES[h.k].name)}</b><span class="quiet small">Level ${h.lv} · ${nodes.length} skills · ${h.picked} gold · ${h.dmg} damage${h.heal ? ` · ${h.heal} healed` : ''}</span>
        <div class="sv-chips">${nodes.map((b) => chip(h.k, b)).join('')}</div></div></div>`;
  }).join('');
  const bosses = sum.bosses.length ? `<p class="quiet small">Bosses beaten: ${sum.bosses.map((b) => esc(DEFSname(b.k))).join(', ')}</p>` : '';
  r.innerHTML = `<div class="rcard horde"><div class="r-scroll">
    <span class="cap">The Horde · ${sum.party.length} hero${sum.party.length === 1 ? '' : 'es'}${sum.gaveUp ? ' · called off' : ''}</span>
    <h1 class="t32">${mmss(sum.time)}</h1>
    <div class="sv-stats"><div><b>${sum.kills}</b><span class="cap">kills</span></div><div><b>${sum.ups}</b><span class="cap">levels</span></div><div><b>${sum.gold}</b><span class="cap">gold</span></div></div>
    ${best ? '<p class="sv-new">A new best for this many heroes</p>' : ''}${bosses}
    <div class="rheroes">${heroes}</div></div>
    <div class="r-foot br-foot"><div role="button" class="btn primary" data-sr="again">Again</div><div role="button" class="btn ghost" data-sr="change">Change</div><div role="button" class="btn ghost" data-sr="camp">Camp</div></div></div>`;
}
const DEFSname = (k) => (DEFS[k] ? DEFS[k].name : k);
function onResultClick(e) {
  const b = e.target.closest('[data-sr]'); if (!b || !resultActs) return;
  const f = resultActs[b.dataset.sr]; cue('tap');
  if (f) { const acts = resultActs; resultActs = null; f.call(acts); }
}
