// one picture per item: alone and held, large, then the person holding it at game size (page.html item())
import { ITEMS, BOARDS } from './pool.mjs';
const SUB = { axe: 'Axes', blunt: 'Blunt weapons', pole: 'Polearms' };
const want = process.env.R25H_POOL ? process.env.R25H_POOL.split(",") : null;
export default ITEMS.filter((it) => !want || want.includes(it.gen)).map((it) => ({ out: `docs/clips/r25-heavy/${it.id}.png`, fn: 'item', spec: { gen: it.gen, spec: it.spec, title: it.label.replace(/^\d+ /, ''), sub: `${BOARDS.find((b) => b.id === it.board).title}: ${it.text}  (round 25, r25-heavy)` } }));
