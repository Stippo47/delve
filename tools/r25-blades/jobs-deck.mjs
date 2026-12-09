// Every picture the deck shows: one item each, large (alone, and held by the plain person), then at game size in four
// facings on a light and a dark floor. node tools/r25-blades/shots.mjs tools/r25-blades/jobs-deck.mjs [filter]
import { BOARDS, ANCHORS } from './pool.mjs';
const O = 'docs/clips/r25-blades/';
const held = (it) => it.kind === 's' ? `(M) => M.swords.heldSvg(M.folk.folkSvg(${JSON.stringify(it.folk || {})}), ${JSON.stringify(it.folk || {})}, ${JSON.stringify(it.spec)})` : `(M) => M.daggers.heldDaggerSvg(M.folk.folkSvg(${JSON.stringify(it.folk || {})}), ${JSON.stringify(it.folk || {})}, ${JSON.stringify(it.spec)})`;
const alone = (it) => it.kind === 's' ? `(M) => M.swords.swordAloneSvg(${JSON.stringify(it.spec)})` : `(M) => M.daggers.daggerAloneSvg(${JSON.stringify({ ...it.spec, pair: false })})`;
const anchor = (it) => `(M) => M.${it.kind === 's' ? 'swords' : 'daggers'}.fxAnchor(${JSON.stringify(it.spec)}, ${JSON.stringify((it.folk && it.folk.body) || 'average')})`;
const desc = (it) => `(M) => M.${it.kind === 's' ? 'swords.describeSword' : 'daggers.describeDagger'}(${JSON.stringify(it.spec)})`;
export default [
  ...BOARDS.flatMap((b) => b.items.map((it) => ({ out: `${O}${b.id}-${it.id}.png`, fn: 'big', job: { title: it.label, sub: '', make: held(it), alone: alone(it), px: 760 } }))),
  ...ANCHORS.map((it) => ({ out: `${O}fx-anchor-${it.id}.png`, fn: 'big', job: { title: it.label + ': the effects anchor', sub: 'pink: fxAnchor\'s line (guard to tip) and point (the gem, or the tip). Nothing is baked into the art.', make: held(it), anchor: anchor(it), px: 760 } })),
];
