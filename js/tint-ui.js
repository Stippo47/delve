// Round 20 (lane tint20): the Colours page of a hero (unit.js): a row of swatches per channel (hair, skin, main colour,
// second colour), a free hue slider for the two equipment colours with the lightness locked, a Reset per row and one
// for all. The hero's picture at the top changes as you pick; the choice is saved in the save file at once
// (save.heroes[id].tint) and every other place reads it from there (js/tint.js): the fire, the Book's preview, a run,
// a battle, the faces in every page.
// The slider shows the hero as it moves (its picture is cheap SVG text); it is saved when the finger lets go, so the
// game's sprite cache only ever makes the colourways that were kept.
import { HEROES } from './heroes.js';
import { writeSave } from './save.js';
import { withUiOutline } from './sprites.js';
import * as T from './tint.js';

const CSS = `
.tc .tc-top { display: flex; align-items: flex-end; justify-content: center; gap: 18px; margin-bottom: 4px; }
.tc .tc-big { width: 168px; height: 168px; display: block; }
.tc .tc-small { width: 64px; height: 64px; display: block; margin-bottom: 14px; border-radius: 14px; background: #6E6A6A; padding: 6px; box-sizing: content-box; }
.tc .tc-sw { display: flex; flex-wrap: wrap; gap: 9px; }
.tc .tc-dot { position: relative; width: 34px; height: 34px; border-radius: 50%; cursor: pointer; box-shadow: inset 0 0 0 2px rgba(0,0,0,.28); }
.tc .tc-dot.on::after { content: ''; position: absolute; left: -5px; top: -5px; right: -5px; bottom: -5px; border-radius: 50%; box-shadow: 0 0 0 2.5px var(--gold); }
.tc .tc-dot.was::before { content: ''; position: absolute; left: 12px; top: 12px; width: 10px; height: 10px; border-radius: 50%; background: rgba(255,255,255,.85); box-shadow: 0 0 0 1.5px rgba(0,0,0,.35); }
.tc .tc-hue { display: block; width: 100%; height: 34px; margin: 14px 0 0; -webkit-appearance: none; appearance: none; border-radius: 999px; outline: none; box-shadow: inset 0 0 0 1px rgba(0,0,0,.3); }
.tc .tc-hue::-webkit-slider-thumb { -webkit-appearance: none; width: 30px; height: 30px; border-radius: 50%; background: var(--c, #fff); border: 3px solid #fff; box-shadow: 0 1px 4px rgba(0,0,0,.5); }
.tc .tc-hue::-moz-range-thumb { width: 26px; height: 26px; border-radius: 50%; background: var(--c, #fff); border: 3px solid #fff; }
.tc .tc-note { margin: 8px 0 0; font-size: 12.5px; color: var(--quiet); line-height: 1.4; }
.tc .tc-all { margin-top: 30px; }
.tc .pill.off { opacity: .35; pointer-events: none; }`;
let styled = false;
const style = () => { if (styled || typeof document === 'undefined') return; styled = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); };

const texts = new Map(); // art file -> its SVG text
const textOf = (f) => texts.get(f) || texts.set(f, fetch(f).then((r) => r.text())).get(f);
// what a value is, for comparing a swatch with the current choice
const same = (a, b) => (a == null || b == null ? a == b : typeof a === 'object' || typeof b === 'object'
  ? (T.cleanTint({ pri: a }) || {}).pri && JSON.stringify(T.cleanTint({ pri: a }).pri) === JSON.stringify((T.cleanTint({ pri: b }) || {}).pri)
  : String(a).toUpperCase() === String(b).toUpperCase());

