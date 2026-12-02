// lane a24-axes: the game's outline on a copy of a figure or an item, the way parts.js draws it: every ink (the
// silhouette grown by the outline) first, then the parts on top. Effects (class "fx") are kept out of the ink: they
// carry their own soft outline (the game's effect rule since 0.67.0). A glow (class "fx glow") goes under everything.
import { INK, LINE, dataUri } from '../bases19/lib.mjs';
export { GAME_PX, write, dataUri } from '../bases19/lib.mjs';
const GLOW = /<g class="fx glow"[\s\S]*?<!--\/fx--><\/g>/g, FX = /<g class="fx"[\s\S]*?<!--\/fx--><\/g>/g;
export function inked(svg, r = LINE) {
  const a = r, b = r * 2.5 / 6, c = r * 4.6 / 6;
  const flt = `<filter id="olk" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="${a.toFixed(2)} ${b.toFixed(2)}" result="a"/><feMorphology in="SourceAlpha" operator="dilate" radius="${b.toFixed(2)} ${a.toFixed(2)}" result="b"/><feMorphology in="SourceAlpha" operator="dilate" radius="${c.toFixed(2)}" result="c"/><feMerge result="d"><feMergeNode in="a"/><feMergeNode in="b"/><feMergeNode in="c"/></feMerge><feFlood flood-color="${INK}"/><feComposite in2="d" operator="in"/></filter>`;
  const m = svg.match(/<g id="sprite">([\s\S]*)<\/g>\s*<\/svg>\s*$/);
  const glows = (m[1].match(GLOW) || []).join('');
  const inner = m[1].replace(GLOW, ''), noFx = inner.replace(FX, '').replace(/ id="[^"]*"/g, '');
  return svg.replace('<defs>', '<defs>' + flt)
    .replace(m[0], `${glows}<g filter="url(#olk)">${noFx}</g>\n<g id="sprite">${inner}</g>\n</svg>\n`)
    .replace('viewBox="-10 -10 220 220" width="220" height="220"', 'viewBox="-24 -24 248 248"');
}
export const img = (svg, px, deg = 0) => `<img src="${dataUri(inked(svg))}" style="width:${px}px;height:${px}px;transform:rotate(${deg}deg);display:block;flex:none">`;
