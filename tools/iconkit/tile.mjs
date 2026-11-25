// The ability tile (round 19): style C's window onto the ability (the backdrop in the ability's element colour) in a
// square border in the hero's role colour, the border round 14's style A gave the abilities (the designer: "I like the
// square borders more"). The picture is clipped to the window. Cooldown and locked are drawn by the game over the
// tile (css: a clock wipe over the window, as style A's cooldown; grey when not learned), so the file is the ready tile.
import { INK, UI_INK, ELEMENT, ROLE_COL, at, rect, lighten, darken } from './kit.mjs';

export const WIN = { x: 7.6, y: 7.6, w: 48.8, r: 8.4 }; // the window, in the 64 box (the css wipe matches it)

// role: a key of ROLE_COL (or a colour); element: a key of ELEMENT (or [dark, main, light]); art: markup in the 64 box
// opts.glow: [x, y] of the backdrop's light (0..1), opts.flat: no vignette
export function abilityTile(c, role, element, art, opts = {}) {
  const col = ROLE_COL[role] || role, [dark, main, light] = Array.isArray(element) ? element : ELEMENT[element];
  const [gx, gy] = opts.glow || [0.46, 0.4];
  const win = rect(WIN.x, WIN.y, WIN.w, WIN.w, WIN.r);
  const cid = c.clip(win);
  const back = at(win, `fill="${main}"`)
    + at(win, `fill="${c.radial([[0, light, 0.62], [0.7, light, 0]], gx, gy, 0.62)}"`)
    + (opts.flat ? '' : at(win, `fill="${c.radial([[0.5, dark, 0], [1, dark, 0.85]], 0.5, 0.5, 0.72)}"`));
  return at(rect(0.8, 0.8, 62.4, 62.4, 14.4), `fill="${UI_INK}"`)
    + at(rect(2.6, 2.6, 58.8, 58.8, 12.8), `fill="${c.linear([[0, lighten(col, 0.3)], [0.55, col], [1, darken(col, 0.22)]])}"`)
    + at(rect(6.3, 6.3, 51.4, 51.4, 9.6), `fill="${INK}"`)
    + back
    + `<g clip-path="url(#${cid})">${art}</g>`
    + at(`<path d="M12 4.6H44"/>`, 'fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity=".38"');
}