// host: the page's element; opts: { save, id, onChange() } (unit.js redraws its faces)
export function mountTintPicker(host, opts) {
  style();
  let { save, id } = opts;
  const h = HEROES[id], art = h.portrait || h.art, chans = T.channelsOf(art);
  const urls = [];
  const cur = () => (save.heroes[id] && save.heroes[id].tint) || {};
  let live = null; // a choice being dragged on the slider, not yet saved
  const now = () => ({ ...cur(), ...(live || {}) });

  async function picture() {
    const big = host.querySelector('.tc-big'), small = host.querySelector('.tc-small'); if (!big) return;
    const t = await textOf(art.split('#')[0]), tinted = withUiOutline(T.tintSvgText(t, art, now()));
    const u = URL.createObjectURL(new Blob([tinted], { type: 'image/svg+xml' }));
    urls.push(u); while (urls.length > 3) URL.revokeObjectURL(urls.shift());
    big.src = u; small.src = u;
  }
  function render() {
    const c = now();
    if (!chans.length) { host.innerHTML = '<div class="un-scroll tc"><p class="un-note">This one has no colours to change yet.</p></div>'; return; }
    const rows = chans.map((ch) => {
      const sw = T.swatchesFor(art, ch), A = T.mapOf(art)[ch].a;
      const dots = sw.map((s, i) => `<div role="button" class="tc-dot ${same(c[ch], s.value) ? 'on' : ''}" style="background:${s.hex}" data-tc="pick:${ch}:${i}" aria-label="${s.name}"></div>`).join('');
      const orig = `<div role="button" class="tc-dot was ${c[ch] == null ? 'on' : ''}" style="background:${A}" data-tc="reset:${ch}" aria-label="As drawn"></div>`;
      let slider = '';
      if (ch === 'pri' || ch === 'sec') {
        const v = T.cleanTint({ [ch]: c[ch] }), e = v && v[ch], [La, Ca, Ha] = T.hexLch(A);
        const C = e && e.c != null ? e.c : T.faintOnly(A) ? T.FAINT : Math.max(Ca, 0.05);
        const H = e ? e.h : Ha, stops = Array.from({ length: 13 }, (_, i) => T.lchHex(La, Math.max(C, T.faintOnly(A) ? T.FAINT : 0.03), i * 30)).join(',');
        slider = `<div data-noswipe><input type="range" class="tc-hue" min="0" max="359" step="1" value="${Math.round(H)}" data-ch="${ch}" data-c="${C}" style="background:linear-gradient(90deg,${stops});--c:${T.anchorNow(art, ch, c)}" aria-label="${T.CH_NAME[ch]} hue"></div>`;
        if (T.faintOnly(A)) slider += `<p class="tc-note">${La > 0.5 ? 'A white' : 'A black'} piece takes only a faint tint, so it stays as light or as dark as it is drawn.</p>`;
      }
      return `<div class="un-h"><span class="cap">${T.CH_NAME[ch]}</span><div role="button" class="pill tc-reset ${c[ch] == null ? 'off' : ''}" data-tc="reset:${ch}">Reset</div></div>
        <div class="tc-sw">${orig}${dots}</div>${slider}`;
    }).join('');
    host.innerHTML = `<div class="un-scroll tc"><div class="tc-top"><img class="tc-big" alt=""><img class="tc-small" alt=""></div>${rows}
      <div role="button" class="btn wide tc-all ${Object.keys(cur()).length ? '' : 'off'}" data-tc="resetall">Back to the drawn colours</div></div>`;
    picture();
  }
  function commit(patch) {
    const t = { ...cur(), ...patch };
    for (const k of Object.keys(t)) if (t[k] == null) delete t[k];
    if (!save.heroes[id]) return;
    if (Object.keys(t).length) save.heroes[id].tint = t; else delete save.heroes[id].tint;
    live = null;
    try { writeSave(save); } catch {}
    const sc = host.querySelector('.un-scroll'), top = sc ? sc.scrollTop : 0;
    render(); const s2 = host.querySelector('.un-scroll'); if (s2) s2.scrollTop = top;
    if (opts.onChange) opts.onChange();
  }
  host.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tc]'); if (!b) return;
    const [act, ch, i] = b.dataset.tc.split(':');
    if (act === 'pick') commit({ [ch]: T.swatchesFor(art, ch)[+i].value });
    else if (act === 'reset') commit({ [ch]: null });
    else if (act === 'resetall') { const t = {}; for (const c of T.CHANNELS) t[c] = null; commit(t); }
  });
  host.addEventListener('input', (e) => {
    const r = e.target.closest('.tc-hue'); if (!r) return;
    const ch = r.dataset.ch, v = { h: +r.value, c: Math.round(+r.dataset.c * 1000) / 1000 };
    live = { [ch]: v }; r.style.setProperty('--c', T.anchorNow(art, ch, now()));
    for (const d of host.querySelectorAll(`[data-tc^="pick:${ch}:"], [data-tc="reset:${ch}"].tc-dot`)) d.classList.remove('on');
    picture();
  });
  host.addEventListener('change', (e) => { const r = e.target.closest('.tc-hue'); if (r && live) commit(live); });
  render();
  return { refresh(s) { if (s) save = s; render(); } };
}
