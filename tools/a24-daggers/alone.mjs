// lane a24-daggers: the item lying on its own, outlined, with a soft floor shadow and its touch over it
import { daggerAlone } from '../../js/gear-daggers.js';
import { INK } from '../bases19/lib.mjs';
const flt = (r) => { const a = r, b = r * 2.5 / 6, c = r * 4.6 / 6; return `<filter id="ol" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="${a.toFixed(2)} ${b.toFixed(2)}" result="a"/><feMorphology in="SourceAlpha" operator="dilate" radius="${b.toFixed(2)} ${a.toFixed(2)}" result="b"/><feMorphology in="SourceAlpha" operator="dilate" radius="${c.toFixed(2)}" result="c"/><feMerge result="d"><feMergeNode in="a"/><feMergeNode in="b"/><feMergeNode in="c"/></feMerge><feFlood flood-color="${INK}"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`; };
export function aloneSvgOf(spec) {
  const A = daggerAlone(spec);
  const s = Math.min(1.7, 178 / A.extent);
  const S = (g) => `<g transform="translate(100 100) scale(${s.toFixed(3)}) translate(-100 -100)">${g}</g>`;
  // a soft floor shadow, then the outlined item, then its touch
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs>${flt(1.6)}${A.defs}<filter id="sh"><feGaussianBlur stdDeviation="2"/></filter></defs>
<g opacity="0.22" filter="url(#sh)" transform="translate(3 5)">${S(A.sprite.replace(/fill="[^"]*"/g, `fill="${INK}"`).replace(/opacity="[^"]*"/g, ''))}</g>
${S(A.under)}<g filter="url(#ol)">${S(A.sprite)}</g>${S(A.over)}</svg>`;
}
