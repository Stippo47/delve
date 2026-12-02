// lane a24-ranged: shared bits for the boards (the outline is the bases19 one: the game's ink, put back on a copy).
import { outlined, dataUri, GAME_PX, ROOT, write, INK } from '../bases19/lib.mjs';
export { ROOT, write, GAME_PX, INK };
// an outlined figure at a size, turned
export const fig = (svg, px, deg = 0) => `<img src="${dataUri(outlined(svg))}" style="width:${px}px;height:${px}px;transform:rotate(${deg}deg);display:block;flex:none">`;
// an outlined item alone, its viewBox fitted to what is drawn (fit() runs in the page)
export const item = (svg, w, h) => `<div class="fit" style="width:${w}px;height:${h}px">${outlined(svg).replace('<svg ', `<svg style="width:${w}px;height:${h}px" `)}</div>`;
export const FIT_JS = `<script>
for (const d of document.querySelectorAll('.fit')) { const s = d.querySelector('svg'), g = s.querySelector('#sprite'); const b = g.getBBox(); const pad = 10;
  const W = d.clientWidth, H = d.clientHeight; let w = b.width + pad * 2, h = b.height + pad * 2; const k = Math.max(w / W, h / H, 0.18); w = W * k; h = H * k;
  s.setAttribute('viewBox', [b.x + b.width / 2 - w / 2, b.y + b.height / 2 - h / 2, w, h].join(' ')); }
document.body.dataset.ready = 1;
</script>`;
